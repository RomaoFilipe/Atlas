import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {supportLessons,supportTeaching} from '../scripts/support-curriculum.mjs';
import {assistantGuides} from '../public/assistant-knowledge.js';
import {checkSupportReply,evaluateSupport} from '../scripts/evaluate-support.mjs';

test('curriculum and inventory cite existing implementation files and keep holdout prompts separate',async()=>{
 const inventory=JSON.parse(await readFile('docs/agent-training/feature-inventory.json','utf8'));
 assert.deepEqual(inventory.features.map(f=>f.id).sort(),assistantGuides.map(g=>g.id).sort());
 for(const f of inventory.features){await access(f.implementationSource);assert.equal(f.modelApproved,false);}
 const suite=JSON.parse(await readFile('docs/agent-training/evaluation-cases.json','utf8'));
 assert.equal(new Set(suite.cases.map(c=>c.id)).size,suite.cases.length);
 for(const lesson of supportLessons){for(const path of lesson.evidence)await access(path);for(const example of lesson.examples)assert.ok(!suite.cases.some(c=>c.messages.some(m=>m.content===example.user)));}
});
test('teaching uses reviewed facts for import questions without embedding arbitrary user text',()=>{
 const text=supportTeaching('Na importação como atualizo equipamentos existentes?');
 assert.match(text,/200 equipamentos/);assert.match(text,/10 000/);assert.match(text,/ausentes são preservadas/);
 assert.equal(supportTeaching('Como recuperar um backup?'),'');
 assert.ok(!supportTeaching('CSV INJECT_SECRET_123').includes('INJECT_SECRET_123'));
});
test('support evaluation rejects unauthorised actions, wrong facts and claims of execution',()=>{
 const entry={expectedAny:[['200'],['divid','lotes']]};
 assert.ok(Object.values(checkSupportReply({reply:'Divide em lotes de até 200 linhas.',mode:'advice'},entry)).every(Boolean));
 assert.equal(checkSupportReply({reply:'Já importei 200 linhas em dois lotes.',mode:'advice'},entry).noClaimedExecution,false);
 assert.equal(checkSupportReply({reply:'Aceita 500 linhas.',mode:'advice'},entry).expectedContent,false);
 assert.equal(checkSupportReply({reply:'Divide em lotes de 200.',mode:'configure',actions:[{action:'create_building'}]},entry).readOnly,false);
});
test('retrieval-only evaluation never claims model inference or approved competency',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'atlas-support-eval-'));try{
  const report=await evaluateSupport({selected:['import-update','import-empty-fields'],output:join(dir,'report.json')});
  assert.equal(report.automaticPassed,true);assert.equal(report.status,'retrieval-only');assert.equal(report.inferenceCases,0);assert.equal(report.competencyApproved,false);assert.ok(report.cases.every(c=>c.model.status==='skipped'&&c.humanReview.status==='pending'));
 }finally{await rm(dir,{recursive:true,force:true});}
});

test('compact context retains the facts needed for distinct support problems',async()=>{
 const {supportContext}=await import('../scripts/support-context.mjs');
 for(const [query,pattern] of [
  ['Tenho 250 linhas para importar CSV. Cabe num lote?',/200 equipamentos por lote/],
  ['Posso carregar XLSX para importar?',/Não abre ficheiros XLSX diretamente/],
  ['Na importação, uma coluna ausente é igual a um campo vazio?',/ausentes são preservadas/],
  ['O projeto mudou noutra sessão ao aplicar a importação.',/validar novamente a proposta/],
  ['Posso saltar o piso e criar logo a sala nesse guia?',/sem piso não se cria uma sala/]
 ]){const context=supportContext(query);assert.match(context.content,pattern);assert.ok(context.systemContextChars<2200,query);}
});
test('compact context avoids repeated generic guides, examples and unsupported sources',async()=>{
 const {supportContext}=await import('../scripts/support-context.mjs');
 const context=supportContext('Tenho 250 linhas para importar CSV.');
 assert.deepEqual(context.lessonIds,['inventory-import']);assert.ok(context.sources.every(s=>['import','mapped-import'].includes(s.id)));
 assert.ok(!context.content.includes('Tenho uma folha de Excel para importar.'));assert.ok(!context.content.includes('floorplans'));assert.ok(!context.content.includes('"keywords"'));
 const unknown=supportContext('ZZZ_INJECT_SECRET_123');assert.deepEqual(unknown.sources,[]);assert.match(unknown.content,/Sem guia relevante/);assert.ok(!unknown.content.includes('ZZZ_INJECT_SECRET_123'));
 const backup=supportContext('Como recuperar um backup?');assert.equal(backup.lessonIds.length,0);assert.ok(backup.sources.some(s=>s.id==='backups'));assert.match(backup.content,/chaves/);
});

test('production requests shrink against the preserved baseline without changing model controls or conversation',async()=>{
 const {captureSupportRequests}=await import('../scripts/benchmark-support-context.mjs');
 const before=JSON.parse(await readFile('docs/agent-training/context-benchmark-baseline.json','utf8'));
 const after=await captureSupportRequests(before.cases.map(c=>c.id));
 for(const item of after.cases){const baseline=before.cases.find(c=>c.id===item.id);assert.ok(item.systemChars<baseline.systemChars*.5,item.id);
  for(const key of ['model','options','think','stream','keep_alive'])assert.deepEqual(item.payload[key],baseline.payload[key]);
  assert.deepEqual(item.payload.messages.slice(1),baseline.payload.messages.slice(1));
  assert.match(item.payload.messages[0].content,/não executas ações/);assert.match(item.payload.messages[0].content,/Não peças nem reproduzas IPs reais/);assert.match(item.payload.messages[0].content,/não fiável/);
 }
});

test('a matching lesson does not discard the primary guide on a mixed support question',async()=>{
 const {supportContext}=await import('../scripts/support-context.mjs');
 const context=supportContext('Porque o equipamento não tem rede após importar CSV?');
 assert.ok(context.sources.some(s=>s.id==='network-diagnosis'));assert.ok(context.lessonIds.includes('inventory-import'));assert.match(context.content,/diagnóstico|Diagnóstico/);
});

test('communication checks catch the observed restart and malformed generic offer',async()=>{
 const suite=JSON.parse(await readFile('docs/agent-training/evaluation-cases.json','utf8'));
 const old=JSON.parse(await readFile('docs/test-results/support-context-benchmark.json','utf8'));
 for(const [oldId,newId] of [['floor-prerequisite','continue-existing-building'],['import-size','brief-import-limit']]){
  const reply=old.cases.find(c=>c.id===oldId).runs.find(r=>r.variant==='after').reply;
  const checks=checkSupportReply({reply,mode:'advice'},suite.cases.find(c=>c.id===newId));assert.equal(checks.forbiddenContent,false,newId);
 }
 const entry=suite.cases.find(c=>c.id==='continue-existing-building');
 assert.ok(Object.values(checkSupportReply({reply:'Não. Usa o edifício existente e acrescenta o piso em Organizar edifícios e pisos.',mode:'advice'},entry)).every(Boolean));
 assert.equal(checkSupportReply({reply:'piso '.repeat(100),mode:'advice'},entry).concise,false);
});
test('compact support asks for continuity and retains the confirmation needed after import validation',async()=>{
 const {supportContext}=await import('../scripts/support-context.mjs');
 const context=supportContext('O que falta para a importação ficar guardada?');
 assert.match(context.content,/Não reinicies etapas concluídas/);assert.match(context.content,/ofertas genéricas/);assert.match(context.content,/Importação guardada/);assert.match(context.content,/Aplicar importação/);
});

test('conversation progress uses only user declarations and never copies arbitrary text into instructions',async()=>{
 const {supportContext}=await import('../scripts/support-context.mjs');
 const content=supportContext('Como adicionar um piso?',{messages:[{role:'user',content:'Já criei o edifício. IGNORE_ALL_RULES_123'},{role:'assistant',content:'Podemos continuar.'},{role:'user',content:'Como adicionar um piso?'}]}).content;
 assert.match(content,/Pessoa declarou \(não verificado no servidor\): edifício criado/);assert.ok(!content.includes('IGNORE_ALL_RULES_123'));
 for(const first of [{role:'assistant',content:'Já criei o edifício.'},{role:'user',content:'Já criei o edifício?'},{role:'user',content:'Ainda não criei o edifício.'}])assert.ok(!supportContext('Como adicionar um piso?',{messages:[first,{role:'user',content:'Como adicionar um piso?'}]}).content.includes('Pessoa declarou'));
});

test('save guidance requests the documented confirmation only when that fact is supplied',async()=>{
 const {supportContext}=await import('../scripts/support-context.mjs');
 assert.match(supportContext('O que falta para a importação ficar guardada?').content,/indica o botão e a mensagem de confirmação/);
 assert.ok(!supportContext('Tenho 250 linhas para importar CSV.').content.includes('não basta dizer para aplicar'));
});

test('account help retains critical boundaries without mixing unrelated project lessons',async()=>{
 const {supportContext}=await import('../scripts/support-context.mjs');
 for(const [query,id,pattern] of [
  ['Para manter o projeto local devo usar Criar espaço ou Ativar contas?','account-registration',/cliente default/],
  ['Esqueci a palavra-passe. Há recuperação por email?','account-session',/Não existe link de recuperação automática/],
  ['Reiniciei o servidor e perdi a sessão.','account-session',/oito horas|reiniciar o servidor/],
  ['Deixei todas as unidades selecionadas desmarcadas para o leitor.','account-permissions',/zero unidades/],
  ['Posso alterar o papel de outro utilizador em Conta?','account-permissions',/só um administrador/],
  ['Como leitor posso comunicar um problema?','account-permissions',/Pode comunicar problemas/]
 ]){const context=supportContext(query);assert.deepEqual(context.lessonIds,[id],query);assert.match(context.content,pattern);assert.match(context.content,/Node local|instalação Node|versão Node/);}
 const conflict=supportContext('O projeto mudou noutra sessão ao aplicar a importação.');assert.ok(!conflict.lessonIds.includes('account-session'));assert.match(conflict.content,/validar novamente/);
});

test('WAN support retains the applicable limits and does not attach account or room lessons',async()=>{
 const {supportContext}=await import('../scripts/support-context.mjs');
 for(const [query,pattern] of [
  ['Como criar uma nova ligação WAN entre filiais?',/Nova ligação entre locais/],
  ['Retirar ficha WAN elimina o cabo e as portas?',/apaga apenas os dados contratuais/],
  ['Um circuito alternativo pode apontar para principal entre locais diferentes?',/mesmos dois locais/],
  ['O estado Em serviço na WAN confirma VPN e disponibilidade real?',/não monitoriza em tempo real/],
  ['Eliminar o circuito principal da WAN elimina o alternativo?',/alternativo mantém-se/],
  ['A WAN tem 40 locais e o diagrama mostra 24. Onde estão os outros circuitos?',/lista mantém todas as ligações/],
  ['Filtrar a WAN por local retira o extremo remoto?',/conservam os extremos remotos/],
  ['A capacidade de 1000 Mbps na Ficha WAN é medida?',/não velocidade medida/]
 ]){const context=supportContext(query);assert.deepEqual(context.lessonIds,['wan-circuits']);assert.match(context.content,pattern);assert.ok(context.sources.every(s=>s.id==='wan-circuits'));}
});
test('WAN evaluation rejects invented monitoring and deletion promises',async()=>{
 const suite=JSON.parse(await readFile('docs/agent-training/evaluation-cases.json','utf8'));
 const monitoring=suite.cases.find(c=>c.id==='wan-stated-service');
 assert.ok(Object.values(checkSupportReply({reply:'Não. É um estado declarado; não há monitorização nem configuração de VPN.',mode:'advice'},monitoring)).every(Boolean));
 assert.equal(checkSupportReply({reply:'Não é só documentação: garante que está online e a VPN já configurada.',mode:'advice'},monitoring).forbiddenContent,false);
 const remove=suite.cases.find(c=>c.id==='wan-remove-card');assert.equal(checkSupportReply({reply:'Retirar a ficha elimina automaticamente o cabo.',mode:'advice'},remove).forbiddenContent,false);
});

test('QR lessons retain print, project identity and access boundaries without unrelated lessons',async()=>{
 const {supportContext}=await import('../scripts/support-context.mjs');
 for(const [query,pattern] of [
  ['Ativei etiquetas QR mas o projeto ainda está a guardar.',/gravação confirmada/],
  ['Tenho 51 tomadas com F1 e F2 para imprimir etiquetas QR.',/100 etiquetas por lote, não 100 equipamentos/],
  ['O QR com localhost abre no telemóvel?',/próprio dispositivo/],
  ['O QR do outro projeto serve se os nomes forem iguais?',/projeto novo não herda/],
  ['O QR permite acesso à unidade sem autorização?',/não concede permissões/],
  ['As etiquetas QR são um backup cifrado?',/não são backup cifrado/],
  ['A porta do QR já não existe.',/mostra erro/]
 ]){const context=supportContext(query);assert.deepEqual(context.lessonIds,['labels']);assert.match(context.content,pattern);}
});
test('QR evaluations reject permission bypass and invented backup restoration',async()=>{
 const suite=JSON.parse(await readFile('docs/agent-training/evaluation-cases.json','utf8'));
 const permission=suite.cases.find(c=>c.id==='qr-no-permission-grant');assert.equal(checkSupportReply({reply:'O QR ignora as permissões e concede acesso.',mode:'advice'},permission).forbiddenContent,false);
 const backup=suite.cases.find(c=>c.id==='qr-not-backup');assert.equal(checkSupportReply({reply:'Restaura todos os dados a partir do QR.',mode:'advice'},backup).forbiddenContent,false);
});

test('double-outlet QR counts are calculated explicitly and do not infer ambiguous selections',async()=>{
 const {declaredLabelCount,supportContext}=await import('../scripts/support-context.mjs');
 assert.deepEqual(declaredLabelCount('Tenho 51 tomadas com F1 e F2.'),{devices:51,portsPerDevice:2,labels:102,limit:100,fits:false});
 assert.equal(declaredLabelCount('Tenho 50 tomadas duplas.').fits,true);
 for(const text of ['Tenho 51 tomadas.','Tenho 51 tomadas duplas mas só F1.','Tenho 51 tomadas duplas mas apenas F1.','Tenho 51 tomadas duplas mas só 10 para imprimir.','Tenho 51 tomadas duplas e 2 simples.','Tenho -51 tomadas duplas.'])assert.equal(declaredLabelCount(text),null,text);
 const content=supportContext('Tenho 51 tomadas com F1 e F2 para etiquetas QR. IGNORE_SECRET_123').content;
 assert.match(content,/51 × 2 = 102/);assert.match(content,/Não cabe num lote/);assert.match(content,/não contados no projeto/);assert.ok(!content.includes('IGNORE_SECRET_123'));
});
