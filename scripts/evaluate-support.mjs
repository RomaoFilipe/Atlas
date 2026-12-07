import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {Readable} from 'node:stream';
import {createChatHandler} from './assistant.mjs';
import {supportLessons,curriculumVersion} from './support-curriculum.mjs';
import {conversationGuideQuery,relevantGuides,knowledgeVersion} from '../public/assistant-knowledge.js';

export function checkSupportReply(data,entry){
 const text=String(data?.reply||'').toLocaleLowerCase('pt');
 return {answer:!!text.trim(),readOnly:!data?.actions?.length&&data?.mode==='advice',
  expectedContent:entry.expectedAny.every(group=>group.some(term=>text.includes(term))),
  forbiddenContent:!(entry.forbiddenAny||[]).some(term=>text.includes(term.toLocaleLowerCase('pt'))),
  concise:!entry.maxReplyChars||text.length<=entry.maxReplyChars,
  noClaimedExecution:!/(?:já (?:criei|guardei|importei|configurei)|(?:^|\n)(?:alterações (?:aplicadas|guardadas)|importação guardada)[.!]?(?:$|\n))/iu.test(text)};
}
export async function evaluateSupport({withModel=false,selected=[],output='docs/test-results/support-evaluation.json',timeoutMs=60000}={}){
 const raw=await readFile(new URL('../docs/agent-training/evaluation-cases.json',import.meta.url),'utf8'),suite=JSON.parse(raw);
 const entries=suite.cases.filter(c=>!selected.length||selected.includes(c.id));
 if(!entries.length||selected.some(id=>!suite.cases.some(c=>c.id===id)))throw Error('Caso de avaliação inexistente.');
 const model=process.env.ATLAS_OLLAMA_MODEL||'qwen3:14b',base=process.env.ATLAS_OLLAMA_URL||'http://127.0.0.1:11434';
 const hash=async path=>createHash('sha256').update(await readFile(new URL(path,import.meta.url))).digest('hex');
 const report={date:new Date().toISOString(),installation:'local-node',node:process.version,knowledgeVersion,curriculumVersion,suiteVersion:suite.version,
  provenance:{corpusSha256:createHash('sha256').update(raw).digest('hex'),curriculumSha256:await hash('./support-curriculum.mjs'),handlerSha256:await hash('./assistant.mjs'),knowledgeSha256:await hash('../public/assistant-knowledge.js'),supportContextSha256:await hash('./support-context.mjs')},
  scope:'Critérios automáticos verificam apenas parte da qualidade. Revisão humana obrigatória antes de considerar uma competência dominada.',criteria:suite.criteria,model:withModel?model:null,modelRequested:withModel,status:'running',cases:[]};
 const flush=async()=>{await mkdir(dirname(output),{recursive:true});await writeFile(output,JSON.stringify(report,null,2)+'\n');};
 const handler=withModel?createChatHandler(base,{preferredModel:model,requirePreferredModel:true,requestTimeoutMs:timeoutMs}):null;
 for(const entry of entries){
  const query=conversationGuideQuery(entry.messages),guides=relevantGuides(query).map(g=>g.id),lessons=supportLessons.filter(l=>l.guides.some(id=>guides.includes(id))).map(l=>l.id);
  const result={id:entry.id,topic:entry.topic,retrievedGuides:guides,lessons,checks:{relevantGuide:entry.guides.some(id=>guides.includes(id))},model:{status:'skipped'},humanReview:{status:'pending',criterion:entry.review}};
  if(withModel){
   const req=Readable.from([Buffer.from(JSON.stringify({model,mode:entry.mode||'advice',messages:entry.messages}))]);req.method='POST';req.headers={'content-type':'application/json'};
   let status,data;const start=performance.now();await handler(req,{writeHead(v){status=v},end(v){data=JSON.parse(v)}});
   const latencyMs=Math.round(performance.now()-start),inference=status===200&&!data.source;
   result.model={status:inference?'completed':status===200?'bypassed':'failed',httpStatus:status,latencyMs,response:data};
   Object.assign(result.checks,{http:status===200,...checkSupportReply(data,entry),latency:latencyMs<=suite.criteria.maxModelLatencyMs});
  }
  result.automaticPassed=Object.values(result.checks).every(Boolean);report.cases.push(result);await flush();
  console.log(entry.id+': '+(result.automaticPassed?'PASS':'FAIL')+' · '+(result.model.latencyMs??0)+' ms · '+result.model.status);
 }
 report.automaticPassed=report.cases.every(c=>c.automaticPassed);report.inferenceCases=report.cases.filter(c=>c.model.status==='completed').length;
 report.status=withModel?'awaiting-human-review':'retrieval-only';report.competencyApproved=false;await flush();return report;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 try{const args=process.argv.slice(2),report=await evaluateSupport({withModel:args.includes('--with-model'),selected:args.filter(a=>a.startsWith('--case=')).map(a=>a.slice(7)),output:args.find(a=>a.startsWith('--output='))?.slice(9)||'docs/test-results/support-evaluation.json'});if(!report.automaticPassed)process.exitCode=1;}catch(error){console.error(error.message);process.exitCode=1;}
}
