import {normalizeProject,validate} from '../../public/model.js';
export const wanMetadata=(reference,role='primary',backupOf='')=>({provider:'Operador sintético',reference,service:'MPLS',role,backupOf,bandwidthMbps:1000,status:'Em serviço'});
export function wanFixture({circuits=true,count=3}={}){
 const sites=Array.from({length:count},(_,i)=>({id:i<3?'abc'[i]:'extra-'+i,name:i<3?'Local '+'ABC'[i]:'Local extra '+i,sub:'',x:(i%5)*30,z:Math.floor(i/5)*30,w:20,d:20,branch:{country:['PT','ES','FR'][i]||'DE',unit:'U'+i,city:'Cidade '+i,timezone:'Europe/Lisbon',networkDomain:'domain-'+i,contact:''}}));
 const floors=sites.map(s=>({id:'floor-'+s.id,site:s.id,name:'Piso '+s.name,level:0,elevation:0})),devices=sites.map(s=>({id:'sw-'+s.id,name:'Switch '+s.name,type:'Switch',site:s.id,floor:'floor-'+s.id,room:'',rack:'',host:'',portCount:4,units:1,u:1,x:s.x,y:.6,z:s.z,ip:'',gateway:'',vlan:0}));
 const link=(id,a,b,kind='virtual',wan)=>({id,a:'sw-'+a,b:'sw-'+b,kind,label:id,portA:kind==='virtual'?'':'Gi1/0/1',portB:kind==='virtual'?'':'Gi1/0/1',category:kind==='virtual'?'Virtual':'Cat 6',speed:kind==='virtual'?'Virtual':'1 Gbps',vlans:[],...(wan?{wan}:{})});
 const links=!circuits?[]:count>3?sites.slice(1).map((s,i)=>link('circuit-'+i,'a',s.id,'virtual',wanMetadata('CIR-'+i))):[link('main','a','b','copper',wanMetadata('MAIN-AB')),link('alternate','b','a','virtual',wanMetadata('ALT-AB','backup','main')),link('other','a','c','virtual',wanMetadata('OTHER-AC'))];
 const p=normalizeProject({version:3,name:'WAN sintética',sites,floors,rooms:[],devices,racks:[],links,nets:[],templates:[]});validate(p);return p;
}
