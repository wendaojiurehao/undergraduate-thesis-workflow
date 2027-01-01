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
const offline=url.startsWith('file:');
const browser=process.env.CHROME_PATH||(process.platform==='win32'?
 (['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync)||'msedge.exe')
 :process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'google-chrome');
const proc=spawn(browser,['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-gpu',
 '--no-first-run','--disable-extensions','--disable-background-networking',
 '--user-data-dir='+profile,'--remote-debugging-port=0','about:blank'],{stdio:['ignore','ignore','pipe'],windowsHide:true});
let diagnostics='';
proc.stderr.on('data',chunk=>{diagnostics=(diagnostics+chunk).slice(-1200)});
// 'close' also waits for the browser's stderr pipe to close.
const closed=new Promise(resolve=>proc.once('close',resolve));
let launchError;
proc.once('error',error=>{launchError=error});
const sockets=[];
async function until(check,description){
 for(let i=0;i<120;i++){if(await check())return;await wait(100)}
 throw Error('Timed out waiting for '+description)
}
let origin;
async function open(route){
 const target=await (await fetch(origin+'/json/new?about:blank',{method:'PUT'})).json();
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
 if(offline){
  await send('Network.enable');
  await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
 }
 const navigation=await send('Page.navigate',{url:url+'#'+route});
 assert.ok(!navigation.errorText,navigation.errorText);
 await until(async()=>await run('document.readyState==="complete" && location.href!=="about:blank"'),'load');
 await run.ready('!!document.querySelector(".current-project")');
 if(offline){
  assert.equal(await run('navigator.onLine'),false);
  assert.ok(await run(`getComputedStyle(document.body).getPropertyValue('--sea').trim()!==''`));
  assert.ok(await run('DB.skills.length===100&&Object.keys(DB.roles).length===19&&Object.keys(DB.templates).length===11'));
  assert.ok(await run('archive(projectFiles()).size>0'));
 }
 return run
}
try{
 const marker=path.join(profile,'DevToolsActivePort');
 await until(()=>{
  if(launchError)throw launchError;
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
 // Exercise the real offline download path in the disposable browser profile.
 const downloads=fs.mkdtempSync(path.join(profile,'word-'));
 await c.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads});
 for(const kind of ['plan','proposal','feedback','defense']){
  const file=path.join(downloads,`thesis-${kind}.docx`);
  assert.ok(await c(`(()=>{
   const button=document.querySelector('[data-act=wordExport][data-val="${kind}"]');
   if(!button?.offsetWidth||!button.textContent.trim())return false;
   button.click();return true
  })()`),kind+' download button');
  await until(()=>fs.existsSync(file)&&fs.statSync(file).size>0,kind+' Word download');
  const data=fs.readFileSync(file);
  assert.equal(data.readUInt32LE(0),0x04034b50);
  assert.ok(data.includes(Buffer.from('word/document.xml')));
 }
 await c.send('Browser.setDownloadBehavior',{behavior:'default'});
 assert.ok(await c(`(()=>{
  const original=DB.templates['开题提纲.md'],save=download;
  let downloaded=false;
  try{
   download=()=>{downloaded=true};
   DB.templates['开题提纲.md']=original.replace('2. **','1. **');
   document.querySelector('[data-act=wordExport][data-val=proposal]').click();
   return !downloaded&&!by('toast').hidden&&by('toast').textContent.includes('模板')
  }finally{DB.templates['开题提纲.md']=original;download=save}
 })()`),'Do not download a proposal with mismatched template numbering');
 await c(`window.confirm=()=>true;window.prompt=()=>"First";document.querySelector('[data-act=rename]').click();window.snap=backup();
 document.querySelector('[data-act=create]').click();by('newTitle').value='Second';document.querySelector('[data-act=confirmNew]').click()`);
 assert.ok(await c('!state.done.length&&!fav.size&&state.topic==="Second"'));
 // Exercise the actual selector and verify the serialized data, not just the menu.
 await c(`window.switchThesis=name=>{
  const sel=by('projectId');
  sel.value=[...sel.options].find(o=>o.textContent.endsWith(name)).value;
  sel.dispatchEvent(new Event('change',{bubbles:true}))
 }`);
 for(const topic of ['First','Second']){
  await c('switchThesis("'+topic+'")');
  assert.equal(await c('JSON.parse(backup()).project.topic'),topic);
  assert.ok(await c('projectIds().includes(active)&&by("topic").value===state.topic'));
 }
 // A has the first project. Creating a second one in C must not redirect A on reload.
 await a.ready('state.topic==="First"');
 await a.send('Emulation.setDeviceMetricsOverride',{width:375,height:812,deviceScaleFactor:1,mobile:true});
 await a(`by('newTask').value='Pending example';by('newTask').dispatchEvent(new Event('input',{bubbles:true}));
  document.querySelector('[data-task="4"]').click();
  by('date').value='2027-03-16';by('date').dispatchEvent(new Event('change',{bubbles:true}));
  document.querySelector('[data-act=lang]').click();window.priorPage=true`);
 assert.ok(await a('by("newTask").value==="Pending example"&&!planText().includes("Pending example")'));
 await a.send('Page.bringToFront');
 for(const invalid of ['0500-01-01','9999-01-01']){
  assert.ok(await a(`(()=>{
   const date=by('date'),plan=planText(),word=JSON.stringify(wordBlocks('plan'));
   date.focus();date.value='${invalid}';date.dispatchEvent(new Event('change',{bubbles:true}));
   if(date.value!=='${invalid}')throw Error('Premature date reset');
   date.blur();
   return date.value==='2027-03-16'&&state.date===date.value&&planText()===plan&&
    JSON.stringify(wordBlocks('plan'))===word&&!by('toast').hidden&&by('toast').textContent.includes(date.max)
  })()`),'Invalid defense date should revert on blur without changing either export');
 }
 await c.send('Page.bringToFront');
 await a.send('Page.reload',{ignoreCache:true});
 await until(async()=>{try{return await a('!window.priorPage && !!document.getElementById("newTask")')}catch{return false}},'tab reload');
 assert.ok(await a('state.topic==="First"&&state.done.includes(4)&&by("newTask").value==="Pending example"'));
 assert.ok(await a('document.querySelector(".current-project").innerText.includes("First")&&planText().includes("First")'));
 await a('document.querySelector("[data-act=add]").click()');
 assert.ok(await a('by("newTask").value===""&&state.tasks[0]==="Pending example"'));
 assert.ok(await c('state.topic==="Second"&&!state.tasks.length&&!state.done.length'));
 await c(`const old=JSON.parse(snap);old.version=2;delete old.project.teamBasis;old.project.favorites.push("999");old.project.team.push("retired");
  window.confirm=msg=>{window.preview=msg;return false}`);
 await c('importBackup(new File([JSON.stringify(old)],"legacy.json"))');
 assert.ok(await c('preview.includes("retired")&&preview.includes("999")&&projectIds().length===2'));
 await c('window.confirm=()=>true;importBackup(new File([JSON.stringify(old)],"legacy.json"))');
 assert.ok(await c('state.topic.startsWith("First（副本")&&state.done.length===3&&fav.size===1&&projectIds().length===3'));
 await c('document.querySelector("[data-act=delete]").click()');
 assert.equal(await c('projectIds().length'),2);
 await c('switchThesis("Second")');
 await c('showCommands([skillById.get(7),skillById.get(8)])');
 assert.ok(await c('document.querySelector("[data-act=copyCommands]").disabled'));
 assert.ok(await c('document.querySelectorAll("#client").length===1 && by("installer").getAttribute("aria-labelledby")==="installTitle"'));
 await c(`const choice=document.querySelector('[data-resolve]');choice.selectedIndex=1;choice.dispatchEvent(new Event('change',{bubbles:true}))`);
 assert.equal(await c('by("commands").textContent.split("npx skills add").length'),2);
 await c(`const cs=by("installClient");cs.value="claude-code";cs.dispatchEvent(new Event("change",{bubbles:true}))`);
 assert.ok(await c('commandText().includes("--agent claude-code") && state.client==="claude-code" && by("client").value==="codex"'));
 await c('by("installer").close()');
 await c.ready('by("client").value==="claude-code"');
 await c(`window.pickField=(id,v)=>{by(id).value=v;by(id).dispatchEvent(new Event('change',{bubbles:true}))};
  location.hash='recommend'`);
 await c.ready('!!document.querySelector("[data-act=suggestTeam]")');
 await c(`pickField("major",1);pickField("kind",1);pickField("stage",3);document.querySelector("[data-act=suggestTeam]").click()`);
 await c.ready('!!document.querySelector(".choose")');
 assert.ok(await c('state.team.includes("stats")'));
 assert.ok(await c('document.querySelector("[data-act=up]").getAttribute("aria-label")?.length>0'));
 await c('location.hash="project"');
 await c.ready('!!by("topic")');
 await c('pickField("major",4);pickField("kind",5)');
 assert.ok(await c('!!document.querySelector(".team-review") && state.team.includes("stats")'));
 await c('document.querySelector("[data-act=keepTeam]").click()');
 assert.ok(await c('!teamNeedsReview() && state.team.includes("stats")'));
 await c('pickField("stage",2);document.querySelector("[data-act=updateTeam]").click()');
 assert.ok(await c('!teamNeedsReview() && !state.team.includes("stats") && projectFiles()["TEAM.md"].includes("thesis-citation")'));
 await c('location.hash="skills"');
 await c.ready('!!by("query")');
 assert.ok(await c(`english=true;render();by('query').value='sample size scenarios';by('query').dispatchEvent(new Event('input',{bubbles:true}));
  document.querySelector('.star[data-val="24"]')!==null`));
 assert.ok(await c(`openFinder();by('term').value='sample size scenarios';by('term').dispatchEvent(new Event('input'));
  document.querySelector('#hits [data-val="skills:24"]')!==null`));
 assert.ok(await c(`by('hitsStatus').textContent.includes('result')&&by('term').getAttribute('aria-controls')==='hits'`));
 await c('by("find").close();filter.q=""');
 // Use the real forms, controls and JSON, including a canceled batch.
 await c(`openFinder();window.clickAct=act=>document.querySelector('[data-act="'+act+'"]').click()`);
 assert.ok(await c(`Object.keys(roleEN).every(id=>{
  by('term').value=roleName(id,false);by('term').dispatchEvent(new Event('input'));
  return by('hits').querySelector('[data-val="roles:'+id+'"]')
 })`));
 await c('by("find").close();location.hash="recommend"');
 await c.ready('!!by("materials")');
 await c(`document.querySelector('.method').open=true;pickField('materials',1);clickAct('applyMethod');by('major').focus();pickField('major',1)`);
 assert.ok(await c("state.kind===1&&document.activeElement===by('major')"));
 await c('location.hash="study"');await c.ready('!!document.querySelector(".phase")');
 await c(`window.entryData=(act,entries)=>{
  clickAct(act);
  const f=by('recordForm');
  for(const [k,v] of Object.entries(entries))f.elements.namedItem(k).value=v;
  f.requestSubmit()
 };
 entryData("school",{words:8000,actual:7100,refs:25,cited:20,pending:3,due8:"2030-06-10",due1:"2030-03-01",format:"Format A"});
 entryData("feedback",{note:"Recheck sources",where:"p. 3",due:"2020-01-01"});
 entryData("practice",{score:4,prompt:"Why?",next:"Figure 1"});
 document.querySelector('[data-study="gates"][data-index="4"]').click();
 document.querySelector('[data-mode=predict]').click();
 document.querySelector('[data-study="audit"][data-index="2"]').click()`);
 assert.ok(await c(`schedule()[9]==="2030-06-17"&&schedule()[1]==="2030-03-01"&&schedule()[7]==="2030-06-03"&&state.gates.includes(4)&&state.audit.includes(2)&&risks().some(x=>x.includes('900'))&&risks().some(x=>x.includes('Recheck sources'))&&projectFiles()['STUDY.md'].includes('Figure 1')`));
 await c('location.hash="plan"');await c.ready('!!by("newTask")');
 assert.ok(await c(`document.querySelectorAll('.gantt-track circle').length===10&&by('ganttBody').innerText.includes("2030-03-01")`));
 assert.ok(await c(`clickAct("toTasks");document.activeElement.matches("[data-task]:not(:checked)")`));
 assert.ok(await c(`clickAct("school");by("entry").open&&by("recordForm").elements.namedItem("due1").value==="2030-03-01"`));
 await c(`by("entry").close()`);
 assert.ok(await c(`(()=>{
  const RealDate=window.Date,task=by('newTask');
  task.value='Unsaved';task.focus();
  try{
   let day="2030-06-10";
   window.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[day+'T12:00:00']))}};
   lastDay='2030-06-09';refreshDay();
   const dueToday=!!document.querySelector('.gantt-row:nth-child(9).today');
   day="2030-06-11";refreshDay();
   return dueToday&&!!document.querySelector('.gantt-row:nth-child(9).late')&&
    document.activeElement===task&&by('newTask').value==='Unsaved'
  }finally{window.Date=RealDate;refreshDay()}
 })()`),'Midnight updates the chart without replacing the task input');
 await c(`by("newTask").value="Keep me";clickAct("add");document.querySelector('[data-task="10"]').click();window.confirm=()=>false;clickAct("remove")`);
 assert.equal(await c('state.tasks.length'),1);
 await c('window.confirm=()=>true;clickAct("remove")');
 assert.equal(await c('state.tasks.length'),0);
 await c('clickAct("undoTask")');
 assert.ok(await c('state.tasks[0]==="Keep me"&&state.done.includes(10)'));
 await c('location.hash="project"');await c.ready('!!by("projectId")');
 await c(`window.allText=backup(true);window.startCount=projectIds().length;window.confirm=()=>false;
  window.doRestore=()=>importBackup(new File([allText],"bundle.json"));doRestore()`);
 assert.equal(await c('projectIds().length'),2);
 await c('window.confirm=()=>true;doRestore()');
 assert.ok(await c('projectIds().length===startCount*2&&state.practice[0].score===4&&state.school.words===8000&&state.feedback[0].note==="Recheck sources"'));
 await c(`clickAct('create');by('newTitle').value='Copy';by('inherit-tasks').checked=true;clickAct('confirmNew')`);
 assert.ok(await c(`state.date==='2030-06-10'&&state.stage===2&&state.done.includes(10)&&state.gates.includes(4)&&!state.feedback.length&&teamNeedsReview()`));
 await c(`pickField('kind',1);pickField('major',1);pickField('stage',3);clickAct('updateTeam')`);
 assert.ok(await c("projectFiles()['TEAM.md'].includes('thesis-stats')&&projectFiles()['TEAM.md'].includes('thesis-data')"));
 // Concurrent additions, competing edits, refresh recovery and timer expiry.
 const review=await open('study'),peer=await open('study');
 for(const tab of [review,peer])await tab(`window.entryField=k=>by('recordForm').elements.namedItem(k);
 window.edit=(key,index,text)=>{
  studyForm(key,index);
  const x=entryField(key==="feedback"?"note":"prompt");
  x.value=text;x.dispatchEvent(new Event("input",{bubbles:true}))
 };window.submitReview=()=>by("recordForm").requestSubmit();window.confirm=()=>true`);
 for(const key of ['feedback','practice']){
  await review(`edit("${key}","","one")`);await peer(`edit("${key}","","two")`);
  await review('submitReview()');await peer('submitReview()');
  await review.ready('state.'+key+'.length===2');
  await review(`edit("${key}","0","left")`);await peer(`edit("${key}","0","right")`);
  await review('submitReview()');
  assert.ok(await peer('window.confirm=()=>false;submitReview();by("entry").open'));
  assert.ok(await peer(`window.confirm=()=>true;submitReview();state.${key}.length===3&&["left","right"].every(t=>state.${key}.some(r=>(r.note||r.prompt)===t))`))
 }
 await review('location.hash="defense"');await review.ready('!!by("clock")');
 assert.ok(await review(`edit('practice','','Saved draft');entryField('prompt').focus();
  deadline=Date.now()-5;tick();by('entry').open&&document.activeElement===entryField('prompt')&&by('clock').textContent==="00:00"`));
 await review('window.reloading=true');await review.send('Page.reload',{ignoreCache:true});
 await until(async()=>{try{return await review('!window.reloading&&!!document.getElementById("clock")')}catch{return false}},'draft reload');
 assert.ok(await review(`studyForm("practice","");by("recordForm").elements.namedItem("prompt").value==="Saved draft"`));
 await review('by("recordForm").requestSubmit()');
 assert.equal(await review('state.practice.length'),4);
 assert.ok(await peer(`state.date="2030-06-10";save();render();edit("feedback","","open");
  window.Date=class extends Date{constructor(...args){super(...(args.length?args:["2030-06-04T12:00:00"]))}};lastDay="2030-06-03";refreshDay();
  by("entry").open&&entryField("note").value==="open"&&by("alerts").innerText.includes(t("已逾期","Overdue")+" · 2030-06-03")`));
 await peer('by("entry").close()');
 await c.ready('state.practice.length===4');
 assert.ok(await c(`window.beforeCopy=structuredClone(state);clickAct("duplicate");same({...state,topic:beforeCopy.topic},beforeCopy)`));
 assert.ok(await c(`window.prompt=()=>"Before";clickAct("snapshot");by("historyPanel").open&&versions().length===1&&versions()[0].name==="Before"`));
 assert.ok(await c(`(()=>{
  const original=active,count=projectIds().length,write=Storage.prototype.setItem;
  try{
   Storage.prototype.setItem=()=>{throw new DOMException("Full","QuotaExceededError")};
   clickAct("duplicate");clickAct("restoreVersion");
   return active===original&&projectIds().length===count&&versions().length===1&&!volatile
  }finally{Storage.prototype.setItem=write}
 })()`));
 assert.ok(await c(`window.prior=active;clickAct("restoreVersion");active!==prior&&versions().length===0`));
 assert.ok(await c('clickAct("checkStorage");by("health").open&&healthResult'));
 // A partial import must not create a phantom thesis or repeat successful rows.
 await c(`window.savedWrite=Storage.prototype.setItem;window.writes=0;window.initial=projectIds().length;
  Storage.prototype.setItem=function(k,v){
   if(this===localStorage&&(k===lastKey||(k.startsWith(prefix)&&itemId.test(k.slice(prefix.length))&&++writes===2)))
    throw new DOMException("Quota","QuotaExceededError");
   return savedWrite.call(this,k,v)
  };doRestore()`);
 assert.ok(await c('projectIds().length===initial+1&&importRows.filter(r=>!r.saved).length===1&&!volatile'));
 assert.ok(await c('clickAct("retryImport");projectIds().length===initial+2&&importRows.every(r=>r.saved)'));
 assert.ok(await c(`window.keep=active;Storage.prototype.setItem=()=>{throw Error("quota")};
  by("topic").value="Keep";by("topic").dispatchEvent(new Event("input",{bubbles:true}));clickAct("delete");
  Storage.prototype.setItem=savedWrite;active===keep&&projectIds().length===initial+2&&JSON.parse(backup()).project.topic==="Keep"&&by("storageStatus").innerText.length>0`));
 // Isolate failure injection from earlier tabs and browser profiles.
 const safe=await open('project');
 await safe(`newProject("Recovery");window.baseID=active;window.confirm=()=>true;
 window.clickButton=k=>document.querySelector('[data-act="'+k+'"]').click();
 window.native=Storage.prototype.setItem;
 window.block=part=>{Storage.prototype.setItem=function(k,v){
  if(this===localStorage&&k.includes(part))throw new DOMException("Full","QuotaExceededError");
  return native.call(this,k,v)
 }};
 window.fill=(k,v)=>{const f=by('recordForm').elements.namedItem(k);f.value=v;f.dispatchEvent(new Event("input",{bubbles:true}))};
 window.sendForm=()=>by("recordForm").requestSubmit();location.hash="study"`);
 await safe.ready('!!by("alerts")');
 assert.ok(await safe(`studyForm("school","");fill("words","8000");fill("due8","2028-01-08");
 block(".timeline");sendForm();Storage.prototype.setItem=native;
 by("entry").open&&!!tabRead(draftKey(active)+".school.new")&&!readProject(active).date&&readProject(active).school.words===null`));
 assert.ok(await safe(`window.download=(name,text)=>window.rescue=text;by("emergency").click();
 parseBackup(rescue).project.date==="2028-01-08"&&parseBackup(rescue).project.school.words===8000`));
 assert.ok(await safe(`sendForm();state.date==="2028-01-08"&&state.school.words===8000&&!tabRead(draftKey(active)+".school.new")`));
 assert.ok(await safe(`studyForm("practice","");fill("day","");sendForm();studyForm("practice","0");fill("next","evidence");sendForm();state.practice[0].day===""`));
 assert.ok(await safe(`studyForm("feedback","");fill("note","pending");block(".feedback.");sendForm();Storage.prototype.setItem=native;
 by("entry").open&&state.feedback.length===0&&!!tabRead(draftKey(active)+".feedback.new")`));
 await safe('window.reloadCheck=true');await safe.send('Page.reload',{ignoreCache:true});
 await until(async()=>{try{return await safe('!window.reloadCheck&&!!document.getElementById("alerts")')}catch{return false}},'recovery');
 assert.ok(await safe(`studyForm("feedback","");by("recordForm").elements.note.value==="pending"&&state.date==="2028-01-08"&&state.school.words===8000`));
 await safe('by("recordForm").requestSubmit()');
 assert.ok(await safe('state.feedback.length===1'));
 const other=await open("project");
 await other.ready('state.topic==="Recovery"');
 await safe(`studyForm("feedback","0");const f=by("recordForm").elements.note;f.value="unsent";f.dispatchEvent(new Event("input",{bubbles:true}));by("entry").close()`);
 await other(`window.confirm=()=>true;studyAction("dropRecord","feedback-0")`);
 await safe.ready('!!document.querySelector("[data-act=copyLost]")');
 assert.ok(await safe('recoveryPanel().includes("unsent")'));
 await safe('location.hash="project"');await safe.ready('!!by("topic")');
 assert.ok(await safe(`(()=>{
  const recovery=document.querySelector('[data-act=copyLost]').closest('details'),recoveryId=recovery.id;
  recovery.open=true;by('health').open=true;
  document.querySelector('[data-act=checkStorage]').click();
  const healthOk=by('health').open&&healthResult&&!!recoveryId&&by(recoveryId).open;
  by('historyPanel').open=true;window.prompt=()=>"Recovery snapshot";
  document.querySelector('[data-act=snapshot]').click();
  return healthOk&&by('historyPanel').open&&by(recoveryId).open&&versions().length===1
 })()`));
 await safe(`projectAction("create");by("newTitle").value="New draft";by("newTitle").dispatchEvent(new Event("input",{bubbles:true}))`);
 await other(`window.prevID=active;window.nativeSet=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){if(this===localStorage&&this.getItem(k)===null)throw Error("full");return nativeSet.call(this,k,v)};
 deleteCurrent();Storage.prototype.setItem=nativeSet`);
 assert.ok(await other('active!==prevID'));
 await safe.ready('by("createProject")?.open&&by("newTitle").value==="New draft"&&!by("inherit-tasks").checked');
 await safe('by("createProject").close()');
 assert.ok(await safe(`openFinder();by("term").value="文献";by("term").dispatchEvent(new Event("input"));
 const ev=new KeyboardEvent("keydown",{key:"Enter",isComposing:true,bubbles:true,cancelable:true});
 by("term").dispatchEvent(ev);!ev.defaultPrevented&&by("find").open`));
 await safe('by("find").close()');
 assert.ok(await safe(`window.confirm=()=>true;window.download=(n,v)=>{window.out=n;window.payload=v};
 localStorage.setItem(prefix+"damaged","{bad");render();window.oldStamp=read("thesis.lastBatch");exportBackup(true);
 out.includes("partial")&&parseBatch(payload).length===projectIds().length-1&&read("thesis.lastBatch")===oldStamp&&by("health").open`));
 assert.ok(await safe(`projectAction("rawData","damaged");const raw=JSON.parse(payload);
 projectAction("salvage","damaged");raw.raw[prefix+"damaged"]==="{bad"&&parseBackup(payload).project.tasks.length===0`));
 await safe('localStorage.removeItem(prefix+"damaged")');
 // Corrupt snapshots or export stamps beside a healthy thesis must not mark it
 // damaged, block JSON export, or make the export timestamp write disappear.
 assert.ok(await safe(`(()=>{
  newProject('AuditMeta');
  const id=active,version=prefix+id+'.version.corrupt',exported=prefix+id+'.exported',probe=prefix+id+'.probe';
  localStorage.setItem(version,'{bad');localStorage.setItem(exported,'{bad');
  const readable=!damaged.has(id)&&backup().includes('AuditMeta')&&versions().length===0;
  window.payload=null;exportBackup(false);
  const ok=readable&&parseBackup(payload).project.topic==='AuditMeta'&&Number.isFinite(JSON.parse(localStorage.getItem(exported)));
  // A successful strict write clears any stale in-memory overlay, and an
  // undefined value is rejected instead of storing the text "undefined".
  memory.set(probe,'stale');
  const writableOk=writable(probe,{fresh:true})&&!memory.has(probe)&&same(read(probe),{fresh:true});
  const rejected=writable(probe,undefined)===false&&same(read(probe),{fresh:true});
  localStorage.removeItem(probe);localStorage.removeItem(version);
  return ok&&writableOk&&rejected
 })()`));
 // Diagnostic raw export includes pending values held in memory after a failed
 // disk write, and write verifies storage instead of trusting a silent no-op.
 assert.ok(await safe(`(()=>{
  const id=active,topicKey=prefix+id+'.topic',nativeSet=Storage.prototype.setItem;
  try{
   Storage.prototype.setItem=function(k,v){if(this===localStorage&&k===topicKey)throw new DOMException('Full','QuotaExceededError');return nativeSet.call(this,k,v)};
   by('topic').value='Pending topic';by('topic').dispatchEvent(new Event('input',{bubbles:true}))
  }finally{Storage.prototype.setItem=nativeSet}
  window.payload=null;projectAction('rawData',id);
  const raw=JSON.parse(payload).raw;
  const rawOk=memory.get(topicKey)==='Pending topic'&&volatile&&raw[topicKey]==='"Pending topic"'&&JSON.parse(raw[prefix+id]).topic==='AuditMeta';
  memory.delete(topicKey);volatile=false;adopt(id);render();
  const silent=prefix+id+'.silent';
  try{
   Storage.prototype.setItem=function(){};
   write(silent,'kept');Storage.prototype.setItem=nativeSet;
   const silentOk=memory.get(silent)==='kept'&&volatile&&localStorage.getItem(silent)===null;
   memory.delete(silent);volatile=false;
   return rawOk&&silentOk&&state.topic==='AuditMeta'&&!readProject(id).tasks.length
  }finally{Storage.prototype.setItem=nativeSet}
 })()`));
 assert.ok(await safe(`(()=>{
  history.replaceState(null,'','#plan');render();
  by('newTask').value='x'.repeat(200);document.querySelector('[data-act=add]').click();
  return state.tasks.length===1&&state.tasks[0].length===160&&readProject(active).tasks[0].length===160&&!damaged.has(active)
 })()`));
 // Avoid Chromium's history update rate limit. Each language uses a separate
 // page and the touch test keeps its own real navigation history.
 for(const lang of [true,false]){
  const layout=await open('home');
  for(const width of [1440,768,430,390,375,360,320]){
   await layout.send('Emulation.setDeviceMetricsOverride',{width,height:width<681?740:980,deviceScaleFactor:1,mobile:width<681});
   const problems=await layout(`english=${lang};Object.keys(pages).filter(k=>{
     history.replaceState(null,'','#'+k);render();
     if(k==='home')by('quickStart').open=true;
     if(k==='plan'){
      if(!state.date){state.date="2030-06-10";render()}
      const tracks=[...document.querySelectorAll('.gantt-track')];
      if(tracks.length!==10||tracks.some(svg=>svg.getBoundingClientRect().width<100))return true
     }
    return page()!==k||!by('view').innerText.trim()||document.documentElement.scrollWidth>innerWidth+1
   })`);
   assert.deepEqual(problems,[],width+'px, English='+lang+' '+problems);
  }
  const a11y=await layout(`(english=${lang},Object.keys(routes).map(k=>{
   history.replaceState(null,'','#'+k);render();
   const headings=[...document.querySelectorAll('#view h1')];
   return [k,headings.length,headings[0]?.textContent.trim(),document.querySelector('#rail nav').getAttribute('aria-label')]
  }))`);
  for(const [k,count,text,label] of a11y){
   assert.equal(count,1,k+' should expose one h1');
   assert.ok(text,k+' h1 needs text');
   assert.ok(label,k+' navigation needs an accessible name');
  }
  assert.ok(await layout(`(english=${lang},history.replaceState(null,'','#skills'),render(),by('skipLink').click(),document.activeElement===by('view')&&location.hash==='#skills')`),'skip link focuses main content');
 }
 // A short visual viewport simulates a form with the on-screen keyboard open.
 const keyboard=await open('study');
 await keyboard.send('Page.bringToFront');
 const viewport=(width,height)=>keyboard.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
 await viewport(320,240);
 await keyboard(`english=true;render();studyForm('school','');
  const words=by('recordForm').elements.namedItem('words');
  words.value='8000';words.dispatchEvent(new Event('input',{bubbles:true}))`);
 assert.ok(await keyboard(`by('entry').scrollHeight<=by('entry').clientHeight+1||
  getComputedStyle(by('entry')).overflowY==='auto'`),'Short forms must scroll instead of clipping controls');
 assert.ok(await keyboard(`const fields=by('entry').querySelector('.entry-fields');
  fields.clientHeight>=44`),'Draft controls must leave room for an input');
 assert.ok(await keyboard(`const submit=by('recordForm').querySelector('[type=submit]');
  submit.scrollIntoView({block:'center'});const bounds=submit.getBoundingClientRect();
  bounds.bottom<=innerHeight&&document.elementFromPoint(bounds.x+bounds.width/2,bounds.y+bounds.height/2)===submit`));
 await keyboard(`by('entry').close();location.hash='plan'`);
 await keyboard.ready('!!by("newTask")');
 await viewport(768,720);
 await keyboard(`by('newTask').focus();openFinder();by('term').value=heading('plan');by('term').dispatchEvent(new Event('input'))`);
 assert.equal(await keyboard(`by('hits').querySelector('button').dataset.val`),'plan:');
 await keyboard.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
 assert.ok(await keyboard(`document.activeElement===by('view')`),'Searching for the current page focuses its main content');
 assert.ok(await keyboard(`document.querySelector('.menu').offsetWidth>=44&&document.querySelector('.menu').offsetHeight>=44`));
 await keyboard(`document.querySelector('.menu').focus();document.querySelector('.menu').click()`);
 assert.ok(await keyboard(`by('rail').contains(document.activeElement)&&by('view').inert`),'Drawer takes focus and blocks background controls');
 await keyboard.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 assert.ok(await keyboard(`document.activeElement.matches('.menu[aria-expanded=false]')&&!by('view').inert`));
 await keyboard(`document.querySelector('.menu').click()`);
 await viewport(375,700);
 await keyboard.ready(`!document.body.classList.contains('open')&&!by('view').inert`);
 assert.ok(await keyboard(`const langButton=document.querySelector('[data-act=lang]');
  langButton.focus();langButton.click();document.activeElement.matches('[data-act=lang]')`));
 await keyboard(`by('newTask').focus();by('newTask').value='Keyboard task'`);
 await keyboard.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
 assert.ok(await keyboard(`document.activeElement===by('newTask')&&state.tasks.includes('Keyboard task')`));
 // Activating the Add button with the keyboard must keep the task input ready.
 await keyboard(`by('newTask').focus();by('newTask').value='Button task'`);
 await keyboard.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
 await keyboard.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
 assert.ok(await keyboard(`document.activeElement.matches('[data-act=add]')`),'Tab reaches the Add button');
 await keyboard.send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 await keyboard.send('Input.dispatchKeyEvent',{type:'char',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13});
 await keyboard.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 await keyboard.ready(`state.tasks.includes('Button task')&&by('newTask').value===''`);
 assert.ok(await keyboard(`document.activeElement===by('newTask')`),'Keyboard activation of Add keeps focus in the task input');
 await keyboard(`by('newTask').value='Space task';document.querySelector('[data-act=add]').focus()`);
 for(const type of ['rawKeyDown','keyUp']){
  await keyboard.send('Input.dispatchKeyEvent',{type,key:' ',code:'Space',windowsVirtualKeyCode:32})
 }
 assert.ok(await keyboard(`document.activeElement===by('newTask')&&state.tasks.includes('Space task')`),
  'Space on Add returns focus to the task input');
 await keyboard(`location.hash='defense'`);
 await keyboard.ready('!!by("clock")');
 assert.ok(await keyboard(`document.activeElement===by('view')&&by('view').getAttribute('aria-label')===heading('defense')`));
 for(const act of ['timer','restart','next']){
  assert.ok(await keyboard(`(()=>{
   const control=document.querySelector('[data-act=${act}]');
   control.focus();control.click();return document.activeElement.dataset.act==='${act}'
  })()`),act+' keeps keyboard focus');
 }
 await keyboard(`location.hash='roles'`);
 await keyboard.ready('!!document.querySelector("[data-act=role]")');
 assert.ok(await keyboard(`const roleButton=document.querySelector('[data-act=role]');
  roleButton.focus();roleButton.click();
  document.activeElement.dataset.act==='role'&&document.activeElement.dataset.val===roleButton.dataset.val`));
 const tutorial=await open('home');
 await tutorial.send('Emulation.setDeviceMetricsOverride',{width:320,height:740,deviceScaleFactor:1,mobile:true});
 const originalThesis=await tutorial('[active,backup()]');
 assert.ok(await tutorial(`by('quickStart').querySelector('summary').click();
  document.querySelector('[data-act=openSample]').click();
  isSample(active)&&document.activeElement===by('sampleBanner')&&document.documentElement.scrollWidth<=innerWidth+1`));
 await tutorial(`document.querySelector('#sampleBanner a[href="#plan"]').click()`);
 await tutorial.ready('document.activeElement.dataset.task==="11"');
 assert.ok(await tutorial(`document.querySelectorAll('.gantt-row.done').length===3&&
  document.querySelectorAll('.gantt-track line').length===10&&by('ganttBody').scrollWidth<=by('ganttBody').clientWidth+1`));
 assert.ok(await tutorial(`document.querySelector('[data-task="3"]').click();
  document.querySelectorAll('.gantt-row.done').length===4`));
 await tutorial(`document.querySelector('[data-task="11"]').click();window.tutorialReload=true`);
 await tutorial.send('Page.reload',{ignoreCache:true});
 await until(async()=>{try{return await tutorial('!window.tutorialReload&&!!document.getElementById("sampleBanner")')}catch{return false}},'sample reload');
 assert.ok(await tutorial(`state.done.includes(11)&&!!document.querySelector('[data-act=returnFromSample]')`));
 await tutorial(`document.querySelector('#sampleBanner a[href="#study"]').click()`);
 await tutorial.ready('document.activeElement.dataset.act==="feedback"');
 assert.deepEqual(await tutorial(`document.querySelector('[data-act=returnFromSample]').click();
  [active,backup()]`),originalThesis);
 await c('location.hash="home"');
 await c.ready('!!document.querySelector(".hero")');
 await c.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await c.send('Page.bringToFront');
 await c.send('Emulation.setTouchEmulationEnabled',{enabled:true});
 await c('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))');
 async function tap(selector){
  const rect=await c(`document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect().toJSON()`);
  assert.ok(rect.width>=44&&rect.height>=44,'Small target '+selector);
  const point={x:Math.round(rect.x+rect.width/2),y:Math.round(rect.y+rect.height/2)};
  assert.ok(await c(`document.elementFromPoint(${point.x},${point.y})?.closest(${JSON.stringify(selector)})!=null`),'Covered '+selector);
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 await tap('#dock a[href="#skills"]');
 await c.ready('!!by("query")');
 assert.equal(await c('by("extraFilters").offsetHeight'),0);
 await tap('[data-act="filters"]');
 await c.ready('by("extraFilters").offsetHeight>0');
 await c('by("group").selectedIndex=1;by("group").dispatchEvent(new Event("change",{bubbles:true}))');
 assert.ok(await c('document.querySelectorAll(".skill").length<DB.skills.length'));
 await tap('[data-act="resetFilters"]');
 await c.ready('document.querySelectorAll(".skill").length===DB.skills.length');
 await c('window.scrollTo(0,1800)');
 await c.ready('by("backTop").offsetHeight>0');
 await tap('#backTop');
 await c.ready('scrollY===0');
 await tap('#dock button');
 await c.ready('!!by("morePages")?.open');
 await wait(300);
 await tap('#morePages a[href="#team"]');
 await c.ready('!!document.querySelector(".choose")');
 await tap('#dock a[href="#project"]');
 await c.ready('!!by("projectId")');
 await tap('[data-act="create"]');
 await c.ready('!!by("createProject")?.open');
 assert.ok(await c('by("createProject").scrollWidth<=by("createProject").clientWidth'));
 console.log('Passed four DOCX downloads, tablet drawer, keyboard focus, short forms, sample navigation, partial recovery, deleted drafts, IME, failed writes, timer, draft recovery, concurrent edits, midnight, quota, retry, snapshots, project switch, batch restore, checks, schedule, feedback, defense, undo, tab-specific reload, drafts, partial backup, team changes, bilingual search, duplicate commands, both languages at 7 widths and mobile touch interactions.');
}finally{
 // Let Chromium flush its profile before removing it. Browser.close may close
 // the DevTools connection without a reply, so wait for the process instead.
 const ws=sockets.find(socket=>socket.readyState===WebSocket.OPEN);
 if(ws)ws.send(JSON.stringify({id:0,method:'Browser.close'}));
 else if(proc.pid)proc.kill();
 const force=setTimeout(()=>proc.kill('SIGKILL'),5000);
 try{await closed}finally{
  clearTimeout(force);
  for(const socket of sockets)socket.close()
 }
 // Retry the entire traversal if a late profile write recreates a child directory.
 for(let attempt=0;;attempt++){
  try{
   await fs.promises.rm(profile,{recursive:true,force:true});
   break
  }catch(error){
   if(attempt>=6||!['ENOTEMPTY','EBUSY','EPERM'].includes(error.code))throw error;
   await wait(100*2**attempt)
  }
 }
}
