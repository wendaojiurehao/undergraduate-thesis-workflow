
'use strict';
const repo='https://github.com/wendaojiurehao/undergraduate-thesis-workflow';
const releaseVersion='v1.5.0';
const routes={
 home:['工作台','Overview'],flow:['论文流程','Roadmap'],recommend:['技能推荐','Recommendations'],
 skills:['技能库','Skills'],favorites:['我的收藏','Favorites'],roles:['角色中心','Agents'],team:['团队生成器','Team builder'],
 prompts:['提示词库','Prompts'],plan:['进度管理','Tracker'],project:['项目生成器','Project kit'],
 cases:['反面案例','Pitfalls'],resources:['学术资源','Resources'],defense:['答辩准备','Defense'],community:['更新与社区','Community'],study:['论文检查','Review desk']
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
'M4 9A9 9 0 1 1 4 15M4 3V9H10M12 7V12L16 14',
'M5 3H19V21H5ZM8 8L10 10L15 6M8 14H16M8 17H14'
];
const by=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const page=()=>Object.hasOwn(routes,location.hash.slice(1))?location.hash.slice(1):'home';
const groupList=[...new Set(DB.skills.map(s=>s.group))];
const title=s=>english?s.titleEN:s.title;
const heading=key=>label(routes[key]);
const icon=key=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[Object.keys(routes).indexOf(key)]}"/></svg>`;
const link=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)} ↗</a>`;
const go=(route,text=heading(route),cls='btn')=>`<a class="${cls}" href="#${route}">${text} →</a>`;
const button=(cmd,text,value='',cls='')=>`<button type="button" class="${cls}" data-act="${cmd}" data-val="${esc(value)}">${text}</button>`;
const moveButton=(cmd,text,value,label)=>button(cmd,text,value).replace('<button',`<button aria-label="${esc(label)}"`);
const select=(id,caption,options,current)=>`<label>${caption}<select id="${id}">${options.map(([v,name])=>`<option value="${esc(v)}"${String(current)===String(v)?' selected':''}>${esc(name)}</option>`).join('')}</select></label>`;
const pick=(k,caption,arr,current=state[k])=>select(k,caption,arr.map((x,i)=>[i,label(x)]),current);
const panel=(title,body)=>`<section class="panel"><h2>${title}</h2>${body}</section>`;
const grid=arr=>`<div class="grid">${arr.join('')}</div>`;
const field=(k,caption)=>`<label>${caption}<input id="${k}" maxlength="100" value="${esc(state[k]||'')}"></label>`;
const enRole=id=>roleWork[Object.keys(roleEN).indexOf(id)];
const roleName=(id,en=english)=>en?roleEN[id]:DB.roles[id].split('\n# ')[1].split('\n')[0];
const roleText=id=>state.roleLang==='en'?englishRole(id):DB.roles[id].split('---\n').at(-1).trim();
const configLanguage=()=>select('roleLang',t('角色指令语言','Role language'),[['zh','中文'],['en','English']],state.roleLang);
const client=(id='client')=>select(id,t('使用工具','Client'),[['codex','Codex'],['claude-code','Claude Code'],['opencode','OpenCode']],state.client);
let toastTimer;
function notice(text){by('toast').textContent=text;by('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>by('toast').hidden=true,3000)}
function download(name,content){
 const a=document.createElement('a');a.href=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type:'text/plain;charset=utf-8'}));
 a.download=name;a.hidden=true;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
async function copy(value){try{await navigator.clipboard.writeText(value);notice(t('已复制','Copied'))}catch{window.prompt(t('请手动复制','Copy text'),value)}}
const choices=()=>`<div class="fields route-fields">${pick('major',t('专业方向','Discipline'),majors)}${pick('kind',t('论文类型','Thesis type'),kinds)}${pick('stage',t('当前阶段','Stage'),steps)}</div>${state.major===1&&state.kind===1?`<label><input type="checkbox" id="backtest" ${state.backtest?'checked':''}> ${t('包含量化策略回测','Include strategy backtesting')}</label>`:''}`;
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
const intro=()=>`<p>${majors[state.major][2+Number(english)]}</p><p><strong>${t('建议交付','Deliverable')}</strong> · ${kinds[state.kind][4+Number(english)]}</p><p>${researchHint()}</p>`;
const pict=(name)=>{
 const drawings={
  home:'M3 10L12 2.5 21 10V20Q21 21 20 21H15V14H9V21H4Q3 21 3 20Z',
  flow:'M3 5L9 3L15 5L21 3V19L15 21L9 19L3 21ZM9 3V19M15 5V21',
  recommend:'M10 3L12.5 10L19 12L12.5 14.5L10 21L7.5 14.5L1 12L7.5 10ZM19 2V8M16 5H22',
  favorites:'M5 5Q5 3 7 3H17Q19 3 19 5V21L12 16L5 21Z',
  resources:'M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20ZM12 6V21',
  prompts:'M4 4H20A2 2 0 0 1 22 6V15A2 2 0 0 1 20 17H10L4 21V17A2 2 0 0 1 2 15V6A2 2 0 0 1 4 4ZM7 9H17M7 12H13',
  arrow:'M4 12H20M14 6L20 12L14 18',north:'M5 19L19 5M7 5H19V17',
  download:'M12 3V15M7 10L12 15L17 10M4 15V20H20V15',
  filter:'M3 6H7M11 6H21M3 18H13M17 18H21M3 12H21M9 4A2 2 0 1 1 8.99 4M15 16A2 2 0 1 1 14.99 16',
  menu:'M3 6H21M3 12H21M3 18H21',close:'M5 5L19 19M19 5L5 19',
  search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
  lang:'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12M2 12H22M12 2C6 8 6 16 12 22C18 16 18 8 12 2',
  date:'M3 6Q3 4 5 4H19Q21 4 21 6V19Q21 21 19 21H5Q3 21 3 19ZM3 10H21M7 2V7M17 2V7M8 15H10',
  target:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
  plus:'M5 12H19M12 5V19',check:'M4 12L10 18L20 6',chevron:'M9 5L16 12L9 19'
 };
 return drawings[name]?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${drawings[name]}"/></svg>`:icon(name)
};
const logo=`<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="12" fill="#194c40"/><path d="M6 14l14 6 14-6-14-6z" fill="#f0d8a4"/><path d="M8 17v10l11 5V22zm24 0v10l-11 5V22z" fill="#fffaf0"/><path d="M20 12l14 5v7" fill="none" stroke="#e0bc77" stroke-width="1.3"/></svg>`;
const quickLabels=()=>[
 t('浏览 '+DB.skills.length+' 个论文技能','Browse '+DB.skills.length+' skills'),
 t('搭配 '+Object.keys(roleEN).length+' 个辅助角色','Combine '+Object.keys(roleEN).length+' roles'),
 t('复制分阶段提示词','Copy a writing prompt'),
 t('避开常见研究误区','Avoid common pitfalls'),t('计时演练与答辩提纲','Rehearse your talk'),t('查看上游版本变化','Check source updates')
];
function offlineDownloads(){
 if(location.protocol==='file:')return '';
 const base=repo+'/releases/download/'+releaseVersion+'/Thesis-Desk-'+releaseVersion;
 const option=(ext,title,hint)=>`<a href="${base}.${ext}" download>
  <span><strong>${title}</strong><small>${hint}</small></span>${pict('download')}</a>`;
 return `<section class="offline-downloads" aria-labelledby="offlineTitle">
  <h2 id="offlineTitle">${t('离线版下载','Offline downloads')} <small>${releaseVersion}</small></h2>
  ${option('html',t('单文件 HTML','Single HTML'),t('用浏览器直接打开','Open in a browser'))}
  ${option('zip',t('完整 ZIP','ZIP package'),t('解压后打开 index.html','Extract and open index.html'))}
 </section>`
}
function quickStart(){
 if(isSample(active))return '';
 return `<details class="quick-start" id="quickStart">
  <summary>${t('第一次使用？三步入门，试用示例论文','New here? Three steps and a sample thesis')}</summary>
  <ol>
   <li><a href="#recommend">${t('选论文路线','Choose your path')}</a> · ${t('选择专业、论文类型和当前阶段，查看建议交付的材料。','Select your discipline, design and stage to see what to prepare.')}</li>
   <li><a href="#plan">${t('制定计划','Plan your work')}</a> · ${t('填写答辩日期，添加一件本周能完成的任务。','Set a defense date and add one task for this week.')}</li>
   <li><a href="#project">${t('保存备份','Back up your work')}</a> · ${t('给论文命名，导出 JSON。清除浏览器数据前请先备份。','Name your thesis and export JSON before clearing browser data.')}</li>
  </ol>
  <p>${t('想先练习？示例「自习室座位预约系统」使用虚构材料，独立保存并计入全部备份。再次打开会保留练习进度。','Practice with a fictional study room booking system. It saves separately, keeps your edits and is included in full backups.')}</p>
  ${button('openSample',t('打开示例论文','Open sample thesis'),'','primary')}
 </details>`
}
function sampleBanner(){
 if(!isSample(active))return '';
 const previous=tabRead(sampleReturnKey);
 return `<aside id="sampleBanner" class="quick-start" tabindex="-1">
  <strong>${t('示例论文 · 仅供练习','Sample thesis · Practice only')}</strong>
  <p>${t('试着勾选一项预约测试任务，再处理一条导师意见。返回后练习进度会保留。','Check off a booking test and address a supervisor comment. Your practice edits are saved separately.')}</p>
  <div class="row"><a href="#plan">${t('查看任务','Tasks')}</a><a href="#study">${t('导师意见','Feedback')}</a>
  ${previous&&projectIds().includes(previous)?button('returnFromSample',t('返回原论文','Return to my thesis')):`<a href="#project">${t('切换或新建论文','Switch or create a thesis')}</a>`}</div>
 </aside>`
}
function home(){
 const count=milestones().length,done=state.done.length,pct=Math.round(100*done/count);
 const next=milestones().find((_,i)=>!state.done.includes(i));
 return `<section class="hero">
 <div class="hero-text"><small>THESIS WORKSPACE</small>
 <h1>${t('从选题到答辩','From topic to defense')}</h1>
 <p>${t('按专业和写作阶段，规划你的毕业论文。','Plan your next step by discipline and milestone.')}</p>
 <div class="hero-links"><a class="btn bright" href="#recommend">${t('查看我的推荐','My recommendations')}${pict('arrow')}</a>
 <a href="#flow">${pict('resources')}${t('十步指南','Roadmap')}</a></div></div></section>
  ${quickStart()}
  ${offlineDownloads()}
 <div class="split overview">
 <section class="panel path"><div class="spread"><h2>${pict('flow')}${t('我的论文路线','My thesis path')}</h2>
 <a href="#project">${t('生成项目','Project kit')}${pict('north')}</a></div>
 ${choices()}
 <div class="route-line">${majors[state.major][2+Number(english)].split(' → ').map(esc).join(pict('chevron'))}</div>
 <div class="deliverable">${pict('target')}<strong>${t('建议交付','Deliverable')}</strong><span>${kinds[state.kind][4+Number(english)]}</span></div>
 </section>
 <section class="panel tasks">
 <div class="spread"><h2>${pict('plan')}${t('论文进度','Progress')}</h2><a href="#plan">${t('管理任务','Manage')}${pict('north')}</a></div>
 <div class="completion">
 <div class="meter"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle cx="50" cy="50" r="43" pathLength="100" opacity="${pct?1:0}" stroke-dasharray="${pct} 100"/></svg><b>${pct}<span>%</span></b></div>
 <div><div class="numbers"><b>${done}</b> / ${count}　${t('任务已完成','tasks done')}</div>
 <a class="date" href="#plan">${pict('date')}${left()}</a></div>
 </div>
 <div class="next"><strong>${t('下一步','Next')}</strong><span>${esc(next||t('全部任务已完成','All done'))}</span></div>
 </section></div>
 ${studyLink()}
 <h2 class="tools-title">${t('常用工具','Quick access')}</h2>
 <div class="grid tools">${['skills','team','prompts','cases','defense','community'].map((k,i)=>`<a class="tile ${k}" href="#${k}"><span class="emblem">${pict(k)}</span><div><strong>${heading(k)}</strong><span>${quickLabels()[i]}</span></div>${pict('north')}</a>`).join('')}</div>`
}
function flow(){
 return panel(t('专业路线','Choose your path'),choices()+intro())+grid(steps.map((s,i)=>`<article><small>STEP ${String(i+1).padStart(2,'0')}</small><h2>${label(s)}</h2><p>${s[2+Number(english)]}</p><div class="row">${button('template',t('下载模板','Template ↓'),s[6])}${button('stage',t('选此阶段','Select'),i,'primary')}</div></article>`))+link(repo+'/blob/main/docs/workflow.md',t('阅读中文操作手册','Chinese handbook'))
}
let filter={q:'',group:'',source:''},filtersOpen=false;
const favorites=()=>DB.skills.filter(s=>fav.has(s.id));
const statusText=s=>({same:t('版本一致','Same file'),update:t('有新版本','New version'),missing:t('路径待核查','Check path'),changed:t('名称已变','Check name'),unknown:t('未能核对','Not checked')})[s.status]||'';
function licenseText(s){
 if(s.repoLicense)return t('技能声明 ','Skill declaration ')+s.license+t(' · 仓库 ',' · Repository ')+s.repoLicense+t(' · 依赖许可另核',' · Check dependency terms');
 return (s.declaredLicense?t('技能许可 ','Skill license '):t('仓库许可 ','Repository license '))+s.license
}
function licenseDetails(s){
 const source=s.declaredLicense?.startsWith('https://')?s.declaredLicense:s.url;
 const info=s.repoLicense?' · '+link(source,t('核对声明','View declaration')):'';
 let warning='';
 if(s.licenseStatus==='review'){
  const changes=s.licenseChanges.includes('files')?t('相关许可文件有变动','License files changed'):t('技能许可声明有变动','License declaration changed');
  warning=`<strong class="license-check">${changes} · ${t('安装前请复核','Review before installing')}</strong>`
 }
 if(s.licenseStatus==='unknown')warning=`<span class="license-check">${t('本次未能核对许可','License check unavailable')}</span>`;
 return `<span class="license-note">${esc(licenseText(s))}${info}</span>${warning}`
}
function card(s,reason=''){
 const saved=fav.has(s.id);
 return `<article class="skill"><div class="spread"><small>${reason||t(s.group,groupsEN[s.group])}</small>${button('favorite',pict('favorites'),s.id,'star'+(saved?' saved':''))}</div>
 <h2>${esc(title(s))}</h2><code>${esc(s.name)}</code><p>${esc(english?s.noteEN:s.desc)}</p>
 <div class="meta">${link(s.url.split('/blob/')[0],s.repo)}${licenseDetails(s)}${s.latest?link(s.latest,statusText(s)):statusText(s)}</div>
 <div class="row">${link(s.url,t('原文','Source'))}${button('install',t('安装命令','Install command'),s.id)}</div></article>`
}
function market(favoritesOnly){
 return (favoritesOnly?'':`<div class="fields search"><label><span>${t('搜索','Search')}</span>${pict('search')}<input id="query" type="search" enterkeyhint="search" value="${esc(filter.q)}" placeholder="${t('搜索技能','Search skills')}" aria-label="${t('搜索技能或关键词','Search skills')}"></label>
 <button type="button" data-act="filters" aria-expanded="${filtersOpen}" aria-controls="extraFilters">${pict('filter')}<span id="filterName"></span></button>
 <div id="extraFilters" class="${filtersOpen?'expanded':''}">
 ${select('group',t('分类','Category'),[['',t('全部分类','All categories')],...groupList.map(g=>[g,t(g,groupsEN[g])])],filter.group)}
 ${select('source',t('来源','Source'),[['',t('全部仓库','All sources')],...[...new Set(DB.skills.map(x=>x.repo))].sort().map(r=>[r,r])],filter.source)}</div></div>`)+
 `<div class="row actions"><strong id="count" aria-live="polite"></strong>${favoritesOnly?go('skills'):button('resetFilters',t('重置','Reset'))+go('favorites',t('对比收藏','Compare saved'))}
 ${button('exportFav',t('导出清单','Export list'))}${button('bulk',t('收藏项安装命令','Commands for saved'))}</div><div id="results"></div>`
}
function styleStars(){
 document.querySelectorAll('.star').forEach(b=>{b.setAttribute('aria-label',t('收藏','Favorite')+' '+title(skillById.get(Number(b.dataset.val))));b.setAttribute('aria-pressed',String(fav.has(skillById.get(Number(b.dataset.val)).id)))})
}
function searchFields(s){
 return [s.id,s.name,s.title,s.titleEN,s.desc,s.noteEN,s.group,groupsEN[s.group],s.repo,s.license,s.repoLicense].join(' ')
}
const queryWords=q=>q.trim().toLowerCase().split(/\s+/);
const matches=(text,words)=>words.every(w=>text.toLowerCase().includes(w));
function results(){
 if(by('filterName')){
  const n=Number(!!filter.group)+Number(!!filter.source);
  by('filterName').textContent=t('筛选','Filter')+(n?' · '+n:'')
 }
 const words=queryWords(filter.q);
 const match=page()==='favorites'?favorites():DB.skills.filter(s=>(!filter.group||s.group===filter.group)&&(!filter.source||s.repo===filter.source)&&matches(searchFields(s),words));
 by('count').textContent=match.length+' / '+DB.skills.length;
 by('results').innerHTML=match.length?grid(match.map(s=>card(s))):panel(t('这里还没有内容','No results'),t('调整筛选条件，或到技能库点击 ☆ 收藏。','Change filters or use ☆ to save skills.'))
 styleStars();
}
function recommend(){
 return methodHelper()+panel(t('根据三个条件匹配','Match by three criteria'),choices()+intro()+skillPreferences()+`<p>${t('标签显示推荐理由。可展开上方偏好查找专用技能，或到技能库查看全部 '+DB.skills.length+' 项。','Tags explain each match. Expand preferences for specialist skills or browse all '+DB.skills.length+' in Skills.')}</p>`+button('suggestTeam',t('用推荐角色组队','Build suggested team'),'','primary'))+grid(suggested().map(([s,r])=>card(s,r)))
}
const routeKey=()=>[state.major,state.kind,state.stage,Number(isBacktest())].join('/');
function teamNeedsReview(){
 if(!state.team.length||same(state.team,autoTeam()))return false;
 return !state.teamBasis.endsWith(':'+routeKey())
}
function teamReview(){
 if(!teamNeedsReview())return '';
 const names=ids=>ids.map(id=>roleName(id)).join(' · ');
 const next=autoTeam(),added=next.filter(id=>!state.team.includes(id)),removed=state.team.filter(id=>!next.includes(id));
 return `<section class="panel team-review" role="region" aria-labelledby="reviewTitle">
 <h2 id="reviewTitle">${t('按当前路线核对团队','Check your team for this route')}</h2>
 <p>${t('当前成员将保留，直到你确认调整。','Your current team stays until you choose.')}</p>
 ${added.length?`<p><strong>${t('建议加入','Add')}</strong>　${names(added)}</p>`:''}
 ${removed.length?`<p><strong>${t('更新后移出','Remove')}</strong>　${names(removed)}</p>`:''}
 <p>${t('推荐顺序','Suggested order')}　${names(next)}</p>
 <div class="row">${button('keepTeam',t('保留当前团队','Keep current team'))}${button('updateTeam',t('更新为推荐团队','Use suggested team'),'','primary')}</div></section>`
}
function teamFiles(){
 const en=state.roleLang==='en',name=id=>roleName(id,en);
 const files={},code=state.client==='codex',dir=code?'.agents/skills/undergrad-thesis-team/':state.client==='opencode'?'.opencode/agents/':'.claude/agents/';
 const lines=state.team.map((id,i)=>`${i+1}. ${name(id)} — thesis-${id}`);
 files['TEAM.md']=[t('# 论文协作计划','# Thesis review plan'),label(majors[state.major]),label(kinds[state.kind]),label(steps[state.stage]),...lines,t('每轮交接说明材料版本、证据定位、待查项和下一步。模拟评阅属于自查。','Hand over versions, evidence locations, uncertainties and next steps. Simulated review is self-review.')].join('\n\n');
 if(code)files[dir+'SKILL.md']=`---\nname: undergrad-thesis-team\ndescription: Review undergraduate thesis work using the selected project roles for writing, evidence or defense practice.\n---\n\nUse the relevant role for the student's current task. Work from supplied evidence. Do not invoke external agents automatically.\n\n`+state.team.map(id=>`- [${name(id)}](references/thesis-${id}.md)`).join('\n');
 for(const id of state.team){
  const raw=DB.roles[id],desc=en?enRole(id):raw.split('description: ')[1].split('\n')[0];
  const header=state.client==='opencode'?`description: ${desc}\nmode: subagent\npermission:\n  "*": deny\n  read: allow`:`name: thesis-${id}\ndescription: ${desc}\ntools: Read`;
  files[dir+(code?'references/':'')+'thesis-'+id+'.md']=`---\n${header}\n---\n\n${roleText(id)}\n`
 }
 return files
}
function roles(){
 return `<div class="row actions">${configLanguage()}${go('team',t('查看我的团队','View team'))}<span>${t('点击角色说明展开全文。','Expand for the full role prompt.')}</span></div>`+grid(Object.keys(roleEN).map(id=>{
 const picked=state.team.includes(id);
 return `<article><small>thesis-${id}</small><h2>${roleName(id)}</h2><p>${english?enRole(id):DB.roles[id].split('description: ')[1].split('\n')[0]}</p><details><summary>${t('角色说明','Role brief')}</summary><pre>${esc(roleText(id))}</pre></details><div class="row">${button('copyRole',t('复制','Copy'),id)}${button('role',picked?t('移出团队','Remove'):t('加入团队','Add'),id,picked?'primary':'')}</div></article>`
 }))
}
function team(){
 return panel(t('选择团队成员','Select roles'),'<div class="fields">'+client()+configLanguage()+'</div>'+`<div class="row choose">${Object.keys(roleEN).map(id=>button('role',pict(state.team.includes(id)?'check':'plus')+roleName(id),id,state.team.includes(id)?'primary':'')).join('')}</div>
 <div class="row">${button('suggestTeam',t('按我的路线重选','Apply recommendations'))}${go('roles')}</div>`)+panel(t('交接顺序','Handoff order'),state.team.map((id,i)=>`<div class="spread task"><b>${i+1}. ${roleName(id)}</b><div>${i?moveButton('up','↑',i,t('上移 ','Move up ')+roleName(id)):''}${i<state.team.length-1?moveButton('down','↓',i,t('下移 ','Move down ')+roleName(id)):''}</div></div>`).join('')+
 `<p>${t('解压到新建的论文目录，保留隐藏文件夹。阅读 TEAM.md 后，在客户端中选择相应角色。顺序用于手动交接，不会自动运行模型。','Extract into a new project, keeping hidden folders. Follow TEAM.md manually. This does not start a model.')}</p>
 <code>${state.client==='codex'?'$undergrad-thesis-team':state.client==='opencode'?'@thesis-'+(state.team[0]||'…'):'Use thesis-'+(state.team[0]||'…')}</code><div class="row">${button('teamZip',t('下载团队配置 ZIP','Download team ZIP'),'','primary')}${go('project')}</div>`)
}
function promptText(i){
 return [label(majors[state.major]),label(kinds[state.kind]),label(steps[Math.floor(i/2)])].join(' · ')+'\n'+(i===7?researchHint():(english?promptsEN:prompts)[Math.floor(i/2)][i%2])+'\n'+t('只根据我提供的材料，引用具体位置，无法核实的内容标注待核。我的材料为【请粘贴脱敏节选】。','Use supplied evidence only. Cite locations and flag unknowns. Material: [insert a redacted excerpt].')
}
function library(){
 const all=(english?promptsEN:prompts).flat().map((_,i)=>i);
 return panel(t('按阶段选提示词','Choose a stage'),choices()+`<p>${t('优先展示当前阶段。替换方括号内的内容，按院系规定记录 AI 使用情况。','Current stage first. Replace placeholders and follow school disclosure rules.')}</p>`)+grid(all.sort((a,b)=>Number(Math.floor(b/2)===state.stage)-Number(Math.floor(a/2)===state.stage)).map(i=>`<article><small>${label(steps[Math.floor(i/2)])}</small><p>${promptText(i)}</p>${button('copyPrompt',t('复制提示词','Copy prompt'),i)}</article>`))
}
function planText(){
 const lines=['# '+projectName(state)+' · '+t('进度','Plan'),state.date,...milestones().map((v,i)=>`- [${state.done.includes(i)?'x':' '}] ${v}`)];
 const rows=ganttRows();
 if(rows.some(r=>r.due)){
  lines.push('',t('## 阶段计划（区间为估算）','## Stage plan (estimated intervals)'),'');
  for(const r of rows)lines.push('- '+[r.name,r.start&&r.start+' →',r.due,r.source,r.text,r.conflict&&t('核对日期','Check date')].filter(Boolean).join(' '))
 }
 return lines.join('\n')
}
function tracker(){
 return studyLink()+panel('<span id="daysLeft">'+left()+'</span>',`<a class="plan-project" href="#project">${pict('project')}<span>${esc(projectName(state))}</span>${pict('north')}</a>`+progress()+`<div class="fields"><label>${t('答辩日期','Defense date')}<input id="date" type="date" min="1000-01-01" max="9998-12-31" value="${esc(state.date)}"></label>${button('exportPlan',t('导出计划','Export plan'))}</div>`)+
 gantt()+panel(t('任务清单','Checklist'),undoControl()+milestones().map((x,i)=>`<div class="spread task"><label><input type="checkbox" data-task="${i}" ${state.done.includes(i)?'checked':''}> ${i<10?'<b>'+label(steps[i])+'</b> · ':''}${esc(x)}</label>${i>=10?button('remove',t('移除','Remove'),i).replace('<button','<button aria-label="'+esc(t('移除任务 ','Remove task ')+x)+'"'):''}</div>`).join('')+`<div class="row"><input id="newTask" value="${esc(tabRead(draftKey(active))||'')}" maxlength="160" aria-label="${t('添加自定义任务','Custom task')}" placeholder="${t('添加自定义任务','Custom task')}">${button('add',t('添加','Add'),'','primary')}</div><small id="draftHint" ${tabRead(draftKey(active))?'':'hidden'}>${t('草稿暂存在此标签页，添加后才会写入计划和备份。','Draft saved in this tab only. Add it to include it in plans and backups.')}</small>`)
}
const listText=rows=>rows.map(s=>`- [${title(s)}](${s.url}) · ${s.repo} · ${licenseText(s)}${s.licenseStatus==='review'?t(' · 许可待复核',' · Review license'):''}`).join('\n');
function wordExportPanel(){
 return panel(t('导出 Word 文档','Word export'),`<p>${t('按当前论文生成可编辑的 Word 文档（.docx）：进度计划、开题准备页、导师意见和答辩提纲。','Generate editable Word documents (.docx) from the current thesis: plan, proposal prep sheet, supervisor feedback and defense outline.')}</p>
 <div class="row">${button('wordExport',t('下载进度计划','Download plan'),'plan','primary')}${button('wordExport',t('下载开题准备页','Download proposal prep'),'proposal')}${button('wordExport',t('下载导师意见','Download feedback'),'feedback')}${button('wordExport',t('下载答辩提纲','Download defense outline'),'defense')}</div>
 <p>${t('文件仅在本机生成，不含其他论文、未提交草稿或原始材料；英文界面的开题准备页保留中文原题。请核对后私下保存。','Files are generated on this device only and exclude other theses, unsubmitted drafts and source material; the English-view proposal sheet keeps the original Chinese questions. Check and keep them private.')}</p>`)
}
function project(){
 return projectManager()+panel(t('生成我的论文目录','Build a project folder'),field('topic',t('当前论文题目（改名会保留记录）','Title (renaming keeps records)'))+choices()+'<div class="fields">'+client()+configLanguage()+'</div>'+intro()+`<p>${t(Object.keys(DB.templates).length+' 份中文模板、计划、检查与复盘记录、专业建议、技能清单及团队配置。解压到空目录，避免覆盖原稿。','Includes '+Object.keys(DB.templates).length+' Chinese templates, plan, review notes, recommendations, favorites and selected team configuration. Extract into an empty folder.')}</p>
 <p>${t('本次导出','Export preview')} · ${state.done.length} / ${milestones().length} ${t('任务已完成','tasks done')} · ${fav.size} ${t('项收藏','favorites')} · ${state.team.length} ${t('个角色','roles')}</p>
 <p>${state.team.map(id=>roleName(id)).join(' · ')||t('尚未选角色','No roles')}</p><div class="row">${button('projectZip',t('生成并下载 ZIP','Download project ZIP'),'','primary')}${go('team')}</div>`)+wordExportPanel()+panel(t('单独下载中文模板','Individual Chinese templates'),`<div class="row">${Object.keys(DB.templates).map(x=>button('template',x.slice(0,-3)+' ↓',x.slice(0,-3))).join('')}</div>`)
}
function projectFiles(){
 const files=state.team.length?teamFiles():{};
 files['README.md']=['# '+(state.topic||t('毕业论文','Thesis')),label(majors[state.major]),label(kinds[state.kind]),label(steps[state.stage]),majors[state.major][2+Number(english)],kinds[state.kind][4+Number(english)],researchHint(),t('请把项目保存在私人目录。检查学校规定后再使用 AI。','Keep this project private. Review school rules before using AI.')].join('\n\n');
 files['.gitignore']='*\n';
 files['PLAN.md']=planText();
 files['STUDY.md']=studyText();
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
  if(!remaining){deadline=0;notice(t('时间到','Time is up'));const start=document.querySelector('[data-act="timer"]');if(start)start.textContent=t('开始','Start')}
 }
 if(by('clock'))by('clock').textContent=timerText()
}
setInterval(tick,250);
let lastDay=localDay();
function refreshDay(){
 const today=localDay();
 if(today===lastDay)return;
 lastDay=today;
 const badge=document.querySelector('.study-link b'),date=document.querySelector('.date');
 if(badge)badge.textContent=risks().length+' '+t('项提醒','alerts')+' →';
 if(date)date.innerHTML=pict('date')+left();
 if(by('daysLeft'))by('daysLeft').textContent=left();
 if(by('ganttBody'))by('ganttBody').innerHTML=ganttBody();
 if(by('alerts'))by('alerts').innerHTML=alertBody()
}
setInterval(refreshDay,15000);
window.addEventListener('focus',refreshDay);
window.addEventListener('pageshow',refreshDay);
document.addEventListener('visibilitychange',refreshDay);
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
 return `<div class="split">`+panel(t('陈述计时','Talk timer'),select('minutes',t('总时长','Duration'),[3,5,8,10,12,15,20].map(v=>[v,v+' min']),state.minutes)+`<div id="clock">${timerText()}</div><div class="row">${button('timer',deadline?t('暂停','Pause'):t('开始','Start'),'','primary')}${button('restart',t('重置','Reset'))}</div>`)+panel(t('模拟答辩','Question practice'),pick('major',t('专业','Discipline'),majors)+`<h3>${label(bank[question])}</h3><p>${question+1} / ${bank.length} · ${t('先给结论，再指出证据和边界。','Answer with evidence and limits.')}</p>`+button('next',t('下一题','Next question')))+`</div>`+panel(t('PPT 提纲','Slide plan'),outline().map(s=>`<p>${s}</p>`).join('')+button('outline',t('下载提纲','Export outline')))+practicePanel()+panel(t('全部练习题','Practice questions'),bank.map(s=>`<p>${label(s)}</p>`).join(''))
}
function community(){
 const pending=DB.skills.filter(s=>s.status&&(s.status!=='same'||s.licenseStatus==='review'));
 return updateSummary()+panel(t('参与贡献','Contribute'),`<p>${t('收录要求包括可核对的来源、明确的许可、具体本科任务和公开示例。请勿提交真实论文和隐私资料。','Include a source, license, relevant task and public example. Do not share private material.')}</p><div class="row">${link(repo+'/issues/new?template=skill.yml',t('推荐技能','Submit a skill'))}${link(repo+'/blob/main/CONTRIBUTING.md',t('贡献指南','Contributing'))}${link(repo+'/releases',t('版本发布','Releases'))}${link(repo+'/blob/main/CHANGELOG.md',t('更新日志','Changelog'))}</div>`)+
 panel(t('上游更新','Source updates'),`<p>${t('每周比对技能定义、许可声明和相关许可文件。安装命令使用固定版本，依赖许可需另行核对。','Weekly checks compare definitions, declarations and license files. Installation stays pinned. Check dependency terms separately.')}</p><p>UTC · ${DB.checked||t('本地构建未联网','Offline build')} · ${pending.length} / ${DB.skills.length} ${t('更新或待核','changed or pending')}</p>`)+grid(pending.map(s=>card(s)))
}
let installRows=[];
const choicesByName=new Map();
function conflicts(){
 const groups=new Map();
 for(const row of installRows){
  if(!groups.has(row.name))groups.set(row.name,[]);
  groups.get(row.name).push(row)
 }
 return [...groups].filter(([,rows])=>rows.length>1)
}
function resolvePanel(){
 return conflicts().map(([name,rows])=>`<label>${t('同名技能，请选择一个来源','Choose one source')} · ${esc(name)}
 <select data-resolve="${esc(name)}"><option value="">${t('请选择','Choose…')}</option>${rows.map(s=>`<option value="${s.id}">${esc(s.repo)} · ${s.id}</option>`).join('')}</select></label>`).join('')
}
function refreshCommands(){
 const text=commandText();
 by('commands').textContent=text||t('选择所有冲突项的来源后即可复制。','Resolve every conflict to copy commands.');
 by('installer').querySelector('[data-act=copyCommands]').disabled=!text
}
function commandText(){
 const src=s=>s.repo+'@'+s.url.split('/blob/')[1].split('/')[0];
 const blocked=new Set();
 for(const [name,rows] of conflicts()){
  if(!rows.some(s=>s.id===choicesByName.get(name)))return '';
  blocked.add(name)
 }
 return installRows.filter(s=>!blocked.has(s.name)||choicesByName.get(s.name)===s.id).map(s=>`# ${s.name} · ${licenseText(s)}${s.licenseStatus==='review'?t(' · 许可待复核',' · Review license'):''}\nnpx skills add ${src(s)} --skill ${s.name} --agent ${state.client}`).join('\n\n')
}
function installPanel(){
 const flagged=installRows.filter(s=>s.licenseStatus==='review');
 return `<dialog id="installer" aria-labelledby="installTitle"><div class="spread"><h2 id="installTitle">${t('安装命令','Install commands')}</h2><button type="button" data-act="close" aria-label="${t('关闭','Close')}">${pict('close')}</button></div>${client('installClient')}
 <p>${t('在自己的项目目录手动执行。需要 Node.js 22.20.0 或以上版本、Git 和网络。先审核来源、许可和权限，按提示确认。部分技能还依赖上游整套目录或单独服务；若客户端无法识别固定版本，请按上游说明安装。','Run manually in your project with Node.js 22.20.0+, Git and network access. Review permissions and licenses. Some skills require the full upstream suite or services. Follow upstream instructions if the pinned URL is unsupported.')}</p>
 ${flagged.length?`<p class="license-check">${t('请先复核许可变化','Check license changes')} · ${flagged.map(s=>link(s.latest,s.name)).join(' · ')}</p>`:''}
 <p>${t('批量安装前注意同名技能可能互相覆盖，请择一安装。','Choose one source per skill name to prevent conflicts.')}</p>${resolvePanel()}<pre id="commands"></pre>${button('copyCommands',t('复制命令','Copy commands'),'','primary')}</dialog>`
}
function showCommands(rows){
 if(!rows.length)return notice(t('请先收藏技能。','Save a skill first.'));
 installRows=rows;choicesByName.clear();
 by('modal').innerHTML=installPanel();refreshCommands();by('installer').showModal()
}
const pages={home,flow,recommend,skills:()=>market(false),favorites:()=>market(true),roles,team,prompts:library,plan:tracker,project,cases,resources:directory,defense,community,study};
const dockItems=[['home','工作台','Home'],['skills','技能','Skills'],['plan','进度','Plan'],['project','项目','Project']];
function mobileNav(k){
 const dock=by('dock'),more=!dockItems.some(([id])=>id===k);
 dock.setAttribute('aria-label',t('常用页面','Quick navigation'));
 dock.innerHTML=dockItems.map(([id,zh,en])=>
  `<a href="#${id}" ${k===id?'aria-current="page"':''}>${pict(id)}<span>${t(zh,en)}</span></a>`).join('')+
  `<button type="button" data-act="more" aria-haspopup="dialog" class="${more?'active':''}">${pict('menu')}<span>${t('更多','More')}</span></button>`;
 const top=by('backTop');
 showBackTop();
 top.innerHTML=pict('arrow');
 top.setAttribute('aria-label',t('返回顶部','Back to top'));
 top.onclick=()=>{window.scrollTo(0,0);by('view').focus({preventScroll:true})}
}
function morePages(){
 const title=t('全部工具','All tools');
 by('modal').innerHTML=`<dialog id="morePages" aria-label="${title}">
 <div class="spread"><h2>${title}</h2><button type="button" data-act="dismiss" aria-label="${t('关闭','Close')}">${pict('close')}</button></div>
 ${by('rail').querySelector('nav').outerHTML}
 ${link(repo,'GitHub')} · ${link(repo+'/releases',t('下载离线版','Offline version'))}</dialog>`;
 const menu=by('morePages');
 menu.onclick=e=>{
  if(e.target.closest('a,[data-act="dismiss"]')||e.target===menu&&e.clientY<menu.getBoundingClientRect().top)menu.close()
 };
 menu.showModal()
}
function shell(k){
 const sections=[['论文工作区','Workspace'],['写作与协作','Writing'],['学习与支持','Explore']];
 by('rail').innerHTML=`<a class="brand" href="#home">${logo}<span>Thesis Desk</span></a>
 <nav aria-label="${t('主导航','Main navigation')}">${Object.keys(routes).map((x,i)=>(i%5===0?`<small>${label(sections[i/5])}</small>`:'')+
 `<a href="#${x}" ${k===x?'aria-current="page"':''}>${pict(x)}${heading(x)}${x==='favorites'?`<span class="badge">${favorites().length}</span>`:''}</a>`).join('')}</nav>
 <a class="rail-foot" href="${repo}/releases" target="_blank" rel="noopener noreferrer"><i></i>Thesis Desk <b>${releaseVersion}</b>${pict('north')}</a>`;
 by('top').innerHTML=`<div class="bread"><button type="button" data-act="menu" aria-controls="rail" aria-label="${t('打开导航','Navigation')}" aria-expanded="false" class="menu">${pict('menu')}</button>
 <button id="backTop" type="button" hidden></button><a class="phone-brand" href="#home" aria-label="${heading('home')}">${logo}</a><div class="page-identity"><strong>${heading(k)}</strong>${k==='home'?'<span class="phone-title">Thesis Desk</span>':''}<a class="current-project" href="#project" title="${esc(projectName(state))}" aria-label="${t('管理论文','Manage projects')} · ${esc(projectName(state))}">${pict('project')}<span>${esc(projectName(state))}</span></a></div></div>
 <div class="toplinks">
 <button class="finder" data-act="find" aria-label="${t('全站搜索','Search')}">${pict('search')}<span>${t('搜索工具、技能、角色','Search workspace')}</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K'}</kbd></button>
 <a id="favlink" href="#favorites" aria-label="${heading('favorites')}">${pict('favorites')} ${favorites().length}</a>
 ${button('lang',pict('lang')+t('EN','中文'))}
 <a class="github" href="${repo}" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1a11 11 0 0 0-3.48 21.44c.55.1.75-.24.75-.53v-2.05c-3.06.66-3.71-1.3-3.71-1.3-.5-1.27-1.22-1.61-1.22-1.61-1-.68.08-.67.08-.67 1.1.08 1.68 1.13 1.68 1.13.98 1.68 2.58 1.19 3.2.91.1-.71.39-1.19.7-1.46-2.44-.27-5.01-1.22-5.01-5.43 0-1.2.43-2.18 1.13-2.95-.11-.28-.49-1.4.11-2.92 0 0 .93-.3 3.03 1.13A10.6 10.6 0 0 1 12 6.32c.94 0 1.87.13 2.75.37 2.1-1.43 3.02-1.13 3.02-1.13.61 1.52.23 2.64.12 2.92.7.77 1.13 1.75 1.13 2.95 0 4.22-2.58 5.15-5.03 5.42.4.34.75 1.01.75 2.04v3.02c0 .29.2.64.76.53A11 11 0 0 0 12 1Z"/></svg></a></div>`;
}
function drawer(open){
 const wasOpen=document.body.classList.contains('open');
 document.body.classList.toggle('open',open);
 const button=document.querySelector('.menu');
 if(!button)return;
 for(const el of document.querySelectorAll('#view,#foot,#skipLink,.toplinks,.page-identity,#backTop'))el.inert=open;
 button.setAttribute('aria-expanded',String(open));
 button.setAttribute('aria-label',open?t('关闭导航','Close navigation'):t('打开导航','Open navigation'));
 button.innerHTML=pict(open?'close':'menu');
 if(open)by('rail').querySelector('[aria-current]')?.focus();
 else if(wasOpen)(button.offsetWidth?button:by('view')).focus({preventScroll:true})
}
function openFinder(){
 drawer(false);
 const placeholder=t('搜索页面、技能、角色…','Search pages, skills and roles…');
 by('modal').innerHTML=`<dialog id="find" aria-label="${placeholder}"><div class="findbox">${pict('search')}<input id="term" autofocus autocomplete="off" aria-label="${placeholder}" aria-controls="hits" aria-describedby="hitsStatus" placeholder="${placeholder}"><button data-act="escape" aria-label="${t('关闭搜索','Close search')}"><span>Esc</span>${pict('close')}</button></div><div id="hits"></div><p id="hitsStatus" class="sr-only" role="status" aria-live="polite"></p></dialog>`;
 const items=[
 ...Object.entries(routes).map(([key,n])=>[key,label(n),t('页面','Page'),n.join(' ')]),
 ...Object.keys(roleEN).map(id=>['roles',roleName(id),t('角色','Role'),'thesis-'+id+' '+roleName(id,false)+' '+roleEN[id]+' '+DB.roles[id].split('description: ')[1].split('\n')[0]+' '+enRole(id),id]),
 ...DB.skills.map(s=>['skills',title(s),s.name,searchFields(s),s.id])
 ];
 function search(){
  const q=by('term').value.trim().toLowerCase();
  const words=queryWords(q);
  const hits=items.filter(row=>!q||matches(row[0]==='skills'&&row[4]?row[3]:row.join(' '),words)).slice(0,q?items.length:7);
  function context(name,kind,body){
   if(!q||(name+' '+kind).toLowerCase().includes(q))return kind;
   const i=body.toLowerCase().indexOf(q);
   if(i<0)return kind;
   return (i>9?'…':'')+body.slice(Math.max(0,i-9),i+q.length+14)+(body.length>i+q.length+14?'…':'')
  }
  by('hits').innerHTML=hits.map(([k,name,kind,id,v])=>`<button data-act="jump" data-val="${k}:${v||''}">${pict(k)}<strong>${esc(name)}</strong><span>${esc(context(name,kind,id))}</span>${pict('north')}</button>`).join('')||`<p>${t('没有找到，试试更短的关键词。','Try a shorter query.')}</p>`;
  by('hitsStatus').textContent=t('找到 '+hits.length+' 条结果',hits.length+' '+(hits.length===1?'result':'results'));
 }
 by('term').oninput=search;
 by('find').onclick=e=>{if(e.target===by('find'))by('find').close()};
 by('find').onkeydown=e=>{
  if(e.isComposing||e.keyCode===229)return;
  const rows=[...document.querySelectorAll('#hits button')];
  const i=rows.indexOf(document.activeElement);
  if(e.key==='Enter'&&e.target===by('term')){e.preventDefault();rows[0]?.click()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();(rows[i+(e.key==='ArrowDown'?1:-1)]||by('term')).focus()
  }
 };
 search();by('find').showModal()
}
function jump(value){
 const [k,v]=value.split(':');
 by('find').close();
 if(k==='skills')filter={q:v?skillById.get(Number(v)).name:'',group:'',source:''};
 if(k!==page())location.hash=k;
 else navigate();
 if(v){
  const focusCard=()=>{
   const item=document.querySelector(`[data-act="${k==='skills'?'favorite':'role'}"][data-val="${v}"]`);
   if(!item)return;
   item.closest('article').scrollIntoView({block:'center'});
   item.focus({preventScroll:true})
  };
  if(by('view').dataset.route===k)focusCard();
  else window.addEventListener('hashchange',focusCard,{once:true})
 }
}
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.isComposing&&e.target.id==='newTask'){e.preventDefault();document.querySelector('[data-act=add]').click();return}
 if(e.key==='Enter'&&!e.isComposing&&e.target.id==='query'){e.target.blur();return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
  e.preventDefault();if(!document.querySelector('dialog[open]'))openFinder()
 }
 if(e.key==='Escape'&&document.body.classList.contains('open'))drawer(false)
});
function render(){
 const k=page();document.documentElement.lang=t('zh-CN','en');
 document.title=heading(k)+' · Thesis Desk';
 by('view').setAttribute('aria-label',heading(k));
 by('skipLink').textContent=t('跳到主要内容','Skip to main content');
 shell(k);mobileNav(k);
 if(document.body.classList.contains('open'))drawer(true);
 by('view').dataset.route=k;
 const checkTeam=['project','team','recommend'].includes(k)?teamReview():'';
 by('view').innerHTML=(k==='home'?'':'<h1 class="sr-only">'+esc(heading(k))+'</h1>')+'<div id="storageStatus">'+storageWarning()+'</div>'+recoveryPanel()+sampleBanner()+checkTeam+pages[k]()+'<div id="modal"></div>';
 by('foot').textContent=t('仅在当前浏览器保存设置和进度。请及时导出，不要填写敏感信息。本站不调用 AI。','Settings and progress stay in this browser. Export regularly. No model calls. Original templates and source material remain in Chinese.');
 if(by('results'))results();
 else styleStars();
 document.querySelectorAll('[data-act=role]').forEach(el=>el.setAttribute('aria-pressed',String(state.team.includes(el.dataset.val))))
}
let refreshAfterDialog=false;
document.addEventListener('close',()=>{if(!document.querySelector('dialog[open]')){syncProject();if(refreshAfterDialog){refreshAfterDialog=false;render()}}},true);
function showBackTop(){
 const top=by('backTop');
 if(top)top.hidden=window.scrollY<window.innerHeight*1.2
}
window.addEventListener('scroll',showBackTop,{passive:true});
window.addEventListener('resize',()=>{
 if(window.innerWidth>680)by('morePages')?.close();
 if(document.body.classList.contains('open')&&(window.innerWidth<=680||window.innerWidth>900))drawer(false);
 showBackTop()
});
function changePage(){
 if(document.body.classList.contains('open'))drawer(false);
 render();window.scrollTo(0,0)
}
function navigate(){
 changePage();
 by('view').focus({preventScroll:true})
}
window.addEventListener('hashchange',navigate);
document.addEventListener('input',e=>{
 if(e.target.id==='newTask'){
  tabWrite(draftKey(active),e.target.value);by('draftHint').hidden=!e.target.value;return
 }
 if(e.target.id==='query'){filter.q=e.target.value;results()}
 if(e.target.id==='topic'){state.topic=e.target.value.slice(0,100);save();
  const title=projectName(state),badge=document.querySelector('.current-project');
  badge.title=title;badge.setAttribute('aria-label',t('管理论文','Manage projects')+' · '+title);badge.querySelector('span').textContent=title;
  const menu=by('projectId');if(menu)menu.selectedOptions[0].textContent=(menu.selectedIndex+1)+' · '+title}
});
function invalidDefenseDate(input){
 return !input.validity.valid||!validDate(input.value)
}
function restoreDefenseDate(input){
 input.value=state.date;
 notice(t(`答辩日期未保存。请填写 ${input.min} 至 ${input.max} 之间的有效日期。`,
  `Defense date not saved. Enter a valid date from ${input.min} to ${input.max}.`))
}
// Date controls can emit change while the user is still typing the year.
document.addEventListener('blur',e=>{
 if(e.target.id==='date'&&invalidDefenseDate(e.target))restoreDefenseDate(e.target)
},true);
document.addEventListener('change',e=>{
 const x=e.target,k=x.id;
 if(k==='backupFile'){const file=x.files[0];x.value='';return importBackup(file)}
 if(k==='projectId'){changeProject(x.value);by(k)?.focus({preventScroll:true});return}
 if(x.dataset.resolve){choicesByName.set(x.dataset.resolve,x.value);return refreshCommands()}
 if(['source','group'].includes(k)){filter[k]=x.value;results();return}
 if(x.dataset.task!==undefined){
  const i=Number(x.dataset.task);
  state.done=x.checked?[...new Set([...state.done,i])]:state.done.filter(n=>n!==i)
 }else if(['major','stage','kind','minutes'].includes(k)){
  state[k]=Number(x.value);
  if(k==='minutes'){deadline=0;remaining=60*state.minutes}
  if(k==='major')question=0
 }else if(k==='backtest'){state.backtest=x.checked}
 else if(['client','date','roleLang','installClient'].includes(k)){
  if(k==='date'&&invalidDefenseDate(x)){
   if(document.activeElement!==x)restoreDefenseDate(x);
   return
  }
  state[k==='installClient'?'client':k]=x.value;
  if(by('installer')?.open){refreshCommands();if(save())refreshAfterDialog=true;return}
 }else return;
 const focused=document.activeElement===x;
 save();render();
 if(focused){
  const next=k?by(k):document.querySelector('[data-task="'+x.dataset.task+'"]');
  next?.focus({preventScroll:true})
 }
});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-skip]')){e.preventDefault();by('view').focus();return}
 const practiceLink=e.target.closest('#sampleBanner a');
 if(practiceLink&&practiceLink.hash!=='#project'&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
  const focusExercise=()=>{
   if(location.hash!==practiceLink.hash||!isSample(active))return;
   const index=state.taskIds.indexOf('concurrency');
   const target=practiceLink.hash==='#study'?document.querySelector('[data-act=feedback]'):
    index<0?by('newTask'):document.querySelector(`[data-task="${steps.length+index}"]`);
   target?.scrollIntoView({block:'center'});
   target?.focus({preventScroll:true})
  };
  if(location.hash===practiceLink.hash)focusExercise();
  else window.addEventListener('hashchange',focusExercise,{once:true});
  return
 }
 const shortcut=e.target.closest('#dock a,#morePages a,.phone-brand');
 if(shortcut&&shortcut.hash==='#'+page())window.scrollTo(0,0);
 if(e.target.closest('a')&&document.body.classList.contains('open'))drawer(false);
 const b=e.target.closest('[data-act]');if(!b)return;
 const {act,val:v}=b.dataset,n=Number(v),s=skillById.get(n);
 const focused=document.activeElement;
 if(act==='wordExport'){
  if(!['plan','proposal','feedback','defense'].includes(v))return;
  try{
   const blocks=wordBlocks(v);
   if(!Array.isArray(blocks)||!blocks.length)throw Error('empty');
   const file=wordDocument(blocks);
   if(!(file instanceof Blob)||!file.size)throw Error('empty');
   download('thesis-'+v+'.docx',file);
  }catch(error){
   notice(error?.code==='word-proposal-template'?
    t('开题模板格式已变化，未生成文件；请核对《开题提纲》模板。','Proposal template format changed; no file was created. Check the 开题提纲 template.'):
    t('导出失败，未生成文件，请重试。','Export failed; no file was created. Try again.'));
  }
  return
 }
 if(act==='toTasks'){
  const task=document.querySelector('[data-task]:not(:checked)')||document.querySelector('[data-task]');
  task.scrollIntoView({block:'center'});task.focus({preventScroll:true});return
 }
 if(act==='clearPrefs'){state.preferences=[];save();render();return}
 if(projectAction(act,v)){
  if(act==='openSample'&&isSample(active)){window.scrollTo(0,0);by('sampleBanner').focus({preventScroll:true})}
  if(act==='returnFromSample')by('view').focus();
  return
 }
 if(studyAction(act,v))return;
 if(act==='more')return morePages();
 if(act==='filters'){
  filtersOpen=!filtersOpen;
  b.setAttribute('aria-expanded',String(filtersOpen));
  by('extraFilters').classList.toggle('expanded',filtersOpen);
  return
 }
 if(act==='menu')return drawer(!document.body.classList.contains('open'));
 if(act==='find')return openFinder();
 if(act==='escape')return by('find').close();
 if(act==='jump')return jump(v);
 if(act==='lang'){drawer(false);english=!english;write(languageKey,english?'en':'zh')}
 if(act==='stage'){state.stage=n;location.hash='recommend'}
 if(act==='resetFilters'){filter={q:'',group:'',source:''};filtersOpen=false}
 if(act==='favorite'){
  if(fav.has(s.id))fav.delete(s.id);else fav.add(s.id);
  save();
  if(page()!=='favorites'){
   by('favlink').innerHTML=pict('favorites')+' '+favorites().length;
   document.querySelector('.badge').textContent=favorites().length;
   b.classList.toggle('saved',fav.has(s.id));b.setAttribute('aria-pressed',String(fav.has(s.id)));
   return
  }
 }
 if(act==='exportFav')return favorites().length?download('skills.md',listText(favorites())):notice(t('请先收藏技能','Save a skill first'));
 if(act==='install'||act==='bulk')return showCommands(act==='bulk'?favorites():[s]);
 if(act==='close')return by('installer').close();
 if(act==='copyCommands')return copy(commandText());
 if(act==='copyRole')return copy(roleText(v));
 if(act==='copyPrompt')return copy(promptText(n));
 if(act==='template')return download(v+'.md',DB.templates[v+'.md']);
 if(act==='role')state.team=state.team.includes(v)?state.team.filter(x=>x!==v):[...state.team,v];
 if(act==='suggestTeam'||act==='updateTeam'){
  state.team=autoTeam();state.teamBasis='auto:'+routeKey();
  if(act==='suggestTeam')location.hash='team'
 }
 if(['keepTeam','role','up','down'].includes(act))state.teamBasis='manual:'+routeKey();
 if((act==='teamZip'||act==='projectZip')&&teamNeedsReview()){
  document.querySelector('.team-review')?.scrollIntoView({block:'center'});
  return notice(t('导出前请选择保留或更新团队。','Keep or update the team before export.'))
 }
 if(act==='up'||act==='down'){const j=n+(act==='up'?-1:1);[state.team[n],state.team[j]]=[state.team[j],state.team[n]]}
 if(act==='teamZip')return state.team.length?download('thesis-team.zip',archive(teamFiles())):notice(t('请先选择角色','Select roles first'));
 if(act==='projectZip')return download('thesis-project.zip',archive(projectFiles()));
 if(act==='exportPlan')return download('plan.md',planText());
 if(act==='add'){const value=by('newTask').value.trim().slice(0,160);if(!value)return;state.tasks.push(value);state.taskIds.push(uid());tabWrite(draftKey(active),null)}
 if(act==='remove'){
  if(!window.confirm(t('移除任务「'+state.tasks[n-steps.length]+'」？','Remove “'+state.tasks[n-steps.length]+'”?')))return;
  removedTask.set(active,{text:state.tasks[n-steps.length],id:state.taskIds[n-steps.length],done:state.done.includes(n)});
  state.tasks.splice(n-steps.length,1);state.taskIds.splice(n-steps.length,1);state.done=state.done.filter(i=>i!==n).map(i=>i>n?i-1:i)}
 if(act==='timer'){if(deadline){tick();deadline=0}else{if(!remaining)remaining=60*state.minutes;deadline=Date.now()+remaining*1000}}
 if(act==='restart'){deadline=0;remaining=60*state.minutes}
 if(act==='next')question=(question+1)%(questions.length+1);
 if(act==='outline')return download('slides.md',outline().join('\n\n'));
 save();render();
 if(act==='lang'&&focused===b)document.querySelector('[data-act=lang]').focus({preventScroll:true});
 if(act==='add'&&(focused?.id==='newTask'||(focused===b&&!e.detail)))by('newTask')?.focus();
 if(['role','timer','restart','next'].includes(act)&&focused===b){
  const target=[...document.querySelectorAll(`[data-act="${act}"]`)].find(el=>el.dataset.val===v);
  target?.focus()
 }
});
changePage();
