import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src = ['data','content','zip','study','workspace','guidance','app'].map(f=>fs.readFileSync('site/'+f+'.js','utf8')).join('\n');
function browser(store=new Map()){
 const ctx=vm.createContext({
  Blob, TextEncoder, crypto, structuredClone, setInterval:()=>{}, document:{addEventListener(){}},
  window:{addEventListener(){}}, location:{protocol:'https:'}, localStorage:{
   get length(){return store.size},key:i=>[...store.keys()][i],
   getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)
  }
 });
 vm.runInContext(src.trimEnd().replace(/changePage\(\);$/,''),ctx);
 const run=expr=>vm.runInContext(expr,ctx);
 run('render=()=>{};notice=()=>{}');
 return run
}
const get=browser();
for(const en of [false,true]){
 const demo=browser();
 demo(`english=${en};state.topic="Original";save();const original=active,originalData=backup();openSample()`);
 assert.ok(demo('isSample(active)&&state.tasks.length===3&&state.feedback.length===1&&same(state,parseBackup(backup()).project)'));
 assert.ok(demo('state.topic.includes(english?"Sample":"示例")&&state.roleLang===(english?"en":"zh")&&validDate(state.date)&&state.date>localDay()'));
 assert.ok(demo('const sampleId=active;openSample();projectIds().length===2&&active===sampleId'));
 assert.ok(demo(`state.topic="Practice";state.feedback[0].done=true;save();
  projectAction("returnFromSample");active===original&&backup()===originalData`));
 assert.ok(demo('openSample();active===sampleId&&state.feedback[0].done&&parseBatch(backup(true)).length===2'));
 assert.ok(demo('deleteCurrent();active===original&&backup()===originalData'));
 assert.ok(demo('openSample();active!==sampleId&&!state.feedback[0].done'));
}
const sampleQuota=browser();
assert.ok(sampleQuota(`const beforeSample=backup(),priorId=active;
 localStorage.setItem=()=>{throw Error("quota")};openSample();
 active===priorId&&backup()===beforeSample&&projectIds().length===1&&!volatile`));
const release=get('releaseVersion');
for(const en of [false,true]){
 const html=get('english='+en+';home()');
 for(const ext of ['html','zip']){
  assert.ok(html.includes(`href="${get('repo')}/releases/download/${release}/Thesis-Desk-${release}.${ext}" download`));
 }
}
assert.ok(!get('location.protocol="file:";home()').includes('offline-downloads'));
get('english=false;location.protocol="https:"');
const standalone=fs.readFileSync('skills.html','utf8').split('<script>').at(-1).split('</script>')[0];
new vm.Script(standalone,{filename:'skills.html'});
get('const coverage=new Set()');
for(let major=0;major<9;major++){
  for(let kind=0;kind<6;kind++){
    for(let stage=0;stage<10;stage++){
      get(`Object.assign(state,{major:${major},kind:${kind},stage:${stage}})`);
      assert.ok(get('suggested().length>0 && suggested().every(([s,r])=>s && r.length)'));
      get('suggested().forEach(([s])=>coverage.add(s.id))');
      assert.ok(get('autoTeam().every(id=>DB.roles[id])'));
      assert.ok(get('DB.templates[steps[state.stage][6]+".md"]'));
    }
  }
}
get('Object.assign(state,{major:1,kind:1,backtest:true,preferences:optionsForSkills.map(o=>o[0])});suggested().forEach(([s])=>coverage.add(s.id));state.preferences=[];state.backtest=false');
assert.equal(get('coverage.size'),get('DB.skills.length'));
get('Object.assign(state,{major:4,kind:5,stage:3})');
assert.equal(get('suggested()[0][0].id'),'14');
for(const kind of [0,2,3,5]){
 get('state.kind='+kind);
 assert.ok(get('!autoTeam().some(id=>["stats","replicate"].includes(id))'));
 assert.ok(get('suggested().every(([s])=>!["22","23","24","32"].includes(s.id))'));
}
get('Object.assign(state,{major:1,kind:1})');
assert.ok(get('autoTeam().includes("stats")&&!suggested().some(([s])=>s.id==="32")'));
assert.ok(get('state.backtest=true;suggested().some(([s])=>s.id==="32")'));
for(const file of ['README.md','docs/workflow.md','templates/进度.md']){
 const labels=fs.readFileSync(file,'utf8').replace(/\r/g,'').split('\n\n').find(block=>/^\| (?:\*\*)?01 /m.test(block)).match(/^\| (?:\*\*)?\d\d [^ |*]+/gm);
 assert.deepEqual(labels.map(x=>x.replace(/^\| (?:\*\*)?/,'')),
  Array.from(get("steps.map((s,i)=>String(i+1).padStart(2,'0')+' '+s[0])")));
}
get('state.team=Object.keys(roleEN)');
assert.ok(get('state.team.every(id=>englishRole(id).length>400&&DB.roles[id].includes("tools: Read"))'));
assert.ok(get('english=true;roleText("citation").includes("原文位置")'));
assert.ok(get('state.roleLang="en";english=false;roleText("citation").includes("source location")'));

for(const client of ['codex','claude-code','opencode']){
  get(`state.client="${client}"`);
  assert.equal(get('Object.keys(teamFiles()).filter(x=>x.includes("thesis-")&&!x.endsWith("SKILL.md")).length'),19);
}
const expectedFiles = get('projectFiles()');
const result = get('archive')(expectedFiles);
for(const [id,license] of [[41,'Matplotlib License'],[42,'BSD-3-Clause'],[43,'Apache-2.0']]){
 get('installRows=[skillById.get('+id+')]');
 for(const expr of ['card(installRows[0])','listText(installRows)','commandText()']){
  const output=get(expr);
  assert.ok(output.includes(license)&&output.includes('MIT'));
 }
}
assert.ok(get('matches(searchFields(skillById.get(24)),queryWords("sample size scenarios"))'));
assert.ok(!fs.readFileSync('examples/quant.md','utf8').includes('本页第 6 步'));
// Verify the generated bytes in memory, including CRCs and all UTF-8 filenames.
const zipCheck=spawnSync(process.argv[2]||'python',['-c',`
import io, json, sys, zipfile
with zipfile.ZipFile(io.BytesIO(sys.stdin.buffer.read())) as archive:
    bad = archive.testzip()
    if bad is not None:
        raise ValueError("Corrupt ZIP entry: " + bad)
    print(json.dumps([[name, archive.read(name).decode("utf8")] for name in archive.namelist()]))
`],{input:new Uint8Array(await result.arrayBuffer()),encoding:'utf8',maxBuffer:8*1024*1024});
if(zipCheck.error)throw zipCheck.error;
assert.equal(zipCheck.status,0,zipCheck.stderr);
assert.deepEqual(JSON.parse(zipCheck.stdout),Object.entries(expectedFiles));
assert.equal(get('DB.skills.length'),100);
const guide=fs.readFileSync('docs/github-resources.md','utf8');
for(const s of get('DB.skills')){
 assert.ok(guide.includes('| '+s.id+' '+s.title+' | ['+s.name+']('+s.url+')'),s.id+' catalog entry missing from guide')
}
assert.equal(get('Object.keys(DB.templates).length'),11);
assert.ok(get('DB.skills.every(s=>s.titleEN&&s.noteEN)'));
for(const client of ['codex','claude-code','opencode']){
 get('state.client="'+client+'";installRows=DB.skills;choicesByName.clear()');
 assert.equal(get('commandText()'),'');
 get('for(const [name,rows] of conflicts())choicesByName.set(name,rows[1].id)');
 const commands=get('commandText()').split('\n').filter(s=>s.startsWith('npx'));
 assert.equal(commands.length,get('new Set(DB.skills.map(s=>s.name)).size'));
 assert.ok(commands.every(s=>/^npx skills add [\w./-]+@[a-f0-9]{40} --skill [a-z0-9-]+ --agent /.test(s)&&s.endsWith(' '+client)));
 assert.equal(commands.filter(s=>s.includes('--skill literature-review ')).length,1);
 assert.ok(commands.find(s=>s.includes('--skill literature-review ')).includes('Norman-bury'));
}
const store=new Map([
 ['thesis-desk.v1',JSON.stringify({team:['legacy','lead'],major:100,stage:-1,tasks:['A',null,'B'],done:[10,12,99]})],
 ['undergrad-thesis.favorites.v1',JSON.stringify([get('DB.skills[0].url').replace(/blob\/[a-f0-9]{40}/,'blob/'+'0'.repeat(40))])]
]);
const a=browser(store),b=browser(store);
assert.ok(a('repaired && state.major===0 && state.stage===0 && state.team.join()==="lead" && fav.has("01") && state.done.join()==="10,11"'));
a('state.done.push(0);save()');
b('fav.add("02");state.done.push(1);save()');
a('state.tasks.shift();state.taskIds.shift();state.done=[0,10];save()');
const c=browser(store);
assert.ok(c('fav.size===2 && state.done.join()==="0,1,10" && state.tasks.join()==="B"'));
c('const snapshot=backup();newProject("Other")');
assert.ok(c('!state.done.length&&!state.tasks.length&&!fav.size&&!projectFiles()["PLAN.md"].includes("- [x] B")'));
assert.throws(()=>c('parseBackup("{}")'));
c('const old=JSON.parse(snapshot);old.version=2;delete old.project.teamBasis;old.project.team.push("removed");old.project.favorites.push("999")');
assert.ok(c('const partial=parseBackup(JSON.stringify(old));partial.skippedRoles[0]==="removed" && partial.skippedStars[0]==="999"'));
assert.ok(c('partial.project.team.includes("lead") && partial.project.tasks.join()==="B" && partial.project.favorites.length===2'));
assert.throws(()=>c('parseBackup(JSON.stringify({...old,version:500}))'),/version/);
assert.throws(()=>c('parseBackup(JSON.stringify({...old,project:{...old.project,tasks:23}}))'));
assert.throws(()=>c('parseBackup(JSON.stringify({...old,project:{...old.project,team:[false]}}))'));
c('createProject(parseBackup(snapshot).project)');
assert.ok(c('projectIds().length===3 && state.tasks[0]==="B" && fav.size===2'));
c('deleteCurrent()');
assert.equal(c('projectIds().length'),2);
assert.ok(browser(new Map([['thesis-desk.v1','{bad'],['undergrad-thesis.favorites.v1','{}']]))('repaired && fav.size===0'));
c('const legacy=JSON.parse(snapshot);legacy.version=2;for(const k of Object.keys(studyDefaults()))delete legacy.project[k]');
assert.ok(c('parseBackup(JSON.stringify(legacy)).project.practice.length===0'));
assert.throws(()=>c('parseBatch(JSON.stringify({format:"thesis-desk",version:3,projects:[JSON.parse(snapshot).project,{}]}))'));
assert.ok(c('parseBatch(backup(true)).length===2'));
assert.throws(()=>c('const broken=JSON.parse(snapshot);broken.project.practice=[{score:99}];parseBackup(JSON.stringify(broken))'));
assert.ok(c('state.date="2028-03-07";schedule()[7]==="2028-02-29"'));
const timeline=browser();
assert.ok(timeline('ganttRows().every(r=>!r.due&&r.status==="unset")&&!ganttBody().includes("<svg")'));
assert.ok(timeline(`state.date="2028-03-07";state.done=[0,10];
 const leap=ganttRows("2028-02-29");
 leap.length===10&&leap[0].status==="done"&&!leap[0].start&&leap[1].status==="late"&&
 leap[7].status==="today"&&leap[8].start==="2028-03-01"&&leap[9].due==="2028-03-14"`));
assert.ok(timeline(`state.school.due[7]="2028-03-08";
 const conflict=ganttRows();
 conflict[8].conflict&&!conflict[8].start&&!conflict[9].start&&planText().includes("核对日期")`));
assert.ok(timeline(`english=true;state.date="";
 state.school.due[5]="2028-03-08";state.school.due[6]="2028-03-08";
 const partialRows=ganttRows();
 partialRows.every(r=>!r.start)&&partialRows[7].source==="Manual"&&
 !/NaN|Infinity/.test(ganttBody())&&projectFiles()["PLAN.md"].includes("2028-03-08 Manual")`));
assert.ok(timeline(`state.school.due[6]="";state.school.due[7]="2028-04-01";!ganttRows()[7].start`));
assert.ok(c('state.school.pending=3;risks().some(x=>x.includes("引文"))'));
c('const reordered=JSON.parse(backup());reordered.project.school=Object.fromEntries(Object.entries(reordered.project.school).reverse())');
assert.ok(c('same(parseBackup(JSON.stringify(reordered)).project,readProject(active))'));
assert.throws(()=>c('reordered.project.school.words="0";parseBackup(JSON.stringify(reordered))'));
assert.throws(()=>c('delete reordered.project.school.words;parseBackup(JSON.stringify(reordered))'));
const legacyStore=new Map(),m=browser(legacyStore);
m(`const v3=JSON.parse(backup());v3.version=3;delete v3.project.extraAudit;delete v3.project.preferences;
 v3.project.school.words=0;
 const entry={note:"Repeated",where:"",action:"",done:false,due:""};
 v3.project.feedback=[entry,entry];
 localStorage.setItem(prefix+active,JSON.stringify(v3.project));
 localStorage.setItem(prefix+active+".practice",JSON.stringify([{day:"",prompt:"Why?",score:3,next:""}]))`);
assert.ok(m('const migrated=parseBackup(JSON.stringify(v3)).project;migrated.school.words===null&&new Set(migrated.feedback.map(r=>r.id)).size===2'));
const newer=browser(legacyStore);
assert.ok(newer('state.feedback.shift();state.practice[0].score=5;state.school.words=0;save();state.feedback.length===1'));
assert.ok(browser(legacyStore)('state.school.words===0&&state.practice[0].score===5&&state.feedback[0].id==="legacy-1"&&!repaired'));
assert.ok(m('state.kind=2;!studyText().includes("回测")&&studyText().includes("反例")'));
assert.ok(m('state.modes=["2:survey"];studyText().includes("问卷")&&!studyText().includes("回测")'));
assert.ok(m('state.school.words=8000;risks().some(x=>x.includes("待统计"))&&!risks().some(x=>x.includes("8000"))'));
assert.ok(m('state.school.actual=0;risks().some(x=>x.includes("8000"))'));
assert.ok(m('state.date=localDay();risks().some(x=>x.includes("今日到期"))&&risks().some(x=>x.includes("未来 7 天"))'));
// Schema migrations, damaged rows, date limits, opt-in review modes and snapshot rotation.
const v5=browser();
assert.ok(v5('const old4=JSON.parse(backup());delete old4.project.modes;old4.version=4;old4.project.extraAudit=true;parseBackup(JSON.stringify(old4)).project.modes.includes("3:quant")'));
const oldModes=browser(new Map([['thesis-desk.v2.first',v5('JSON.stringify(old4.project)')]]));
assert.ok(oldModes('modeOn("quant")'));
assert.ok(oldModes('state.kind=2;save();!modeOn("quant")'));
assert.ok(oldModes('state.kind=3;save();modeOn("quant")'));
for(const badDate of ['0999-12-31','9999-12-30','2030-02-29']){
 assert.throws(()=>v5('parseBackup(JSON.stringify({...old4,project:{...old4.project,date:"'+badDate+'"}}))'))
}
assert.throws(()=>v5('old4.project.school.due[8]="2030-05-12";parseBackup(JSON.stringify(old4))'),/dateConflict/);
assert.ok(v5(`const damagedRows=defaults();
 damagedRows.feedback=[{id:"bad",note:""}, {id:"valid",note:"before",action:"",where:"",done:false,due:""}];
 damagedRows.practice=[false,{id:"good",day:"",next:"",prompt:"Question",score:3}];
 localStorage.setItem(prefix+"case",JSON.stringify(damagedRows));
 localStorage.setItem(prefix+"case.feedback.valid",JSON.stringify({...damagedRows.feedback[1],note:"after"}));
 const clean=readProject("case");
 clean.practice[0].id==="good"&&clean.feedback.length===1&&clean.feedback[0].id==="valid"&&clean.feedback[0].note==="after"&&damaged.has("case")`));
assert.ok(v5(`state.major=1;state.kind=1;state.modes=["1:survey","1:causal"];save();
 studyText().includes("问卷")&&studyText().includes("混杂")&&!studyText().includes("回测")&&suggested().some(([s])=>s.id==="93")`));
assert.ok(v5('state.kind=2;!studyText().includes("问卷")&&!studyText().includes("回测")'));
assert.ok(v5('state.kind=1;state.backtest=true;studyText().includes("回测")&&studyText().includes("问卷")'));
assert.ok(v5(`for(let i=0;i<5;i++)saveVersion(readProject(active),"manual"+i);
 const pinned=versions().at(-1);writable(pinned.key,{...pinned,locked:true});
 for(let i=0;i<7;i++){saveVersion(readProject(active),"manual-new"+i);saveVersion(readProject(active),"")}
 versions().length===10&&versions().filter(x=>x.name).length===5&&versions().some(x=>x.name==="manual0"&&x.locked)`));
assert.ok(v5('parseBackup(singleBackup(versions()[0].project)).project.kind===1'));
// A failed revision must not switch to a copy that disappears on reload.
const quota=browser();
assert.ok(quota(`const original=active;
 localStorage.setItem=()=>{throw Error("quota")};
 projectAction("duplicate");
 active===original&&projectIds().length===1&&!volatile`));
const recovery=browser();
assert.ok(recovery(`const base={...defaults(),topic:"Original",stage:4};
 base.school.words=8000;
 write(prefix+"recover",base);
 write(prefix+"recover.topic",42);write(prefix+"recover.stage",99);
 write(prefix+"recover.schoolV4","bad");
 const recovered=readProject("recover");
 damaged.has("recover")&&same(recovered,base)`));
assert.throws(()=>recovery('backup(true)'),/damaged/);
assert.ok(recovery('same(parseBackup(singleBackup(recovered)).project,base)'));
for(const [suffix,value] of [['task','stray'],['task.x.extra','stray'],['star.01',1],['check.stage-1','yes'],['feedback.',[]]]){
 assert.ok(recovery(`write(prefix+"test",base);
 write(prefix+"test.${suffix}",${JSON.stringify(value)});
 readProject("test").tasks.length===0&&damaged.has("test")`),suffix);
 recovery(`write(prefix+"test.${suffix}",null)`);
}
const batch=browser();
assert.ok(batch(`for(let i=0;i<20;i++){
 write(prefix+"p"+i,defaults());write(prefix+"p"+i+".topic","Title "+i)
}
 const getKey=localStorage.key;let scans=0;
 localStorage.key=i=>{if(i===0)scans++;return getKey(i)};
 const restored=parseBatch(backup(true));
 restored.length===21&&restored.some(r=>r.project.topic==="Title 19")&&scans===1`));
console.log('Passed snapshot rotation, date bounds, damaged records, 540 routes, method checks, roadmap, roles, 3 clients, ZIP, conflicts, migration, multi-tab changes, backup and project isolation.');
