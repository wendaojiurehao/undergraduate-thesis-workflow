// Node 22+ and a local Chromium browser. Always use a fresh, temporary profile.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {pathToFileURL} from 'node:url';
import {setTimeout as wait} from 'node:timers/promises';

const profile=fs.mkdtempSync(path.join(os.tmpdir(),'thesis-test-'));
const url=process.argv[2]||pathToFileURL(path.resolve('site/index.html')).href;
const browser=process.env.CHROME_PATH||(process.platform==='win32'?
 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'google-chrome');
const proc=spawn(browser,['--headless=new','--no-first-run','--disable-extensions','--disable-background-networking',
 '--user-data-dir='+profile,'--remote-debugging-port=0','about:blank'],{stdio:['ignore','ignore','pipe'],windowsHide:true});
let diagnostics='';
proc.stderr.on('data',chunk=>{diagnostics=(diagnostics+chunk).slice(-1200)});
const exited=once(proc,'exit');
const sockets=[];
async function until(check,description){
 for(let i=0;i<120;i++){if(await check())return;await wait(100)}
 throw Error('Timed out waiting for '+description)
}
let origin;
async function open(route){
 const target=await (await fetch(origin+'/json/new?'+encodeURIComponent(url+'#'+route),{method:'PUT'})).json();
 const ws=new WebSocket(target.webSocketDebuggerUrl);
 sockets.push(ws);
 await once(ws,'open');
 let id=0;
 const pending=new Map();
 ws.onmessage=e=>{
  const msg=JSON.parse(e.data);
  if(msg.id)pending.get(msg.id)?.(msg)
 };
 const send=async(method,params={})=>{
  const n=++id;
  const result=new Promise(resolve=>pending.set(n,resolve));
  ws.send(JSON.stringify({id:n,method,params}));
  const msg=await result;
  pending.delete(n);
  assert.ok(!msg.error,JSON.stringify(msg.error));
  return msg.result
 };
 async function run(expression){
  const res=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  assert.ok(!res.exceptionDetails,res.exceptionDetails?.exception?.description||expression);
  return res.result.value
 }
 run.send=send;
 run.ready=expr=>until(()=>run(expr),expr);
 await run.ready('!!document.querySelector(".current-project")');
 return run
}
try{
 const marker=path.join(profile,'DevToolsActivePort');
 await until(()=>{
  if(proc.exitCode!==null)throw Error('Browser exited with code '+proc.exitCode+' '+diagnostics);
  return fs.existsSync(marker)&&fs.readFileSync(marker,'utf8').includes('\n')
 },'browser');
 origin='http://127.0.0.1:'+Number(fs.readFileSync(marker,'utf8').split('\n')[0]);
 const a=await open('plan'),b=await open('skills');
 await Promise.all([a('document.querySelector("[data-task]").click()'),b('document.querySelector(".star").click()')]);
 await b.ready('state.done.includes(0)');
 await a.ready('fav.size===1');
 await b('location.hash="plan"');
 await b.ready('!!document.querySelector("[data-task]")');
 await Promise.all([a('document.querySelectorAll("[data-task]")[1].click()'),b('document.querySelectorAll("[data-task]")[2].click()')]);
 await a.ready('state.done.length===3');
 const c=await open('project');
 assert.ok(await c('state.done.join()==="0,1,2"&&fav.size===1'));
 await c(`window.confirm=()=>true;window.prompt=()=>"First";document.querySelector('[data-act=rename]').click();window.snap=backup();
 document.querySelector('[data-act=create]').click();by('newTitle').value='Second';document.querySelector('[data-act=confirmNew]').click()`);
 assert.ok(await c('!state.done.length&&!fav.size&&state.topic==="Second"'));
 await c('importBackup(new File([snap],"copy.json"))');
 assert.ok(await c('state.topic==="First"&&state.done.length===3&&fav.size===1&&projectIds().length===3'));
 await c('document.querySelector("[data-act=delete]").click()');
 assert.equal(await c('projectIds().length'),2);
 await c('showCommands([skillById.get(7),skillById.get(8)])');
 assert.ok(await c('document.querySelector("[data-act=copyCommands]").disabled'));
 await c(`const choice=document.querySelector('[data-resolve]');choice.selectedIndex=1;choice.dispatchEvent(new Event('change',{bubbles:true}))`);
 assert.equal(await c('by("commands").textContent.split("npx skills add").length'),2);
 await c('by("installer").close()');
 for(const width of [1440,375]){
  await c.send('Emulation.setDeviceMetricsOverride',{width,height:980,deviceScaleFactor:1,mobile:false});
  for(const lang of [true,false]){
   const problems=await c(`english=${lang};Object.keys(pages).filter(k=>{
    history.replaceState(null,'','#'+k);render();
    return !by('view').innerText.trim()||document.documentElement.scrollWidth>innerWidth+1
   })`);
   assert.deepEqual(problems,[],width+'px, English='+lang+' '+problems);
  }
 }
 console.log('Browser passed two-tab saves, cold reload, project management, JSON, duplicate commands and 14 pages in both languages at 2 widths.');
}finally{
 for(const ws of sockets)ws.close();
 proc.kill();
 await exited;
 fs.rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:100})
}
