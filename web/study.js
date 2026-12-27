'use strict';
// Study records belong to one thesis. Fields are stored separately by workspace.js.
const removedTask=new Map();
const schoolDefaults=()=>({words:null,actual:null,refs:null,cited:null,pending:null,format:'',submit:'',due:Array(10).fill('')});
const studyDefaults=()=>({school:schoolDefaults(),gates:[],audit:[],feedback:[],practice:[],extraAudit:false,preferences:[],modes:[]});
function cleanStudy(raw){
 const p=studyDefaults(),s=raw.school||{};
 for(const k of ['words','actual','refs','cited','pending'])
  if(Number.isInteger(s[k])&&s[k]>=0&&s[k]<=9999999)p.school[k]=s[k];
 for(const k of ['format','submit'])if(typeof s[k]==='string')p.school[k]=s[k].slice(0,500);
 p.school.due=p.school.due.map((_,i)=>i!==8&&validDate(s.due?.[i])?s.due[i]:'');
 for(const [key,n] of [['gates',20],['audit',reviewItems.length]])
  p[key]=unique(list(raw[key]).filter(i=>Number.isInteger(i)&&i>=0&&i<n)).sort((a,b)=>a-b);
 p.extraAudit=raw.extraAudit===true;
 p.modes=unique(list(raw.modes).filter(x=>typeof x==='string'&&/^[0-5]:(quant|survey|predict|causal)$/.test(x)));
 p.preferences=unique(list(raw.preferences).filter(k=>optionsForSkills.some(o=>o[0]===k)));
 const cleanText=x=>typeof x==='string'&&x.length<=500;
 for(const key of ['feedback','practice']){
  const used=new Set();
  list(raw[key]).forEach((r,i)=>{
   if(!r)return;
   let row;
   if(key==='feedback'&&cleanText(r.note)&&r.note.trim()&&cleanText(r.where)&&cleanText(r.action)&&typeof r.done==='boolean'&&validDate(r.due))
    row={note:r.note,where:r.where,action:r.action,done:r.done,due:r.due};
   else if(key==='practice'&&cleanText(r.prompt)&&r.prompt.trim()&&cleanText(r.next)&&Number.isInteger(r.score)&&r.score>=1&&r.score<=5&&validDate(r.day))
    row={prompt:r.prompt,next:r.next,score:r.score,day:r.day};
   if(!row)return;
   let id=typeof r.id==='string'&&itemId.test(r.id)&&!used.has(r.id)?r.id:'legacy-'+i;
   while(used.has(id))id+='-';
   used.add(id);p[key].push({...row,id})
  })
 }
 return p
}
const acceptance=[
 ['两份备选题目与材料清单','Two topics and available sources','已和导师确认范围','Scope confirmed with supervisor'],
 ['开题报告与时间表','Proposal and timeline','已核实审批与知情同意要求','Approvals and consent checked'],
 ['检索记录与文献矩阵','Search log and literature matrix','关键主张可追溯到原文页码','Key claims traced to source pages'],
 ['研究协议与材料版本','Protocol and versioned materials','已复算结果或核对反例','Calculations or counterexamples checked'],
 ['中期报告与偏差记录','Midterm and deviation log','已确认调整计划','Revised plan confirmed'],
 ['完整初稿与证据台账','Full draft and evidence log','结论与材料范围一致','Conclusions match evidence'],
 ['修改稿与反馈记录','Revised draft and feedback log','已逐条核对意见与引文','Feedback and citations reviewed'],
 ['匿名稿与送审附件','Anonymous draft and attachments','已按学校模板逐页检查','School format checked page by page'],
 ['演示文稿与答辩提纲','Slides and speaking notes','完成计时演练并准备备份','Timed rehearsal and backup ready'],
 ['终稿、授权与提交回执','Final files, rights and receipt','私人材料已与公开材料分离','Private materials kept separate']
];
const quantChecks=[
 ['确认样本范围与缺失值处理，保留退出样本','Check sample selection, missingness and attrition'],
 ['预测变量在决策时已可得，排除前视偏差','Check feature availability at decision time'],
 ['按研究设计划分样本，避免同一对象或标签跨集泄漏','Split samples without entity or label leakage'],
 ['仅用训练集拟合预处理，保留独立检验样本','Fit preprocessing on training data only'],
 ['报告基线、效应量、不确定性和稳健性','Report baselines, effects, uncertainty and robustness'],
 ['回测时核对退市、停牌、成交时点、佣金与滑点','For trading, verify delistings, halts, fills, fees and slippage']
];
// The first six indices stay compatible with quantitative reviews from v1.2.
const reviews=[
 [
  ['记录数据库、完整检索式和检索日','Log databases, full queries and dates'],
  ['列明纳排标准、去重规则与排除理由','Document eligibility, deduplication and exclusions'],
  ['区分摘要和全文证据，逐条定位原文','Separate abstracts from full texts and trace passages'],
  ['比较相反结论，说明检索范围和偏差','Compare conflicting findings and discuss search bias']
 ],quantChecks,[
  ['核实知情同意和引用授权','Verify consent and quotation rights'],
  ['脱敏原始材料，限制访问权限','De-identify materials and restrict access'],
  ['保留编码定义和匿名引文的对应关系','Link code definitions to de-identified quotations'],
  ['检查反例并说明样本局限','Check negative cases and sampling limits']
 ],[
  ['给每项需求设置可验证的验收条件','Define testable acceptance criteria'],
  ['记录原型版本与设计取舍','Record prototype versions and trade-offs'],
  ['覆盖边界情形，保留失败与未测记录','Document edge cases, failures and untested paths'],
  ['核对素材授权与演示环境','Check asset rights and demonstration setup']
 ],[
  ['记录审批、安全要求和实验版本','Record approvals, safety requirements and protocol versions'],
  ['确定对照、重复次数和分配规则','Specify controls, replication and allocation'],
  ['事先约定排除标准，记录偏差','Prespecify exclusions and log deviations'],
  ['报告单位、测量误差和复现实验条件','Report units, measurement error and replication conditions']
 ],[
  ['核对原典版本、译本或法律效力','Verify editions, translations or legal validity'],
  ['标注页码、条款与上下文','Locate pages, clauses and context'],
  ['区分原文、他人解读和本人推论','Distinguish sources, commentary and inference'],
  ['回应反例，界定论证适用范围','Address objections and qualify the scope']
 ]
];
// Preserve indices 0–25 from v1.3. New checklists append stable indices.
const surveyChecks=[
 ['说明抽样框、有效回收率与无效问卷判定规则','Document sampling, response rates and exclusion rules'],
 ['核对量表来源、授权、反向计分和信效度证据','Check scale permissions, reverse coding, reliability and validity'],
 ['报告预测试、匿名措施与无应答偏差','Report pilot results, anonymity and nonresponse bias']
];
const causalChecks=[
 ['明确处理、结果、时间顺序与目标因果效应','Define treatment, outcome, timing and estimand'],
 ['列出识别假设、混杂因素及不应控制的变量','Document identification, confounding and bad controls'],
 ['核对敏感性分析和替代解释，限制因果措辞','Check sensitivity and rival explanations. Qualify causal language']
];
const reviewItems=[...quantChecks,...reviews.filter(x=>x!==quantChecks).flat(),...surveyChecks,...causalChecks];
const modeOn=k=>state.modes.includes(state.kind+':'+k);
function methodChecks(){
 const options=[['quant','基础统计','Basic statistics'],['survey','问卷量表','Surveys'],['predict','预测建模','Prediction'],['causal','因果推断','Causal inference']];
 return '<div class="row review-modes">'+options.filter(([k])=>k!=='quant'||state.kind!==1).map(([k,zh,en])=>
  '<label class="tick"><input type="checkbox" data-mode="'+k+'" '+(k==='quant'?'id="extraAudit" ':'')+(modeOn(k)?'checked':'')+'>'+t(zh,en)+'</label>').join('')+
 (state.kind===1&&state.major===1?'<label class="tick"><input id="backtest" type="checkbox" '+(state.backtest?'checked':'')+'>'+t('策略回测','Trading backtest')+'</label>':'')+'</div>'
}
function applicableChecks(){
 const items=state.kind===1?[]:[...reviews[state.kind]];
 if(state.kind===1||modeOn('quant')||modeOn('survey')||modeOn('predict')||modeOn('causal'))items.push(quantChecks[0],quantChecks[4]);
 if(modeOn('survey'))items.push(...surveyChecks);
 if(modeOn('predict')||isBacktest())items.push(...quantChecks.slice(1,4));
 if(modeOn('causal'))items.push(...causalChecks);
 if(isBacktest())items.push(quantChecks[5]);
 return items.map(q=>[reviewItems.indexOf(q),label(q)])
}
const countText=v=>v??t('待统计','Not counted');
const localDay=(d=new Date())=>[String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function schedule(){
 const offsets=[-112,-98,-77,-56,-42,-28,-14,-7,0,7];
 return offsets.map((days,i)=>{
  if(i!==8&&state.school.due[i])return state.school.due[i];
  if(!state.date)return '';
  const d=new Date(state.date+'T12:00:00');
  d.setDate(d.getDate()+days);
  const estimated=localDay(d);
  return validDate(estimated)?estimated:''
 })
}
// Only deadlines are stored. Infer a work window from adjacent dates, never
// from a missing or reversed deadline. Calendar days avoid DST offsets.
function ganttRows(today=localDay()){
 const dates=schedule();
 let latest='';
 return steps.map((step,i)=>{
  const due=dates[i],previous=dates[i-1];
  const conflict=!!due&&due<latest;
  const start=due&&previous&&previous<due&&!conflict&&previous===latest?
   new Date(Date.parse(previous)+86400000).toISOString().slice(0,10):'';
  if(due>latest)latest=due;
  const status=state.done.includes(i)?'done':!due?'unset':due<today?'late':due===today?'today':'pending';
  const text={done:t('已完成','Done'),unset:t('未排期','Unscheduled'),late:t('已逾期','Overdue'),
   today:t('今日到期','Due today'),pending:t('待完成','Pending')}[status];
  const source=!due?'':i===8?t('答辩日','Defense date'):state.school.due[i]?t('手动','Manual'):t('估算','Estimated');
  return {name:label(step),start,due,source,status,text,conflict}
 })
}
function ganttBody(){
 const today=localDay(),rows=ganttRows(today);
 const dates=rows.map(r=>r.due).filter(Boolean).sort();
 if(!dates.length)return `<p>${t('填写上方答辩日期，自动倒排十个阶段。也可以单独设置已知的截止日期。','Enter a defense date above to schedule all ten stages, or set individual deadlines.')}</p>`;
 const first=dates[0],last=dates.at(-1);
 const day=d=>Math.round((Date.parse(d)-Date.parse(first))/86400000);
 const span=day(last)+1;
 const position=d=>(day(d)+0.5)*100/span;
 const inRange=today>=first&&today<=last;
 const late=rows.filter(r=>r.status==='late').length;
 const done=rows.filter(r=>r.status==='done').length;
 const summary=t(`完成 ${done} / ${steps.length} 阶段`,`${done} of ${steps.length} stages done`);
 const axis=first===last?first:`<span>${first}</span><span>${last}</span>`;
 return `<div class="gantt-summary"><strong>${summary}</strong>
  <span class="${late?'late':''}">${t('逾期 ','Overdue: ')}${late}</span>
  <span class="${inRange?'today-key':''}">${t('今天 ','Today ')}${today}</span></div>
  <p>${t('横条从上一阶段截止日的次日算起，圆点表示截止日。区间仅供规划，完成情况来自下方任务清单。','Bars start the day after the previous deadline. Dots mark deadlines. These are planning estimates; completion comes from the checklist below.')}</p>
  ${rows.some(r=>r.conflict)?`<p class="late">${t('有截止日早于先前阶段，请核对标记的日期。','A deadline precedes an earlier stage. Check the flagged dates.')}</p>`:''}
  <div class="gantt-axis" aria-hidden="true"><div>${axis}</div></div>
  <ol class="gantt-list">${rows.map((r,i)=>{
   const x=r.due?position(r.due):0;
   const from=r.start?day(r.start)*100/span:0;
   const range=r.start?`${r.start} – ${r.due}`:r.due||'—';
   return `<li class="gantt-row ${r.status}" ${i===state.stage?'aria-current="step"':''}>
    <strong>${String(i+1).padStart(2,'0')} · ${r.name}</strong>
    <span class="gantt-status">${r.text}</span>
    <span class="gantt-range">${range}${r.source?' · '+r.source:''}${r.conflict?` <b class="late">${t('核对日期','Check date')}</b>`:''}</span>
    <svg class="gantt-track" aria-hidden="true" width="100%" height="20">
     <rect y="7" width="100%" height="6" rx="3" fill="#e7ede9"/>
     ${r.start?`<rect x="${from}%" y="5" width="${(day(r.due)-day(r.start)+1)*100/span}%" height="10" rx="4" fill="currentColor"/>`:''}
     ${inRange?`<line x1="${position(today)}%" x2="${position(today)}%" y2="20" stroke="#835517" stroke-width="2" stroke-dasharray="3 2"/>`:''}
     ${r.due?`<circle cx="${x}%" cy="10" r="5" fill="currentColor" stroke="white" stroke-width="1.5"/>`:''}
    </svg></li>`
  }).join('')}</ol>`
}
function gantt(){
 return `<section class="panel gantt" aria-labelledby="ganttTitle">
  <div class="spread"><h2 id="ganttTitle">${t('论文进度甘特图','Thesis Gantt chart')}</h2>
  <div class="gantt-actions">${button('school',t('调整阶段日期','Edit deadlines'))}${button('toTasks',t('跳到任务','Go to tasks'))}</div></div>
  <div id="ganttBody">${ganttBody()}</div></section>`
}
function risks(){
 const rows=[],today=localDay(),s=state.school;
 if(!state.date)rows.push(t('请设置答辩日以生成倒排计划','Set a defense date to generate the timeline'));
 const deadlines=[];
 function remind(d,name){
  const days=(Date.parse(d)-Date.parse(today))/86400000;
  if(days<=7)deadlines.push([d,(days<0?t('已逾期','Overdue'):days===0?t('今日到期','Due today'):t('未来 7 天','Next 7 days'))+' · '+d+' · '+name])
 }
 for(const {due,name,status,conflict} of ganttRows(today)){
  if(conflict)rows.push(name+t('的截止日早于先前阶段，请核对',' precedes an earlier stage. Check dates.'));
  if(due&&status!=='done')remind(due,name)
 }
 for(const [i,a] of acceptance.entries()){
  if(i!==state.stage&&!state.done.includes(i))continue;
  for(let j=0;j<2;j++)if(!state.gates.includes(i*2+j))
   rows.push(label(steps[i])+(j?t('待核对 · ',' to verify · '):t('待确认材料 · ',' material to confirm · '))+a[j*2+Number(english)])
 }
 if(s.pending)rows.push(t('待核引文 · ','Citations to verify · ')+s.pending);
 if(s.words&&s.actual===null)rows.push(t('当前字数待统计','Count current words'));
 else if(s.words>s.actual)rows.push(t('距最低字数还差 ','Word shortfall · ')+(s.words-s.actual));
 if(s.refs&&s.cited===null)rows.push(t('已有文献数待统计','Count current references'));
 else if(s.refs>s.cited)rows.push(t('距最低文献数还差 ','Reference shortfall · ')+(s.refs-s.cited));
 for(const f of state.feedback)if(!f.done&&f.due)remind(f.due,t('导师意见 · ','Feedback · ')+f.note);
 return [...deadlines.sort(([a],[b])=>a.localeCompare(b)).map(x=>x[1]),...rows]
}
const flag=(key,i,caption)=>`<label class="tick"><input type="checkbox" data-study="${key}" data-index="${i}" ${state[key].includes(i)?'checked':''}>${esc(caption)}</label>`;
function studyLink(){
 const count=risks().length;
 return `<a class="study-link" href="#study">${pict('study')}<strong>${heading('study')}</strong><span>${t('倒排计划 · 阶段验收 · 导师意见','Timeline · Checks · Feedback')}</span><b>${count} ${t('项提醒','alerts')} →</b></a>`
}
function undoControl(){
 const row=removedTask.get(active);
 if(!row||state.taskIds.includes(row.id))return '';
 return `<div class="spread alert">${esc(row.text)}${button('undoTask',t('撤销移除','Undo removal'))}</div>`
}
function alertBody(){
 const alerts=risks();
 return '<h2>'+t('论文提醒','Alerts')+' · '+alerts.length+'</h2>'+
 (alerts.length?'<ul class="alerts">'+alerts.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':t('目前没有待处理提醒。','No pending alerts.'))
}
function study(){
 const dates=schedule(),s=state.school;
 const stageRows=steps.map((step,i)=>{
  const checked=Number(state.gates.includes(2*i))+Number(state.gates.includes(2*i+1));
  return `<details class="phase" ${i===state.stage?'open':''}><summary><strong>${String(i+1).padStart(2,'0')} · ${label(step)}</strong>
   <span>${dates[i]||'—'}　${checked}/2</span></summary>
   ${[0,1].map(j=>flag('gates',2*i+j,acceptance[i][j*2+Number(english)])).join('')}
   <div class="row">${button('template',step[6]+' ↓',step[6])}${go('plan',t('任务进度','Progress'))}</div></details>`
 }).join('');
 const summary=`<div class="spread"><h2>${esc(projectName(state))}</h2>${button('studyExport',t('导出检查记录','Export review'))}</div>
 <div class="row">${button('school',t('设置院校要求与日期','Requirements & dates'),'','primary')}${go('defense')}</div>`;
 return `<section class="panel study-intro">${summary}</section><div class="study-grid"><div>`+
 panel(t('倒排计划与验收','Timeline and checks'),`<p>${t('按答辩前 16 周至答辩后 1 周估算。可逐项指定学校日期。材料与验收请手动核实，不自动勾选进度。','Estimates span 16 weeks before defense to one week after. Override dates as required. Verify materials manually. Progress stays separate.')}</p>`+stageRows)+
 panel(label(kinds[state.kind])+t('自查',' checks'),'<p>'+t('随论文类型切换，分别保留勾选。仅核对适用项。','Each design keeps its own selections. Check applicable items.')+'</p>'+
 methodChecks()+
 applicableChecks().map(([i,q])=>flag('audit',i,q)).join(''))+
 '</div><div><section class="panel" id="alerts">'+alertBody()+'</section>'+
 panel(t('院校要求','Department rules'),`<p>${t('字数','Words')}　${countText(s.actual)} / ${s.words??'—'}　·　${t('参考文献','References')}　${countText(s.cited)} / ${s.refs??'—'}</p>
 <p>${t('格式','Format')}　${esc(s.format||'—')}</p><p>${t('提交','Submission')}　${esc(s.submit||'—')}</p>${button('school',t('编辑要求','Edit requirements'))}`)+
 panel(t('导师意见','Supervisor feedback'),button('feedback',t('记录意见','Add feedback'),'','primary')+recordList('feedback'))+
 practicePanel()+'</div></div>'
}
function recordLine(key,r){
 return (key==='feedback'?[r.done?t('已完成','Done'):t('待修改','Open'),r.due,r.note,r.where,r.action]:
 [r.day,r.score+'/5',r.prompt,r.next]).filter(Boolean).join(' · ')
}
function recordList(key){
 return state[key].map((r,i)=>`<div class="record">${esc(recordLine(key,r))}
 <div class="row">${button(key,t('编辑','Edit'),i)}${button('dropRecord',t('删除','Delete'),key+'-'+i)}</div></div>`).reverse().join('')
}
function practicePanel(){
 return panel(t('答辩评分与复盘','Defense reflection'),
 `<p>${t('自评 1–5 分。1 分表示还缺证据，5 分表示能清晰回答并说明边界。','Self-rate 1–5, from missing evidence to a clear answer with limitations.')}</p>`+
 button('practice',t('记录本次演练','Log rehearsal'))+recordList('practice'))
}
const schoolFields=[
 ['words','最低字数','Minimum words'],['actual','当前字数','Current words'],
 ['refs','最低文献数','Minimum references'],['cited','已有文献数','Current references'],['pending','待核引文数','Unchecked citations']
];
function studyForm(key,index){
 const old=state[key][index]||{},s=state.school;
 const box=(k,title,value='',type='text',extra='')=>`<label>${esc(title)}<input name="${k}" type="${type}" value="${esc(value)}" ${extra} ${type==='text'?'maxlength="500"':''}></label>`;
 const date=(k,title,value)=>box(k,title,value,'date','min="1000-01-01" max="9998-12-31"');
 let title,body;
 if(key==='school'){
  title=t('院校要求与日期','Requirements & dates');
  body=`<p>${t('请按学院通知填写，数字留空表示未设置。计数由你填写，不读取论文。','Use official rules. Enter counts manually, blank means unset.')}</p>
   <div class="fields">${schoolFields.map(([k,zh,en])=>box(k,t(zh,en),s[k]??'','number','min="0" max="9999999" step="1"')).join('')}</div>
   ${box('format',t('格式要求','Formatting rules'),s.format)}${box('submit',t('提交方式与附件','Submission and files'),s.submit)}
   <h3>${t('节点日期 · 除答辩外留空自动倒排','Dates · Leave other dates blank to use estimates')}</h3>
   <div class="fields">${steps.map((step,i)=>date('due'+i,label(step),i===8?state.date:s.due[i])).join('')}</div>`
 }else if(key==='feedback'){
  title=t('导师意见','Supervisor feedback');
  body=box('note',t('意见摘要','Feedback'),old.note,'text','required')+box('where',t('章节与位置','Section and location'),old.where)+
   box('action',t('修改内容与依据','Revision and evidence'),old.action)+date('due',t('截止日期','Due'),old.due)+
   `<label class="tick"><input type="checkbox" name="done" ${old.done?'checked':''}>${t('已完成','Done')}</label>`
 }else{
  title=t('答辩复盘','Rehearsal log');
  const prompt=question?label(questions[question-1]):majors[state.major][6+Number(english)];
  body=date('day',t('练习日期','Date'),old.day??localDay())+box('prompt',t('练习问题','Question'),old.prompt||prompt,'text','required')+
   box('score',t('自评分数（1–5）','Self-rating (1–5)'),old.score||3,'number','min="1" max="5" required')+box('next',t('待补证据与下一步','Evidence and next steps'),old.next)
 }
 by('modal').innerHTML=`<dialog id="entry" aria-labelledby="entryTitle"><form id="recordForm"><h2 id="entryTitle">${title}</h2><div class="entry-fields">${body}</div>
 <div class="row">${button('cancelEntry',t('取消','Cancel'))}<button class="primary" type="submit">${t('保存','Save')}</button></div></form></dialog>`;
 const dialog=by('entry'),form=by('recordForm'),id=active;
 const original=key==='school'?{school:s,date:state.date}:old;
 const draft=attachDraft(dialog,key+'.'+(old.id||'new'),original);
 let failedRow;
 function failed(p){
  draft.persist();
  draft.hint.textContent=t('未能写入。输入已保留，请释放空间后再次保存，或先下载应急 JSON。','Write failed. Keep this form open. Free space and retry or download emergency JSON.');
  let emergency=by('emergency');
  if(!emergency){
   emergency=document.createElement('button');emergency.type='button';emergency.id='emergency';
   dialog.querySelector('.row').prepend(emergency)
  }
  emergency.textContent=t('应急备份','Emergency backup');
  emergency.onclick=()=>download('thesis-backup-emergency.json',singleBackup(p));
  form.oninput=()=>{emergency.remove();form.oninput=null}
 }
 dialog.showModal();
 form.onsubmit=e=>{
  e.preventDefault();
  if(active!==id||!projectIds().includes(id)){dialog.close();return syncProject()}
  const data=new FormData(form),get=k=>String(data.get(k)||'').trim();
  const latest=readProject(id);
  let copy=false;
  if(key==='school'&&!same(draft.baseline(),{school:latest.school,date:latest.date})){
   const message=t('院校要求已在另一页变更。将当前输入另存为修改稿？','Requirements changed elsewhere. Save your inputs as a revision copy?');
   if(!window.confirm(message))return;
   copy=true
  }
  if(key==='school'){
   const school=schoolDefaults();
   for(const [k] of schoolFields)school[k]=get(k)===''?null:Number(get(k));
   school.format=get('format');school.submit=get('submit');
   school.due=steps.map((_,i)=>i===8?'':get('due'+i));
   if(copy){
    const revision=namedCopy({...latest,school,date:get('due8')},projectNames(),true);
    if(createProject(revision,true))draft.clear();else failed(revision);
    return
   }
   state.school=school;state.date=get('due8')
  }else{
   const row=key==='feedback'?{note:get('note'),where:get('where'),action:get('action'),done:data.has('done'),due:get('due')}:
    {prompt:get('prompt'),next:get('next'),score:Number(get('score')),day:get('day')};
   if(!(row.note||row.prompt)){form.querySelector('[required]').focus();return}
   const current=latest[key].find(x=>x.id===old.id);
   if(old.id&&!same(current,draft.baseline())){
    const text=current?recordLine(key,current):t('已删除','Deleted');
    draft.persist();
    draft.hint.textContent=t('另一页的版本 · ','Other tab · ')+text;
    if(!window.confirm(draft.hint.textContent+'\n'+t('保留对方修改，将你的输入另存为新记录？','Keep that version and save your input as a new record?')))return;
    copy=true
   }
   if(!old.id||copy)state[key].push({...row,id:failedRow??=uid()});
   else state[key][Number(index)]={...row,id:old.id}
  }
  if(!save(true)){
   const pending=structuredClone(latest);
   if(key==='school')Object.assign(pending,{school:state.school,date:state.date});
   else{
    const edited=(!old.id||copy)?state[key].at(-1):state[key][Number(index)];
    const at=pending[key].findIndex(r=>r.id===edited.id);
    if(at<0)pending[key].push(edited);else pending[key][at]=edited
   }
   state=structuredClone(before);failed(pending);return
  }
  draft.clear();dialog.close();render();
  document.querySelector('[data-act="'+key+'"]')?.focus({preventScroll:true})
 }
}
const methodOptions=[
 ['已发表的多篇研究','Published studies','比较纳入标准和研究结论，保留检索日志。','Compare inclusion criteria and findings. Keep search logs.'],
 ['问卷量表或观测数据','Survey or observational data','先定义变量和样本。相关关系不能单独证明因果。','Define variables and sample. Association alone cannot establish causation.'],
 ['访谈或少量案例','Interviews or cases','先确认授权和匿名化方案，再设计问题、编码和反例。','Check consent and anonymity before coding and looking for counterexamples.'],
 ['软件系统或设计作品','Software or design artifact','把需求转成验收条件，记录失败和未测项目。','Derive acceptance criteria. Keep failures and untested items.'],
 ['可控制条件的实验','Controlled experiment','设计对照、重复和评价指标，提前核实审批。','Plan controls, repeats and metrics. Verify approvals first.'],
 ['理论、法律或文本原文','Theory, law or primary texts','核对版本与适用范围，比较不同解释。','Check editions and scope. Compare interpretations.']
];
function methodHelper(){
 return `<details class="panel method"><summary>${t('研究方法助手 · 我该选哪种论文类型？','Method advisor · Which design fits?')}</summary>
 ${select('materials',t('主要可用材料','Main available evidence'),methodOptions.map((x,i)=>[i,label(x)]),state.kind)}
 <p id="methodHint" aria-live="polite">${methodHint(state.kind)}</p>${button('applyMethod',t('采用此论文类型','Apply this design'))}</details>`
}
function methodHint(i){return label(kinds[i])+' · '+methodOptions[i][2+Number(english)]}
document.addEventListener('change',e=>{
 const x=e.target,key=x.dataset.study;
 if(x.dataset.mode){
  const mode=state.kind+':'+x.dataset.mode;
  state.modes=x.checked?unique([...state.modes,mode]):state.modes.filter(k=>k!==mode);
  const opened=[...document.querySelectorAll('.phase')].map(d=>d.open);
  save();render();document.querySelectorAll('.phase').forEach((d,i)=>d.open=opened[i]);
  document.querySelector('[data-mode="'+x.dataset.mode+'"]')?.focus({preventScroll:true});return
 }
 if(x.id==='materials')by('methodHint').textContent=methodHint(Number(x.value));
 if(key==='gates'||key==='audit'){
  const i=Number(x.dataset.index);
  state[key]=x.checked?unique([...state[key],i]).sort((a,b)=>a-b):state[key].filter(n=>n!==i);
  const opened=[...document.querySelectorAll('.phase')].map(d=>d.open);
  save();render();
  document.querySelectorAll('.phase').forEach((d,j)=>d.open=opened[j]);
  document.querySelector('[data-study="'+key+'"][data-index="'+i+'"]')?.focus({preventScroll:true})
 }
});
function studyAction(act,v){
 if(['school','feedback','practice'].includes(act))studyForm(act,v);
 else if(act==='cancelEntry')by('entry').close();
 else if(act==='dropRecord'){
  const [key,i]=v.split('-');
  if(window.confirm(t('确认删除这条记录？','Delete this entry?'))){const [removed]=state[key].splice(Number(i),1);if(save())tabWrite(draftKey(active)+'.'+key+'.'+removed.id,null);render()}
 }else if(act==='studyExport')download('study-records.md',studyText());
 else if(act==='undoTask'){
  const r=removedTask.get(active);
  if(r&&!state.taskIds.includes(r.id)){
   if(r.done)state.done.push(milestones().length);
   state.tasks.push(r.text);state.taskIds.push(r.id);save()
  }
  removedTask.delete(active);render()
 }else if(act==='applyMethod'){
  state.kind=Number(by('materials').value);save();render();by('kind').focus()
 }else return false;
 return true
}
function studyText(){
 const s=state.school,d=schedule();
 const mark=b=>b?'[x]':'[ ]';
 return ['# '+projectName(state)+' · '+heading('study'),
  ...schoolFields.map(([k,zh,en])=>t(zh,en)+' · '+countText(s[k])),t('格式 · ','Format · ')+s.format,t('提交 · ','Submission · ')+s.submit,
  '## '+t('阶段与验收','Milestones and checks'),
  ...steps.flatMap((step,i)=>[label(step)+' · '+(d[i]||'—'),...[0,1].map(j=>'- '+mark(state.gates.includes(2*i+j))+' '+acceptance[i][j*2+Number(english)])]),
  '## '+t('提醒','Alerts'),...risks(),'## '+label(kinds[state.kind])+t('自查',' checks'),...applicableChecks().map(([i,q])=>'- '+mark(state.audit.includes(i))+' '+q),
  '## '+t('导师意见','Feedback'),...state.feedback.map(r=>recordLine('feedback',r)),
  '## '+t('答辩复盘','Rehearsals'),...state.practice.map(r=>recordLine('practice',r))].join('\n\n')
}
function updateSummary(){
 if(!DB.checked)return panel(t('本地技能快照','Local snapshot'),link(repo+'/actions',t('查看最新核查结果（需联网）','Latest checks (online)')));
 const groups=[
  [t('定义更新','Updates'),s=>s.status==='update'],
  [t('路径或名称变化','Path or name changed'),s=>['missing','changed'].includes(s.status)],
  [t('许可变化','License changes'),s=>s.licenseStatus==='review'],
  [t('未能核查','Unavailable'),s=>s.status==='unknown'||s.licenseStatus==='unknown']
 ];
 return panel(t('技能核查汇总','Skill checks'),groups.map(([name,test])=>{
  const rows=DB.skills.filter(test);
  return `<p>${name} · ${rows.length}　${rows.map(s=>esc(s.id+' '+title(s))).join(' / ')}</p>`
 }).join(''))
}
