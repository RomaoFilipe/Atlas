import {test,expect} from '@playwright/test';
import {normalizeProject} from '../../public/model.js';
import {makeExample} from '../../public/examples.js';
import {customerFixture} from '../helpers/product-fixture.mjs';
const origin='http://127.0.0.1:31482';
const empty=()=>normalizeProject({version:3,name:'Ensino sintético',sites:[],floors:[],rooms:[],racks:[],devices:[],links:[],nets:[],templates:[]});
async function state(page){return (await page.request.get('/api/project')).json();}
async function seed(page,project){const {revision}=await state(page);expect((await page.request.put('/api/project',{headers:{Origin:origin},data:{revision,project}})).ok()).toBe(true);}
async function importTable(page,text,{mode='add',room='rlis'}={}){
 await page.locator('#importSource').fill(text);await page.locator('#mapImport').click();await page.locator('#importRoom').selectOption(room);await page.locator('#importMode').selectOption(mode);await page.locator('#reviewImport').click();await expect(page.locator('#correctionPanel')).toBeVisible();
}
async function preview(page){await page.locator('#previewImport').click();await expect(page.locator('#importProposal')).toBeVisible();}
const table='Nome;Tipo;Serie\nPC de ensino;Computador;ENSINO-01';
test.afterEach(async({page})=>seed(page,normalizeProject(makeExample('connections'))));

for(const width of [1280,390])test('create spaces, recover validation errors and import reviewed equipment at '+width+'px',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await seed(page,empty());await page.setViewportSize({width,height:900});await page.goto('/editor.html');await expect(page.locator('#editorEmptyState')).toBeVisible();await page.locator('[data-empty-building]').click();
 await page.locator('[name=buildingName]').fill('Edifício de ensino');await page.locator('[name=floorCount]').selectOption('2');await page.locator('[name=floorName0]').fill('Principal');await page.locator('[name=floorRooms0]').fill('Sala de apoio\nSala técnica');await page.locator('[name=floorName1]').fill('Principal');
 await page.getByRole('button',{name:'Criar edifício e abrir',exact:true}).click();await expect(page.locator('#featureError')).toContainText('pisos devem ter nomes diferentes');expect((await state(page)).project.sites).toHaveLength(0);
 await page.locator('[name=floorName1]').fill('Reserva');await page.locator('[name=floorCount]').selectOption('1');await page.locator('[name=floorCount]').selectOption('2');await expect(page.locator('[name=floorName1]')).toHaveValue('Reserva');await expect(page.locator('[name=floorRooms0]')).toHaveValue('Sala de apoio\nSala técnica');
 await expect(page.locator('[data-building-summary]')).toContainText('2 piso(s) · 2 sala(s)');await page.getByRole('button',{name:'Criar edifício e abrir',exact:true}).click();await expect(page.locator('#featureDialog')).not.toBeVisible();await expect(page.locator('#saveBadge')).toContainText('Guardado');
 let saved=await state(page);expect(saved.project.sites).toHaveLength(1);expect(saved.project.floors).toHaveLength(2);expect(saved.project.rooms).toHaveLength(2);expect(saved.project.rooms.some(r=>r.floor===saved.project.floors.find(f=>f.name==='Reserva').id)).toBe(false);expect(saved.project.devices).toHaveLength(0);expect(saved.project.links).toHaveLength(0);
 const room=saved.project.rooms.find(r=>r.name==='Sala de apoio').id;await page.reload();await expect(page.locator('#spaceTree')).toContainText('Edifício de ensino');
 await page.goto('/guided-import.html');await importTable(page,'Nome;Tipo;IP\nPC apoio;Computador;999.1.0.1\nImpressora apoio;Impressora;192.0.2.21',{room});await page.locator('#previewImport').click();await expect(page.locator('#importErrors')).toContainText('Linha');await expect(page.locator('#importProposal')).toBeHidden();expect((await state(page)).project.devices).toHaveLength(0);
 await page.locator('[data-row="0"][data-field=ip]').fill('192.0.2.20');await preview(page);await expect(page.locator('#importSummary')).toContainText('2 novo');expect((await state(page)).project.devices).toHaveLength(0);
 await page.locator('#applyImport').click();await expect(page.locator('#productStatus')).toContainText('Importação guardada');saved=await state(page);expect(saved.project.devices).toHaveLength(2);expect(saved.project.devices.every(d=>d.room===room)).toBe(true);expect(saved.project.devices.map(d=>d.ip).sort()).toEqual(['192.0.2.20','192.0.2.21']);expect(saved.project.links).toHaveLength(0);
 await page.reload();expect((await state(page)).project.devices).toHaveLength(2);expect(errors).toEqual([]);
});

test('sync import preserves absent columns and clears explicitly empty fields without duplicating equipment',async({page})=>{
 const project=customerFixture();project.devices[0].record.serial='SER-LIS';await seed(page,project);await page.goto('/guided-import.html');
 await importTable(page,'Nome;Tipo;Serie;Modelo\nPC Lisboa;Computador;SER-LIS;Modelo de ensino',{mode:'sync'});await preview(page);expect((await state(page)).project.devices[0].model||'').toBe('');await expect(page.locator('#importSummary')).toContainText('1 alterado');await page.locator('#applyImport').click();await expect(page.locator('#productStatus')).toContainText('Importação guardada');
 let saved=(await state(page)).project;expect(saved.devices).toHaveLength(2);expect(saved.devices[0].record.owner).toBe('Equipa TI');expect(saved.devices[0].ip).toBe('10.1.0.10');expect(saved.devices[0].model).toBe('Modelo de ensino');
 await importTable(page,'ID;Nome;Tipo;Responsavel\npc-lis;PC Lisboa;Computador;',{mode:'sync'});await preview(page);expect((await state(page)).project.devices[0].record.owner).toBe('Equipa TI');await page.locator('#applyImport').click();await expect(page.locator('#productStatus')).toContainText('Importação guardada');saved=(await state(page)).project;expect(saved.devices).toHaveLength(2);expect(saved.devices[0].record.owner).toBe('');expect(saved.devices[0].record.serial).toBe('SER-LIS');expect(saved.devices[0].model).toBe('Modelo de ensino');expect(saved.devices[1]).toEqual(project.devices[1]);
});

test('a conflicting import preserves edited rows and must be reviewed again before saving',async({page})=>{
 await seed(page,customerFixture());await page.goto('/guided-import.html');await importTable(page,table);await preview(page);
 const remote=await state(page);remote.project.name='Alteração de outra sessão';expect((await page.request.put('/api/project',{headers:{Origin:origin},data:remote})).ok()).toBe(true);
 await page.locator('#applyImport').click();await expect(page.locator('#productStatus')).toContainText('O projeto mudou');expect((await state(page)).project.devices).toHaveLength(2);await expect(page.locator('[data-row="0"][data-field=nome]')).toHaveValue('PC de ensino');await expect(page.locator('#importProposal')).toBeHidden();
 await preview(page);await page.locator('#applyImport').click();await expect(page.locator('#productStatus')).toContainText('Importação guardada');const saved=(await state(page)).project;expect(saved.name).toBe('Alteração de outra sessão');expect(saved.devices.filter(d=>d.name==='PC de ensino')).toHaveLength(1);
});

test('selecting another CSV invalidates every stage of the previous proposal',async({page})=>{
 await seed(page,customerFixture());await page.goto('/guided-import.html');await importTable(page,table);await preview(page);
 await page.locator('#importFile').setInputFiles({name:'novo.csv',mimeType:'text/csv',buffer:Buffer.from('Nome;Tipo;Serie\nNovo CSV;Computador;ENSINO-02')});await expect(page.locator('#importSource')).toHaveValue(/Novo CSV/);await expect(page.locator('#mappingPanel')).toBeHidden();await expect(page.locator('#correctionPanel')).toBeHidden();await expect(page.locator('#importProposal')).toBeHidden();
 await page.locator('#mapImport').click();await page.locator('#importRoom').selectOption('rlis');await page.locator('#reviewImport').click();await preview(page);await page.locator('#applyImport').click();await expect(page.locator('#productStatus')).toContainText('Importação guardada');const saved=(await state(page)).project;expect(saved.devices.some(d=>d.name==='PC de ensino')).toBe(false);expect(saved.devices.some(d=>d.name==='Novo CSV')).toBe(true);
});

test('an oversized CSV cannot leave the previous proposal available to apply',async({page})=>{
 await seed(page,customerFixture());await page.goto('/guided-import.html');await importTable(page,table);await preview(page);
 await page.locator('#importFile').setInputFiles({name:'grande.csv',mimeType:'text/csv',buffer:Buffer.alloc(100001,65)});await expect(page.locator('#productStatus')).toContainText('100 KB');await expect(page.locator('#importProposal')).toBeHidden();await expect(page.locator('#correctionPanel')).toBeHidden();expect((await state(page)).project.devices).toHaveLength(2);
 await importTable(page,table);await preview(page);await page.locator('#applyImport').click();await expect(page.locator('#productStatus')).toContainText('Importação guardada');expect((await state(page)).project.devices).toHaveLength(3);
});

test('import without a destination room explains the prerequisite and does not write',async({page})=>{
 await seed(page,empty());const before=await state(page);await page.goto('/guided-import.html');await expect(page.locator('#productStatus')).toContainText('Crie primeiro uma sala');expect(await state(page)).toEqual(before);
});

test('a slower file read cannot replace the newer CSV selected by the user',async({page})=>{
 await page.addInitScript(()=>{const original=File.prototype.text;File.prototype.text=async function(){const value=await original.call(this);if(this.name!=='lento.csv')return value;return new Promise(resolve=>{window.releaseSlowImport=()=>resolve(value);});};});
 await seed(page,customerFixture());await page.goto('/guided-import.html');
 await page.locator('#importFile').setInputFiles({name:'lento.csv',mimeType:'text/csv',buffer:Buffer.from('Nome;Tipo\nFicheiro antigo;Computador')});await page.waitForFunction(()=>typeof window.releaseSlowImport==='function');
 await page.locator('#importFile').setInputFiles({name:'atual.csv',mimeType:'text/csv',buffer:Buffer.from('Nome;Tipo\nFicheiro atual;Computador')});await expect(page.locator('#importSource')).toHaveValue(/Ficheiro atual/);
 await page.evaluate(async()=>{window.releaseSlowImport();await new Promise(resolve=>requestAnimationFrame(resolve));});await expect(page.locator('#importSource')).toHaveValue(/Ficheiro atual/);expect((await state(page)).project.devices).toHaveLength(2);
});
