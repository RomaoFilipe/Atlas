import {test,expect} from '@playwright/test';
import {makeExample} from '../../public/examples.js';
import {normalizeProject} from '../../public/model.js';
import {labelURL} from '../../public/asset-labels.js';
const origin='http://127.0.0.1:31482';
async function seed(page,p){const {revision}=await(await page.request.get('/api/project')).json();expect((await page.request.put('/api/project',{headers:{Origin:origin},data:{revision,project:p}})).ok()).toBe(true);}
test.afterEach(async({page})=>seed(page,makeExample('connections')));
test('generated QR and legacy root QR open the bound equipment record without changing data',async({page})=>{
 const project=normalizeProject(makeExample('connections'));project.labelNamespace='qr-reading-test';await seed(page,project);const device=project.devices.find(d=>d.name==='POSTO-01'),before=await(await page.request.get('/api/project')).json();
 for(const url of [labelURL(project,device,origin+'/'),origin+'/?atlasProject=qr-reading-test&equipment='+device.id]){await page.goto(url);await expect(page).toHaveURL(/\/editor\.html\?/);await expect(page.locator('#equipmentRecord')).toBeVisible();await expect(page.locator('#recordTitle')).toHaveText('POSTO-01');expect(await(await page.request.get('/api/project')).json()).toEqual(before);}
});
