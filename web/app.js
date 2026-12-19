
'use strict';
const repo='https://github.com/wendaojiurehao/undergraduate-thesis-workflow';
const routes={
 home:['工作台','Overview'],flow:['论文流程','Roadmap'],recommend:['技能推荐','Recommendations'],
 skills:['技能库','Skills'],favorites:['我的收藏','Favorites'],roles:['角色中心','Agents'],team:['团队生成器','Team builder'],
 prompts:['提示词库','Prompts'],plan:['进度管理','Tracker'],project:['项目生成器','Project kit'],
 cases:['反面案例','Pitfalls'],resources:['学术资源','Resources'],defense:['答辩准备','Defense'],community:['更新与社区','Community']
};
const icons=[
'M3 11L12 3L21 11V21H15V14H9V21H3Z',
'M5 4H19M5 12H19M5 20H19M7 2V6M17 10V14M10 18V22',
'M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z',
'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
'M6 3H18V21L12 16L6 21Z',
'M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8M4 21Q4 14 12 14Q20 14 20 21',
'M12 7A4 4 0 1 1 4 7A4 4 0 1 1 12 7M1 21Q1 14 8 14Q15 14 15 21M16 4Q23 7 16 11M17 14Q23 15 22 21',
'M3 4H21V17H10L4 21V17H3ZM8 9H16M8 13H13',
'M12 3A9 9 0 1 0 21 12M8 11L12 15L21 4',
'M2 6H10L12 8H22V20H2ZM12 11V17M9 14H15',
'M12 2L22 21H2ZM12 9V14M12 17V18',
'M3 4Q9 2 12 6Q15 2 21 4V20Q16 18 12 21Q8 18 3 20ZM12 6V21',
'M9 5A3 3 0 0 1 15 5V11A3 3 0 0 1 9 11ZM5 11A7 7 0 0 0 19 11M12 18V22',
'M4 9A9 9 0 1 1 4 15M4 3V9H10M12 7V12L16 14'
];
const by=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const key='undergrad-thesis.favorites.v1', dbKey='thesis-desk.v1';
function load(key,def){try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}}
let english=load('thesis.lang','zh')==='en';
const t=(a,b)=>english?b:a, label=a=>a[+english];
let state={major:0,kind:3,stage:0,team:['lead','scope','method'],client:'codex',done:[],tasks:[],date:'',minutes:5,...load(dbKey,{})};
const fav=new Set(load(key,[]));
const page=()=>Object.hasOwn(routes,location.hash.slice(1))?location.hash.slice(1):'home';
const groupList=[...new Set(DB.skills.map(s=>s.group))];
const title=s=>english?titlesEN[s.id-1]:s.title;
const heading=key=>label(routes[key]);
const icon=key=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[Object.keys(routes).indexOf(key)]}"/></svg>`;
const link=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;
const go=(route,text=heading(route),cls='btn')=>`<a class="${cls}" href="#${route}">${text} →</a>`;
const button=(cmd,text,value='',cls='')=>`<button type="button" class="${cls}" data-act="${cmd}" data-val="${esc(value)}">${text}</button>`;
const select=(id,caption,options,current)=>`<label>${caption}<select id="${id}">${options.map(([v,name])=>`<option value="${esc(v)}"${String(current)===String(v)?' selected':''}>${esc(name)}</option>`).join('')}</select></label>`;
const pick=(k,caption,arr,current=state[k])=>select(k,caption,arr.map((x,i)=>[i,label(x)]),current);
const panel=(title,body)=>`<section class="panel"><h2>${title}</h2>${body}</section>`;
const grid=arr=>`<div class="grid">${arr.join('')}</div>`;
const field=(k,caption)=>`<label>${caption}<input id="${k}" maxlength="100" value="${esc(state[k]||'')}"></label>`;
const enRole=id=>roleWork[Object.keys(roleEN).indexOf(id)];
const roleName=id=>english?roleEN[id]:DB.roles[id].split('\n# ')[1].split('\n')[0];
const roleText=id=>english?`${roleEN[id]} • ${enRole(id)}. Use only supplied evidence. Identify missing inputs, separate facts from suggestions and provide one checkable next step. Never invent citations, data or experiments.`:DB.roles[id].split('---\n').at(-1).trim();
const client=()=>select('client',t('使用工具','Client'),[['codex','Codex'],['claude-code','Claude Code'],['opencode','OpenCode']],state.client);
let toastTimer;
function notice(text){by('toast').textContent=text;by('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>by('toast').hidden=true,3000)}
function save(){
 try{localStorage.setItem(dbKey,JSON.stringify(state));localStorage.setItem(key,JSON.stringify([...fav]));localStorage.setItem('thesis.lang',english?'en':'zh')}
 catch{notice(t('浏览器禁止保存，请及时导出。','Storage unavailable. Export before leaving.'))}
}
function download(name,content){
 const a=document.createElement('a');a.href=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type:'text/plain;charset=utf-8'}));
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
async function copy(value){try{await navigator.clipboard.writeText(value);notice(t('已复制','Copied'))}catch{window.prompt(t('请手动复制','Copy text'),value)}}
const choices=()=>`<div class="fields">${pick('major',t('专业方向','Discipline'),majors)}${pick('kind',t('论文类型','Thesis type'),kinds)}${pick('stage',t('当前阶段','Stage'),steps)}</div>`;
function suggested(){
 const rows=new Map();
 for(const [ids,labelText] of [[steps[state.stage][4],label(steps[state.stage])],[kinds[state.kind][2],label(kinds[state.kind])],[majors[state.major][4],label(majors[state.major])]]){
  for(const n of ids)rows.set(n,[...rows.get(n)||[],labelText])
 }
 return [...rows].map(([n,reasons])=>[DB.skills[n-1],reasons.join(' · ')])
}
const autoTeam=()=>[...new Set(['lead',...steps[state.stage][5].split(' '),kinds[state.kind][3],majors[state.major][5],'review'])];
const milestones=()=>steps.map(s=>s[2+Number(english)]).concat(state.tasks);
function progress(){
 const count=milestones().length,done=state.done.length;
 return `<div class="spread"><strong>${t('毕业进度','Progress')}</strong><b>${done} / ${count}</b></div><progress value="${done}" max="${count}"></progress>`
}
function left(){
 if(!state.date)return t('尚未设置答辩日','Set a defense date');
 const today=new Date();today.setHours(0,0,0,0);
 const n=Math.round((new Date(state.date+'T00:00:00')-today)/86400000);
 return n===0?t('今天答辩','Defense today'):n>0?t(`距答辩 ${n} 天`,`${n} days to defense`):t(`答辩日已过 ${-n} 天`,`${-n} days since defense`)
}
const intro=()=>`<p>${majors[state.major][2+Number(english)]}</p><p><strong>${t('建议交付','Deliverable')}</strong> · ${kinds[state.kind][4+Number(english)]}</p>`;
function home(){
 return `<div class="hero"><div><small>THESIS DESK　/　01</small>
 <h1>${t('从选题到答辩','From topic to defense')}</h1><p>${t('选好专业和阶段，找到下一步要做的事。','Start with your discipline and current milestone.')}</p>
 ${go('recommend',t('查看我的推荐','My recommendations'),'btn bright')} ${go('flow',t('十步指南','Roadmap'),'plain')}</div>
 <svg class="art" viewBox="0 0 300 210" aria-hidden="true">
 <circle cx="144" cy="105" r="94" fill="#29615f"/><ellipse cx="146" cy="103" rx="141" ry="57" fill="none" stroke="#9ddccd" stroke-dasharray="4 6" transform="rotate(-21 146 103)"/>
 <path d="M24 146L124 120L264 143L164 188Z" fill="#79c4b9"/><path d="M24 134L124 108L264 131V143L164 178L24 146Z" fill="#fff1d6"/>
 <path d="M24 134L124 104L264 131L164 166Z" fill="#73b6aa"/>
 <path d="M90 74V113Q140 150 199 110V74" fill="#142e40" stroke="#8cddd0" stroke-width="4"/>
 <path d="M42 65L143 25L250 62L144 103Z" fill="#183b52" stroke="#aff2e2" stroke-width="4"/>
 <path d="M145 65L221 77V119" fill="none" stroke="#ffd183" stroke-width="4"/>
 <path d="M220 98L210 121L230 121Z M51 28l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="#ffce79"/></svg></div>
 <div class="split">${panel(t('我的论文路线','My path'),choices()+intro()+go('project'))}
 ${panel(t('本周任务','This week'),progress()+`<p>${left()}</p><p>${esc(milestones().find((_,i)=>!state.done.includes(i))||t('全部任务已完成','All done'))}</p>`+go('plan'))}</div>
 <h2>${t('常用工具','Quick access')}</h2>${grid(['skills','team','prompts','cases','defense','community'].map((k,i)=>`<a class="tile" href="#${k}">${icon(k)}<strong>${heading(k)}</strong><span>${['62','19','20','10','Q&A','v1.0'][i]} ↗</span></a>`))}`
}
function flow(){
 return panel(t('专业路线','Choose your path'),choices()+intro())+grid(steps.map((s,i)=>`<article><small>STEP ${String(i+1).padStart(2,'0')}</small><h2>${label(s)}</h2><p>${s[2+Number(english)]}</p><div class="row">${button('template',t('下载模板','Template ↓'),s[6])}${button('stage',t('选此阶段','Select'),i,'primary')}</div></article>`))+link(repo+'/blob/main/docs/workflow.md',t('阅读中文操作手册','Chinese handbook'))
}
let filter={q:'',group:'',source:''};
const favorites=()=>DB.skills.filter(s=>fav.has(s.url));
const statusText=s=>({same:t('版本一致','Same file'),update:t('有新版本','New version'),missing:t('路径待核查','Check path'),changed:t('名称已变','Check name'),unknown:t('未能核对','Not checked')})[s.status]||'';
function card(s,reason=''){
 const saved=fav.has(s.url);
 return `<article class="skill"><div class="spread"><small>${reason||t(s.group,groupsEN[groupList.indexOf(s.group)])}</small>${button('favorite',saved?'★':'☆',s.id,'star'+(saved?' saved':''))}</div>
 <h2>${title(s)}</h2><code>${s.name}</code><p>${english?skillNotes[s.id-1]:s.desc}</p>
 <div class="meta">${link(s.url.split('/blob/')[0],s.repo)} · ${s.license}<br>${s.latest?link(s.latest,statusText(s)):statusText(s)}</div>
 <div class="row">${link(s.url,t('原文','Source'))}${button('install',t('安装命令','Install command'),s.id)}</div></article>`
}
function market(favoritesOnly){
 return (favoritesOnly?'':`<div class="fields search"><label>${t('搜索','Search')}<input id="query" type="search" value="${esc(filter.q)}" placeholder="Word / Zotero / 访谈"></label>
 ${select('group',t('分类','Category'),[['',t('全部分类','All categories')],...groupList.map((g,i)=>[g,t(g,groupsEN[i])])],filter.group)}
 ${select('source',t('来源','Source'),[['',t('全部仓库','All sources')],...[...new Set(DB.skills.map(x=>x.repo))].sort().map(r=>[r,r])],filter.source)}</div>`)+
 `<div class="row actions"><strong id="count"></strong>${favoritesOnly?go('skills'):button('resetFilters',t('重置','Reset'))+go('favorites',t('对比收藏','Compare saved'))}
 ${button('exportFav',t('导出清单','Export list'))}${button('bulk',t('收藏项安装命令','Commands for saved'))}</div><div id="results"></div>`
}
function results(){
 const words=filter.q.trim().toLowerCase().split(/\s+/);
 const match=page()==='favorites'?favorites():DB.skills.filter(s=>(!filter.group||s.group===filter.group)&&(!filter.source||s.repo===filter.source)&&words.every(w=>[s.name,s.title,s.desc,s.repo,s.group,s.id,titlesEN[s.id-1]].join(' ').toLowerCase().includes(w)));
 by('count').textContent=match.length+' / '+DB.skills.length;
 by('results').innerHTML=match.length?grid(match.map(s=>card(s))):panel(t('这里还没有内容','No results'),t('调整筛选条件，或到技能库点击 ☆ 收藏。','Change filters or use ☆ to save skills.'))
}
function recommend(){
 return panel(t('根据三个条件匹配','Match by three criteria'),choices()+intro()+`<p>${t('按阶段、论文类型和专业匹配，标签显示推荐理由。','Tags show why each match appears.')}</p>`+button('suggestTeam',t('用推荐角色组队','Build suggested team'),'','primary'))+grid(suggested().map(([s,r])=>card(s,r)))
}
function teamFiles(){
 const files={},code=state.client==='codex',dir=code?'.agents/skills/undergrad-thesis-team/':state.client==='opencode'?'.opencode/agents/':'.claude/agents/';
 const lines=state.team.map((id,i)=>`${i+1}. ${roleName(id)} — thesis-${id}`);
 files['TEAM.md']=[t('# 论文协作计划','# Thesis review plan'),label(majors[state.major]),label(kinds[state.kind]),label(steps[state.stage]),...lines,t('每轮交接说明材料版本、证据定位、待查项和下一步。模拟评阅属于自查。','Hand over versions, evidence locations, uncertainties and next steps. Simulated review is self-review.')].join('\n\n');
 if(code)files[dir+'SKILL.md']=`---\nname: undergrad-thesis-team\ndescription: Review undergraduate thesis work using the selected project roles for writing, evidence or defense practice.\n---\n\nUse the relevant role for the student's current task. Work from supplied evidence. Do not invoke external agents automatically.\n\n`+state.team.map(id=>`- [${roleName(id)}](references/thesis-${id}.md)`).join('\n');
 for(const id of state.team){
  const raw=DB.roles[id],desc=english?enRole(id):raw.split('description: ')[1].split('\n')[0];
  const header=state.client==='opencode'?`description: ${desc}\nmode: subagent\npermission:\n  "*": deny\n  read: allow`:`name: thesis-${id}\ndescription: ${desc}\ntools: Read`;
  files[dir+(code?'references/':'')+'thesis-'+id+'.md']=`---\n${header}\n---\n\n${roleText(id)}\n`
 }
 return files
}
function roles(){
 return `<div class="row actions">${go('team',t('查看我的团队','View team'))}<span>${t('点击角色说明展开全文。','Expand for the full role prompt.')}</span></div>`+grid(Object.keys(roleEN).map(id=>{
 const picked=state.team.includes(id);
 return `<article><small>thesis-${id}</small><h2>${roleName(id)}</h2><p>${english?enRole(id):DB.roles[id].split('description: ')[1].split('\n')[0]}</p><details><summary>${t('角色说明','Role brief')}</summary><pre>${esc(roleText(id))}</pre></details><div class="row">${button('copyRole',t('复制','Copy'),id)}${button('role',picked?t('移出团队','Remove'):t('加入团队','Add'),id,picked?'primary':'')}</div></article>`
 }))
}
function team(){
 return panel(t('选择团队成员','Select roles'),client()+`<div class="row choose">${Object.keys(roleEN).map(id=>button('role',(state.team.includes(id)?'✓ ':'+ ')+roleName(id),id,state.team.includes(id)?'primary':'')).join('')}</div>
 <div class="row">${button('suggestTeam',t('按我的路线重选','Apply recommendations'))}${go('roles')}</div>`)+panel(t('交接顺序','Handoff order'),state.team.map((id,i)=>`<div class="spread task"><b>${i+1}. ${roleName(id)}</b><div>${i?button('up','↑',i):''}${i<state.team.length-1?button('down','↓',i):''}</div></div>`).join('')+
 `<p>${t('解压到新建的论文目录，保留隐藏文件夹。阅读 TEAM.md 后，在客户端中选择相应角色。顺序用于手动交接，不会自动运行模型。','Extract into a new project, keeping hidden folders. Follow TEAM.md manually. This does not start a model.')}</p>
 <code>${state.client==='codex'?'$undergrad-thesis-team':state.client==='opencode'?'@thesis-'+(state.team[0]||'…'):'Use thesis-'+(state.team[0]||'…')}</code><div class="row">${button('teamZip',t('下载团队配置 ZIP','Download team ZIP'),'','primary')}${go('project')}</div>`)
}
function promptText(i){
 return [label(majors[state.major]),label(kinds[state.kind]),label(steps[Math.floor(i/2)])].join(' · ')+'\n'+(english?promptsEN:prompts)[Math.floor(i/2)][i%2]+'\n'+t('只根据我提供的材料，引用具体位置，无法核实的内容标注待核。我的材料为【请粘贴脱敏节选】。','Use supplied evidence only. Cite locations and flag unknowns. Material: [insert a redacted excerpt].')
}
function library(){
 const all=(english?promptsEN:prompts).flat().map((_,i)=>i);
 return panel(t('按阶段选提示词','Choose a stage'),choices()+`<p>${t('优先展示当前阶段。替换方括号内的内容，按院系规定记录 AI 使用情况。','Current stage first. Replace placeholders and follow school disclosure rules.')}</p>`)+grid(all.sort((a,b)=>Number(Math.floor(b/2)===state.stage)-Number(Math.floor(a/2)===state.stage)).map(i=>`<article><small>${label(steps[Math.floor(i/2)])}</small><p>${promptText(i)}</p>${button('copyPrompt',t('复制提示词','Copy prompt'),i)}</article>`))
}
function planText(){
 return ['# '+t('进度','Plan'),state.date,...milestones().map((v,i)=>`- [${state.done.includes(i)?'x':' '}] ${v}`)].join('\n')
}
function tracker(){
 return panel(left(),progress()+`<div class="fields"><label>${t('答辩日期','Defense date')}<input id="date" type="date" value="${esc(state.date)}"></label>${button('exportPlan',t('导出计划','Export plan'))}</div>`)+panel(t('任务清单','Checklist'),milestones().map((x,i)=>`<div class="spread task"><label><input type="checkbox" data-task="${i}" ${state.done.includes(i)?'checked':''}> ${i<10?'<b>'+label(steps[i])+'</b> · ':''}${esc(x)}</label>${i>=10?button('remove',t('移除','Remove'),i):''}</div>`).join('')+`<div class="row"><input id="newTask" maxlength="160" aria-label="Task" placeholder="${t('添加自定义任务','Custom task')}">${button('add',t('添加','Add'),'','primary')}</div>`)
}
const listText=rows=>rows.map(s=>`- [${title(s)}](${s.url}) · ${s.repo} · ${s.license}`).join('\n');
function project(){
 return panel(t('生成我的论文目录','Build a project folder'),field('topic',t('暂定题目（可选）','Working title (optional)'))+choices()+client()+intro()+`<p>${t('11 份中文模板、阶段计划、专业建议、收藏与推荐清单，以及所选团队配置。解压到空目录，避免覆盖原稿。','Includes 11 Chinese templates, plan, recommendations, favorites and selected team configuration. Extract into an empty folder.')}</p>
 <p>${state.team.map(roleName).join(' · ')||t('尚未选角色','No roles')}</p><div class="row">${button('projectZip',t('生成并下载 ZIP','Download project ZIP'),'','primary')}${go('team')}</div>`)+panel(t('单独下载中文模板','Individual Chinese templates'),`<div class="row">${Object.keys(DB.templates).map(x=>button('template',x.slice(0,-3)+' ↓',x.slice(0,-3))).join('')}</div>`)
}
function projectFiles(){
 const files=state.team.length?teamFiles():{};
 files['README.md']=['# '+(state.topic||t('毕业论文','Thesis')),label(majors[state.major]),label(kinds[state.kind]),label(steps[state.stage]),majors[state.major][2+Number(english)],kinds[state.kind][4+Number(english)],t('请把项目保存在私人目录。检查学校规定后再使用 AI。','Keep this project private. Review school rules before using AI.')].join('\n\n');
 files['.gitignore']='*\n';
 files['PLAN.md']=planText();
 files['SKILLS.md']=listText([...new Set([...favorites(),...suggested().map(([s])=>s)])]);
 for(const [name,value] of Object.entries(DB.templates))files['01-Templates/'+name]=value;
 for(const folder of ['02-Literature','03-Materials','04-Analysis','05-Drafts','06-Defense','07-Archive'])files[folder+'/.keep']='';
 return files
}

function cases(){
 return grid(pitfalls.map((p,i)=>`<article><small>CASE ${i+1}</small><h2>${label(p)}</h2><p>${p[2+2*Number(english)]}</p><details><summary>${t('怎样改？','How to improve')}</summary><p>${p[3+2*Number(english)]}</p></details></article>`))
}
function directory(){
 return grid(resources.map(s=>panel(label(s),s[2].map(([n,url])=>`<p>${link(url,n)}</p>`).join(''))))+`<p>${t('数据库可能需要学校授权。不要上传未获授权的材料。','Some databases require institutional access. Respect data permissions.')}</p>`
}
let deadline=0,remaining=state.minutes*60,question=0;
function timerText(){
 return String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0')
}
function tick(){
 if(deadline){
  remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));
  if(!remaining){deadline=0;notice(t('时间到','Time is up'));if(page()==='defense')render()}
 }
 if(by('clock'))by('clock').textContent=timerText()
}
setInterval(tick,250);
function outline(){
 const total=state.minutes*60;
 let elapsed=0;
 return talk.map((s,i)=>{
 const secs=i===talk.length-1?total-elapsed:Math.round(total*s[2]/100);elapsed+=secs;
 return `${i+1}. ${label(s)} · ${secs}s — ${s[3+Number(english)]}`
 })
}
function defense(){
 const bank=[[majors[state.major][6],majors[state.major][7]],...questions];
 return `<div class="split">`+panel(t('陈述计时','Talk timer'),select('minutes',t('总时长','Duration'),[3,5,8,10,12,15,20].map(v=>[v,v+' min']),state.minutes)+`<div id="clock">${timerText()}</div><div class="row">${button('timer',deadline?t('暂停','Pause'):t('开始','Start'),'','primary')}${button('restart',t('重置','Reset'))}</div>`)+panel(t('模拟答辩','Question practice'),pick('major',t('专业','Discipline'),majors)+`<h3>${label(bank[question])}</h3><p>${question+1} / ${bank.length} · ${t('先给结论，再指出证据和边界。','Answer with evidence and limits.')}</p>`+button('next',t('下一题','Next question')))+`</div>`+panel(t('PPT 提纲','Slide plan'),outline().map(s=>`<p>${s}</p>`).join('')+button('outline',t('下载提纲','Export outline')))+panel(t('全部练习题','Practice questions'),bank.map(s=>`<p>${label(s)}</p>`).join(''))
}
function community(){
 const pending=DB.skills.filter(s=>s.status&&s.status!=='same');
 return panel(t('参与贡献','Contribute'),`<p>${t('收录要求包括可核对的来源、明确的许可、具体本科任务和公开示例。请勿提交真实论文和隐私资料。','Include a source, license, relevant task and public example. Do not share private material.')}</p><div class="row">${link(repo+'/issues/new?template=skill.yml',t('推荐技能','Submit a skill'))}${link(repo+'/blob/main/CONTRIBUTING.md',t('贡献指南','Contributing'))}${link(repo+'/releases',t('版本发布','Releases'))}${link(repo+'/blob/main/CHANGELOG.md',t('更新日志','Changelog'))}</div>`)+
 panel(t('上游更新','Source updates'),`<p>${t('每周检查技能定义。保留原版本，发现变更后提供新版本链接，使用前自行复核。','Weekly definition checks keep reviewed links and offer changed versions separately.')}</p><p>UTC · ${DB.checked||t('本地构建未联网','Offline build')} · ${pending.length} / ${DB.skills.length} ${t('更新或待核','changed or pending')}</p>`)+grid(pending.map(s=>card(s)))
}
let installRows=[];
function commandText(){
 const src=s=>s.repo+'@'+s.url.split('/blob/')[1].split('/')[0];
 return installRows.map(s=>`# ${s.name} · ${s.license}\nnpx skills add ${src(s)} --skill ${s.name} --agent ${state.client}`).join('\n\n')
}
function installPanel(){
 return `<dialog id="installer"><div class="spread"><h2>${t('安装命令','Install commands')}</h2>${button('close','×')}</div>${client()}
 <p>${t('在自己的项目目录手动执行。需要 Node.js、Git 和网络。先审核来源、许可和权限，按提示确认。部分技能还依赖上游整套目录或单独服务；若客户端无法识别固定版本，请按上游说明安装。','Run manually in your project with Node.js, Git and network access. Review permissions and licenses. Some skills require the full upstream suite or services. Follow upstream instructions if the pinned URL is unsupported.')}</p>
 <p>${t('批量安装前注意同名技能可能互相覆盖，请择一安装。','Choose one source per skill name to prevent conflicts.')}</p><pre id="commands"></pre>${button('copyCommands',t('复制命令','Copy commands'),'','primary')}</dialog>`
}
function showCommands(rows){
 if(!rows.length)return notice(t('请先收藏技能。','Save a skill first.'));
 installRows=rows;
 by('modal').innerHTML=installPanel();by('commands').textContent=commandText();by('installer').showModal()
}
const pages={home,flow,recommend,skills:()=>market(false),favorites:()=>market(true),roles,team,prompts:library,plan:tracker,project,cases,resources:directory,defense,community};
function render(){
 const k=page();document.documentElement.lang=t('zh-CN','en');
 document.title=heading(k)+' · Thesis Desk';
 by('rail').innerHTML=`<a class="brand" href="#home">${icon('resources')} Thesis Desk</a><nav>${Object.keys(routes).map((x,i)=>([0,5,10].includes(i)?`<small>${[t('我的论文','Workspace'),t('协作与写作','Writing'),t('学习与支持','Explore')][i/5]}</small>`:'')+`<a href="#${x}" ${k===x?'aria-current="page"':''}>${icon(x)}${heading(x)}</a>`).join('')}</nav>`;
 by('top').innerHTML=`${button('menu','☰','','menu')}<strong>${heading(k)}</strong><div class="row"><a id="favlink" href="#favorites">★ ${favorites().length}</a>${button('lang',t('EN','中文'))}${link(repo,'GitHub')}</div>`;
 by('view').innerHTML=pages[k]()+'<div id="modal"></div>';
 by('foot').textContent=t('仅在当前浏览器保存设置和进度。请及时导出，不要填写敏感信息。本站不调用 AI。','Settings and progress stay in this browser. Export regularly. No model calls. Original templates and source material remain in Chinese.');
 if(by('results'))results();
 document.querySelectorAll('.star').forEach(b=>{b.setAttribute('aria-label',t('收藏','Favorite')+' '+title(DB.skills[b.dataset.val-1]));b.setAttribute('aria-pressed',String(fav.has(DB.skills[b.dataset.val-1].url)))})
}
function changePage(){document.body.classList.remove('open');render();window.scrollTo(0,0)}
window.addEventListener('hashchange',changePage);
document.addEventListener('input',e=>{
 if(e.target.id==='query'){filter.q=e.target.value;results()}
 if(e.target.id==='topic'){state.topic=e.target.value;save()}
});
document.addEventListener('change',e=>{
 const x=e.target,k=x.id;
 if(['source','group'].includes(k)){filter[k]=x.value;results();return}
 if(x.dataset.task!==undefined){
  const i=Number(x.dataset.task);
  state.done=x.checked?[...new Set([...state.done,i])]:state.done.filter(n=>n!==i)
 }else if(['major','stage','kind','minutes'].includes(k)){
  state[k]=Number(x.value);
  if(k==='minutes'){deadline=0;remaining=60*state.minutes}
  if(k==='major')question=0
 }else if(k==='client'||k==='date'){
  state[k]=x.value;
  if(by('installer')?.open){by('commands').textContent=commandText();save();return}
 }else return;
 save();render()
});
document.addEventListener('click',e=>{
 if(e.target.closest('a'))document.body.classList.remove('open');
 const b=e.target.closest('[data-act]');if(!b)return;
 const {act,val:v}=b.dataset,n=Number(v),s=DB.skills[n-1];
 if(act==='menu'){document.body.classList.toggle('open');return}
 if(act==='lang')english=!english;
 if(act==='stage'){state.stage=n;location.hash='recommend'}
 if(act==='resetFilters')filter={q:'',group:'',source:''};
 if(act==='favorite'){if(fav.has(s.url))fav.delete(s.url);else fav.add(s.url)}
 if(act==='exportFav')return favorites().length?download('skills.md',listText(favorites())):notice(t('请先收藏技能','Save a skill first'));
 if(act==='install'||act==='bulk')return showCommands(act==='bulk'?favorites():[s]);
 if(act==='close')return by('installer').close();
 if(act==='copyCommands')return copy(commandText());
 if(act==='copyRole')return copy(roleText(v));
 if(act==='copyPrompt')return copy(promptText(n));
 if(act==='template')return download(v+'.md',DB.templates[v+'.md']);
 if(act==='role')state.team=state.team.includes(v)?state.team.filter(x=>x!==v):[...state.team,v];
 if(act==='suggestTeam'){state.team=autoTeam();location.hash='team'}
 if(act==='up'||act==='down'){const j=n+(act==='up'?-1:1);[state.team[n],state.team[j]]=[state.team[j],state.team[n]]}
 if(act==='teamZip')return state.team.length?download('thesis-team.zip',archive(teamFiles())):notice(t('请先选择角色','Select roles first'));
 if(act==='projectZip')return download('thesis-project.zip',archive(projectFiles()));
 if(act==='exportPlan')return download('plan.md',planText());
 if(act==='add'){const value=by('newTask').value.trim();if(!value)return;state.tasks.push(value)}
 if(act==='remove'){state.tasks.splice(n-10,1);state.done=state.done.filter(i=>i!==n).map(i=>i>n?i-1:i)}
 if(act==='timer'){if(deadline){tick();deadline=0}else{if(!remaining)remaining=60*state.minutes;deadline=Date.now()+remaining*1000}}
 if(act==='restart'){deadline=0;remaining=60*state.minutes}
 if(act==='next')question=(question+1)%(questions.length+1);
 if(act==='outline')return download('slides.md',outline().join('\n\n'));
 save();render()
});
changePage();
