import {test,expect} from '@playwright/test';
for(const width of [1280,390])test('new project requirements can be reviewed and edited without writes at '+width+'px',async({page})=>{
 const calls=[],writes=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/assistant/chat',route=>{if(route.request().method()==='POST')calls.push(1);return route.fulfill({status:404,body:'Not found'});});
 await page.setViewportSize({width,height:844});await page.goto('/editor.html');await expect(page.locator('#saveBadge')).toContainText(/Guardado|Exemplo/);const before=await(await page.request.get('/api/project')).json();
 page.on('request',r=>{if(r.url().includes('/api/project')&&['PUT','PATCH','POST','DELETE'].includes(r.method()))writes.push(r.url());});
 await page.locator('#openConfigurationChat').click();await page.getByRole('button',{name:'Configurar por mim',exact:true}).click();
 await page.locator('#configurationChatPrompt').fill('Cria um projeto do zero');await page.getByRole('button',{name:'Enviar mensagem',exact:true}).click();
 const wizard=page.getByRole('region',{name:'Planear projeto de raiz'}); // section has an accessible name
 const root=page.locator('.chat-project-planning');await expect(root).toBeVisible();
 for(const [name,value] of Object.entries({objective:'Documentar duas instalações',locations:'Sede e Armazém',floors:'Sede: 0 e 1; Armazém: 0',rooms:'Sede 0: Receção; Sede 1: Escritório; Armazém 0: Stock',equipment:'Escritório: 12 computadores, sem telefones e sem ligações',constraints:'Dimensões por medir'}))await root.locator('[name="'+name+'"]').fill(value);
 await root.getByRole('button',{name:'Preparar plano para revisão'}).click();await expect(root.locator('strong')).toBeInViewport();await expect(root).toContainText('Sede: 0 e 1; Armazém: 0');await expect(root).toContainText('sem telefones e sem ligações');await expect(root).toContainText('Por esclarecer:');
 await root.getByRole('button',{name:'Editar requisitos'}).click();await expect(root.locator('[name=locations]')).toHaveValue('Sede e Armazém');await root.locator('[name=equipment]').fill('Escritório: 10 computadores, sem ligações');await root.getByRole('button',{name:'Preparar plano para revisão'}).click();await expect(root).toContainText('10 computadores');await expect(root).not.toContainText('12 computadores');
 await root.getByRole('button',{name:'Confirmar revisão do plano'}).click();await expect(page.locator('[data-status]')).toContainText('Plano revisto');await expect(page.locator('.chat-message-assistant').last()).toContainText('Nenhum elemento foi criado');expect(await(await page.request.get('/api/project')).json()).toEqual(before);expect(writes).toEqual([]);expect(calls).toEqual([]);expect(errors).toEqual([]);await expect(root.getByRole('button',{name:'Revisão confirmada'})).toBeDisabled();await expect(root.getByRole('button',{name:'Editar requisitos'})).toBeEnabled();
 await page.locator('[data-clear]').click();await expect(root).toHaveCount(0);
 await page.locator('#configurationChatPrompt').fill('Quero um projeto de raiz');await page.getByRole('button',{name:'Enviar mensagem',exact:true}).click();await root.getByRole('button',{name:'Cancelar planeamento'}).click();await expect(root).toContainText('Planeamento cancelado');expect(writes).toEqual([]);
});
