'use strict';
// A project starts with one atomic snapshot. Edits use independent keys so
// two tabs never need to overwrite unrelated fields, tasks or bookmarks.
const skillById=new Map(DB.skills.map(s=>[Number(s.id),s]));
const prefix='thesis-desk.v2.', lastKey='thesis-desk.last', languageKey='thesis.lang';
const defaults=()=>({...studyDefaults(),major:0,kind:3,backtest:false,stage:0,team:['lead','scope','method'],client:'codex',
 teamBasis:'',topic:'',date:'',minutes:5,roleLang:'zh',tasks:[],taskIds:[],done:[],favorites:[]});
const uid=()=>Date.now().toString(36)+'-'+crypto.randomUUID();
const itemId=/^[a-z0-9-]{1,80}$/;
const unique=items=>[...new Set(items)];
const list=x=>Array.isArray(x)?x:[];
const collections=['feedback','practice'];
const scalar=[...Object.keys(studyDefaults()).filter(k=>!collections.includes(k)),'backtest','major','kind','stage','team','teamBasis','client','topic','date','minutes','roleLang'];
const validDate=s=>typeof s==='string'&&(!s||(/^\d{4}-\d\d-\d\d$/.test(s)&&
 s>='1000-01-01'&&s<='9998-12-31'&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s));
const skillPath=s=>s.replace(/\/blob\/[0-9a-f]{40}\//,'/blob/');
const favoriteIds=new Map(DB.skills.flatMap(s=>[[s.id,s.id],[skillPath(s.url),s.id]]));
function normalize(raw){
 const p=defaults();
 if(!raw||typeof raw!=='object')return p;
 for(const [k,options] of Object.entries({major:majors,kind:kinds,stage:steps}))
  if(Number.isInteger(raw[k])&&options[raw[k]])p[k]=raw[k];
 Object.assign(p,cleanStudy(raw));
 if(['codex','claude-code','opencode'].includes(raw.client))p.client=raw.client;
 if([3,5,8,10,12,15,20].includes(raw.minutes))p.minutes=raw.minutes;
 p.backtest=raw.backtest===true;
 if(raw.roleLang==='en')p.roleLang='en';
 if(typeof raw.teamBasis==='string'&&/^(auto|manual):\d+\/\d+\/\d+\/[01]$/.test(raw.teamBasis))p.teamBasis=raw.teamBasis;
 if(validDate(raw.date))p.date=raw.date;
 if(typeof raw.topic==='string')p.topic=raw.topic.slice(0,100);
 if(Array.isArray(raw.team))p.team=unique(raw.team.filter(id=>typeof id==='string'&&Object.hasOwn(DB.roles,id)&&Object.hasOwn(roleEN,id)));
 const done=new Set(list(raw.done)),used=new Set();
 for(let i=0;i<steps.length;i++)if(done.has(i))p.done.push(i);
 list(raw.tasks).forEach((s,i)=>{
  if(typeof s!=='string'||!s.trim())return;
  let id=list(raw.taskIds)[i];
  if(typeof id!=='string'||!itemId.test(id)||used.has(id))id='old-'+i;
  while(used.has(id))id+='-';
  used.add(id);
  if(done.has(steps.length+i))p.done.push(steps.length+p.tasks.length);
  p.tasks.push(s.slice(0,160));p.taskIds.push(id)
 });
 // v1 stored pinned URLs. Match repo and path even after a version update.
 const old=new Set(list(raw.favorites).filter(s=>typeof s==='string').map(s=>favoriteIds.get(skillPath(s))));
 p.favorites=DB.skills.filter(s=>old.has(s.id)).map(s=>s.id);
 return p
}
const memory=new Map();
let volatile=false,repaired=false;
const damaged=new Set();
function read(k,projectData=true){
 if(memory.has(k))return memory.get(k);
 let raw;
 try{raw=localStorage.getItem(k)}catch{volatile=true;return null}
 try{return JSON.parse(raw)}catch{if(projectData)repaired=true;return null}
}
// Non-project metadata (last-used project, language, export stamps, snapshots)
// must not mark the thesis itself as damaged when its JSON is unreadable.
const readMeta=k=>read(k,false);
function keys(){
 let all=[];
 try{for(let i=0;i<localStorage.length;i++)all.push(localStorage.key(i))}catch{volatile=true}
 return unique([...all,...memory.keys()]).filter(k=>typeof k==='string'&&k.startsWith(prefix)&&memory.get(k)!==null)
}
function write(k,v){
 try{
  if(v===null){
   localStorage.removeItem(k);
   if(localStorage.getItem(k)!==null)throw Error('delete')
  }else{
   const json=JSON.stringify(v);
   if(typeof json!=='string')throw Error('value');
   localStorage.setItem(k,json);
   if(localStorage.getItem(k)!==json)throw Error('write')
  }
  memory.delete(k)
 }catch{memory.set(k,v);volatile=true}
}
const projectIds=()=>keys().map(k=>k.slice(prefix.length)).filter(id=>itemId.test(id)).sort();
function same(x,y){
 if(x===y)return true;
 if(!x||!y||typeof x!=='object'||typeof y!=='object'||Array.isArray(x)!==Array.isArray(y))return false;
 const fields=Object.keys(x);
 return fields.length===Object.keys(y).length&&fields.every(k=>Object.hasOwn(y,k)&&same(x[k],y[k]))
}
// Old backups encoded both blank and explicit zero as 0. Treat these as unset.
function migrateLegacy(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return raw;
 const p=structuredClone(raw);
 if(p.school)for(const key of ['words','actual','refs','cited','pending'])if(p.school[key]===0)p.school[key]=null;
 for(const k of collections)list(p[k]).forEach((r,i)=>{
  if(r&&typeof r==='object'&&!Object.hasOwn(r,'id'))r.id='legacy-'+i
 });
 return p
}
const checkIds=p=>steps.map((_,i)=>'stage-'+i).concat(p.taskIds.map(id=>'custom-'+id));
// Group overrides once per operation. Never cache across edits or storage events.
function readProjects(all=true){
 const groups=new Map(),ids=[];
 for(const key of keys()){
  const [id,part]=key.slice(prefix.length).split('.');
  if(!itemId.test(id)||(!all&&id!==active))continue;
  if(part===undefined)ids.push(id);
  else{
   if(!groups.has(id))groups.set(id,[]);
   groups.get(id).push(key)
  }
 }
 return new Map(ids.sort().map(id=>[id,readProject(id,groups.get(id)||[])]))
}
function readProject(id,overrides){
 const previous=repaired;
 repaired=false;
 try{return readFields(id,overrides)}
 finally{
  if(repaired)damaged.add(id);else damaged.delete(id);
  repaired=repaired||previous
 }
}
function readFields(id,overrides){
 const key=prefix+id,base=read(key),source=base?.preferences?base:migrateLegacy(base),p=normalize(source);
 if(!source||!Array.isArray(source.tasks)||!Array.isArray(source.team)||!same({...p,...source},p))repaired=true;
 const tasks=new Map(p.taskIds.map((k,i)=>[k,p.tasks[i]]));
 const initialIds=checkIds(p);
 const checked=new Set(p.done.map(i=>initialIds[i])),saved=new Set(p.favorites);
 for(const k of (overrides??keys().filter(k=>k.startsWith(key+'.'))).sort()){
  const [part,token,extra]=k.slice(key.length+1).split('.');
  // Export stamps and snapshots live beside a project but are not part of it.
  // Skip them before reading so a corrupt row cannot quarantine the thesis.
  if((part==='exported'&&token===undefined&&extra===undefined)||
   (part==='version'&&token&&extra===undefined))continue;
  const v=read(k);
  if(extra!==undefined||token===''||part==='version'||part==='exported'||
    (token!==undefined&&!collections.includes(part)&&!['task','check','star'].includes(part))){
   repaired=true;continue
  }
  if(collections.includes(part)){
   if(token===undefined){
    // Read the old whole-array override before applying individual edits.
    const rows=migrateLegacy({[part]:v})[part];
    const validRows=cleanStudy({[part]:rows})[part];
    if(!same(rows,validRows))repaired=true;
    if(Array.isArray(rows))p[part]=validRows
   }else if(!itemId.test(token))repaired=true;
   else{
    const i=p[part].findIndex(r=>r.id===token);
    if(v===false){if(i>=0)p[part].splice(i,1)}
    else if(v?.id===token&&same(v,cleanStudy({[part]:[v]})[part][0])){
     if(i<0)p[part].push(v);else p[part][i]=v
    }else repaired=true
   }
  }else if(part==='school'||part==='schoolV4'){
   const school=part==='school'?migrateLegacy({school:v}).school:v;
   const clean=cleanStudy({school}).school;
   if(!same(school,clean))repaired=true;
   else p.school=clean
  }else if(part==='timeline'){
   const school=cleanStudy({school:v?.school}).school;
   if(!validDate(v?.date)||!same(school,v?.school))repaired=true;
   else {p.school=school;p.date=v.date}
  }else if(part==='task'){
   if(!token||!itemId.test(token))repaired=true;
   else if(v===false)tasks.delete(token);
   else if(typeof v==='string'&&v.trim()&&v.length<=160)tasks.set(token,v);
   else repaired=true
  }else if(part==='check'||part==='star'){
   const valid=part==='star'?favoriteIds.has(token):
    /^stage-[0-9]$/.test(token)||(token?.startsWith('custom-')&&itemId.test(token.slice(7)));
   if(!valid||typeof v!=='boolean'){repaired=true;continue}
   const set=part==='check'?checked:saved;
   if(v)set.add(token);else set.delete(token)
  }else if(scalar.includes(part)){
   const value=normalize({[part]:v})[part];
   if(!same(v,value)){
    repaired=true;
    // Keep valid entries in a partially readable list.
    if(Array.isArray(v)&&Array.isArray(value))p[part]=value
   }else p[part]=value
  }
 }
 if(p.extraAudit&&!Array.isArray(base?.modes)&&read(key+'.modes')===null)p.modes=[p.kind+':quant'];
 p.tasks=[...tasks.values()];p.taskIds=[...tasks.keys()];
 p.done=checkIds(p).flatMap((id,i)=>checked.has(id)?[i]:[]);
 p.favorites=DB.skills.filter(s=>saved.has(s.id)).map(s=>s.id);
 return p
}
// The last-used project is only a default for new tabs. Drafts stay in this tab.
const tabCache=new Map(),tabKey='thesis-desk.active',draftKey=id=>'thesis-desk.draft.'+id;
function tabRead(k){
 if(tabCache.has(k))return tabCache.get(k);
 try{return sessionStorage.getItem(k)}catch{return null}
}
function tabWrite(k,v){
 tabCache.set(k,v);
 try{if(v)sessionStorage.setItem(k,v);else sessionStorage.removeItem(k);return true}catch{
  if(k.startsWith('thesis-desk.draft.')&&v)notice(t('草稿仅在本页暂存，刷新前请提交。','Submit this draft before reloading.'))
 }
}
function draftPaths(){
 const all=new Set(tabCache.keys());
 try{for(let i=0;i<sessionStorage.length;i++)all.add(sessionStorage.key(i))}catch{}
 return [...all].filter(k=>k?.startsWith('thesis-desk.draft.')&&tabRead(k))
}
function strandedDrafts(){
 const ids=new Set(projectIds());
 return draftPaths().filter(k=>{
  const [id,key,token]=k.slice('thesis-desk.draft.'.length).split('.');
  if(!ids.has(id))return true;
  return id===active&&collections.includes(key)&&token!=='new'&&!state[key].some(r=>r.id===token)
 })
}
function recoveryPanel(){
 const lost=strandedDrafts();
 if(!lost.length)return '';
 return panel(t('有草稿的原记录已删除','Drafts with deleted originals'),lost.map((k,i)=>{
  let content=tabRead(k);
  try{content=Object.values(JSON.parse(content).values).filter(v=>typeof v==='string'&&v).join('\n')}catch{}
  return '<details class="workspace-info" id="recovery-'+i+'"><summary>'+t('查看并复制草稿','View and copy draft')+'</summary><pre>'+esc(content)+'</pre><div class="row">'+
   button('copyLost',t('复制文字','Copy text'),k)+button('discardLost',t('丢弃草稿','Discard draft'),k)+'</div></details>'
 }).join(''))
}
function clearDrafts(id){
 for(const k of draftPaths())if(k===draftKey(id)||k?.startsWith(draftKey(id)+'.'))tabWrite(k,null)
}
function attachDraft(dialog,key,original){
 const path=draftKey(active)+'.'+key,inputs=[...dialog.querySelectorAll('input')];
 const data=()=>Object.fromEntries(inputs.map(x=>[x.name||x.id,x.type==='checkbox'?x.checked:x.value]));
 const initial=data(),saved=tabRead(path);
 let baseline=original;
 const hint=document.createElement('p'),discard=document.createElement('button');
 hint.className='draft-status';hint.setAttribute('role','status');
 discard.type='button';discard.textContent=t('丢弃草稿','Discard draft');
 dialog.querySelector('h2').after(hint,discard);
 function fill(values){
  for(const x of inputs){
   const v=values[x.name||x.id];
   if(x.type==='checkbox')x.checked=v===true;
   else if(typeof v==='string')x.value=v
  }
 }
 function reset(){
  discard.hidden=true;
  hint.textContent=t('输入自动暂存于此标签页，刷新后重开表单可继续。','Drafts stay in this tab. Reopen this form after reloading.')
 }
 reset();
 if(saved)try{
  const d=JSON.parse(saved);
  fill(d.values);baseline=d.baseline;discard.hidden=false;
  hint.textContent=t('已恢复本标签页的草稿。','Draft recovered from this tab.')
 }catch{tabWrite(path,null)}
 const clear=()=>tabWrite(path,null);
 discard.onclick=()=>{fill(initial);baseline=original;clear();reset();dialog.querySelector('#emergency')?.remove()};
 function persist(){
  discard.hidden=false;
  hint.textContent=tabWrite(path,JSON.stringify({values:data(),baseline}))?
   t('草稿已暂存，提交后才会写入备份。','Draft saved in this tab. Submit to include it in backups.'):
   t('草稿仅在内存中，刷新前请提交。','Memory only. Submit before reloading.')
 }
 dialog.addEventListener('input',persist);
 return {clear,persist,baseline:()=>baseline,hint}
}
function bootstrap(){
 const ids=projectIds(),last=readMeta(lastKey),tab=tabRead(tabKey);
 if(ids.includes(tab))return tab;
 if(ids.length)return ids.includes(last)?last:ids[0];
 const raw=read('thesis-desk.v1'),oldFav=read('undergrad-thesis.favorites.v1');
 const p=normalize({...raw,favorites:oldFav});
 if(raw!==null&&(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!same(raw[k],p[k]))))repaired=true;
 if(oldFav!==null&&(!Array.isArray(oldFav)||oldFav.length!==p.favorites.length))repaired=true;
 write(prefix+'first',p);
 return 'first'
}
let active=bootstrap(),state=readProject(active),fav=new Set(state.favorites);
tabWrite(tabKey,active);
let before=structuredClone(state),english=readMeta(languageKey)==='en';
const t=(a,b)=>english?b:a, label=a=>a[+english];
const projectName=p=>p.topic.trim()||t('未命名论文','Untitled thesis');
function adopt(id,p=readProject(id)){
 active=id;state=p;fav=new Set(p.favorites);before=structuredClone(p)
}
function delta(a,b){
 const changes=[];
 for(const k of scalar)if(!same(a[k],b[k]))changes.push([k,b[k]]);
 for(const key of collections){
  const old=new Map(a[key].map(r=>[r.id,r])),next=new Map(b[key].map(r=>[r.id,r]));
  for(const id of new Set([...old.keys(),...next.keys()]))
   if(!same(old.get(id),next.get(id)))changes.push([key+'.'+id,next.get(id)??false])
 }
 const oldTasks=new Set(a.taskIds),newTasks=new Set(b.taskIds);
 for(const id of oldTasks)if(!newTasks.has(id))changes.push(['task.'+id,false]);
 b.taskIds.forEach((id,i)=>{if(!oldTasks.has(id))changes.push(['task.'+id,b.tasks[i]])});
 function diff(key,oldList,newList){
  const x=new Set(oldList),y=new Set(newList);
  for(const id of new Set([...x,...y]))if(x.has(id)!==y.has(id))changes.push([key+id,y.has(id)])
 }
 const oldIds=checkIds(a),newIds=checkIds(b);
 diff('check.',a.done.map(i=>oldIds[i]),b.done.map(i=>newIds[i]));
 diff('star.',a.favorites,b.favorites);
 return changes
}
function save(requireDisk=false){
 state.favorites=[...fav];
 const changes=delta(before,state);
 if(!changes.length)return true;
 if(!projectIds().includes(active)){syncProject();return}
 const latest=readProject(active);
 const other=new Map(delta(before,latest));
 if(changes.some(([k,v])=>other.has(k)&&!same(other.get(k),v))){
  if(document.querySelector?.('dialog[open]'))return false;
  adopt(active,latest);render();
  notice(t('另一页已修改同一项，已保留该页的版本，请核对。','This item changed in another tab. Review its saved value.'));
  return
 }
 // Dates and department rules are one atomic record. A new date from
 // another tab survives an unrelated edit to the department rules.
 // A v1.3 mixed-method flag belongs to the design in use before switching.
 if(!requireDisk&&latest.extraAudit&&state.kind!==before.kind&&!changes.some(([k])=>k==='modes')&&read(prefix+active+'.modes')===null)
  changes.unshift(['modes',latest.modes]);
 const updates=changes.filter(([k])=>k!=='school'&&k!=='date');
 if(updates.length!==changes.length){
  const merged=Object.assign({},latest,Object.fromEntries(changes));
  updates.push(['timeline',{school:merged.school,date:merged.date}])
 }
 if(requireDisk){
  // Each record form has exactly one write. Never dismiss a draft on a failed write.
  const target=prefix+active+'.'+updates[0]?.[0];
  if(updates.length!==1||memory.has(prefix+active)||!writable(target,updates[0][1]))return false;
  memory.delete(target)
 }else{
  for(const [k,v] of updates)write(prefix+active+'.'+k,v)
 }
 if(!other.has('stage')&&before.stage!==state.stage&&!volatile)saveVersion(latest,'');
 adopt(active);
 if(volatile){
  const warning=document.getElementById?.('storageStatus');
  if(warning)warning.innerHTML=storageWarning();
  notice(t('无法持久保存，请立即导出 JSON。','Storage unavailable. Export JSON now.'))
 }
 return true
}
// Sample identity stays local. Renaming it never changes which project we reopen.
const sampleReturnKey='thesis-desk.sampleReturn';
const isSample=id=>id.startsWith('sample-');
function sampleProject(){
 const defense=new Date();
 defense.setDate(defense.getDate()+56);
 return {...defaults(),topic:t('【示例】自习室座位预约系统','[Sample] Study room booking system'),
  major:0,kind:3,roleLang:t('zh','en'),
  stage:3,date:localDay(defense),done:[0,1,2,steps.length],gates:[0,1,2,3,4,5],
  tasks:[t('列出预约、取消和签到规则','List booking, cancellation and check-in rules'),
   t('设计两人同时预约同一座位的测试','Design a test for two people booking the same seat'),
   t('记录取消预约后座位何时重新开放','Document when a cancelled seat becomes available')],
  taskIds:['rules','concurrency','cancellation'],preferences:['software'],
  feedback:[{id:'scope',note:t('两位同学同时预约，怎样证明只有一人成功？','How will you show that only one simultaneous booking succeeds?'),
   where:t('系统测试','System tests'),action:t('对照两次请求的响应与最终预约记录。','Compare both responses with the final booking record.'),due:'',done:false}]
 }
}
function openSample(){
 if(isSample(active))return;
 const existing=projectIds().find(isSample);
 if(existing)return changeProject(existing);
 const id='sample-'+uid();
 if(!writable(prefix+id,sampleProject()))
  return notice(t('示例未保存。请检查浏览器存储空间后重试。','Sample not saved. Check browser storage and retry.'));
 changeProject(id)
}
function changeProject(id){
 const ids=projectIds();
 if(!ids.includes(id))return syncProject();
 if(isSample(id)&&!isSample(active)&&ids.includes(active))tabWrite(sampleReturnKey,active);
 adopt(id);tabWrite(tabKey,id);
 // A failed startup preference must not block deleting a thesis to free space.
 if(!isSample(id))writable(lastKey,id);
 deadline=0;remaining=state.minutes*60;question=0;render()
}
function newProject(topic,inherit={},strict=false){
 const p=defaults();
 p.topic=topic.trim().slice(0,100);
 if(inherit.tasks)Object.assign(p,{tasks:state.tasks,taskIds:state.taskIds,done:state.done,date:state.date,stage:state.stage,gates:state.gates});
 if(inherit.team)Object.assign(p,{team:state.team,teamBasis:state.teamBasis,roleLang:state.roleLang,client:state.client});
 if(inherit.stars)p.favorites=[...fav];
 return createProject(p,strict)
}
function createProject(p,strict=false){
 const id=uid();
 if(strict){if(!writable(prefix+id,normalize(p)))return false}
 else write(prefix+id,normalize(p));
 changeProject(id);return true
}
function writable(k,v){
 try{
  const json=JSON.stringify(v);
  if(typeof json!=='string')return false;
  localStorage.setItem(k,json);
  if(localStorage.getItem(k)!==json)return false;
  memory.delete(k);
  return true
 }catch{return false}
}
function probe(size=1){
 const key='thesis.probe.'+uid();
 try{
  const ok=writable(key,'x'.repeat(size));
  localStorage.removeItem(key);
  return ok
 }catch{return false}
}
function deleteCurrent(){
 if(volatile)return notice(t('存储异常，已取消删除。','Storage unavailable. Deletion cancelled.'));
 if(!projectIds().includes(active))return syncProject();
 const removed=active,key=prefix+active;
 const rest=projectIds().filter(id=>id!==active);
 const cancel=()=>notice(t('存储异常，已取消删除。','Storage unavailable. Deletion cancelled.'));
 // Deletion may be the only way to free space. Only the last thesis needs a replacement.
 if(volatile)return cancel();
 // Deleting the sample returns to the thesis this tab opened it from.
 const previous=isSample(removed)?tabRead(sampleReturnKey):null;
 const next=(rest.includes(previous)&&!isSample(previous)?previous:rest[0])||uid();
 const last=!rest.length;
 // Remove the last thesis before writing its replacement so deletion can free space.
 const records=last?[key,...keys().filter(k=>k.startsWith(key+'.')),
  ...(key===prefix+'first'?['thesis-desk.v1','undergrad-thesis.favorites.v1']:[])]:[key];
 let saved=[];
 const restore=()=>{for(const [k,v] of saved)if(v!==null)try{localStorage.setItem(k,v)}catch{}};
 try{
  if(last)saved=records.map(k=>[k,localStorage.getItem(k)]);
  for(const k of records){
   localStorage.removeItem(k);
   if(localStorage.getItem(k)!==null)throw Error('delete')
  }
 }catch{
  restore();
  return cancel()
 }
 if(last&&!writable(prefix+next,defaults())){
  try{localStorage.removeItem(prefix+next)}catch{}
  restore();
  return cancel()
 }
 removedTask.delete(removed);clearDrafts(removed);damaged.delete(removed);
 for(const k of keys())if(k.startsWith(key+'.'))write(k,null);
 if(key===prefix+'first'){
  write('thesis-desk.v1',null);write('undergrad-thesis.favorites.v1',null)
 }
 changeProject(next)
}
const singleBackup=project=>JSON.stringify({format:'thesis-desk',version:5,project:normalize(project)});
function backup(all=false,projects=readProjects(all)){
 if(!projects.size||[...projects.keys()].some(id=>damaged.has(id)))throw Error('missing or damaged');
 const rows=[...projects.values()];
 return JSON.stringify({format:'thesis-desk',version:5,...(all?{projects:rows}:{project:rows[0]})})
}
function exportBackup(all){
 try{
  const projects=readProjects(all),ids=[...projects.keys()];
  const bad=ids.filter(id=>damaged.has(id));
  const healthy=ids.filter(id=>!damaged.has(id));
  if(bad.length){
   if(!healthy.length)return notice(t('请在数据健康检查中分开导出原始与可恢复内容。','Use Storage health to recover data.'));
   if(!window.confirm(t('有 '+bad.length+' 篇异常。只备份其余 '+healthy.length+' 篇？异常内容请另行导出。','Skip '+bad.length+' damaged theses and back up '+healthy.length+' healthy ones?')))return;
   for(const id of bad)projects.delete(id);
   download('thesis-backup-partial-'+Date.now()+'.json',backup(true,projects));
   const now=Date.now();
   for(const id of healthy)writable(prefix+id+'.exported',now);
   render();notice(t('已发起部分备份，请另行抢救异常记录。','Partial backup requested. Recover damaged entries separately.'));return
  }
  const content=backup(all,projects);
  const name=all?'all':projectName(state).replace(/[^\p{L}\p{N}_-]/gu,'_').slice(0,32);
  const stamp=new Date().toISOString().replace(/[-:.]/g,'');
  download('thesis-backup-'+name+'-'+(all?'':active.slice(-6)+'-')+stamp+'.json',content);
  const now=Date.now();
  for(const id of ids)writable(prefix+id+'.exported',now);
  if(all)writable('thesis.lastBatch',now);
  render()
 }catch{notice(t('无法读取论文，请刷新后核对。','Cannot read project. Reload and check.'))}
}
function parseBatch(text){
 const data=JSON.parse(text);
 if(!Object.hasOwn(data,'projects'))return [parseBackup(text)];
 if(data.format!=='thesis-desk'||![3,4,5].includes(data.version))throw Error('version');
 if(!Array.isArray(data.projects)||data.projects.length>1000||!data.projects.length||'project' in data)throw Error('format');
 return data.projects.map(project=>parseBackup(JSON.stringify({format:data.format,version:data.version,project})))
}
function parseBackup(text){
 const data=JSON.parse(text);
 if(data?.format!=='thesis-desk')throw Error('format');
 if(![2,3,4,5].includes(data.version))throw Error('version');
 const p=data.version<4?migrateLegacy(data.project):data.project;
 if(!p||typeof p!=='object'||Array.isArray(p))throw Error('invalid project');
 const validList=arr=>Array.isArray(arr)&&arr.every(x=>typeof x==='string'&&x.length>0&&x.length<=512);
 if(!validList(p.team)||!validList(p.favorites))throw Error('invalid list');
 if(p.school?.due?.[8])throw Error('dateConflict');
 if(data.version<5&&!Object.hasOwn(p,'modes'))p.modes=p.extraAudit?[p.kind+':quant']:[];
 const safe=normalize(p);
 // v1.1.0 and v1.1.1 produced version 2 backups without teamBasis.
 for(const key of Object.keys(safe)){
  if(key==='team'||key==='favorites')continue;
  if(data.version<4&&!Object.hasOwn(p,key)&&['extraAudit','preferences'].includes(key))continue;
  if(data.version===2&&!Object.hasOwn(p,key)&&(key==='teamBasis'||Object.hasOwn(studyDefaults(),key)))continue;
  if(!same(safe[key],p[key]))throw Error('invalid project')
 }
 const skippedRoles=unique(p.team.filter(id=>!safe.team.includes(id)));
 const skippedStars=unique(p.favorites.filter(id=>!favoriteIds.has(skillPath(id))));
 return {project:safe,skippedRoles,skippedStars}
}
function restorePreview({project:p,skippedRoles,skippedStars}){
 const lines=[t('将「'+projectName(p)+'」恢复为新副本，保留现有论文？','Restore “'+projectName(p)+'” as a separate copy?'),
  t('保留任务 '+p.tasks.length+' 条、角色 '+p.team.length+' 个、收藏 '+p.favorites.length+' 项。',
    'Keeping '+p.tasks.length+' custom tasks, '+p.team.length+' roles and '+p.favorites.length+' favorites.')];
 lines.push(t('导师意见 '+p.feedback.length+' 条、复盘 '+p.practice.length+' 条、验收 '+p.gates.length+'/20、自查 '+p.audit.length+' 项。',
  'Feedback '+p.feedback.length+' · Rehearsals '+p.practice.length+' · Checks '+p.gates.length+'/20 · Review items '+p.audit.length));
 for(const [list,label] of [[skippedRoles,t('失效角色','Unavailable roles')],[skippedStars,t('失效收藏','Unavailable favorites')]]){
  if(list.length)lines.push(label+' ('+list.length+') · '+list.slice(0,6).map(x=>x.slice(0,70)).join(', ')+(list.length>6?' …':''))
 }
 if(skippedRoles.length||skippedStars.length)lines.push(t('确认后跳过以上失效项。原备份不变。','Continue to skip these entries. The backup file stays intact.'));
 return lines.join('\n')
}

function storageWarning(){
 return volatile?panel(t('仅本次会话有效','Temporary session'),t('浏览器未能保存更改。离开前请在项目生成器导出 JSON。','Storage failed. Export JSON in Project kit before leaving.')):
 repaired?panel(t('检测到异常记录','Incompatible records detected'),t('已跳过异常内容，原始数据未修复。请到项目生成器的数据健康检查导出原始记录与可恢复内容。','Invalid values skipped. Use Storage health in Project kit to export original and recoverable data.')):''
}
function projectManager(){
 const projects=readProjects();
 const options=[...projects].map(([id,p],i)=>[id,(i+1)+' · '+projectName(p)]);
 return panel(t('我的论文','My theses'),`<div class="fields">
 ${select('projectId',t('切换论文','Switch project'),options,active)}
 ${button('create',t('新建论文','New thesis'),'','primary')}${button('rename',t('重命名','Rename'))}
 ${button('duplicate',t('完整复制为修改稿','Duplicate for revision'))}${button('delete',t('删除','Delete'),'','danger')}</div>
 <div class="row">${button('backup',t('导出 JSON 备份','Export JSON'))}${button('backupAll',t('备份全部论文','Back up all'))}${button('restore',t('从 JSON 恢复','Import JSON'))}
 <input type="file" hidden accept=".json,application/json" id="backupFile"></div>
  <p>${t('可备份当前论文或全部论文，含进度、团队、收藏和复盘记录。文件名可能包含题目，请私下保管。恢复前可预览，确认后另存副本。','Back up one or all projects, including progress, roles, favorites and reviews. Filenames may contain the title. Keep files private. Preview before importing copies.')}</p>${importStatus()}${healthPanel(projects)}${historyPanel()}`)
}
let creationDraft;
function refreshManager(section){
 const opened=[...document.querySelectorAll('.workspace-info[open]')].map(x=>x.id).filter(Boolean);
 render();
 for(const id of [...opened,section]){
  const el=id?by(id):null;
  if(el)el.open=true
 }
}
function projectAction(act,v){
 if(act==='openSample'){openSample();return true}
 if(act==='returnFromSample'){
  const previous=tabRead(sampleReturnKey);
  if(isSample(active)&&projectIds().includes(previous)&&!isSample(previous))changeProject(previous);
  else location.hash='project';
  return true
 }
 if(act==='copyLost'||act==='discardLost'){
  if(strandedDrafts().includes(v)){
   if(act==='copyLost'){
    const row=[...document.querySelectorAll('[data-act=copyLost]')].find(el=>el.dataset.val===v);
    if(row)copy(row.closest('details').querySelector('pre').textContent)
   }else if(window.confirm(t('丢弃此草稿？','Discard draft?'))){tabWrite(v,null);render()}
  }
  return true
 }
 if(act==='create'){
  by('modal').innerHTML=`<dialog id="createProject" aria-labelledby="createHeading">
   <h2 id="createHeading">${t('新建论文','New thesis')}</h2><label>${t('题目（可稍后填写）','Title (optional)')}<input id="newTitle" maxlength="100" autofocus></label>
   <p>${t('从当前论文复制哪些内容？默认不复制。','Optional items to copy from this project')}</p>
   <div class="row">${[['tasks','任务、阶段验收与答辩日期','Tasks, stage, checks & defense date'],['team','团队配置','Team'],['stars','技能收藏','Favorites']].map(([k,zh,en])=>`<label><input type="checkbox" id="inherit-${k}"> ${t(zh,en)}</label>`).join('')}</div>
   <p>${t('新建会重置专业、论文类型、院校要求、手动节点、自查、意见、复盘和工具偏好。如需保留这些内容，请使用完整复制。','New theses reset discipline, design, rules, custom dates, reviews, feedback, rehearsals and preferences. Duplicate to keep these.')}</p>
   <div class="row">${button('cancel',t('取消','Cancel'))}${button('confirmNew',t('创建并切换','Create and switch'),'','primary')}</div></dialog>`;
  creationDraft=attachDraft(by('createProject'),'create',null);
  by('createProject').showModal()
 }else if(act==='cancel')by('createProject').close();
 else if(act==='confirmNew'){if(newProject(by('newTitle').value,{tasks:by('inherit-tasks').checked,team:by('inherit-team').checked,stars:by('inherit-stars').checked},true))creationDraft.clear();
  else {creationDraft.persist();creationDraft.hint.textContent=t('创建失败，已保留输入。请释放空间后重试。','Creation failed. Free space and retry.')}
 }
 else if(act==='rawData'||act==='salvage'){
  if(projectIds().includes(v)){
   try{
    const key=prefix+v;
    if(act==='rawData'){
     // A failed disk write keeps the newest value in memory; include it so the
     // diagnostic export never replaces pending input with null.
     const raw=Object.fromEntries(keys().filter(k=>k===key||k.startsWith(key+'.')).map(k=>[k,
      memory.has(k)?JSON.stringify(memory.get(k)):localStorage.getItem(k)]));
     download('thesis-backup-raw-'+v+'.json',JSON.stringify({format:'thesis-desk-raw',raw}))
    }else download('thesis-backup-salvaged-'+v+'.json',singleBackup(readProject(v)))
   }catch{notice(t('原始记录无法读取。','Raw records unavailable.'))}
  }
 }else if(act==='duplicate')duplicate(readProject(active));
 else if(act==='retryImport')restoreRows(importRows.filter(r=>!r.saved));
 else if(act==='checkStorage'){healthResult=probe();refreshManager('health')}
 else if(act==='snapshot'){
  const title=window.prompt(t('为当前版本命名','Name this version'));
  if(title?.trim()){saveVersion(readProject(active),title.trim().slice(0,60));refreshManager('historyPanel')}
 }else if(['restoreVersion','dropVersion','lockVersion','exportVersion'].includes(act)){
  const key=prefix+active+'.version.'+v,row=versions().find(x=>x.key===key);
  if(row&&act==='restoreVersion')duplicate(row.project);
  else if(row&&act==='exportVersion')download('thesis-backup-version-'+row.time+'.json',singleBackup(row.project));
  else if(row&&act==='lockVersion'){
   if(!writable(key,{time:row.time,name:row.name,project:row.project,locked:!row.locked}))notice(t('未能更改锁定状态。','Lock change failed.'));
   refreshManager('historyPanel')
  }
  else if(row&&!row.locked&&window.confirm(t('删除这个本地快照？','Delete this local snapshot?'))){write(key,null);refreshManager('historyPanel')}
 }
 else if(act==='rename'){
  const name=window.prompt(t('重命名当前论文，进度将保留。','Rename this project and keep its progress.'),state.topic);
  if(name!==null){state.topic=name.trim().slice(0,100);save();render()}
 }else if(act==='delete'){
  if(window.confirm(t('删除「'+projectName(state)+'」的全部本地记录？无法撤销，请先导出备份。','Delete all records for “'+projectName(state)+'”? This cannot be undone.')))deleteCurrent()
 }else if(act==='backup'||act==='backupAll')exportBackup(act==='backupAll');
 else if(act==='restore')by('backupFile').click();
 else return false;
 return true
}
async function importBackup(file){
 if(!file)return;
 try{
  if(file.size>10*1024*1024)throw Error('size');
  const rows=parseBatch(await file.text());
  const size=rows.reduce((sum,r)=>sum+JSON.stringify(r.project).length+80,0);
  const check=probe(size)?t('空间试写通过','Storage probe passed'):t('空间可能不足，失败项可单独重试','Storage may be limited. Retry failed items separately.');
  const intro=check+' · ≈ '+Math.ceil(size*2/1024)+' KiB\n'+t('将导入 '+rows.length+' 篇论文。','Import '+rows.length+' projects.');
  if(!window.confirm([intro,...rows.slice(0,6).map(restorePreview),rows.length>6?t('另有 '+(rows.length-6)+' 篇，继续查看。','More projects to review.'):''].join('\n\n')))return;
  for(let i=6;i<rows.length;i+=6)if(!window.confirm(rows.slice(i,i+6).map(restorePreview).join('\n\n')))return;
  importRows=rows.map(r=>({...r,saved:false}));
  restoreRows(importRows)
 }catch(err){
  if(err.message==='dateConflict')return notice(t('答辩日字段冲突，未导入。请核对原文件的 date 与 school.due[8]。','Conflicting defense dates. Check date and school.due[8].'));
  if(err.message==='version')return notice(t('备份版本不受支持，原记录未变。','Unsupported backup version. No changes made.'));
  notice(t('无法导入。请选择本站导出的完整 JSON（最多 1000 篇、10 MB）。','Choose a valid Thesis Desk JSON backup up to 1000 projects and 10 MB.'))}
}
function syncProject(){
 const ids=projectIds();
 if(!ids.includes(active)){
  const oldCreate=draftKey(active)+'.create',title=by('createProject')?.open?by('newTitle').value:undefined;
  if(ids.length)changeProject(ids[0]);else newProject('');
  if(title!==undefined){
   tabWrite(oldCreate,null);
   if(tabRead(draftKey(active)+'.create')){
    tabWrite(oldCreate,JSON.stringify({values:{newTitle:title}}));render();return
   }
   projectAction('create');
   by('newTitle').value=title;
   for(const k of ['tasks','team','stars'])by('inherit-'+k).checked=false;
   creationDraft.persist();
   creationDraft.hint.textContent=t('原论文已删除，保留了新题目，已取消继承。','Original deleted. Title kept, copying disabled.')
  }
  notice(t('当前论文已在其他页面删除，已切换论文。','Project deleted in another tab. Switched projects.'));return
 }
 const p=readProject(active),changed=!same(p,before);
 if(!changed&&page()!=='project')return;
 if(document.querySelector('dialog[open]'))return;
 const focus=document.activeElement,id=focus?.id;
 const selection=[focus?.selectionStart,focus?.selectionEnd];
 const titleChanged=state.topic!==p.topic;
 if(state.minutes!==p.minutes){deadline=0;remaining=p.minutes*60}
 adopt(active,p);render();
 if(id&&by(id)){
  by(id).focus({preventScroll:true});
  if(selection[0]!=null)by(id).setSelectionRange(...selection)
 }
 if(changed)notice(titleChanged?t('其他页面已更改论文题目。','Title changed in another tab.'):t('已同步其他页面的更改','Updated from another tab'))
}
window.addEventListener('storage',e=>{
 if(!e.key||e.key.startsWith(prefix))syncProject()
});

function projectNames(){return new Set([...readProjects().values()].map(projectName))}
function namedCopy(source,names,revision=false){
 const p=structuredClone(source),base=projectName(p);
 for(let i=1;revision||names.has(projectName(p));i++){
  const suffix=revision?t('（修改稿 '+i+'）',' (revision '+i+')'):t('（副本 '+i+'）',' (copy '+i+')');
  p.topic=base.slice(0,100-suffix.length)+suffix;
  if(!names.has(projectName(p)))break
 }
 names.add(projectName(p));
 return p
}
function duplicate(source){
 if(!createProject(namedCopy(source,projectNames(),true),true))
  notice(t('修改稿未保存，仍在原论文。请检查存储空间后重试。','Revision not saved. Still on the original thesis. Check storage and retry.'))
}
let importRows=[],healthResult=null;
function restoreRows(rows){
 const names=projectNames();
 let last;
 for(const row of rows){
  const p=namedCopy(row.project,names),id=uid();
  row.name=projectName(p);
  row.saved=writable(prefix+id,p);
  if(row.saved)delete row.project;
  if(row.saved)last=id
 }
 if(last)changeProject(last);else render();
 const failed=importRows.filter(r=>!r.saved).length;
 notice(failed?t('未导入 '+failed+' 篇，请保留原文件。',failed+' failed. Keep your backup.'):t('已恢复为独立副本','Restored as separate copies'))
}
function importStatus(){
 if(!importRows.length)return '';
 const failed=importRows.some(r=>!r.saved);
 return '<div class="record" role="status"><strong>'+t('最近一次导入','Last import')+'</strong><ul>'+
 importRows.map(r=>'<li>'+esc(r.name)+' · '+(r.saved?t('已写入并回读','Saved and verified'):t('写入失败','Failed'))+'</li>').join('')+'</ul>'+
 (failed?'<p>'+t('请释放空间并在刷新前重试。失败项仅暂存于此页，请保留原文件。','Free space and retry before reloading. Failed rows are held on this page only. Keep the file.')+'</p>'+button('retryImport',t('只重试失败项','Retry failed items')):'')+'</div>'
}
function stamp(ms){
 return Number.isFinite(ms)?new Date(ms).toLocaleString(t('zh-CN','en')):t('暂无','None')
}
function healthPanel(projects=readProjects()){
 let size=0,bad=0;
 for(const k of keys()){
  try{
   const raw=localStorage.getItem(k);
   if(raw!==null){size+=k.length+raw.length;JSON.parse(raw)}
  }catch{bad++}
 }
 const issues=[...projects].flatMap(([id,p])=>{
  if(!damaged.has(id))return [];
  return ['<div class="record">'+esc(projectName(p))+' · '+esc(id)+'<div class="row">'+
   button('rawData',t('导出原始记录','Export raw data'),id)+button('salvage',t('导出可恢复内容','Export recoverable data'),id)+'</div></div>']
 });
 const status=volatile?t('部分更改仅在内存','Some changes in memory'):healthResult===null?t('未试写','Not tested'):
  healthResult?t('可写入','Writable'):t('无法试写','Write test failed');
 return '<details class="workspace-info" id="health" '+(issues.length?'open':'')+'><summary>'+t('数据健康检查','Storage health')+' · ≈ '+Math.ceil(size*2/1024)+' KiB</summary>'+
 '<p>'+status+' · '+t('临时更改 ','Temporary keys ')+memory.size+' · '+t('损坏的 JSON ','Invalid JSON ')+bad+'</p>'+
 '<p>'+t('上次发起备份（请另行确认文件已下载）','Last export requested. Verify the downloaded file separately.')+'</p>'+
 '<p>'+t('当前论文 ','This thesis ')+stamp(readMeta(prefix+active+'.exported'))+' · '+t('全部论文 ','All theses ')+stamp(readMeta('thesis.lastBatch'))+'</p>'+
 (issues.length?'<p>'+t('异常论文 · 原始记录仅供排查，不能直接导入。可恢复 JSON 可能缺项，请逐篇核对并保留原件。','Damaged theses. Raw exports are for diagnosis only. Check recovered JSON for missing data.')+'</p>'+issues.join(''):'')+
 button('checkStorage',t('重新检查写入','Test storage'))+'</details>'
}
function versions(){
 return keys().filter(k=>k.startsWith(prefix+active+'.version.')).flatMap(key=>{
  const row=readMeta(key);
  if(!row||!Number.isFinite(row.time)||typeof row.name!=='string'||!row.project||typeof row.project!=='object'||Array.isArray(row.project))return [];
  const p=row.project;
  if(!Object.hasOwn(p,'modes'))p.modes=p.extraAudit?[p.kind+':quant']:[];
  if(!same(normalize(p),p))return [];
  return [{...row,key}]
 }).sort((a,b)=>b.time-a.time)
}
function saveVersion(project,name){
 const rows=versions(),group=rows.filter(r=>!!r.name===!!name);
 const oldest=group.filter(r=>!r.locked).at(-1);
 if(group.length>=5&&!oldest)return notice(t('该组版本均已锁定，请先解锁一个。','Unlock a snapshot in this group first.'));
 const key=group.length>=5?oldest.key:prefix+active+'.version.'+uid();
 const time=Math.max(Date.now(),(rows[0]?.time||0)+1);
 if(volatile||!writable(key,{time,name,project,locked:false}))notice(t('快照未保存，请导出 JSON。','Snapshot failed. Export JSON.'))
}
function compareVersion(p){
 const fields=[
  ['topic','题目','Title'],['stage','阶段','Stage',x=>label(steps[x])],['kind','类型','Design',x=>label(kinds[x])],
  ['major','专业','Discipline',x=>label(majors[x])],['date','答辩日','Defense date'],
  ['school','院校要求','Requirements',x=>schoolFields.map(([k,zh,en])=>t(zh,en)+' '+countText(x[k])).concat(x.format,x.submit,...x.due.map((d,i)=>d?label(steps[i])+' '+d:'')).filter(Boolean).join(' · ')],['team','角色','Roles',x=>x.map(id=>roleName(id)).join(' · ')],
  ['tasks','任务','Tasks'],['done','已完成','Completed',x=>x.map(i=>i+1).join(', ')],
  ['feedback','导师意见','Feedback',x=>x.map(r=>recordLine('feedback',r)).join(' / ')],
  ['practice','答辩复盘','Rehearsals',x=>x.map(r=>recordLine('practice',r)).join(' / ')],
  ['gates','验收','Gates',x=>x.map(i=>label(steps[Math.floor(i/2)])+' '+acceptance[Math.floor(i/2)][2*(i%2)+Number(english)]).join(' / ')],['audit','自查','Checks',x=>x.map(i=>label(reviewItems[i])).join(' / ')],
  ['preferences','工具偏好','Preferences',x=>x.map(k=>optionsForSkills.find(o=>o[0]===k)[1+Number(english)]).join(' · ')],['modes','方法','Methods'],['favorites','收藏','Favorites',x=>x.map(id=>title(skillById.get(Number(id)))).join(' · ')],
  ['backtest','策略回测','Trading backtest'],['client','客户端','Client'],['roleLang','角色语言','Role language'],['minutes','演练时长','Duration']
 ];
 const diff=fields.flatMap(([k,zh,en,show=x=>typeof x==='string'?x:JSON.stringify(x)])=>
  same(p[k],state[k])?[]:['<li><strong>'+t(zh,en)+'</strong>　'+esc(show(p[k])||'—')+' → '+esc(show(state[k])||'—')+'</li>']);
 return '<details class="version-diff"><summary>'+t('快照 → 当前论文','Snapshot → Current')+' · '+diff.length+'</summary><ul>'+diff.join('')+'</ul></details>'
}
function historyPanel(){
 const rows=versions();
 return '<details class="workspace-info" id="historyPanel"><summary>'+t('论文版本历史','Version history')+' · '+rows.length+'/10</summary>'+
 '<p>'+t('手动和自动各保留 5 个。锁定可防止轮换与删除。恢复会新建修改稿，快照可单独导出为 JSON。全部备份不含快照或未提交草稿。','Keep five per group. Lock to prevent rotation and deletion. Restore as a copy or export one snapshot. Full backups exclude history and drafts.')+'</p>'+
 button('snapshot',t('保存当前版本','Save version'))+
 [true,false].map(manual=>{
  const group=rows.filter(r=>!!r.name===manual);
  return '<h3>'+ (manual?t('手动版本','Manual'):t('切换阶段前','Before stage changes'))+' · '+group.length+'/5</h3>'+
   group.map(({name,time,project:p,key,locked})=>{
    const id=key.split('.').pop();
    return '<div class="record"><strong>'+esc(name||label(steps[p.stage]))+'</strong> · '+stamp(time)+(locked?t(' · 已锁定',' · Locked'):'')+
     '<p>'+t('已完成 ','Completed ')+p.done.length+'/'+(10+p.tasks.length)+' · '+t('意见已处理 ','Feedback resolved ')+p.feedback.filter(r=>r.done).length+'/'+p.feedback.length+'</p>'+
     compareVersion(p)+'<div class="row">'+button('restoreVersion',t('恢复为修改稿','Restore as copy'),id)+
     button('exportVersion',t('导出此版本','Export JSON'),id)+button('lockVersion',locked?t('解锁','Unlock'):t('锁定','Lock'),id)+
     (locked?'':button('dropVersion',t('删除快照','Delete snapshot'),id))+'</div></div>'
   }).join('')
 }).join('')+'</details>'
}
