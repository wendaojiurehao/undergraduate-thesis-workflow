const optionsForSkills=[
 ['sources','多来源检索','Multi-source search',[81,82,83]],
 ['survey','问卷与访谈','Surveys and interviews',[17,18,84]],
 ['law','法学案例','Legal cases',[15,85,86]],
 ['design','设计作品','Design portfolio',[87,88,89]],
 ['software','软件测试','Software testing',[90,91,92]],
 ['causal','因果推断','Causal inference',[93]],
 ['plots','看板与可复算图表','Dashboards and plots',[96,97,100]],
 ['school','学院 Word 模板','Department Word template',[51,98]],
 ['library','Zotero 与跨库检索','Zotero and paper lookup',[12,63,64]],
 ['scans','扫描件与文档转换','Scans and document conversion',[65,79]],
 ['lab','分组与测量误差','Experiments and measurements',[66,67]],
 ['data','数据版本与大表','Data versions and large tables',[68,69]],
 ['regression','回归分析','Regression',[70]],
 ['ml','机器学习与解释','Machine learning',[71,72,28]],
 ['networks','网络分析','Networks',[73]],
 ['bayes','贝叶斯统计','Bayesian statistics',[74]],
 ['numeric','MATLAB 与符号计算','MATLAB and symbolic math',[75,76]],
 ['model','仿真与多目标优化','Simulation and optimization',[77,78]],
 ['graphic','信息图','Infographics',[80]],
 ['sql','SQL 数据库','SQL databases',[25]],
 ['gis','空间数据','Spatial data',[27]],
 ['latex','中文 LaTeX','Chinese LaTeX',[53,99]],
 ['typst','Typst','Typst',[54]],
 ['thu','清华学位模板','ThuThesis',[55]],
 ['poster','答辩海报','Posters',[61,62]]
];
const skillNotes='Compare two feasible thesis questions|Develop independent research directions|List rival explanations and tests|Plan metrics and empty result tables|Order revisions across chapters|Preserve drafts and organize files|Design database searches and inclusion rules|Synthesize existing readings by theme|Compare methods and extract key findings|Check DOI, authors and year|Map CS claims to source passages|Query an exported Zotero library|Link data tables to written claims|Interpret passages and counterexamples|Check legal arguments and sources|Check report structure and disclosure|Plan interviews and usability studies|Code anonymized responses into themes|Separate prior and new experimental evidence|Assess bias and confounders|Profile a de-identified dataset|Check counts, units and accuracy|Choose tests and assess assumptions|Compare power and sample size scenarios|Review joins and aggregation rules|Check spreadsheet formulas and totals|Review coordinates and spatial joins|Prevent train/test contamination|Check when information became available|Account for removed securities|Preserve time order in validation|Review spread and slippage assumptions|Plan one section at a time|Anchor paragraphs in cited evidence|Align Chinese abstracts and findings|Audit scientific reporting and evidence|Compare wording and claim strength|Resolve bracketed Markdown notes|Design editable result plots|Check axes, colors and accessibility|Customize axes and figure dimensions|Compare distributions between groups|Draw flowcharts and timelines|Create concept drafts with external services|Prioritize revisions in Chinese|Review evidence, argument and style|Inspect TeX, Typst or PDF drafts|Draft evidence-based feedback|Check completion against verification records|Convert Markdown with citations and equations|Audit sections, page numbers and headings|Update live references in Word|Check Chinese graduate thesis layouts|Debug Typst exports and citations|Work with the official Tsinghua template|Edit existing Word templates|Extract text and verify tables|Plan a graduate XeLaTeX presentation|Edit existing presentation templates|Plan a timed research presentation|Create a LaTeX research poster|Prepare an editable single-slide poster|Look up Zotero items and tags with Pyzotero. Back up before making changes|Compare preprints, journal versions and open access records across databases|Use LiteParse OCR and page coordinates, then verify against the scan|Plan control groups, blocking and random assignment before collecting data|Check dimensions, unit conversions and uncertainty propagation|Track inputs, commands and outputs using DataLad after checking permissions|Filter, join and aggregate with Polars. Check row counts after joins|Use statsmodels to check coefficients, residuals, intervals and assumptions|Build a scikit-learn pipeline and baseline with a held-out test set|Compare local and global SHAP attributions without causal claims|Define nodes and edges, then compare NetworkX centrality and communities|Document priors, sampling diagnostics and posterior predictive checks with PyMC|Check matrix operations and plots in MATLAB or GNU Octave. Verify software terms|Check identities, derivatives and assumptions with SymPy and show the steps|Specify arrivals, warm-up and replications for discrete-event models in SimPy|Define objectives and constraints, then compare Pareto trade-offs in pymoo|Convert authorized local files with MarkItDown and recheck equations, tables and pages|Visualize verified comparisons. External generation may cost money. Use public data only|Split questions into concepts and synonyms and log gaps across authorized sources|Check access and gaps in connected MCP sources without adding unauthorized libraries|Deduplicate search results and preserve disagreements and provenance|Compare interview and survey themes, dissenting cases and evidence gaps|List rules to verify for a fictional case. Check jurisdiction and currency in official sources|Classify case risks by likelihood and impact and verify assumptions in primary law|Assess hierarchy, usability and consistency, then prioritize revisions|Review contrast, keyboard access and alternatives against WCAG 2.1 AA, then test manually|Specify components, states and interactions and note implementation gaps|Turn scenarios into scope, non-goals and testable acceptance criteria|Map requirements to risks, test levels and edge cases. Separate plans from results|Use Playwright on your own local app and record screenshots and observed results|Check adjustment sets, confounders and falsification tests against the causal assumptions|Separate observation, first release and revision dates at each prediction time|Record trials and parameters and check multiplicity and out-of-sample results|Create an HTML dashboard from aggregates. Verify embedded data before sharing|Specify nodes, arrows and hierarchy in diagram prompts. Check the output manually|Compare styles against the official DOCX template and apply edits only on a copy|Check float placement, page breaks and whitespace in the compiled PDF|Prepare a data manifest and plotting script, then check units, labels, colors and exports'.split('|');
const groupsEN=['Proposal','Literature','Methods','Statistics','Quant finance','Writing','Figures','Review','Formatting','Defense'];
const titlesEN='Narrow a topic|Explore research gaps|Form hypotheses|Plan experiments|Coordinate chapters|Manage revisions|Search and screen studies|Synthesize literature|Take reading notes|Verify metadata|Check citation support|Search BibTeX|Track empirical evidence|Humanities|Legal writing|Medical reporting|Design interviews and surveys|Synthesize interviews|Record experiments|Critique study design|Explore datasets|Validate analysis|Select statistical tests|Plan sample size|Write SQL|Excel workbooks|Geospatial analysis|Data leakage|Look-ahead bias|Survivorship bias|Walk-forward validation|Transaction costs|Structure chapters|Evidence-based writing|Revise Chinese prose|Scientific reporting|Polish technical prose|Resolve inline comments|Plot experiments|Accessible figures|Matplotlib|Seaborn|Mermaid diagrams|Scientific schematics|Review Chinese drafts|Review CS papers|Submission audit|Peer review|Verify deliverables|Markdown to Word|Thesis formatting|Zotero live citations|Chinese LaTeX|Typst|ThuThesis|Edit Word|Read PDFs|Beamer defense|Edit PowerPoint|Plan a talk|LaTeX posters|PowerPoint posters|Organize Zotero|Trace publications|Locate scanned passages|Randomize and block|Units and uncertainty|Version research data|Process large tables|Regression diagnostics|Prediction baselines|Explain predictions|Network analysis|Bayesian diagnostics|Numerical computing|Check symbolic work|Simulate queueing|Multi-objective design|Convert to Markdown|Plan infographics|Plan multi-source searches|Inventory search sources|Reconcile sources|Triangulate user research|Map compliance questions|Compare legal risks|Critique a design|Review accessibility|Document design handoff|Write requirements|Plan software tests|Test a local web app|Review causal identification|Audit point-in-time data|Audit backtest overfitting|Build a results dashboard|Plan conceptual diagrams|Compare Word templates|Tune LaTeX floats|Reproduce plots in Python'.split('|');
// Chinese / English label, milestone, relevant skill IDs, roles, linked template.
const steps=[
 ['选题','Topic','比较两个问题，向导师说明能拿到哪些材料。','Compare two feasible questions and available sources.',[1,2,6],'scope lead','导师沟通'],
 ['开题','Proposal','说明研究范围、方法和计划，确认审批要求。','Define scope, methods, timeline and approvals.',[1,3,20],'method skeptic','开题提纲'],
 ['文献','Literature','保存检索式和原文页码，按观点比较。','Log searches, pages and conflicting findings.',[7,9,8,10],'literature bibliography citation','文献矩阵'],
 ['研究','Research','确定材料范围与分析规则，保存原始记录和版本。','Define the scope and keep versioned records.',[],'method','研究协议'],
 ['中期','Midterm','对照原计划列出进度、困难和应对措施。','Report completed work, barriers and alternatives.',[5,49],'lead','中期检查'],
 ['初稿','Draft','用一条已核证据写清发现和限制。','Draft one finding and its limitations.',[33,34,35],'editor visual','章节写作'],
 ['修改','Revision','对照导师意见逐条记录改动和理由。','Resolve feedback with traceable changes.',[45,35,38],'review logic skeptic','导师沟通'],
 ['送审','Submission','核实引文、匿名要求和导出后的 PDF。','Check sources, anonymity and the final PDF.',[51,47,57],'blind ethics format','交付清单'],
 ['答辩','Defense','计时练习，准备关键证据和反例。','Rehearse with evidence and counterexamples.',[60,59,58],'slides defense','答辩提纲'],
 ['归档','Archive','核对最终稿、授权文件和提交回执。','Verify final files, permissions and receipt.',[49,56,57],'format lead','交付清单']
];
const majors=[
 ['计算机','Computer science','界定问题 → 对照已有方案 → 说明技术边界','Scope the problem → compare approaches → state technical limits.',[46,43],'logic','如何判断方案适合你的使用情境？','What makes the approach suitable for this context?'],
 ['金融经济','Economics & finance','界定经济问题 → 说明机制 → 比较替代解释','Frame the question → explain mechanisms → compare alternatives.',[3,20],'skeptic','哪些证据有助于区分竞争性解释？','What evidence distinguishes rival explanations?'],
 ['经管','Business','定义构念 → 说明组织情境 → 评估适用范围','Define constructs → describe context → assess applicability.',[3,20],'method','换一家企业后，哪些结论可能变化？','How might the findings vary across firms?'],
 ['法学','Law','限定法域 → 核对有效法条 → 对照裁判事实 → 回应不同解释','Set jurisdiction → check current law → compare facts → address dissent.',[15,9,34],'logic','如果改变案件中的一个关键事实，推论还成立吗？','Would a change in material facts alter the conclusion?'],
 ['文学','Literature','核对版本 → 细读段落 → 比较理论解释 → 寻找反例','Verify editions → close reading → compare interpretations → find counterexamples.',[14,8,34],'citation','怎样区分叙述者的观点与作者的态度？','How do you separate narrator and author?'],
 ['教育学','Education','明确教学情境 → 核实同意与审批 → 核对证据 → 比较多种证据','Define context → obtain consent → check evidence → triangulate evidence.',[20,9],'ethics','班级差异或教师差异会影响结论吗？','Could teacher or class effects explain the result?'],
 ['理工科','Science & engineering','明确问题 → 对比技术路线 → 说明不确定性','Define the problem → compare approaches → discuss uncertainty.',[20,40],'visual','哪些不确定性会影响你的结论？','Which uncertainties affect your conclusions?'],
 ['艺术设计','Art & design','明确对象 → 分析作品 → 说明创作依据','Define the audience → analyze works → explain design choices.',[40,62],'visual','如何用证据解释作品的设计选择？','What evidence explains the design choices?'],
 ['医学','Medicine','提出研究问题 → 确认伦理要求 → 核对报告规范 → 说明证据边界','Frame a research question → check ethics → verify reporting → state limits.',[16,7,20],'ethics','研究中如何避免参与者被重新识别？','How do you prevent re-identification?']
];
const kinds=[
 ['文献综述','Literature review',[7,8,9],'literature','检索记录与主题矩阵','Search log and synthesis matrix'],
 ['量化实证','Quantitative',[21,23,24],'stats','变量表、分析计划与稳健性记录','Variables, analysis plan and robustness log'],
 ['访谈与案例','Qualitative & case study',[17,18,14],'method','同意记录、匿名编码表和反例','Consent log, anonymous codes and counterexamples'],
 ['系统与作品设计','Design & software',[43,40,49],'visual','需求、设计记录和验收测试表','Requirements, design log and acceptance tests'],
 ['实验研究','Experimental',[4,19,24],'replicate','实验协议、运行记录与误差分析','Protocol, run log and error analysis'],
 ['理论与文本分析','Theory & textual analysis',[14,9,34],'logic','原文版本、论证提纲和竞争性解释','Editions, argument map and rival explanations']
];
const roleEN={
 lead:'Coordinator',scope:'Topic adviser',literature:'Literature analyst',bibliography:'Source verifier',citation:'Citation checker',method:'Methods reviewer',stats:'Statistician',data:'Data auditor',visual:'Figure planner',replicate:'Reproduction reviewer',editor:'Chapter editor',logic:'Logic reviewer',skeptic:'Devil’s advocate',review:'Draft reviewer',blind:'Mock blind reviewer',ethics:'Integrity reviewer',format:'Format checker',slides:'Slide designer',defense:'Defense coach'
};
const roleWork='Prioritize deliverables and assign dependencies|Compare feasible topics and constraints|Build search queries and a synthesis matrix|Match metadata against publisher records|Match each claim to source text|Check sampling and alternative methods|Check assumptions and effect sizes|Recompute denominators and units|Plan an accurate, legible figure|Check versions, seeds and replication steps|Repair transitions while preserving claims|Locate missing premises and contradictions|Suggest a testable rival explanation|Rank revisions and track unresolved feedback|Assess an anonymized draft against the rubric|Check permission, attribution and disclosure|Compare formatting with school rules|Allocate slides and time by finding|Ask one question at a time and wait'.split('|');
const prompts=[
 ['比较两个拟题的研究对象、可取得材料和时间风险，给出缩小范围的版本。','列出见导师前要核实的三个问题和一份最小试做方案。'],
 ['按问题、依据、方法、可行性检查开题提纲，指出最薄弱的一环。','模拟开题评委，只追问一个影响可行性的关键问题，等待我的回答。'],
 ['生成中英文检索式、纳入排除条件和检索日志表，不生成虚构题录。','按定义、方法、样本和分歧比较给定文献，附原文定位，缺全文请标注。'],
 ['对照研究问题检查样本选择、替代解释与偏差，提出最小补充分析。','用提供的计数复算表内指标，保留公式、单位、分母与差异原因。'],
 ['把已完成的产物对照开题承诺，给出剩余工作的先后顺序。','分析材料不足的影响，写出需要和导师确认的范围调整问题。'],
 ['逐段标出判断、依据和解释，找出跳步，不代写章节。','比较摘要和正文的对象、单位、结论强度，逐句指出差异。'],
 ['按优先级整理导师意见，列出修改位置和复查标准。','为最强结论提出反例及可区分的证据，标明哪些是假设。'],
 ['逐条对照给定的校方格式要求，标出看不到的页面和待查属性。','检查引文、图片许可、匿名和 AI 使用披露，列出需补的凭证。'],
 ['按给定总时长分配各页秒数与证据，检查时间总和。','用摘要中最薄弱的判断发问，一次一题，等我回答后再点评。'],
 ['对照归档通知列出文件名、格式、审批和回执，标出未确认项。','逐条检查答辩意见是否在终稿中解决，列出剩余差异。']
];
const promptsEN=[
 ['Compare topic scope, access to evidence and time risks.','Suggest three adviser questions and a pilot task.'],
 ['Find the weakest link between my question and method.','Ask one feasibility question and wait.'],
 ['Design bilingual search strings and screening criteria.','Compare sources by method and claims. Cite locations.'],
 ['Check sample bias and competing explanations.','Recalculate using supplied counts, units and denominators.'],
 ['Compare progress with the proposal and order remaining work.','Suggest a scope adjustment to discuss with my adviser.'],
 ['Locate unsupported reasoning by paragraph.','Compare the abstract and findings for overstatement.'],
 ['Sort feedback by priority with acceptance criteria.','Propose a counterexample and a discriminating test.'],
 ['Check supplied school requirements and flag unseen pages.','Audit licenses, anonymity, citations and AI disclosure.'],
 ['Allocate seconds per slide and verify the total.','Ask one defense question and wait for my response.'],
 ['List required archive files and pending receipts.','Match defense feedback against the final changes.']
];
const pitfalls=[
 ['选题太大','Scope','“人工智能对社会的影响”没有对象和边界。','限定一种工具、一个场景和可取得的材料。','“AI and society” lacks scope.','Specify a tool, context and available evidence.'],
 ['综述堆砌','Synthesis','按作者逐人复述，看不出研究分歧。','按同一问题比较样本、指标和观点。','One paragraph per author hides differences.','Group studies by question and compare methods.'],
 ['虚构文献','Fake sources','只因 AI 给出了 DOI 就写入参考文献。','查出版方元数据，再读原文核实具体论断。','Assuming an AI-generated DOI proves a claim.','Verify publisher metadata and check the text.'],
 ['数据泄漏','Data leakage','在切分样本前用全量均值填补缺失。','先划分数据，只在训练集估计填充值。','Imputing with the full sample before splitting.','Fit imputation only on training data.'],
 ['因果越界','Causality','横截面相关就写成“使用工具提升了成绩”。','报告关联，讨论自选择与基础成绩差异。','Cross-sectional correlation is called an effect.','Report association and discuss selection.'],
 ['选择性报告','Selection','试了多个指标，只保留显著的一个。','报告原定指标和负结果，明确探索性分析。','Only one significant result is shown.','Report planned outcomes and label exploration.'],
 ['图形误导','Visual bias','柱状图截断纵轴，微小差异看似翻倍。','柱高编码数量时从零开始，展示原值与单位。','A cropped bar chart exaggerates differences.','Use a zero baseline, units and values.'],
 ['无法解释方法','Method choice','答辩只回答“大家都这样做”。','说明问题、假设、替代方法和代价。','“Everyone does it” is the only justification.','Explain assumptions, alternatives and tradeoffs.'],
 ['转述缺出处','Attribution','把原文换词后删除来源。','保留引文边界和出处，说明自己的比较与解释。','A paraphrase drops the reference.','Keep attribution and separate interpretation.'],
 ['隐私与披露','Privacy','将带姓名的访谈上传给第三方模型。','确认授权与学校规则，先去标识，记录工具用途。','Uploading identifiable interview data.','Check consent, minimize personal data and log use.']
];
const resources=[
 ['文献检索','Literature',[['中国知网','https://www.cnki.net/'],['国家哲学社会科学文献中心','https://www.ncpssd.cn/'],['OpenAlex','https://openalex.org/'],['PubMed','https://pubmed.ncbi.nlm.nih.gov/'],['Semantic Scholar','https://www.semanticscholar.org/']]],
 ['引用核查','Citations',[['Crossref','https://search.crossref.org/'],['DOI','https://doi.org/'],['Zotero','https://www.zotero.org/'],['Unpaywall','https://unpaywall.org/']]],
 ['公开数据与法规','Data & law',[['国家统计局','https://data.stats.gov.cn/'],['World Bank','https://data.worldbank.org/'],['国家法律法规数据库','https://flk.npc.gov.cn/'],['UCI','https://archive.ics.uci.edu/'],['Zenodo','https://zenodo.org/']]],
 ['统计与绘图','Analysis & diagrams',[['jamovi','https://www.jamovi.org/'],['R Project','https://www.r-project.org/'],['Matplotlib','https://matplotlib.org/'],['Mermaid','https://mermaid.js.org/'],['diagrams.net','https://app.diagrams.net/']]],
 ['排版与报告规范','Publishing',[['Overleaf','https://www.overleaf.com/'],['Typst','https://typst.app/'],['Pandoc','https://pandoc.org/'],['EQUATOR','https://www.equator-network.org/'],['PRISMA','https://www.prisma-statement.org/']]]
];
const questions=[
 ['你解决的具体问题是什么？','What exact question did you answer?'],
 ['最接近的前人工作与你有何区别？','How does this differ from prior work?'],
 ['为什么选择这个方法？什么情况下不适用？','Why this method, and when does it fail?'],
 ['最关键的一条证据在哪里？','Where is your strongest evidence?'],
 ['哪些样本被排除，可能造成什么偏差？','Which exclusions could bias the result?'],
 ['哪一种反例最可能推翻结论？','What could overturn your claim?'],
 ['个人贡献中，哪些工作可以展示原始记录？','Which parts of your contribution are documented?'],
 ['你的结论可以推广到哪些范围？','How far do your findings generalize?'],
 ['有没有不符合预期的结果？','What result surprised you?'],
 ['如何处理数据授权和 AI 使用披露？','How did you handle permissions and AI disclosure?']
];
const talk=[
 ['研究问题','Question',10,'对象、范围和意义','Scope and motivation'],
 ['相关研究','Prior work',10,'一处分歧，说明切入点','State a gap'],
 ['研究方法','Method',20,'材料、样本和对照','Sources and comparison'],
 ['核心发现','Findings',35,'图表、原文定位与反例','Show figures and counterevidence'],
 ['讨论与局限','Limitations',15,'替代解释及适用范围','Discuss alternative explanations'],
 ['结论与贡献','Contribution',10,'本人工作与问题的答案','Answer the question']
];
