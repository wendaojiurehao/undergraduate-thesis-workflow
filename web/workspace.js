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
const scalar=[...Object.keys(studyDefaults()),'backtest','major','kind','stage','team','teamBasis','client','topic','date','minutes','roleLang'];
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
const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const checkIds=p=>steps.map((_,i)=>'stage-'+i).concat(p.taskIds.map(id=>'custom-'+id));
function readProject(id){
 const key=prefix+id,source=read(key),p=normalize(source);
 if(!source||!same({...p,...source},p))repaired=true;
 const tasks=new Map(p.taskIds.map((k,i)=>[k,p.tasks[i]]));
 const initialIds=checkIds(p);
 const checked=new Set(p.done.map(i=>initialIds[i])),saved=new Set(p.favorites);
 for(const k of keys().filter(k=>k.startsWith(key+'.')).sort()){
  const [part,token]=k.slice(key.length+1).split('.'),v=read(k);
  if(part==='task'&&itemId.test(token)){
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
 try{if(v)sessionStorage.setItem(k,v);else sessionStorage.removeItem(k)}catch{
  if(k!==tabKey&&v)notice(t('草稿仅在本页暂存，刷新前请添加任务。','Add this draft before reloading.'))
 }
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
 if(!changes.length)return;
 if(!projectIds().includes(active)){syncProject();return}
 const latest=readProject(active);
 const other=new Map(delta(before,latest));
 if(changes.some(([k,v])=>other.has(k)&&!same(other.get(k),v))){
  adopt(active,latest);render();
  notice(t('另一页已修改同一项，已保留该页的版本，请核对。','This item changed in another tab. Review its saved value.'));
  return
 }
 for(const [k,v] of changes)write(prefix+active+'.'+k,v);
 adopt(active);
 if(volatile)notice(t('无法持久保存，请立即导出 JSON。','Storage unavailable. Export JSON now.'))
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
function deleteCurrent(){
 if(!projectIds().includes(active))return syncProject();
 const removed=active,key=prefix+active;
 const rest=projectIds().filter(id=>id!==active);
 if(rest.length)changeProject(rest[0]);else newProject('');
 if(volatile)return notice(t('存储异常，已取消删除。','Storage unavailable. Deletion cancelled.'));
 removedTask.delete(removed);
 tabWrite(draftKey(removed),null);
 for(const k of keys())if(k===key||k.startsWith(key+'.'))write(k,null);
 if(key===prefix+'first'){
  write('thesis-desk.v1',null);write('undergrad-thesis.favorites.v1',null)
 }
 render()
}
function backup(all=false){
 const ids=all?projectIds():[active];
 if(!ids.length||!ids.every(id=>projectIds().includes(id)&&read(prefix+id)))throw Error('missing');
 const rows=ids.map(readProject);
 return JSON.stringify({format:'thesis-desk',version:3,...(all?{projects:rows}:{project:rows[0]})})
}
function exportBackup(all){
 try{
  const content=backup(all);
  const name=all?'all':projectName(state).replace(/[^\p{L}\p{N}_-]/gu,'_').slice(0,32);
  const stamp=new Date().toISOString().replace(/[-:.]/g,'');
  download('thesis-backup-'+name+'-'+(all?'':active.slice(-6)+'-')+stamp+'.json',content)
 }catch{notice(t('无法读取论文，请刷新后核对。','Cannot read project. Reload and check.'))}
}
function parseBatch(text){
 const data=JSON.parse(text);
 if(!Object.hasOwn(data,'projects'))return [parseBackup(text)];
 if(data.format!=='thesis-desk'||data.version!==3)throw Error('version');
 if(!Array.isArray(data.projects)||!data.projects.length||'project' in data)throw Error('format');
 return data.projects.map(project=>parseBackup(JSON.stringify({format:data.format,version:3,project})))
}
function parseBackup(text){
 const data=JSON.parse(text);
 if(data?.format!=='thesis-desk')throw Error('format');
 if(![2,3].includes(data.version))throw Error('version');
 const p=data.project;
 if(!p||typeof p!=='object'||Array.isArray(p))throw Error('invalid project');
 const validList=arr=>Array.isArray(arr)&&arr.every(x=>typeof x==='string'&&x.length>0&&x.length<=512);
 if(!validList(p.team)||!validList(p.favorites))throw Error('invalid list');
 const safe=normalize(p);
 // v1.1.0 and v1.1.1 produced version 2 backups without teamBasis.
 for(const key of Object.keys(safe)){
  if(key==='team'||key==='favorites')continue;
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
 for(const [list,label] of [[skippedRoles,t('失效角色','Unavailable roles')],[skippedStars,t('失效收藏','Unavailable favorites')]]){
  if(list.length)lines.push(label+' ('+list.length+') · '+list.slice(0,6).map(x=>x.slice(0,70)).join(', ')+(list.length>6?' …':''))
 }
 if(skippedRoles.length||skippedStars.length)lines.push(t('确认后跳过以上失效项。原备份不变。','Continue to skip these entries. The backup file stays intact.'));
 return lines.join('\\n')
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
 ${button('delete',t('删除','Delete'),'','danger')}</div>
 <div class="row">${button('backup',t('导出 JSON 备份','Export JSON'))}${button('backupAll',t('备份全部论文','Back up all'))}${button('restore',t('从 JSON 恢复','Import JSON'))}
 <input type="file" hidden accept=".json,application/json" id="backupFile"></div>
 <p>${t('可备份当前论文或全部论文，含进度、团队、收藏和复盘记录。文件名可能包含题目，请私下保管。恢复前可预览，确认后另存副本。','Back up one or all projects, including progress, roles, favorites and reviews. Filenames may contain the title. Keep files private. Preview before importing copies.')}</p>`)
}
function projectAction(act){
 if(act==='create'){
  by('modal').innerHTML=`<dialog id="createProject" aria-labelledby="createHeading">
   <h2 id="createHeading">${t('新建论文','New thesis')}</h2><label>${t('题目（可稍后填写）','Title (optional)')}<input id="newTitle" maxlength="100" autofocus></label>
   <p>${t('从当前论文复制哪些内容？默认不复制。','Optional items to copy from this project')}</p>
   <div class="row">${[['tasks','任务、阶段验收与答辩日期','Tasks, stage, checks & defense date'],['team','团队配置','Team'],['stars','技能收藏','Favorites']].map(([k,zh,en])=>`<label><input type="checkbox" id="inherit-${k}"> ${t(zh,en)}</label>`).join('')}</div>
   <div class="row">${button('cancel',t('取消','Cancel'))}${button('confirmNew',t('创建并切换','Create and switch'),'','primary')}</div></dialog>`;
  by('createProject').showModal()
 }else if(act==='cancel')by('createProject').close();
 else if(act==='confirmNew')newProject(by('newTitle').value,{tasks:by('inherit-tasks').checked,team:by('inherit-team').checked,stars:by('inherit-stars').checked});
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
  const intro=t('将导入 '+rows.length+' 篇论文。','Import '+rows.length+' projects.');
  if(!window.confirm([intro,...rows.slice(0,6).map(restorePreview),rows.length>6?t('另有 '+(rows.length-6)+' 篇，继续查看。','More projects to review.'):''].join('\n\n')))return;
  for(let i=6;i<rows.length;i+=6)if(!window.confirm(rows.slice(i,i+6).map(restorePreview).join('\n\n')))return;
  const names=new Set(projectIds().map(id=>projectName(readProject(id))));
  let last;
  for(const {project:p} of rows){
   const base=projectName(p);
   for(let i=1;names.has(projectName(p));i++){
    const suffix=t('（副本 '+i+'）',' (copy '+i+')');
    p.topic=base.slice(0,100-suffix.length)+suffix
   }
   names.add(projectName(p));last=uid();write(prefix+last,p)
  }
  changeProject(last);
  notice(volatile?t('副本仅在当前会话可用，请保留备份。','Temporary copy only. Keep your backup.'):t('已恢复为独立副本','Restored as a separate copy'))
 }catch(err){
  if(err.message==='version')return notice(t('备份版本不受支持，原记录未变。','Unsupported backup version. No changes made.'));
  notice(t('无法导入。请选择本站导出的完整 JSON（不超过 10 MB）。','Choose a valid Thesis Desk JSON backup up to 10 MB.'))}
}
function syncProject(){
 const ids=projectIds();
 if(!ids.includes(active)){
  tabWrite(draftKey(active),null);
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
