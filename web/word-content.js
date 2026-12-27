'use strict';
// Content for Word exports of the current thesis. This script loads before
// app.js, so every helper from other scripts is called at export time only.
// Chinese proposal questions come only from DB.templates['开题提纲.md']; the
// English entries below are paired by validated question position.
const wordProposalEnglish={
 heading:'Proposal preparation page',
 intro:'The eight questions below follow the Chinese 开题提纲 template. English headings and prompts are translations; each item keeps the original Chinese heading and question. Use your department\'s official template for the final wording.',
 original:'Original (Chinese): ',
 footer:'After the proposal defense, record your supervisor\'s questions, whether the topic changed, required procedures and the next submission date.',
 questions:[
  ['Topic and scope','Who or what will you study? Narrow it to a period, region or setting.'],
  ['Significance','Who faces what problem? What would the answer help clarify?'],
  ['Literature review','What have prior studies agreed and disagreed on, and which primary texts support each view? What will this thesis add?'],
  ['Research question','State the core question in one sentence. What results would change your initial judgment?'],
  ['Materials and methods','Where will the materials come from? How will you screen, compare and analyse them? What permissions are needed?'],
  ['Chapter plan','For each chapter, state in one sentence the question it answers, and list required figures, tables or primary texts.'],
  ['Schedule and alternatives','Give dates for the proposal, midterm, first draft and final draft. If materials are unavailable, what would you adjust?'],
  ['References','List only sources you have actually read and checked, formatted according to your department\'s requirements.']
 ]
};
function wordProposalTemplateError(detail){
 const error=new Error('Proposal template format error: '+detail);
 error.code='word-proposal-template';
 return error
}
function wordProposalTemplate(){
 const template=DB.templates?.['开题提纲.md'];
 if(typeof template!=='string')throw wordProposalTemplateError('missing DB.templates["开题提纲.md"]');
 // Markdown editors commonly leave whitespace (including U+3000) or CRLF on blank lines, and
 // may separate numbered items with blank lines. Normalise those without
 // relaxing the four-part structure or the eight numbered questions.
 const sections=template.replace(/\r\n?/g,'\n').trim().split(/\n(?:[^\S\r\n]*\n)+/);
 if(sections.length<4)throw wordProposalTemplateError('expected 4 sections, found '+sections.length);
 const heading=sections[0].trim().match(/^#\s+([^\n]+)$/);
 if(!heading||!heading[1].trim())throw wordProposalTemplateError('missing heading');
 const intro=sections[1].trim();
 if(!intro)throw wordProposalTemplateError('missing introduction');
 const lines=sections.slice(2,-1)
  .flatMap(section=>section.trim().split('\n'))
  .map(line=>line.trim()).filter(Boolean);
 if(lines.length!==8)throw wordProposalTemplateError('expected 8 numbered questions, found '+lines.length);
 const items=lines.map((line,index)=>{
  const match=line.match(/^(\d+)\.\s+\*\*([^*\n]+)\*\*[\u3000 \t]+([^\n]+)$/);
  if(!match)throw wordProposalTemplateError('question '+(index+1)+' format');
  if(match[1]!==String(index+1))throw wordProposalTemplateError('question numbering at '+(index+1));
  const title=match[2].trim(),prompt=match[3].trim();
  if(!title||!prompt)throw wordProposalTemplateError('empty question '+(index+1));
  return {number:match[1],title,prompt}
 });
 if(new Set(items.map(item=>item.title)).size!==items.length)throw wordProposalTemplateError('duplicate question titles');
 const footer=sections[sections.length-1].trim();
 if(!footer)throw wordProposalTemplateError('missing closing note');
 if(wordProposalEnglish.questions.length!==items.length)throw wordProposalTemplateError('English question count mismatch');
 return {heading:heading[1].trim(),intro,items,footer}
}
function wordTitle(zh,en){
 return {type:'title',text:projectName(state)+' · '+t(zh,en)}
}
function wordPlanBlocks(){
 const blocks=[wordTitle('进度计划','Thesis plan')];
 const items=milestones(),done=state.done.filter(i=>i>=0&&i<items.length).length;
 blocks.push({type:'text',text:t('答辩日期：','Defense date: ')+(state.date||t('尚未设置','Not set'))});
 blocks.push({type:'text',text:t('任务完成情况：','Task status: ')+done+' / '+items.length});
 blocks.push({type:'heading',text:t('任务清单','Checklist')});
 items.forEach((item,i)=>{
  const finished=state.done.includes(i);
  const name=i<steps.length?label(steps[i])+' · ':'';
  blocks.push({type:'text',text:(finished?'[x] ':'[ ] ')+(finished?t('已完成','Done'):t('未完成','Not done'))+' · '+name+item});
 });
 blocks.push({type:'heading',text:t('阶段计划（区间为估算）','Stage plan (estimated intervals)')});
 ganttRows().forEach((row,i)=>{
  const range=row.start&&row.due?row.start+' → '+row.due:row.due||t('未排期','Unscheduled');
  const parts=[(i+1)+'. '+row.name];
  for(const value of [range,row.source,row.text,row.conflict&&t('核对日期','Check date')])
   if(value&&!parts.includes(value))parts.push(value);
  blocks.push({type:'text',text:parts.join(' · ')});
 });
 return blocks
}
function wordProposalBlocks(){
 const parsed=wordProposalTemplate(),en=wordProposalEnglish;
 const blocks=[{type:'title',text:projectName(state)+' · '+(english?en.heading:parsed.heading)}];
 blocks.push({type:'text',text:english?en.intro:parsed.intro});
 parsed.items.forEach((item,i)=>{
  const translation=en.questions[i];
  blocks.push({type:'heading',text:item.number+'. '+(english?translation[0]+' ('+item.title+')':item.title)});
  blocks.push({type:'text',text:english?translation[1]:item.prompt});
  if(english)blocks.push({type:'text',text:en.original+item.prompt});
  blocks.push({type:'text',text:t('答：','Answer:')});
 });
 blocks.push({type:'text',text:english?en.footer:parsed.footer});
 return blocks
}
function wordFeedbackBlocks(){
 const blocks=[wordTitle('导师意见','Supervisor feedback')],rows=state.feedback;
 if(!rows.length){
  blocks.push({type:'text',text:t('暂无导师意见记录。','No supervisor feedback recorded yet.')});
  return blocks
 }
 const done=rows.filter(r=>r.done).length;
 blocks.push({type:'text',text:t(
  '共 '+rows.length+' 条 · 已完成 '+done+' 条 · 待修改 '+(rows.length-done)+' 条',
  'Total '+rows.length+' · Done '+done+' · Open '+(rows.length-done))});
 rows.forEach((r,i)=>{
  blocks.push({type:'heading',text:t('意见 ','Feedback ')+(i+1)});
  const shown=(value,empty)=>typeof value==='string'&&value.trim()?value:empty;
  blocks.push({type:'text',text:t('意见摘要：','Feedback: ')+shown(r.note,t('未填写','Not set'))});
  blocks.push({type:'text',text:t('章节与位置：','Section and location: ')+shown(r.where,t('未填写','Not set'))});
  blocks.push({type:'text',text:t('修改内容与依据：','Revision and evidence: ')+shown(r.action,t('未填写','Not set'))});
  blocks.push({type:'text',text:t('截止日期：','Due date: ')+shown(r.due,t('未设置','Not set'))});
  blocks.push({type:'text',text:t('处理状态：','Status: ')+(r.done?t('已完成','Done'):t('待修改','Open'))});
 });
 return blocks
}
function wordDefenseBlocks(){
 const blocks=[wordTitle('答辩提纲','Defense outline')];
 blocks.push({type:'text',text:t(
  '总时长：'+state.minutes+' 分钟（'+state.minutes*60+' 秒）',
  'Total time: '+state.minutes+' min ('+state.minutes*60+' s)')});
 blocks.push({type:'heading',text:t('陈述提纲','Talk outline')});
 for(const line of outline())blocks.push({type:'text',text:line});
 return blocks
}
function wordBlocks(kind){
 if(kind==='plan')return wordPlanBlocks();
 if(kind==='proposal')return wordProposalBlocks();
 if(kind==='feedback')return wordFeedbackBlocks();
 if(kind==='defense')return wordDefenseBlocks();
 return []
}
