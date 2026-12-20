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
 Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s));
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
function read(k){
 if(memory.has(k))return memory.get(k);
 let raw;
 try{raw=localStorage.getItem(k)}catch{volatile=true;return null}
 try{return JSON.parse(raw)}catch{repaired=true;return null}
}
function keys(){
 let all=[];
 try{for(let i=0;i<localStorage.length;i++)all.push(localStorage.key(i))}catch{volatile=true}
 return unique([...all,...memory.keys()]).filter(k=>typeof k==='string'&&k.startsWith(prefix)&&memory.get(k)!==null)
}
function write(k,v){
 try{
  if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));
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
function readProject(id){
 const key=prefix+id,base=read(key),source=base?.preferences?base:migrateLegacy(base),p=normalize(source);
 if(!source||!same({...p,...source},p))repaired=true;
 const tasks=new Map(p.taskIds.map((k,i)=>[k,p.tasks[i]]));
 const initialIds=checkIds(p);
 const checked=new Set(p.done.map(i=>initialIds[i])),saved=new Set(p.favorites);
 for(const k of keys().filter(k=>k.startsWith(key+'.')).sort()){
  const [part,token]=k.slice(key.length+1).split('.'),v=read(k);
  if(collections.includes(part)){
   if(!token){
    // Read the old whole-array override before applying individual edits.
    const rows=migrateLegacy({[part]:v})[part];
    p[part]=cleanStudy({[part]:rows})[part];
    if(!same(rows,p[part]))repaired=true
   }else{
    const i=p[part].findIndex(r=>r.id===token);
    if(v===false){if(i>=0)p[part].splice(i,1)}
    else if(v?.id===token&&same(v,cleanStudy({[part]:[v]})[part][0])){
     if(i<0)p[part].push(v);else p[part][i]=v
    }else repaired=true
   }
  }else if(part==='school'){
   const school=migrateLegacy({school:v}).school;
   p.school=cleanStudy({school}).school;
   if(!same(school,p.school))repaired=true
  }else if(part==='schoolV4'){
   p.school=cleanStudy({school:v}).school;
   if(!same(v,p.school))repaired=true
  }else if(part==='task'&&itemId.test(token)){
   if(v===false)tasks.delete(token);else if(typeof v==='string'&&v.trim())tasks.set(token,v.slice(0,160));
   else repaired=true
  }else if((part==='check'||part==='star')&&typeof v==='boolean'){
   const set=part==='check'?checked:saved;
   if(v)set.add(token);else set.delete(token)
  }else if(scalar.includes(part)){
   const value=normalize({[part]:v})[part];
   if(!same(v,value))repaired=true;
   p[part]=value
  }
 }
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
  if(k!==tabKey&&v)notice(t('草稿仅在本页暂存，刷新前请提交。','Submit this draft before reloading.'))
 }
}
function clearDrafts(id){
 const all=new Set(tabCache.keys());
 try{for(let i=0;i<sessionStorage.length;i++)all.add(sessionStorage.key(i))}catch{}
 for(const k of all)if(k===draftKey(id)||k?.startsWith(draftKey(id)+'.'))tabWrite(k,null)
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
 discard.onclick=()=>{fill(initial);baseline=original;clear();reset()};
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
 const ids=projectIds(),last=read(lastKey),tab=tabRead(tabKey);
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
let before=structuredClone(state),english=read(languageKey)==='en';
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
function save(){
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
 if(!other.has('stage')&&before.stage!==state.stage)saveVersion(latest,'');
 for(const [k,v] of changes)write(prefix+active+'.'+(k==='school'?'schoolV4':k),v);
 adopt(active);
 if(volatile){
  const warning=document.getElementById?.('storageStatus');
  if(warning)warning.innerHTML=storageWarning();
  notice(t('无法持久保存，请立即导出 JSON。','Storage unavailable. Export JSON now.'))
 }
 return true
}
function changeProject(id){
 if(!projectIds().includes(id))return syncProject();
 adopt(id);tabWrite(tabKey,id);write(lastKey,id);
 deadline=0;remaining=state.minutes*60;question=0;render()
}
function newProject(topic,inherit={}){
 const p=defaults();
 p.topic=topic.trim().slice(0,100);
 if(inherit.tasks)Object.assign(p,{tasks:state.tasks,taskIds:state.taskIds,done:state.done,date:state.date,stage:state.stage,gates:state.gates});
 if(inherit.team)Object.assign(p,{team:state.team,teamBasis:state.teamBasis,roleLang:state.roleLang,client:state.client});
 if(inherit.stars)p.favorites=[...fav];
 createProject(p)
}
function createProject(p){
 const id=uid();
 write(prefix+id,normalize(p));changeProject(id)
}
function writable(k,v){
 try{
  const json=JSON.stringify(v);
  localStorage.setItem(k,json);
  return localStorage.getItem(k)===json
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
 if(volatile||!probe())return cancel();
 const next=rest[0]||uid();
 if(!rest.length&&!writable(prefix+next,defaults()))return cancel();
 try{
  localStorage.removeItem(key);
  if(localStorage.getItem(key)!==null)throw Error('delete')
 }catch{
  if(!rest.length)try{localStorage.removeItem(prefix+next)}catch{}
  return cancel()
 }
 removedTask.delete(removed);clearDrafts(removed);
 for(const k of keys())if(k.startsWith(key+'.'))write(k,null);
 if(key===prefix+'first'){
  write('thesis-desk.v1',null);write('undergrad-thesis.favorites.v1',null)
 }
 changeProject(next)
}
function backup(all=false){
 const ids=all?projectIds():[active];
 if(!ids.length||!ids.every(id=>projectIds().includes(id)&&read(prefix+id)))throw Error('missing');
 const rows=ids.map(readProject);
 return JSON.stringify({format:'thesis-desk',version:4,...(all?{projects:rows}:{project:rows[0]})})
}
function exportBackup(all){
 try{
  const content=backup(all);
  const name=all?'all':projectName(state).replace(/[^\p{L}\p{N}_-]/gu,'_').slice(0,32);
  const stamp=new Date().toISOString().replace(/[-:.]/g,'');
  download('thesis-backup-'+name+'-'+(all?'':active.slice(-6)+'-')+stamp+'.json',content);
  const now=Date.now();
  for(const id of all?projectIds():[active])writable(prefix+id+'.exported',now);
  if(all)writable('thesis.lastBatch',now);
  render()
 }catch{notice(t('无法读取论文，请刷新后核对。','Cannot read project. Reload and check.'))}
}
function parseBatch(text){
 const data=JSON.parse(text);
 if(!Object.hasOwn(data,'projects'))return [parseBackup(text)];
 if(data.format!=='thesis-desk'||![3,4].includes(data.version))throw Error('version');
 if(!Array.isArray(data.projects)||data.projects.length>1000||!data.projects.length||'project' in data)throw Error('format');
 return data.projects.map(project=>parseBackup(JSON.stringify({format:data.format,version:data.version,project})))
}
function parseBackup(text){
 const data=JSON.parse(text);
 if(data?.format!=='thesis-desk')throw Error('format');
 if(![2,3,4].includes(data.version))throw Error('version');
 const p=data.version<4?migrateLegacy(data.project):data.project;
 if(!p||typeof p!=='object'||Array.isArray(p))throw Error('invalid project');
 const validList=arr=>Array.isArray(arr)&&arr.every(x=>typeof x==='string'&&x.length>0&&x.length<=512);
 if(!validList(p.team)||!validList(p.favorites))throw Error('invalid list');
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
 repaired?panel(t('已修复不兼容的记录','Incompatible entries repaired'),t('已保留有效内容。请核对项目和收藏，导出备份后可新建论文。','Valid entries were kept. Check your project and favorites before exporting a backup.')):''
}
function projectManager(){
 const options=projectIds().map((id,i)=>[id,(i+1)+' · '+projectName(readProject(id))]);
 return panel(t('我的论文','My theses'),`<div class="fields">
 ${select('projectId',t('切换论文','Switch project'),options,active)}
 ${button('create',t('新建论文','New thesis'),'','primary')}${button('rename',t('重命名','Rename'))}
 ${button('duplicate',t('完整复制为修改稿','Duplicate for revision'))}${button('delete',t('删除','Delete'),'','danger')}</div>
 <div class="row">${button('backup',t('导出 JSON 备份','Export JSON'))}${button('backupAll',t('备份全部论文','Back up all'))}${button('restore',t('从 JSON 恢复','Import JSON'))}
 <input type="file" hidden accept=".json,application/json" id="backupFile"></div>
 <p>${t('可备份当前论文或全部论文，含进度、团队、收藏和复盘记录。文件名可能包含题目，请私下保管。恢复前可预览，确认后另存副本。','Back up one or all projects, including progress, roles, favorites and reviews. Filenames may contain the title. Keep files private. Preview before importing copies.')}</p>${importStatus()}${healthPanel()}${historyPanel()}`)
}
let creationDraft;
function refreshManager(section){
 const opened=[...document.querySelectorAll('.workspace-info[open]')].map(x=>x.id);
 render();
 for(const id of [...opened,section])by(id).open=true
}
function projectAction(act,v){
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
 else if(act==='confirmNew'){creationDraft.clear();newProject(by('newTitle').value,{tasks:by('inherit-tasks').checked,team:by('inherit-team').checked,stars:by('inherit-stars').checked})}
 else if(act==='duplicate')duplicate(readProject(active));
 else if(act==='retryImport')restoreRows(importRows.filter(r=>!r.saved));
 else if(act==='checkStorage'){healthResult=probe();refreshManager('health')}
 else if(act==='snapshot'){
  const title=window.prompt(t('为当前版本命名','Name this version'));
  if(title?.trim()){saveVersion(readProject(active),title.trim().slice(0,60));refreshManager('historyPanel')}
 }else if(act==='restoreVersion'||act==='dropVersion'){
  const key=prefix+active+'.version.'+v,row=versions().find(x=>x.key===key);
  if(row&&act==='restoreVersion')duplicate(row.project);
  else if(row&&window.confirm(t('删除这个本地快照？','Delete this local snapshot?'))){write(key,null);refreshManager('historyPanel')}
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
  if(err.message==='version')return notice(t('备份版本不受支持，原记录未变。','Unsupported backup version. No changes made.'));
  notice(t('无法导入。请选择本站导出的完整 JSON（最多 1000 篇、10 MB）。','Choose a valid Thesis Desk JSON backup up to 1000 projects and 10 MB.'))}
}
function syncProject(){
 const ids=projectIds();
 if(!ids.includes(active)){
  clearDrafts(active);
  if(ids.length)changeProject(ids[0]);else newProject('');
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

function projectNames(){return new Set(projectIds().map(id=>projectName(readProject(id))))}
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
function duplicate(source){createProject(namedCopy(source,projectNames(),true))}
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
function healthPanel(){
 let size=0,bad=0;
 for(const k of keys()){
  try{
   const raw=localStorage.getItem(k);
   if(raw!==null){size+=k.length+raw.length;JSON.parse(raw)}
  }catch{bad++}
 }
 const status=volatile?t('部分更改仅在内存','Some changes in memory'):healthResult===null?t('未试写','Not tested'):
  healthResult?t('可写入','Writable'):t('无法试写','Write test failed');
 return '<details class="workspace-info" id="health"><summary>'+t('数据健康检查','Storage health')+' · ≈ '+Math.ceil(size*2/1024)+' KiB</summary>'+
 '<p>'+status+' · '+t('临时更改 ','Temporary keys ')+memory.size+' · '+t('损坏的 JSON ','Invalid JSON ')+bad+'</p>'+
 '<p>'+t('上次发起备份（请另行确认文件已下载）','Last export requested. Verify the downloaded file separately.')+'</p>'+
 '<p>'+t('当前论文 ','This thesis ')+stamp(read(prefix+active+'.exported'))+' · '+t('全部论文 ','All theses ')+stamp(read('thesis.lastBatch'))+'</p>'+
 button('checkStorage',t('重新检查写入','Test storage'))+'</details>'
}
function versions(){
 return keys().filter(k=>k.startsWith(prefix+active+'.version.')).flatMap(key=>{
  const row=read(key);
  if(!row||!Number.isFinite(row.time)||typeof row.name!=='string'||!same(normalize(row.project),row.project))return [];
  return [{...row,key}]
 }).sort((a,b)=>b.time-a.time)
}
function saveVersion(project,name){
 const key=prefix+active+'.version.'+uid();
 if(volatile||!writable(key,{time:Date.now(),name,project})){
  notice(t('快照未保存，请导出 JSON。','Snapshot failed. Export JSON.'));return
 }
 for(const old of versions().slice(5))write(old.key,null)
}
function historyPanel(){
 const rows=versions();
 return '<details class="workspace-info" id="historyPanel"><summary>'+t('论文版本历史','Version history')+' · '+rows.length+'/5</summary>'+
 '<p>'+t('手动保存或切换阶段前自动记录。只保留本机最近 5 个快照，恢复会新建修改稿。快照与未提交草稿不随 JSON 导出。','Save manually or automatically before stage changes. The latest five local snapshots restore as separate copies. JSON excludes snapshots and drafts.')+'</p>'+
 button('snapshot',t('保存当前版本','Save version'))+
 rows.map(({name,time,project:p,key})=>{
  const id=key.split('.').pop();
  return '<div class="record"><strong>'+esc(name||t('阶段切换前','Before stage change'))+'</strong> · '+stamp(time)+' · '+label(steps[p.stage])+
   '<p>'+t('已完成 ','Completed ')+p.done.length+'/'+(10+p.tasks.length)+' · '+t('意见已处理 ','Feedback resolved ')+p.feedback.filter(r=>r.done).length+'/'+p.feedback.length+'</p><div class="row">'+
   button('restoreVersion',t('恢复为修改稿','Restore as copy'),id)+button('dropVersion',t('删除快照','Delete snapshot'),id)+'</div></div>'
 }).join('')+'</details>'
}
