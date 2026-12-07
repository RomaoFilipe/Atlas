// Local requirements dialogue: no inference, defaults for dimensions or writes.
const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const dimensions=value=>{const m=norm(value).match(/^(?:(?:mede|medidas|dimensoes|edificio|sala)\s*[:=]?\s*)?(\d+(?:[.,]\d+)?)\s*(?:m(?:etros)?\s*)?(?:x|×|por)\s*(\d+(?:[.,]\d+)?)(?:\s*m(?:etros)?)?[.!]?$/);return m?[Number(m[1].replace(',','.')),Number(m[2].replace(',','.'))]:null;};
const count=value=>{const t=norm(value).replace(/[.!]$/,'');const words={zero:0,um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6};const m=t.match(/^(?:(?:tem|quero|so|apenas)\s+)*(\d+|zero|um|uma|dois|duas|tres|quatro|cinco|seis)(?:\s+(?:pisos?|salas?|postos?(?: de trabalho)?))?$/);return m?(Object.hasOwn(words,m[1])?words[m[1]]:Number(m[1])):null;};
const name=value=>{const t=String(value).trim().replace(/^(?:nome|chamad[oa])\s*[:=]?\s*/i,'').replace(/[.!]$/,'').replace(/^["“]|["”]$/g,'');return t.length&&t.length<=100&&!/[\r\n]/.test(t)?t:null;};
export function constructionStart(value){
 const t=norm(value).replace(/[.!]$/,'').replace('postos de trabalhos','postos de trabalho');
 if(/chamado/.test(t)&&/\b(?:com|sem|pisos?|salas?|computadores|postos)\b/.test(t.split('chamado')[1]))return null;
 if(/^(?:cria|criar|quero criar|faz[ -]me|adiciona) (?:um )?edificio(?: chamado [^;]+)?$/.test(t))return 'building';
 if(/^(?:cria|criar|quero criar|adiciona) (?:uma )?sala(?: no piso atual)?$/.test(t))return 'room';
 if(/^(?:cria|criar|quero criar|adiciona|adicionar) (?:os |uns )?postos de trabalho(?: na sala atual)?$/.test(t))return 'workstations';
 return null;
}
export function createConstructionSession(){
 let state=null;
 const ask=reply=>({reply,source:'construction',mode:'advice',actions:[],sources:[]});
 const currentFloor=()=>state.floors[state.floorIndex];
 const currentRoom=()=>state.rooms.at(-1);
 function roomCountQuestion(){return 'Quantas salas queres no '+currentFloor().name+'? Podes indicar 0. Ainda não apliquei alterações.';}
 function roomNameQuestion(){return 'Qual é o nome da sala '+(state.roomIndex+1)+' do '+currentFloor().name+'?';}
 function floorReady(){state.floorIndex++;if(state.floorIndex<state.floors.length){state.phase='room-count';return ask(roomCountQuestion());}return finish();}
 function afterRoom(){state.roomIndex++;if(state.roomIndex<state.roomCount){state.phase='room-name';return ask(roomNameQuestion());}return floorReady();}
 function finish(){
 const actions=[];
 if(state.kind==='building'){actions.push({action:'create_building',ref:'new_construction_site',name:state.name,width:state.size[0],depth:state.size[1]});for(const f of state.floors)actions.push({action:'create_floor',ref:f.ref,site:'new_construction_site',name:f.name,level:f.level});}
 for(const r of state.rooms){if(r.create)actions.push({action:'create_room',ref:r.ref,floor:r.floor,name:r.name,width:r.size[0],depth:r.size[1]});if(r.posts)actions.push({action:'add_devices',ref:'new_construction_posts_'+r.index,room:r.ref,type:'Posto de trabalho',quantity:r.posts,name:'Posto-'+(r.index+1)});}
 const stages=[];for(let i=0;i<actions.length;i+=12)stages.push({label:'Etapa '+(stages.length+1)+' · '+Math.min(12,actions.length-i)+' ações',actions:actions.slice(i,i+12)});
 if(!actions.length){state=null;return ask('Não foram pedidos elementos novos. Nenhuma alteração aplicada.');}
 state.phase='review';const summary=(state.kind==='building'?'Edifício «'+state.name+'»: '+state.size.join(' × ')+' m; '+state.floors.length+' piso(s); ':'')+state.rooms.filter(r=>r.create).length+' sala(s) nova(s); '+state.rooms.reduce((n,r)=>n+r.posts,0)+' posto(s) de trabalho.';
 return state.proposal={...ask('Proposta: '+summary+' Revê as medidas e os destinos antes de aplicar. Não acrescento computadores genéricos, tomadas, cabos ou redes.'),mode:'configure',construction:{stages,targets:state.targets,summary,details:state.rooms.map(r=>r.name+(r.create?' · '+r.size.join(' × ')+' m':' · sala existente')+' · '+r.posts+' postos')}};
 }
 function start(kind,prompt,snapshot){
 state={kind,phase:'building-size',name:null,size:null,floors:[],rooms:[],floorIndex:0,roomIndex:0,targets:[],totalPosts:0};
 if(kind==='building'){const m=String(prompt).match(/chamado\s+(.+?)[.!]?$/i);if(m)state.name=name(m[1]);return ask('Quais são a largura e a profundidade do edifício, em metros? Exemplo de formato: 30 × 20. Usa as medidas que pretendes (4–50 m por lado).');}
 const room=kind==='workstations',ref=room?snapshot?.context?.currentRoom:snapshot?.context?.currentFloor,target=snapshot?.refs?.get(ref),type=room?'rooms':'floors',item=snapshot?.project?.[type]?.find(x=>x.id===target?.id);
 if(!item){state=null;return ask(room?'Seleciona a sala de destino no Atlas e pede novamente para criar postos de trabalho.':'Seleciona o piso de destino no Atlas e pede novamente para criar uma sala.');}
 const token=room?'room_construction_target':'floor_construction_target';state.targets=[[token,{type,id:item.id}]];state.targetName=item.name;state.phase='confirm-target';state.targetToken=token;
 return ask('Queres '+(room?'adicionar postos à sala':'criar uma sala no piso')+' «'+item.name+'»? Responde sim ou cancelar.');
 }
 return {
 reset(){state=null;},
 complete(){state=null;},
 retry(){if(!state)return;state.recovery=true;if(state.kind==='building')state.phase='building-size';else if(state.kind==='room')state.phase='room-size';else {state.totalPosts=0;state.rooms[0].posts=0;state.phase='posts';}},
 respond(prompt,snapshot){
 const kind=constructionStart(prompt);if(kind)return start(kind,prompt,snapshot);
 if(!state)return null;
 const t=norm(prompt);
 if(/^(?:cancela|cancelar|esquece|parar|para|mudar de assunto)[.!]?$/.test(t)){state=null;return ask('Pedido de criação cancelado. Nenhuma alteração aplicada.');}
 if(state.phase==='review')return prompt===state.lastInput||/^(?:preparar|continuar|continua)[.!]?$/.test(t)?state.proposal:null;
 state.lastInput=prompt;
 if(state.phase==='building-size'){const size=dimensions(prompt);if(!size||size.some(n=>n<4||n>50))return ask('Indica a largura × profundidade do edifício entre 4 e 50 m por lado, por exemplo 30x20.');state.size=size;if(state.recovery){state.recovery=false;return finish();}state.phase=state.name?'floors':'building-name';return ask(state.name?'Quantos pisos queres? Indica 0–5; vou numerá-los de Piso 0 em diante. Um edifício pode ficar sem pisos.':'Qual é o nome do edifício?');}
 if(state.phase==='building-name'){const n=name(prompt);if(!n)return ask('Indica um nome de edifício com 1–100 caracteres.');state.name=n;state.phase='floors';return ask('Quantos pisos queres? Indica 0–5; vou numerá-los de Piso 0 em diante. Podes indicar 0 para deixar apenas o edifício.');}
 if(state.phase==='floors'){const n=count(prompt);if(n===null||n<0||n>5)return ask('Indica o número de pisos entre 0 e 5.');state.floors=Array.from({length:n},(_,i)=>({ref:'new_construction_floor_'+i,name:'Piso '+i,level:i}));if(!n)return finish();state.phase='room-count';return ask(roomCountQuestion());}
 if(state.phase==='confirm-target'){
 if(!/^sim[.!]?$/.test(t))return ask('Responde sim para usar «'+state.targetName+'» ou cancelar para escolher outro destino.');
 if(state.kind==='room'){state.floors=[{ref:state.targetToken,name:state.targetName}];state.roomCount=1;state.phase='room-name';return ask(roomNameQuestion());}
 state.rooms=[{index:0,ref:state.targetToken,name:state.targetName,create:false,posts:0}];state.phase='posts';return ask('Quantos postos de trabalho queres adicionar à sala «'+state.targetName+'»? Indica 0–20.');
 }
 if(state.phase==='room-count'){const n=count(prompt);if(n===null||n<0||n>20||state.rooms.length+n>20)return ask('Indica 0–20 salas, até 20 no total deste percurso.');state.roomCount=n;state.roomIndex=0;if(!n)return floorReady();state.phase='room-name';return ask(roomNameQuestion());}
 if(state.phase==='room-name'){const n=name(prompt);if(!n)return ask('Indica um nome de sala com 1–100 caracteres.');if(state.rooms.some(r=>r.floor===currentFloor().ref&&norm(r.name)===norm(n)))return ask('Já indicaste esse nome neste piso. Escolhe outro nome para a sala.');state.rooms.push({index:state.rooms.length,ref:'new_construction_room_'+state.rooms.length,name:n,floor:currentFloor().ref,create:true,posts:0});state.phase='room-size';return ask('Quais são a largura e a profundidade da sala «'+n+'», em metros? Usa largura × profundidade (1–50 m por lado).');}
 if(state.phase==='room-size'){const size=dimensions(prompt);if(!size||size.some(n=>n<1||n>50))return ask('Indica medidas de sala entre 1 e 50 m por lado, no formato 8x6.');if(state.size&&(size[0]>state.size[0]||size[1]>state.size[1]))return ask('A sala ultrapassa as medidas do edifício. Indica medidas que caibam no edifício '+state.size.join(' × ')+' m.');currentRoom().size=size;if(state.recovery){state.recovery=false;return finish();}state.phase='posts';return ask('Quantos postos de trabalho queres na sala «'+currentRoom().name+'»? Indica 0–20; 0 deixa a sala vazia.');}
 if(state.phase==='posts'){const n=count(prompt);if(n===null||n<0||n>20||state.totalPosts+n>50)return ask('Indica 0–20 postos nesta sala, até 50 no total do pedido.');currentRoom().posts=n;state.totalPosts+=n;if(state.kind==='workstations')return finish();return afterRoom();}
 return null;
 }
 };
}
