import {test,expect} from '@playwright/test';
for(const width of [1280,390])test('project answers stay local, read-only and navigable at '+width+'px',async({page})=>{
 const writes=[],modelCalls=[],errors=[];
 page.on('request',r=>{if(r.url().endsWith('/api/project')&&['PUT','PATCH'].includes(r.method()))writes.push(r);if(r.url().endsWith('/api/assistant/chat')&&r.method()==='POST')modelCalls.push(r);});page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/assistant/chat',route=>route.fulfill({status:404,body:'Not found'}));
 await page.setViewportSize({width,height:844});await page.goto('/editor.html');await expect(page.locator('#saveBadge')).toContainText(/Guardado|Exemplo/);await page.locator('#openConfigurationChat').click();
 await page.getByRole('button',{name:'Configurar por mim',exact:true}).click();
 const ask=async prompt=>{await page.locator('#configurationChatPrompt').fill(prompt);await page.getByRole('button',{name:'Enviar mensagem',exact:true}).click();await expect(page.locator('[data-status]')).toContainText('Consulta local');};
 await ask('Quantos switches existem?');await expect(page.locator('.chat-message-assistant').last()).toContainText('switches registado(s)');
 await ask('Onde está POSTO-01?');const button=page.locator('.chat-project-targets').last().getByRole('button',{name:'Abrir POSTO-01',exact:true});await expect(button).toBeVisible();await button.click();
 await ask('Resume o equipamento selecionado');await expect(page.locator('.chat-message-assistant').last()).toContainText('POSTO-01');await expect(page.locator('.chat-message-assistant').last()).toContainText('não confirmam o funcionamento real');
 expect(modelCalls).toHaveLength(0);expect(writes).toHaveLength(0);expect(errors).toEqual([]);
});
test('hosted chat explains when the model endpoint is unavailable',async({page})=>{
 await page.route('**/api/assistant/chat',route=>route.fulfill({status:404,body:'Not found'}));await page.goto('/editor.html');await expect(page.locator('#saveBadge')).toContainText(/Guardado|Exemplo/);await page.locator('#openConfigurationChat').click();await page.locator('#configurationChatPrompt').fill('Ajuda-me a planear uma infraestrutura para um novo armazém.');await page.getByRole('button',{name:'Enviar mensagem',exact:true}).click();await expect(page.locator('[data-status]')).toContainText('O modelo de IA não está ligado nesta instalação');await expect(page.locator('[data-status]')).not.toContainText('JSON');
});

test('hosted support keeps the topic and offers message recovery on failure',async({page})=>{
 await page.route('**/api/assistant/chat',route=>route.fulfill({status:404,body:'Not found'}));await page.goto('/editor.html');await expect(page.locator('#saveBadge')).toContainText(/Guardado|Exemplo/);await page.locator('#openConfigurationChat').click();
 await expect(page.locator('[data-connection]')).toContainText('Ajuda local disponível');
 const ask=async text=>{await page.locator('#configurationChatPrompt').fill(text);await page.getByRole('button',{name:'Enviar mensagem',exact:true}).click();};
 await ask('Como importar CSV inventário?');await expect(page.locator('.chat-message-assistant').last()).toContainText('Importar');
 await ask('Não encontro esse botão.');await expect(page.locator('.chat-message-assistant').last()).toContainText('Em que página');await expect(page.locator('.chat-message-assistant').last()).toContainText('Importar');
 await ask('Ajuda-me a planear uma infraestrutura para um novo armazém.');await expect(page.locator('[data-retry]')).toBeVisible();await page.locator('#configurationChatPrompt').fill('');await page.locator('[data-retry]').click();await expect(page.locator('#configurationChatPrompt')).toHaveValue('Ajuda-me a planear uma infraestrutura para um novo armazém.');
});

test('a pending model request can be cancelled while preserving a draft',async({page})=>{
 await page.route('**/api/assistant/chat',async route=>{if(route.request().method()==='GET')return route.fulfill({json:{models:['local']}});await new Promise(resolve=>setTimeout(resolve,3000));await route.fulfill({json:{reply:'Resposta tardia.'}}).catch(()=>{});});
 await page.goto('/editor.html');await expect(page.locator('#saveBadge')).toContainText(/Guardado|Exemplo/);await page.locator('#openConfigurationChat').click();await expect(page.locator('[data-connection]')).toContainText('IA ligada');await page.locator('#configurationChatPrompt').fill('Ajuda-me a planear uma infraestrutura para um armazém.');await page.getByRole('button',{name:'Enviar mensagem',exact:true}).click();await expect(page.locator('[data-stop]')).toBeVisible();await page.locator('#configurationChatPrompt').fill('Rascunho seguinte');await page.locator('[data-stop]').click();await expect(page.locator('[data-status]')).toContainText('Pedido cancelado');await expect(page.locator('#configurationChatPrompt')).toHaveValue('Rascunho seguinte');await expect(page.getByRole('button',{name:'Enviar mensagem',exact:true})).toBeEnabled();
});
