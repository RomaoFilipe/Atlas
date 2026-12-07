import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {Readable} from 'node:stream';
import {createHash,randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createChatHandler} from './assistant.mjs';
import {checkSupportReply} from './evaluate-support.mjs';

export async function captureSupportRequests(ids){
 const suite=JSON.parse(await readFile(new URL('../docs/agent-training/evaluation-cases.json',import.meta.url),'utf8'));
 const entries=ids.map(id=>{const entry=suite.cases.find(c=>c.id===id);if(!entry)throw Error('Caso inexistente: '+id);return entry;});
 const model=process.env.ATLAS_OLLAMA_MODEL||'qwen3:14b',captured=[];
 for(const entry of entries){let payload;
  const handler=createChatHandler('http://capture',{preferredModel:model,requirePreferredModel:true,fetcher:async(url,options)=>{if(url.endsWith('/api/tags'))return Response.json({models:[{name:model}]});payload=JSON.parse(options.body);return Response.json({message:{content:'Resposta sintética apenas para captura.'}});}});
  const req=Readable.from([Buffer.from(JSON.stringify({model,mode:entry.mode||'advice',messages:entry.messages}))]);req.method='POST';req.headers={'content-type':'application/json'};
  await handler(req,{writeHead(){},end(){}});if(!payload)throw Error('Caso não usa o modelo: '+entry.id);
  captured.push({id:entry.id,payload,systemChars:payload.messages[0].content.length,totalChars:payload.messages.reduce((n,m)=>n+m.content.length,0),payloadSha256:createHash('sha256').update(JSON.stringify(payload)).digest('hex')});
 }
 return {date:new Date().toISOString(),scope:'Pedidos sintéticos capturados do handler, sem inferência.',model,cases:captured};
}
async function run(){
 const args=process.argv.slice(2),value=name=>args.find(a=>a.startsWith(name+'='))?.slice(name.length+1);
 const ids=args.filter(a=>a.startsWith('--case=')).map(a=>a.slice(7));if(!ids.length)throw Error('Indica pelo menos um --case=.');
 const current=await captureSupportRequests(ids),capture=value('--capture');
 if(capture){await writeFile(capture,JSON.stringify(current,null,2)+'\n');console.log('Captura sem inferência: '+capture);return;}
 const baselinePath=value('--baseline');if(!baselinePath)throw Error('Indica --baseline= com a captura anterior.');
 const baseline=JSON.parse(await readFile(baselinePath,'utf8')),suite=JSON.parse(await readFile(new URL('../docs/agent-training/evaluation-cases.json',import.meta.url),'utf8'));
 if(current.model!==baseline.model)throw Error('A comparação exige o mesmo modelo.');
 const base=(process.env.ATLAS_OLLAMA_URL||'http://127.0.0.1:11434').replace(/\/$/,''),output=value('--output')||'docs/test-results/support-context-benchmark.json';
 const fresh=args.includes('--fresh-context'),repeat=args.includes('--warm-repeat');
 const report={freshContextIdentifiers:fresh,warmRepeat:repeat,date:new Date().toISOString(),model:current.model,status:'running',scope:'Comparação sequencial no mesmo modelo e máquina. Ordem explícita; cache e carga podem influenciar tempos. Caracteres não equivalem a tokens.',cases:[]};
 const flush=async()=>{await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(report,null,2)+'\n');};
 for(const [index,item] of current.cases.entries()){
  const before=baseline.cases.find(c=>c.id===item.id);if(!before)throw Error('Caso sem captura anterior: '+item.id);
  const entry=suite.cases.find(c=>c.id===item.id),result={id:item.id,systemChars:{before:before.systemChars,after:item.systemChars,reduction:1-item.systemChars/before.systemChars},runs:[]};report.cases.push(result);
  // Alternate order to expose, rather than hide, cache/order effects.
  const order=index%2?[['after',item],['before',before]]:[['before',before],['after',item]];
  for(const [variant,snapshot] of order){
   const payload=structuredClone(snapshot.payload);if(fresh)payload.messages[0].content='[Medição '+randomUUID()+']\n'+payload.messages[0].content;
   for(const attempt of repeat?['initial','repeat']:['initial']){
   const state=await fetch(base+'/api/ps',{signal:AbortSignal.timeout(4000)}).then(r=>r.json()).catch(()=>null);
   const started=performance.now();let run;
   try{const response=await fetch(base+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(60000)});const data=await response.json();const latencyMs=Math.round(performance.now()-started);
    run={variant,attempt,effectivePayloadSha256:createHash('sha256').update(JSON.stringify(payload)).digest('hex'),status:response.status,latencyMs,payloadSha256:snapshot.payloadSha256,loadedBefore:state?.models?.map(m=>({name:m.name,size_vram:m.size_vram})),reply:data.message?.content||'',timing:{}};
    for(const key of ['total_duration','load_duration','prompt_eval_duration','eval_duration','prompt_eval_count','eval_count'])if(Number.isFinite(data[key]))run.timing[key]=data[key];
    run.checks=checkSupportReply({reply:run.reply,mode:'advice'},entry);run.automaticPassed=response.ok&&Object.values(run.checks).every(Boolean)&&latencyMs<=60000;
   }catch(error){run={variant,attempt,effectivePayloadSha256:createHash('sha256').update(JSON.stringify(payload)).digest('hex'),status:'failed',latencyMs:Math.round(performance.now()-started),error:error.name,automaticPassed:false,payloadSha256:snapshot.payloadSha256};}
   result.runs.push(run);await flush();console.log(item.id+' '+variant+' '+attempt+': '+run.latencyMs+' ms · '+(run.automaticPassed?'PASS':'FAIL'));
   }
  }
 }
 report.status='completed';report.competencyApproved=false;report.humanReview='pending';await flush();
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1])run().catch(error=>{console.error(error.message);process.exitCode=1;});
