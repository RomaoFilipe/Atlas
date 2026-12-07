// A bounded conversational path: one new building, offices and one data centre.
// User declarations remain data; no existing project references are accepted.
const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/gabinentes/g,'gabinetes').replace(/\s+/g,' ').trim();
const numeric='(\\d+(?:[.,]\\d+)?)';
const dimension=(text,label)=>{const m=text.match(new RegExp(label+'\\s*(?:de|com|:|=)?\\s*'+numeric+'\\s*(?:x|×|por)\\s*'+numeric+'(?:\\s*m(?:etros)?)?'));return m?[Number(m[1].replace(',','.')),Number(m[2].replace(',','.'))]:null;};
export function officeBuildingRequest(messages){
 const last=messages?.at(-1);if(last?.role!=='user')return null;
 const users=messages.filter(m=>m.role==='user').map(m=>norm(m.content));
 let start=-1,match;
 for(let i=0;i<users.length;i++){
  const found=users[i].match(/^(?:faz[ -]me|cria|criar|quero) (?:um )?edificio com (\d+) gabinetes e cada gabinete com (\d+) computadores e (?:quero )?1 gabinete para (?:fazer o |o )?data cent(?:er|re) com (\d+) bastidores[.!]?$/);
  if(found){start=i;match=found;}
 }
 if(start<0)return null;
 const latest=users.at(-1);
 // A new unrelated command is never absorbed into an old creation request.
 if(start!==users.length-1&&!/^(?:tem|temos|so|apenas|1 piso|\d+ pisos?|edificio|gabinetes|gabinete|data cent|bastidores|bastidor|nome|dimensoes|medidas)/.test(latest))return null;
 const text=users.slice(start+1).join('; '),offices=Number(match[1]),computers=Number(match[2]),racks=Number(match[3]);
 const base={source:'building-project',mode:'advice',actions:[],sources:[]};
 if(offices<1||offices>8||computers<1||computers>20||offices*computers>50||racks<1||racks>4)return {...base,reply:'Este percurso aceita 1–8 gabinetes, até 20 computadores por gabinete (50 no total) e 1–4 bastidores. Divide o pedido em projetos ou etapas menores.'};
 const floors=text.match(/(?:tem(?:os)?|so|apenas)\s+(?:so\s+)?(\d+)\s+pisos?\b/)||text.match(/(?:^|; )([1-9])\s+pisos?\b/);
 const summary=offices+' gabinetes × '+computers+' computadores = '+(offices*computers)+' computadores, mais uma sala de data center com '+racks+' bastidores';
 if(!floors)return {...base,reply:'Vou preparar um edifício novo com '+summary+'. Quantos pisos terá? Ainda não alterei o projeto.'};
 if(Number(floors[1])!==1)return {...base,reply:'Registei '+floors[1]+' pisos. Este percurso automático cobre um único piso; para vários pisos precisamos de definir a distribuição das salas antes de preparar alterações. Nenhuma alteração aplicada.'};
 const building=dimension(text,'edificio'),office=dimension(text,'gabinetes?'),dc=dimension(text,'data cent(?:er|re)'),unitMatches=[...text.matchAll(/\b(\d+)\s*u\b/g)],units=unitMatches.length?Number(unitMatches.at(-1)[1]):null;
 const missing=[];if(!building)missing.push('edifício: largura × profundidade');if(!office)missing.push('cada gabinete: largura × profundidade');if(!dc)missing.push('data center: largura × profundidade');if(!units)missing.push('capacidade de cada bastidor em U');
 if(missing.length)return {...base,reply:'Registei 1 piso para o edifício novo: '+summary+'. Falta indicar '+missing.join('; ')+'. Exemplo de formato: «Edifício 30x24 m; gabinetes 8x6 m; data center 8x6 m; bastidores 42U». Usa as medidas que pretendes; não vou usar o piso existente.'};
 const name=text.match(/nome\s*(?::|=)?\s*"([^"]{1,100})"/i)?.[1]||'Edifício novo';
 const config={offices,computers,racks,building,office,dc,units,name};
 if(building.some(n=>n<4||n>50)||[...office,...dc].some(n=>n<1||n>50)||units<4||units>60)return {...base,reply:'Revê as medidas: edifício de 4–50 m por lado, salas de 1–50 m e bastidores de 4–60 U. Nenhuma alteração aplicada.'};
 return {...base,mode:'configure',reply:'Proposta para um edifício novo com 1 piso: '+summary+'. Dimensões em metros: edifício '+building.join(' × ')+', gabinetes '+office.join(' × ')+', data center '+dc.join(' × ')+'. Bastidores: '+units+' U cada. Sem cabos, IPs ou VLANs. Revê as etapas antes de aplicar.',buildingConfig:config};
}
export function officeBuildingStages(config){
 const {offices,computers,racks,building,office,dc,units,name}=config||{};
 if(!Number.isInteger(offices)||offices<1||offices>8||!Number.isInteger(computers)||computers<1||computers>20||offices*computers>50||!Number.isInteger(racks)||racks<1||racks>4||!Number.isInteger(units)||units<4||units>60||typeof name!=='string'||!name.trim()||name.length>100||![building,office,dc].every(v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&n>=1&&n<=50))||building.some(n=>n<4))throw Error('Requisitos do edifício inválidos.');
 const structure=[{action:'create_building',ref:'new_office_site',name,width:building[0],depth:building[1]},{action:'create_floor',ref:'new_office_floor',site:'new_office_site',name:'Piso 0',level:0}];
 for(let i=1;i<=offices;i++)structure.push({action:'create_room',ref:'new_office_room_'+i,floor:'new_office_floor',name:'Gabinete '+i,width:office[0],depth:office[1]});
 structure.push({action:'create_room',ref:'new_office_dc',floor:'new_office_floor',name:'Data center',width:dc[0],depth:dc[1]});
 const equipment=[];for(let i=1;i<=offices;i++)equipment.push({action:'add_devices',ref:'new_office_pc_'+i,room:'new_office_room_'+i,type:'Computador',quantity:computers,name:'G'+i+'-PC'});
 for(let i=1;i<=racks;i++)equipment.push({action:'create_rack',ref:'new_office_rack_'+i,room:'new_office_dc',name:'DC-Rack '+i,units});
 return [{label:'Estrutura: edifício, piso e salas',actions:structure},{label:'Material: computadores e bastidores',actions:equipment}];
}
