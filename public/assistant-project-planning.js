import {validateAssistantActions,validateAssistantIntent} from './assistant-protocol.js';
// Requirements remain a draft. Proposals are validated separately before editor review.
export const planningFields=[
 {key:'objective',label:'Objetivo do projeto',hint:'Ex.: documentar a rede de um escritório para 12 pessoas.'},
 {key:'locations',label:'Locais / edifícios',hint:'Indica nomes e quantidades. Ex.: Sede, 24 por 20 metros. Indica as dimensões de cada edifício.'},
 {key:'floors',label:'Pisos por local',hint:'Ex.: Sede: rés do chão e piso 1; Armazém: piso 0.'},
 {key:'rooms',label:'Salas por piso',hint:'Indica local, piso, nomes e dimensões conhecidas.'},
 {key:'equipment',label:'Equipamentos e quantidades por sala',hint:'Indica computadores, tomadas, impressoras, bastidores e ligações pretendidas.'},
 {key:'constraints',label:'Restrições e dados por confirmar',hint:'Ex.: sem ligações nesta fase; dimensões por medir. Ou: nenhuma.'}
];
export function startsProjectPlanning(prompt){
 const text=String(prompt||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(/\b(?:nao|cancelar|cancela)\b/.test(text))return false;
 return /\bprojeto\b/.test(text)&&(/\b(?:de raiz|do zero|do 0)\b/.test(text)||/\b(?:planear|planejar|planifica|planeia|plano para|novo projeto)\b/.test(text));
}
export function buildProjectBrief(input){
 const requirements={};
 for(const {key,label} of planningFields){const value=input?.[key];if(typeof value!=='string'||!value.trim())throw Error('Preenche '+label.toLowerCase()+' ou escreve «por definir».');if(value.length>1200)throw Error(label+': máximo de 1200 caracteres.');requirements[key]=value.trim();}
 const pending=planningFields.filter(({key})=>/por (?:definir|confirmar|medir)|nao sei|não sei|desconhecid|a definir/i.test(requirements[key])).map(({label})=>label);
 return {version:1,status:'draft',requirements,pending,steps:[
 'Confirmar os requisitos e resolver os dados em falta antes de preparar alterações.',
 'Preparar os locais / edifícios indicados, respeitando as dimensões confirmadas.',
 'Preparar os pisos e depois as salas, associados aos respetivos locais.',
 'Preparar os equipamentos e quantidades indicados para cada sala, respeitando as exclusões.',
 'Preparar apenas as ligações documentais pedidas; rever dependências, permissões e limites por lote.',
 'Rever as alterações concretas antes de aplicar; verificar e confirmar a gravação em etapa posterior.'
 ],actions:[]};
}
export function projectBriefText(brief){return 'Plano de projeto — para revisão\n'+planningFields.map(({key,label})=>label+': '+brief.requirements[key]).join('\n')+'\n\nEtapas propostas:\n'+brief.steps.map((step,i)=>(i+1)+'. '+step).join('\n')+'\n\n'+(brief.pending.length?'Por esclarecer: '+brief.pending.join(', ')+'.':'Os requisitos indicados ainda precisam de validação técnica antes da execução.')+'\nEste plano regista o que indicaste; não confirma viabilidade, não cria elementos nem altera o projeto.';}
export function mountProjectPlanning(host,{onMessage=()=>{},onStatus=()=>{},onPrepare=null,onInvalidate=()=>{}}={}){
 let active=true,draft={},review=null;
 const root=document.createElement('section');root.className='chat-project-planning';root.setAttribute('aria-label','Planear projeto de raiz');host.append(root);
 const button=(text,action)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>{if(active)action();};return b;};
 function cancel(){onInvalidate();active=false;root.replaceChildren();const p=document.createElement('p');p.textContent='Planeamento cancelado. Nenhuma alteração aplicada.';root.append(p);onStatus(p.textContent);}
 function edit(){
 onInvalidate();root.replaceChildren();const title=document.createElement('strong');title.textContent='1. Recolher requisitos do projeto';root.append(title);
 const note=document.createElement('p');note.textContent='Indica o que já sabes. Escreve «por definir» nos dados em falta. No fim verás um plano para revisão; esta etapa ainda não cria edifícios, salas ou equipamentos. O plano fica apenas nesta conversa; Nova conversa ou recarregar descarta-o.';root.append(note);
 const form=document.createElement('form');form.className='chat-planning-form';
 for(const {key,label,hint} of planningFields){const wrapper=document.createElement('label');wrapper.textContent=label;const field=document.createElement('textarea');field.name=key;field.required=true;field.maxLength=1200;field.rows=2;field.placeholder=hint;field.value=draft[key]||'';wrapper.append(field);form.append(wrapper);}
 const submit=document.createElement('button');submit.type='submit';submit.textContent='Preparar plano para revisão';const error=document.createElement('p');error.setAttribute('role','alert');form.append(error,submit,button('Cancelar planeamento',cancel));
 form.onsubmit=event=>{event.preventDefault();event.stopPropagation();if(!active)return;draft=Object.fromEntries(new FormData(form));try{review=buildProjectBrief(draft);showReview();}catch(e){error.textContent=e.message;}};
 root.append(form);
 }
 function showReview(){
 root.replaceChildren();const title=document.createElement('strong');title.textContent='2. Rever plano do projeto';title.tabIndex=-1;const text=document.createElement('p');text.style.whiteSpace='pre-wrap';text.textContent=projectBriefText(review);root.append(title,text,button('Editar requisitos',edit),button('Confirmar revisão do plano',()=>{
 review.status='reviewed';const confirm=root.querySelector('[data-confirm-review]');confirm.disabled=true;confirm.textContent='Revisão confirmada';
 const answer='Revisão do plano confirmada nesta conversa. '+(review.pending.length?'Continuam dados por esclarecer. ':'')+'Nenhum elemento foi criado. Usa Preparar alterações para gerar uma proposta; depois terás de a rever e aplicar.';
 onMessage(answer);onStatus('Plano revisto · nenhuma alteração aplicada.');
 }),button('Cancelar planeamento',cancel));root.querySelectorAll('button')[1].dataset.confirmReview='';if(onPrepare){const prepare=button('Preparar alterações',async()=>{prepare.disabled=true;try{const accepted=await onPrepare(review);if(active)prepare.disabled=!!accepted;}catch(error){onStatus(error.message);if(active)prepare.disabled=false;}});root.append(prepare);}onStatus('Plano preparado abaixo · revê os requisitos. Esta etapa não cria elementos.');title.focus({preventScroll:true});title.scrollIntoView({block:'start'});
 }
 edit();onStatus('Recolha de requisitos · nenhuma alteração aplicada.');
 return {dispose(){onInvalidate();active=false;root.remove();}};
}


export function projectExecutionPrompt(brief){
 return 'Prepara uma proposta de criação com estes requisitos declarados. Não apliques nada.\n'+planningFields.map(({key,label})=>label+': '+brief.requirements[key]).join('\n');
}
export function validateProjectProposal(actions,brief){
 validateAssistantActions(actions);validateAssistantIntent(actions,projectExecutionPrompt(brief));
 const allowed=new Set(['create_building','create_floor','create_room','create_rack','add_devices','connect_room']),refs=new Map();
 for(const action of actions){
  if(!allowed.has(action.action))throw Error('A proposta contém uma ação fora da criação do projeto.');
  const relation={create_floor:['site','sites'],create_room:['floor','floors'],create_rack:['room','rooms'],add_devices:['room','rooms'],connect_room:['room','rooms']}[action.action];
  if(relation&&refs.get(action[relation[0]])!==relation[1])throw Error('A proposta deve usar apenas elementos criados antes neste plano.');
  if(['create_building','create_room'].includes(action.action)&&(!Number.isFinite(action.width)||!Number.isFinite(action.depth)))throw Error('Faltam dimensões explícitas na proposta. Edita os requisitos.');
  if(action.action==='create_floor'&&!Number.isInteger(action.level))throw Error('Falta indicar o nível do piso.');
  if(action.ref){if(refs.has(action.ref))throw Error('Referência repetida na proposta.');refs.set(action.ref,{create_building:'sites',create_floor:'floors',create_room:'rooms',create_rack:'racks',add_devices:'devices'}[action.action]);}
 }
 return actions;
}
