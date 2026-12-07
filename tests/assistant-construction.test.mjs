import test from 'node:test';import assert from 'node:assert/strict';
import {createConstructionSession,constructionStart} from '../public/assistant-construction.js';
import {prepareAgentStages} from '../public/assistant-agent.js';import {assistantContext} from '../public/assistant-actions.js';import {makeExample} from '../public/examples.js';
const snapshot=p=>assistantContext(p,{});
function replyAll(session,questions,snap={}){let result;for(const q of questions)result=session.respond(q,snap);return result;}
test('creation asks measurements without inference, preserves every answer and produces real workstations',()=>{
 const s=createConstructionSession(),p=makeExample('connections');assert.match(s.respond('Cria um edifício.',{}).reply,/largura/);assert.match(s.respond('300x20',{}).reply,/4 e 50/);assert.match(s.respond('30 por 20 metros',{}).reply,/nome/);
 const result=replyAll(s,['Sede','1','2','Gabinete A','8x6','5','Gabinete B','8x6','5']);const before=JSON.stringify(p),plan=prepareAgentStages(p,result.construction.stages,{refs:new Map(),portRefs:new Map(),prompt:'Criar o edifício e os postos indicados'});
 assert.equal(JSON.stringify(p),before);assert.equal(plan.project.sites.length-p.sites.length,1);assert.equal(plan.project.rooms.length-p.rooms.length,2);const newDevices=plan.project.devices.filter(d=>!p.devices.some(old=>old.id===d.id));assert.equal(newDevices.length,10);assert.ok(newDevices.every(d=>d.type==='Posto de trabalho'));assert.equal(plan.project.links.length,p.links.length);
});
test('zero floors and empty rooms are respected; clarification can exceed chat history length',()=>{
 const s=createConstructionSession();let result=replyAll(s,['Cria um edifício.','24x20','Vazio','0']);assert.equal(result.construction.stages.flatMap(s=>s.actions).length,1);
 s.complete();result=replyAll(s,['Cria um edifício.','24x20','Sede','2','0','1','Sala','8x6','0']);assert.equal(result.construction.stages.flatMap(s=>s.actions).filter(a=>a.action==='create_floor').length,2);assert.ok(!result.construction.stages.flatMap(s=>s.actions).some(a=>a.action==='add_devices'));
});
test('standalone room and workstations bind to the confirmed existing destination',()=>{
 const p=makeExample('connections'),floor=p.floors[0],room=p.rooms[0],snap=assistantContext(p,{floorId:floor.id,roomId:room.id}),s=createConstructionSession();
 assert.match(s.respond('Cria uma sala',snap).reply,new RegExp(floor.name));assert.match(s.respond('sim',snap).reply,/nome/);let r=replyAll(s,['Nova sala','3x3','0'],snap);assert.equal(r.construction.targets[0][1].id,floor.id);assert.equal(r.construction.stages[0].actions[0].action,'create_room');
 s.complete();s.respond('Cria postos de trabalho',snap);s.respond('sim',snap);r=s.respond('4',snap);assert.equal(r.construction.targets[0][1].id,room.id);assert.equal(r.construction.stages[0].actions[0].type,'Posto de trabalho');assert.equal(r.construction.stages[0].actions[0].quantity,4);
});
test('cancellation, target absence, recovery and duplicate names never silently create elements',()=>{
 const s=createConstructionSession();assert.match(s.respond('Cria uma sala',{}).reply,/Seleciona/);s.respond('Cria um edifício',{});assert.deepEqual(s.respond('cancelar',{}).actions,[]);assert.equal(s.respond('30x20',{}),null);
 replyAll(s,['Cria um edifício.','8x8','Pequeno','1','2','A','6x6','2']);assert.match(s.respond('A',{}).reply,/outro nome/);const r=replyAll(s,['B','6x6','2']);s.retry();const corrected=s.respond('30x20',{});assert.equal(corrected.construction.stages.flatMap(s=>s.actions).filter(a=>a.action==='add_devices').reduce((n,a)=>n+a.quantity,0),4);assert.equal(r.construction.details.length,2);
 assert.equal(constructionStart('Cria um edifício chamado "Sede" com um piso e duas salas.'),null);
});
