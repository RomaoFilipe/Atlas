import test from 'node:test';
import assert from 'node:assert/strict';
import {officeBuildingRequest,officeBuildingStages} from '../public/assistant-building-request.js';
import {prepareAgentStages} from '../public/assistant-agent.js';
import {makeExample} from '../public/examples.js';
const request='faz me um edificio com 4 gabinentes e cada gabinete com 5 computadores e quero 1 gabinete para fazer o data center com 2 bastidores!';
const history=(...texts)=>texts.map(content=>({role:'user',content}));
test('one-floor answer keeps the new building goal and requests dimensions without current references',()=>{
 const first=officeBuildingRequest(history(request));assert.match(first.reply,/Quantos pisos/);assert.deepEqual(first.actions,[]);
 const next=officeBuildingRequest(history(request,'tem so 1 piso'));assert.match(next.reply,/20 computadores/);assert.match(next.reply,/mais uma sala/);assert.match(next.reply,/largura/);assert.match(next.reply,/piso existente/);assert.equal(next.buildingConfig,undefined);
 assert.equal(officeBuildingRequest(history(request,'Adiciona 1 switch à sala atual')),null);
});
test('bounded stages create a separate building, five rooms, twenty computers and two racks atomically in simulation',()=>{
 const answer=officeBuildingRequest(history(request,'tem só 1 piso','Edifício 30x24; gabinetes 8x6; data center 8x6; bastidores 42U'));const stages=officeBuildingStages(answer.buildingConfig);assert.equal(stages.length,2);assert.ok(stages.every(s=>s.actions.length<=12));
 const project=makeExample('connections'),before=JSON.stringify(project),result=prepareAgentStages(project,stages,{refs:new Map(),portRefs:new Map(),prompt:request});assert.equal(JSON.stringify(project),before);
 assert.equal(result.project.sites.length-project.sites.length,1);assert.equal(result.project.rooms.length-project.rooms.length,5);assert.equal(result.project.devices.length-project.devices.length,20);assert.equal(result.project.racks.length-project.racks.length,2);assert.equal(result.project.links.length,project.links.length);
 const site=result.project.sites.at(-1),floor=result.project.floors.find(f=>f.site===site.id);assert.equal(result.project.rooms.filter(r=>r.floor===floor.id).length,5);
});
test('impossible dimensions fail without changing the existing project; unknown levels and limits are explicit',()=>{
 const answer=officeBuildingRequest(history(request,'tem so 1 piso','Edificio 4x4; gabinetes 8x6; data center 8x6; bastidores 42U')),p=makeExample('connections'),before=JSON.stringify(p);
 assert.throws(()=>prepareAgentStages(p,officeBuildingStages(answer.buildingConfig),{refs:new Map(),portRefs:new Map(),prompt:request}));assert.equal(JSON.stringify(p),before);
 assert.match(officeBuildingRequest(history(request,'tem 2 pisos')).reply,/distribuição/);assert.throws(()=>officeBuildingStages({}));
});
