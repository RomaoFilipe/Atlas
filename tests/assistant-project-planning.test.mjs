import test from 'node:test';
import assert from 'node:assert/strict';
import {startsProjectPlanning,buildProjectBrief,projectBriefText,planningFields} from '../public/assistant-project-planning.js';
const brief={objective:'Documentar escritório',locations:'Sede',floors:'Sede: 0 e 1',rooms:'Piso 0: Receção; piso 1: Escritório',equipment:'Escritório: 12 computadores, sem telefones e sem ligações',constraints:'Dimensões por medir'};
test('planning recognizes explicit new project requests without taking over individual commands',()=>{
 for(const q of ['Cria um projeto do 0','Quero começar um projeto de raiz','Planeia um projeto novo','Quero um novo projeto'])assert.equal(startsProjectPlanning(q),true,q);
 for(const q of ['Cria um edifício','Quantos equipamentos tem o projeto?','Não quero um projeto do zero','Cancela o projeto de raiz'])assert.equal(startsProjectPlanning(q),false,q);
});
test('brief preserves declared hierarchy and exclusions, exposes missing information and cannot execute',()=>{
 const plan=buildProjectBrief(brief);assert.deepEqual(plan.actions,[]);assert.equal(plan.status,'draft');assert.deepEqual(plan.requirements,brief);assert.deepEqual(plan.pending,['Restrições e dados por confirmar']);assert.match(projectBriefText(plan),/sem telefones e sem ligações/);assert.match(projectBriefText(plan),/não cria elementos/);assert.equal(plan.requirements.width,undefined);assert.deepEqual(brief.constraints,'Dimensões por medir');
});
test('requirements cannot be silently omitted or exceed limits; unknowns stay explicit',()=>{
 for(const {key} of planningFields){assert.throws(()=>buildProjectBrief({...brief,[key]:''}));assert.throws(()=>buildProjectBrief({...brief,[key]:'a'.repeat(1201)}));}
 const plan=buildProjectBrief({...brief,equipment:'Por definir'});assert.ok(plan.pending.includes('Equipamentos e quantidades por sala'));assert.equal(plan.requirements.equipment,'Por definir');
});

test('execution proposal rejects existing references, forbidden actions and missing dimensions',async()=>{
 const {validateProjectProposal}=await import('../public/assistant-project-planning.js');const plan=buildProjectBrief(brief);
 assert.throws(()=>validateProjectProposal([{action:'create_room',ref:'new_room',floor:'floor_1',name:'Sala',width:8,depth:6}],plan));
 assert.throws(()=>validateProjectProposal([{action:'create_building',ref:'new_site',name:'Novo'}],plan));
 assert.throws(()=>validateProjectProposal([{action:'create_vlan',ref:'new_vlan',name:'Rede',vlan:12}],plan));
 assert.doesNotThrow(()=>validateProjectProposal([{action:'create_building',ref:'new_site',name:'Novo',width:24,depth:20}],plan));
});
