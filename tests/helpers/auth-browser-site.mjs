import {test as base,expect} from '@playwright/test';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
export {expect};
export const test=base.extend({authSite:async({},use)=>{
 const directory=await mkdtemp(join(tmpdir(),'atlas-learning-accounts-')),origin='http://127.0.0.1:31485';let child;
 const stop=async()=>{if(!child||child.exitCode!==null||child.signalCode!==null)return;const exited=new Promise(resolve=>child.once('exit',resolve));child.kill('SIGTERM');await exited;};
 const start=async()=>{child=spawn(process.execPath,['scripts/start.mjs'],{env:{...process.env,PORT:'31485',ATLAS_HOST:'127.0.0.1',ATLAS_DATA_DIR:directory},stdio:['ignore','pipe','pipe']});await new Promise((resolve,reject)=>{let output='';const timeout=setTimeout(()=>reject(Error('Servidor temporário não iniciou: '+output.slice(-1000))),20000);child.stderr.on('data',chunk=>{output=(output+chunk).slice(-2000);});child.stdout.on('data',chunk=>{if(String(chunk).includes('Atlas pronto:')){clearTimeout(timeout);resolve();}});child.once('error',error=>{clearTimeout(timeout);reject(error);});child.once('exit',code=>{clearTimeout(timeout);reject(Error('Servidor temporário terminou: '+code));});});};
 try{await start();await use({directory,origin,restart:async()=>{await stop();await start();}});}finally{await stop();await rm(directory,{recursive:true,force:true});}
}});
export async function signIn(page,origin,username,password){await page.goto(origin+'/login');await page.getByLabel('Email ou utilizador',{exact:true}).fill(username);await page.getByLabel('Palavra-passe',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar no Atlas',exact:true}).click();await expect(page).toHaveURL(origin+'/editor.html');}
