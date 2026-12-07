import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createAuth} from '../scripts/auth.mjs';
import {accountStore,passwordRecord} from '../scripts/accounts.mjs';

test('recreating local authentication invalidates sessions but preserves accounts and permits login again',async()=>{
 const directory=await mkdtemp(join(tmpdir(),'atlas-auth-support-')),password='synthetic-local-password-2026';
 try{
  const store=accountStore(directory);store.write([{username:'technical-test',organization:'default',role:'admin',password:passwordRecord(password)}]);const before=store.read();let authenticate=createAuth(directory);
  const server=http.createServer(async(req,res)=>{try{const access=await authenticate(req,res,new URL(req.url,'http://localhost'));if(access){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(access));}}catch(error){res.writeHead(500);res.end(error.message);}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;
  const login=()=>fetch(base+'/login',{method:'POST',redirect:'manual',body:new URLSearchParams({username:'technical-test',password})});
  try{let response=await login();assert.equal(response.status,303);const cookie=response.headers.get('set-cookie').split(';')[0];assert.equal((await fetch(base+'/api/session',{headers:{Cookie:cookie}})).status,200);
   authenticate=createAuth(directory);assert.equal((await fetch(base+'/api/session',{headers:{Cookie:cookie}})).status,401);assert.deepEqual(store.read(),before);
   response=await login();assert.equal(response.status,303);const newCookie=response.headers.get('set-cookie').split(';')[0];assert.notEqual(newCookie,cookie);assert.equal((await(await fetch(base+'/api/session',{headers:{Cookie:newCookie}})).json()).owner,'atlas-local');
  }finally{await new Promise(resolve=>server.close(resolve));}
 }finally{await rm(directory,{recursive:true,force:true});}
});
