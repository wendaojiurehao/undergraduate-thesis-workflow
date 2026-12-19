'use strict';
// Study records belong to one thesis. Fields are stored separately by workspace.js.
const removedTask=new Map();
const schoolDefaults=()=>({words:0,actual:0,refs:0,cited:0,pending:0,format:'',submit:'',due:Array(10).fill('')});
const studyDefaults=()=>({school:schoolDefaults(),gates:[],audit:[],feedback:[],practice:[]});
function cleanStudy(raw){
 const p=studyDefaults(),s=raw.school||{};
 for(const k of ['words','actual','refs','cited','pending'])
  if(Number.isInteger(s[k])&&s[k]>=0&&s[k]<=9999999)p.school[k]=s[k];
 for(const k of ['format','submit'])if(typeof s[k]==='string')p.school[k]=s[k].slice(0,500);
 p.school.due=p.school.due.map((_,i)=>validDate(s.due?.[i])?s.due[i]:'');
 for(const [key,n] of [['gates',20],['audit',quantChecks.length]])
  p[key]=unique(list(raw[key]).filter(i=>Number.isInteger(i)&&i>=0&&i<n)).sort((a,b)=>a-b);
 const cleanText=x=>typeof x==='string'&&x.length<=500;
 for(const r of list(raw.feedback)){
  if(r&&cleanText(r.note)&&r.note.trim()&&cleanText(r.where)&&cleanText(r.action)&&typeof r.done==='boolean'&&validDate(r.due))
   p.feedback.push({note:r.note,where:r.where,action:r.action,done:r.done,due:r.due})
 }
 for(const r of list(raw.practice)){
  if(r&&cleanText(r.prompt)&&r.prompt.trim()&&cleanText(r.next)&&Number.isInteger(r.score)&&r.score>=1&&r.score<=5&&validDate(r.day))
   p.practice.push({prompt:r.prompt,next:r.next,score:r.score,day:r.day})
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
const localDay=(d=new Date())=>[String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function schedule(){
 const offsets=[-112,-98,-77,-56,-42,-28,-14,-7,0,7];
 return offsets.map((days,i)=>{
  if(i!==8&&state.school.due[i])return state.school.due[i];
  if(!state.date)return '';
  const d=new Date(state.date+'T12:00:00');
  d.setDate(d.getDate()+days);
  return localDay(d)
 })
}
function risks(){
 const rows=[],today=localDay(),s=state.school,dates=schedule();
 if(!state.date)rows.push(t('请设置答辩日以生成倒排计划','Set a defense date to generate the timeline'));
 let prev='';
 dates.forEach((d,i)=>{
  if(!d)return;
  if(d<prev)rows.push(label(steps[i])+t('日期早于前一节点，请核对',' precedes an earlier stage. Check dates.'));
  if(!state.done.includes(i)&&d<today)rows.push(label(steps[i])+t('已过计划日期 · ',' overdue · ')+d);
  prev=d
 });
 for(const [i,a] of acceptance.entries()){
  if(i!==state.stage&&!state.done.includes(i))continue;
  for(let j=0;j<2;j++)if(!state.gates.includes(i*2+j))
   rows.push(label(steps[i])+(j?t('待核对 · ',' to verify · '):t('待确认材料 · ',' material to confirm · '))+a[j*2+Number(english)])
 }
 if(s.pending)rows.push(t('待核引文 · ','Citations to verify · ')+s.pending);
 if(s.words>s.actual)rows.push(t('距最低字数还差 ','Word shortfall · ')+(s.words-s.actual));
 if(s.refs>s.cited)rows.push(t('距最低文献数还差 ','Reference shortfall · ')+(s.refs-s.cited));
 for(const f of state.feedback)if(!f.done&&f.due&&f.due<today)rows.push(t('修改已逾期 · ','Revision overdue · ')+f.note);
 return rows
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
function study(){
 const dates=schedule(),s=state.school,alerts=risks();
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
 panel(t('量化研究自查','Quantitative review'),`<p>${t('按研究设计选择适用项，仅供自查。','Check applicable items for your design.')}</p>`+quantChecks.map((q,i)=>flag('audit',i,label(q))).join(''))+
 '</div><div>'+panel(t('论文提醒','Alerts')+' · '+alerts.length,
 alerts.length?'<ul class="alerts">'+alerts.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':t('目前没有待处理提醒。','No pending alerts.'))+
 panel(t('院校要求','Department rules'),`<p>${t('字数','Words')}　${s.actual} / ${s.words||'—'}　·　${t('参考文献','References')}　${s.cited} / ${s.refs||'—'}</p>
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
   <div class="fields">${schoolFields.map(([k,zh,en])=>box(k,t(zh,en),s[k]||'','number','min="0" max="9999999" step="1"')).join('')}</div>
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
  body=date('day',t('练习日期','Date'),old.day||localDay())+box('prompt',t('练习问题','Question'),old.prompt||prompt,'text','required')+
   box('score',t('自评分数（1–5）','Self-rating (1–5)'),old.score||3,'number','min="1" max="5" required')+box('next',t('待补证据与下一步','Evidence and next steps'),old.next)
 }
 by('modal').innerHTML=`<dialog id="entry" aria-labelledby="entryTitle"><form id="recordForm"><h2 id="entryTitle">${title}</h2><div class="entry-fields">${body}</div>
 <div class="row">${button('cancelEntry',t('取消','Cancel'))}<button class="primary" type="submit">${t('保存','Save')}</button></div></form></dialog>`;
 const dialog=by('entry'),form=by('recordForm'),id=active;
 dialog.showModal();
 form.onsubmit=e=>{
  e.preventDefault();
  if(active!==id||!projectIds().includes(id)){dialog.close();return syncProject()}
  const data=new FormData(form),get=k=>String(data.get(k)||'').trim();
  if(key==='school'){
   const school=schoolDefaults();
   for(const [k] of schoolFields)school[k]=Number(get(k));
   school.format=get('format');school.submit=get('submit');
   school.due=steps.map((_,i)=>i===8?'':get('due'+i));
   state.school=school;state.date=get('due8')
  }else{
   const row=key==='feedback'?{note:get('note'),where:get('where'),action:get('action'),done:data.has('done'),due:get('due')}:
    {prompt:get('prompt'),next:get('next'),score:Number(get('score')),day:get('day')};
   if(!(row.note||row.prompt)){form.querySelector('[required]').focus();return}
   if(index==='')state[key].push(row);else state[key][Number(index)]=row
  }
  dialog.close();save();render();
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
  if(window.confirm(t('确认删除这条记录？','Delete this entry?'))){state[key].splice(Number(i),1);save();render()}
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
  ...schoolFields.map(([k,zh,en])=>t(zh,en)+' · '+s[k]),t('格式 · ','Format · ')+s.format,t('提交 · ','Submission · ')+s.submit,
  '## '+t('阶段与验收','Milestones and checks'),
  ...steps.flatMap((step,i)=>[label(step)+' · '+(d[i]||'—'),...[0,1].map(j=>'- '+mark(state.gates.includes(2*i+j))+' '+acceptance[i][j*2+Number(english)])]),
  '## '+t('提醒','Alerts'),...risks(),'## '+t('量化自查','Quantitative checks'),...quantChecks.map((q,i)=>'- '+mark(state.audit.includes(i))+' '+label(q)),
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
