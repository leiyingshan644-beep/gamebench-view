'use strict';
// Keep labels shared across the diagram, guide and comparison table.
// "base" is a reading aid, not a claim of Git ancestry.
const terms = {
  game:'游戏环境', view:'画面输入', feedback:'执行反馈', decide:'模型决策',
  run:'程序执行', check:'动作校验', submit:'提交动作', execute:'执行动作',
  python:'持久 Python 解释器', program:'控制程序', arbiter:'动作仲裁器',
  fast:'快速 Agent', slow:'慢速 Agent', stream:'流式输出', pair:'快慢并行',
  frames:'当前帧与上一张不同的画面', history:'动作历史与执行反馈',
  first:'读取首条完整动作指令', expire:'撤销过期动作', advice:'策略指导'
};
const parallel = {decision:terms.pair, source:terms.fast+' 或'+terms.program};
const serial = {decision:'串行编程', source:terms.program};
const tool = {...serial, decision:'串行工具调用'};
const gui = {decision:'逐轮工具调用',source:'模型'};

const home = [
  {
    id:'hybrid', name:'v5.1 Hybrid', family:'AMP1', base:'v5', ...parallel,
    title:'加入流式输出与策略指导',
    about:'快速 Agent 选择动作，慢速 Agent 同时编写控制程序。两者共享动作历史与执行反馈，由动作仲裁器决定执行哪个动作。',
    change:'快速 Agent 读到首条完整动作指令即可提交。慢速 Agent 新增持久 Python 解释器，还能直接发送策略指导。画面或指导更新后，过期动作会被撤销。',
    example:'游鱼第 4 关中，快速 Agent 先根据画面点击。慢速 Agent 编写的控制程序随后接管点击，完成关卡。',
    limit:'每次动作或主动刷新后才能获取新画面。模型生成当前回复时，无法在这次请求中追加画面。'
  },
  {
    id:'fast', name:'v5.1 Fast', family:'AMP1', base:'hybrid', variant:true,
    decision:'单路流式输出', source:terms.fast, title:'仅保留快速 Agent',
    about:'快速 Agent 参考当前帧、上一张不同的画面和最近三条动作，通过流式输出提交动作指令。',
    change:'关闭慢速 Agent 和控制程序。保留相同的画面输入、流式输出与过期动作检查，用于单独测量快速 Agent 的表现。',
    example:'在游鱼关卡中，快速 Agent 每次都要根据新画面重新定位鱼，再给出点击坐标。',
    limit:'动态任务中，等待超过 1.25 秒可主动刷新一次。刷新占用动作预算，被撤销的请求仍计费。'
  },
  {
    id:'v5', name:'v5', family:'AMP1', base:'v41', ...parallel,
    title:'让快速 Agent 与慢速 Agent 并行决策',
    about:'快速 Agent 选择动作，慢速 Agent 同时编写控制程序。两者共享动作历史与执行反馈，由动作仲裁器决定执行哪个动作。',
    change:'快速 Agent 等待完整回复后提交动作。慢速 Agent 可以安装、替换或撤下控制程序。控制程序可以提交动作，也可以只向快速 Agent 提供视觉提示。',
    example:'在游鱼关卡中，快速 Agent 先根据画面点击。慢速 Agent 写好颜色检测函数后，控制程序就能逐帧定位鱼。',
    limit:'控制程序在本局生成，经过隔离加载才能接管。基于过期画面生成的动作无法直接执行。'
  },
  {
    id:'v41', name:'v4.1', family:'AMP1', base:'v4', ...tool,
    title:'去除重复的任务规则与执行反馈',
    about:'模型通过工具调用提交控制程序。持久 Python 解释器执行程序，模型在下一轮读取工具调用历史与执行反馈。',
    change:'当本轮已经包含任务规则时，删除历史中的重复副本。执行反馈只保留一份，为先前的代码和对话留出空间。',
    example:'离线重放一条 2048 轨迹时，末轮输入从约 110 KB 降至 69 KB，全部历史轮次都得以保留。',
    limit:'本次调整改变了上下文的组织方式。仅凭输入变短，无法判断模型的通关率是否提高。'
  },
  {
    id:'v4', name:'v4', family:'AMP1', base:'v3', ...tool,
    title:'引入结构化工具调用与超时恢复',
    about:'模型通过工具调用提交控制程序。持久 Python 解释器执行程序，模型在下一轮读取工具调用历史与执行反馈。',
    change:'模型调用 python 执行程序，或调用 finish 请求结束。接近上下文上限时，系统分阶段裁剪历史。程序超时后，系统尝试恢复解释器。',
    example:'推箱子时，模型先调用 python 建立地图。下一轮发现定位偏差后，模型可以修订地图，再调用先前的寻路函数。',
    limit:'模型决策与程序执行依然串行。在实时任务中，模型编程也消耗游戏时间。'
  },
  {
    id:'v3', name:'v3', family:'Python Harness', base:'v2', ...serial,
    title:'加入科学计算库与局内依赖',
    about:'模型根据画面和近期代码编写控制程序。持久 Python 解释器执行程序，将处理后的图像和执行反馈送回模型。',
    change:'解释器预装 NumPy、Pillow、SciPy 和 NetworkX。模型可以指定版本安装额外依赖，系统记录本局的运行环境。',
    example:'推箱子时，控制程序可以用 NumPy 把画面转成数组，按颜色识别格子，再用 Pillow 标出格子编号。',
    limit:'基础环境只读。额外安装的依赖仅在本局生效。'
  },
  {
    id:'v2', name:'v2', family:'Python Harness', base:'v1', ...serial,
    title:'加入图像标注与工作记忆',
    about:'模型根据画面和近期代码编写控制程序。持久 Python 解释器执行程序，将处理后的图像和执行反馈送回模型。',
    change:'模型用 image 读取原图，用 show 展示标注图。工作记忆保存地图、计划与预测，模型还可读取最近三轮代码和执行反馈。',
    example:'推箱子时，模型可以圈出箱子与目标格，预测推动后的位置，再用下一帧核对预测。',
    limit:'画面重复时系统会提示模型。是否陷入死局仍由模型判断。'
  },
  {
    id:'v1', name:'v1', family:'Python Harness', ...serial,
    title:'用持久 Python 解释器执行多步动作',
    about:'模型根据画面编写控制程序。持久 Python 解释器执行程序，并将输出、异常和新画面送回模型。',
    change:'模型一次提交的控制程序可以通过游戏 SDK 连续执行多个动作。系统逐条校验动作和预算，局内保留变量、导入和函数。',
    example:'推箱子时，模型可以写一个沿路径移动的函数，一次提交就能连续按多次方向键，下一轮还能复用这个函数。',
    limit:'正式评测使用冻结工作区。本局编写的控制程序不会自动带入下一局。'
  }
];

// Independent adapters do not form a version chain.
const ports = [
  {
    id:'freefall', name:'Freefall', family:'Freefall · 适配版',
    decision:'单路流式输出',source:'模型', title:'逐条校验流式输出的动作',
    about:'模型根据画面生成动作指令。适配器读取流式输出，逐条校验动作，再交给游戏执行。',
    change:'保留 Brain、SafetyGate 和 StructuredDecider。SafetyGate 校验动作权限，适配器转换动作格式并返回执行反馈。',
    example:'推箱子时，模型可以连续输出方向指令。每条指令都要单独通过动作校验，模型再根据新画面确认位置。',
    limit:'确认规则仅覆盖隔离游戏允许的动作。检查任务是否完成也占用调用预算。'
  },
  {
    id:'pure', name:'Pure GUI', family:'GameStation', ...gui,
    title:'根据当前画面与历史画面选择动作',
    about:'模型读取当前画面和近期历史画面，每轮通过一次工具调用提交动作。',
    change:'系统自动附上历史画面。适配器根据任务允许的动作校验参数，并将动作绑定到模型决策时的画面。',
    example:'在点数题中，模型数出骰子点数后，调用按键工具提交对应数字，再读取新画面。',
    limit:'一次决策只能选择一个工具。连续目标需要多次调用模型。'
  },
  {
    id:'vista', name:'VISTA GUI', family:'GameStation', ...gui,
    title:'主动检查画面与读写工作记忆',
    about:'模型每轮选择一个工具，可以提交游戏动作，也可以先检查画面或读写工作记忆。',
    change:'独立的 VISTA 进程处理画面检查和工作记忆。工具返回的结果进入下一轮模型决策，检查画面本身不会提交游戏动作。',
    example:'面对密集棋盘，模型可以先检查目标区域，再根据工具返回的像素信息选择点击坐标。',
    limit:'检查画面占用调用预算。在实时任务中，目标可能在检查期间移动。'
  },
  {
    id:'direct', name:'Direct', family:'Coding4Games',
    decision:'逐轮文本输出',source:'模型', title:'从文本中解析动作指令',
    about:'模型读取游戏画面和允许的动作格式，输出文本指令。适配器解析并校验动作，再交给游戏执行。',
    change:'保留 Direct 的模型决策流程，按任务提供可用指令，并校验动作是否来自当前画面。',
    example:'模型根据目标位置输出一条点击指令，适配器将其转换为游戏接受的坐标和鼠标动作。',
    limit:'响应速度专项中，每次决策只允许提交一条动作指令。下一步必须使用更新后的画面。'
  },
  {
    id:'vicor', name:'ViCoR', family:'ViCoR · Full',
    decision:'规则触发并行决策',source:'主模型或快速模型',title:'由主模型登记反应规则',
    about:'主模型在 VISTA 中规划并登记反应规则。规则触发后，快速模型可以在主模型仍在推理时提交动作。',
    change:'主模型和快速模型共享动作仲裁器。快速模型的动作改变环境后，系统会校验主模型尚未执行的动作是否过期。',
    example:'主模型先指定需要关注的画面变化。规则触发后，快速模型根据当前画面选择动作。',
    limit:'这里展示 Full 模式。Pure-VLM 对照关闭反应规则和快速模型，只保留主模型。'
  }
];
const colors = {
  game:['#e8eff5','#4a657a','#213b51'], fast:['#dcf5ec','#087f70','#075e54'],
  slow:['#e1ecfa','#376cb0','#234f88'], code:['#fff0d2','#c47b17','#884e06']
};
const legends = {game:'游戏环境与执行反馈', fast:terms.fast, slow:terms.slow, code:terms.program};
const icons = {
  game:'M6 6h12l4 12-3 2-5-5h-4l-5 5-3-2z M6 11h5m-2.5-2.5v5M15 10h.4m2.1 2h.4',
  eye:'M1 12Q12-4 23 12Q12 28 1 12Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  fast:'M14 2 4 14h7l-1 8 10-13h-7Z',
  slow:'M9 18h6M10 21h4M8 15Q2 9 7 5a7 7 0 0 1 10 0q5 4-1 10M12 10v5',
  code:'m7 6-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
  memory:'M4 6Q12 1 20 6v13Q12 15 4 19ZM8 9h8M8 12h6',
  send:'M3 4l18 8-18 8 3-8zM6 12h14'
};
const icon = (key,x,y,c) => `<path d="${icons[key]}" transform="translate(${x} ${y})" stroke="${c}" stroke-width="1.9" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`;
const txt = (x,y,label,c='#20394c',size=17,weight=550) =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="${weight}">${label}</text>`;
const box = (x,y,w,h,fill,stroke,r=10) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" stroke="${stroke}" stroke-width="1.6" fill="${fill}"/>`;
function node(x,y,w,h,label,type='game',symbol='',white=false) {
  const [fill,stroke,ink]=colors[type];
  const lines=(label.text || label).split('|'), shift=symbol?14:0;
  const top=y+h/2-(lines.length-1)*10;
  return box(x,y,w,h,white?'#fff':fill,stroke)
    +(label.changed?diamond(x+w-11,y+11):'')
    +(symbol?icon(symbol,x+16,y+h/2-12,stroke):'')
    +lines.map((line,i)=>txt(x+w/2+shift,top+6+i*20,line,ink,i?14:17,i?500:650)).join('');
}
function arrow(path,k='game',dash=false) {
  return `<path d="${path}" fill="none" stroke="${colors[k][1]}" stroke-width="2" stroke-linejoin="round" ${dash?'stroke-dasharray="5 5"':''} marker-end="url(#arr-${k})"/>`;
}
function label(x,y,s,k='game'){
  return `<g stroke="#f7fafc" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${txt(x,y,s,colors[k][2],14,600)}</g>`;
}
function panel(x,y,w,h,type,title,symbol){
  const [fill,stroke,ink]=colors[type];
  return box(x,y,w,h,fill,stroke,16)+icon(symbol,x+18,y+11,stroke)+txt(x+w/2+12,y+29,title,ink,18,700);
}
// A diamond marks a changed component relative to the named comparison.
// Keep every unchanged stage at the same position across related versions.
const changed = text=>({text,changed:true});
const diamond = (x,y)=>`<path d="M${x} ${y-6}l6 6-6 6-6-6Z" fill="#7748af" stroke="#fff" stroke-width="1.2"/>`;
const fastModel='Qwen3.8 Flash|Thinking OFF';
const dualView=terms.view+'|'+terms.frames;
const fastTitle='System 1 · '+terms.fast;
const slowTitle='System 2 · '+terms.slow;
function duplex(hybrid){
  const upgrade=text=>hybrid?changed(text):text;
  const split=text=>hybrid?text:changed(text);
  return node(64,18,296,53,terms.game,'game','game')
    +node(470,18,296,53,hybrid?upgrade(dualView):terms.view+'|当前帧','game','eye')
    +arrow('M360 44H468')+label(415,35,terms.feedback)
    +arrow('M618 71V96H212V119')+arrow('M618 96V119')
    +panel(64,121,296,272,'fast',fastTitle,'fast')
    +panel(470,121,296,272,'slow',slowTitle,'slow')
    +node(84,169,256,58,split(fastModel),'fast','',true)
    +node(84,254,256,46,hybrid?upgrade(terms.first):'等待完整回复','fast','',true)
    +node(84,327,256,46,hybrid?upgrade(terms.expire):'校验动作与来源画面','fast','',true)
    +arrow('M212 227V252','fast')+arrow('M212 300V325','fast')
    +node(490,169,242,58,split('Qwen3.8 Flash|Thinking ON'),'slow','',true)
    +node(490,254,242,46,hybrid?upgrade(terms.python):'编写控制程序','slow','',true)
    +node(490,327,242,46,hybrid?upgrade('工具调用历史与执行反馈'):'更新控制程序','slow','',true)
    +arrow('M611 227V252','slow')+arrow('M611 300V325','slow')
    +(hybrid ? arrow('M732 350H749V198H734','slow',true)
       +arrow('M490 188H342','slow')+label(415,178,terms.advice,'slow')+diamond(377,173) : '')
    +node(470,419,296,52,split(terms.program+'|逐帧处理画面，生成动作'),'code','code')
    +arrow(hybrid?'M490 277H456V406H618V417':'M618 373V417','slow')
    +arrow('M766 44H789V444H768','game')+label(779,406,'新帧')
    +arrow('M470 445H411V218H342','code')+label(413,254,'视觉提示','code')
    +node(64,494,296,54,split(terms.arbiter),'game','send')
    +node(470,494,296,54,terms.history,'game','memory')
    +arrow('M212 373V492','fast')+label(212,435,terms.submit,'fast')
    +arrow('M618 471V483H320V492','code')+label(412,472,terms.submit,'code')
    +arrow('M360 521H468')+label(415,511,'记录')
    +arrow('M64 521H26V44H62')+label(26,285,'执行')
    +arrow('M766 521H817V96H620','game',true)+label(711,88,'共享历史');
}

const tools='调用 python 或 finish';
const memory='读取工作记忆与近期代码';
const write='编写控制程序';
const libs='科学计算库与局内依赖';
const frame='校验动作与来源画面';
const guiAction=['校验工具参数',frame,terms.submit];
const guiChoice=['选择工具','生成动作指令'];
const fastStep=[fastModel,terms.first,terms.expire];
const programStep='通过游戏 SDK 提交动作';
const toolStep='执行控制程序|超时后尝试恢复解释器';
const trimHistory='按上下文预算裁剪历史';
const finishNote='finish 请求结束本局';
const flows = {
  fast:{left:fastStep, right:['校验动作参数',frame,terms.submit], note:'动态任务可主动刷新画面'},
  v41:{left:['读取工具调用历史',changed(trimHistory+'|去除重复规则与执行反馈'),tools],
    right:[terms.python,toolStep,programStep], note:finishNote},
  v4:{left:[changed('读取工具调用历史'),changed(trimHistory),changed(tools)],
    right:[terms.python,changed(toolStep),programStep], note:finishNote},
  v3:{left:[memory,write,'提交控制程序'],
    right:[terms.python,changed(libs),programStep], note:'可在本局安装指定版本的依赖'},
  v2:{left:[changed(memory),write,'提交控制程序'],
    right:[terms.python,changed('读取与标注画面'),programStep], note:'核对预测与实际画面'},
  v1:{left:['读取任务说明',write,'提交控制程序'],
    right:[terms.python,'复用局内变量与函数',programStep], note:'一次决策可执行多个动作'},
  freefall:{left:['读取任务说明与画面','流式输出动作指令','解析动作指令'],
    right:['检查动作权限','确认允许的动作',terms.submit], note:'SafetyGate 逐条校验'},
  pure:{left:['读取历史画面',...guiChoice], right:guiAction, note:'每轮调用一个工具'},
  vista:{left:['读取画面与工作记忆',...guiChoice], right:guiAction, note:'每轮调用一个工具'},
  direct:{left:['读取任务说明与画面','选择动作','输出文本指令'],
    right:['解析动作指令',frame,terms.submit], note:'响应速度专项每轮一条指令'}
};
function loop(item){
  const {id}=item, {left,right,note}=flows[id];
  const program=item.source===terms.program;
  const l=program?'slow':'fast',r=program?'code':'game';
  const lane=(x,t,title,items,symbol)=>panel(x,125,302,302,t,title,symbol)
    +items.map((v,i)=>node(x+18,184+i*89,266,54,v,t,'',true)).join('')
    +arrow('M'+(x+151)+' 238v33',t)+arrow('M'+(x+151)+' 327v33',t);
  return node(78,24,300,56,terms.game,'game','game')
    +node(462,24,300,56,id==='fast'?dualView:terms.view,'game','eye')
    +arrow('M378 52H460')+label(420,43,terms.feedback)+arrow('M612 80V102H228V123')
    +lane(77,l,id==='fast'?fastTitle:terms.decide,left,l)
    +lane(461,r,program?terms.run:terms.check,right,program?'code':'send')
    +arrow('M361 389H419V211H477',l)+label(419,298,program?'程序':'动作',l)
    +arrow('M612 416V509H32V52H76')
    +label(612,467,note,r)
    +(id==='vista' ? node(78,449,300,42,'VISTA · 画面检查与工作记忆','slow','memory')
      +arrow('M95 300H61V470H76','slow')+arrow('M378 470H400V169H228V182','slow',true) : '')
    +label(307,514,terms.execute);
}
function vicor(){
  return node(70,20,292,54,terms.game,'game','game')
    +node(478,20,292,54,terms.view,'game','eye')
    +arrow('M362 47H476')+label(420,37,terms.feedback)+arrow('M624 74V100H216V126')+arrow('M624 100V126')
    +panel(70,128,292,272,'slow','主模型 · VISTA','slow')
    +panel(478,128,292,272,'fast','快速模型','fast')
    +node(90,184,252,60,terms.decide,'slow','',true)
    +node(90,309,252,60,terms.submit,'slow','',true)
    +arrow('M216 244V307','slow')
    +node(498,184,252,60,'检查已登记的规则','fast','',true)
    +node(498,309,252,60,'选择并提交动作','fast','',true)
    +arrow('M624 244V307','fast')+label(624,282,'规则触发','fast')
    +arrow('M342 214H496','slow')+label(420,203,'登记规则','slow')
    +node(263,456,314,65,terms.arbiter+'|校验动作与来源画面','game','send')
    +arrow('M216 369V427H328V454','slow')+arrow('M624 369V427H512V454','fast')
    +arrow('M263 489H31V47H68')+label(148,479,terms.execute);
}
const entries=[...home,...ports];
const find=id=>entries.find(item=>item.id===id);
const el=id=>document.getElementById(id);
const title=item=>item.family.startsWith(item.name)?item.family:item.family+' '+item.name;
function figure(item,download=false){
  const paths=Object.entries(colors).map(([key,c])=>
    `<marker id="arr-${key}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${c[1]}"/></marker>`).join('');
  const body=item.id==='vicor'?vicor():flows[item.id]?loop(item):duplex(item.id==='hybrid');
  const mark=item.base && !item.variant?diamond(32,588)+txt(136,594,'相对 '+find(item.base).name+' 的变化','#563489',15,600):'';
  const footer=download?box(0,570,840,36,'#eef3f8','none',0)+mark+txt(660,594,title(item),'#213b51',16,650):'';
  const height=download?606:570;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 ${height}" width="840" height="${height}" role="img" aria-label="${title(item)} 架构图" font-family="system-ui, PingFang SC, Microsoft YaHei, sans-serif">
    <title>${title(item)}</title><desc>${item.title}。${item.about} ${item.change}</desc>
    <defs>${paths}<pattern id="dot" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1" fill="#dce6ed"/></pattern></defs>
    <rect width="840" height="570" fill="#f7fafc"/><rect width="840" height="570" fill="url(#dot)"/>
    ${body}${footer}</svg>`;
}
function keyFor(item){
  if(item.id==='vicor') return {slow:'主模型',fast:'快速模型',game:terms.arbiter};
  if(!flows[item.id]) return legends;
  if(item.id==='vista') return {fast:terms.decide,slow:'画面检查与工作记忆',game:terms.check};
  if(item.source===terms.program) return {slow:terms.decide,code:terms.run,game:legends.game};
  return {fast:item.id==='fast'?terms.fast:terms.decide,game:terms.check};
}
function comparison(item){
  if(!item.base) return home.includes(item)?'起始版本':'独立对照';
  const base=find(item.base);
  return (item.variant?'同版对照':'对比')+' <a href="#'+base.id+'">'+base.name+'</a>';
}
function details(item,own){
  const topic=own?(item.variant?'关闭的功能':item.base?'本版变化':'基础能力'):'接入方式';
  const useCase=item.id==='hybrid'?'运行示例 · 实测':item.id==='v41'?'运行示例 · 离线重放':'运行示例';
  el('guide').innerHTML=`<small>${item.name}　/　${comparison(item)}</small>
    <h2>${item.title}</h2><p>${item.about}</p>
    <div style="--accent:#86e4c1"><h3>${topic}</h3><p>${item.change}</p></div>
    <div style="--accent:#88bfff"><h3>${useCase}</h3><p>${item.example}</p></div>
    <div style="--accent:#f4c67d"><h3>适用边界</h3><p>${item.limit}</p></div>`;
}
function matrix(item,own){
  // Show the main line chronologically and put the Fast ablation beside Hybrid.
  const rows=own?[...home.filter(x=>!x.variant).reverse(),...home.filter(x=>x.variant)]:ports;
  const headings=own?['版本','对照版本','决策方式','动作来源','本版变化']:['架构','决策方式','动作来源','主要特点'];
  el('compare-title').textContent=own?'版本演进':'架构对照';
  el('columns').innerHTML=headings.map(h=>'<th scope="col">'+h+'</th>').join('');
  el('matrix').innerHTML=rows.map(x=>{
    const ref=x.base?find(x.base).name+(x.variant?'（同版）':''):'—';
    return `<tr class="${x===item?'current':''}">
      <td><a href="#${x.id}"${x===item?' aria-current="page"':''}>${x.name}</a></td>
      ${own?'<td>'+ref+'</td>':''}<td>${x.decision}</td><td>${x.source}</td><td>${x.title}</td></tr>`;
  }).join('');
  el('scope').textContent=own?'版本号沿用 GameBench 内部命名。v1 至 v3 使用 Python Harness，v4 起对齐 AMP1。v5.1 Fast 和 Hybrid 是同一版本的两种配置。':'各架构独立演进。图中展示 GameBench 的适配方式，响应速度专项沿用 RC3 实时时钟和动作预算。';
}
function render(){
  const item=find(location.hash.slice(1)) || home[0];
  const own=home.includes(item), group=own?home:ports;
  document.title=title(item)+' · Harness 版本 · GameBench';
  document.querySelectorAll('.switch a').forEach((link,i)=>{
    if(i===Number(!own)) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  const wasFocused=['versions','guide','matrix'].some(id=>el(id).contains(document.activeElement));
  el('versions').innerHTML=group.map(x=>`<a href="#${x.id}"${item===x?' aria-current="page"':''}>${x.name}</a>`).join('');
  if(wasFocused) el('versions').querySelector('[aria-current]').focus({preventScroll:true});
  el('caption').textContent=title(item);
  el('diagram').innerHTML=figure(item);
  const key=Object.entries(keyFor(item)).map(([key,value])=>
    `<span><i style="background:${colors[key][0]}"></i>${value}</span>`).join('');
  el('legend').innerHTML=key+(item.base && !item.variant?`<span class="delta"><i></i>相对 ${find(item.base).name} 的变化</span>`:'');
  details(item,own);
  matrix(item,own);
  if(dialog.open) dialog.close();
}
const dialog=document.querySelector('dialog');
function expand(){
  el('large-title').textContent=el('caption').textContent;
  el('large').innerHTML=el('diagram').innerHTML.replaceAll('arr-','zoom-arr-').replaceAll('id="dot"','id="zoom-dot"').replaceAll('#dot)','#zoom-dot)');
  dialog.showModal();
  el('large').scrollTo(0,0);
}
el('expand').onclick=el('diagram').onclick=expand;
el('close').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>el('large').replaceChildren());
dialog.onclick=event=>{if(event.target===dialog)dialog.close()};
el('save').onclick=()=>{
  const item=find(location.hash.slice(1)) || home[0];
  const exported=figure(item,true);
  const url=URL.createObjectURL(new Blob([exported],{type:'image/svg+xml;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='GameBench-'+(home.includes(item)?item.family.replace(' ','-')+'-':'')+item.name.replaceAll(' ','-')+'.svg';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
};
el('guide').onclick=el('matrix').onclick=event=>{
  if(event.target.closest('a') && !event.ctrlKey && !event.metaKey) el('versions').scrollIntoView();
};
window.addEventListener('hashchange',render);
render();
