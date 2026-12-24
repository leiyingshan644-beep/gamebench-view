'use strict';
// Each row describes a GameBench implementation, not an upstream release.
const home = [
  {
    id:'hybrid', name:'v5.1 Hybrid', family:'AMP1', title:'边操作，边开发控制程序',
    about:'快路根据最新画面出手，慢路同时分析近期轨迹。慢路可以发一句指导，也能写出在下一帧运行的视觉程序。',
    change:'继承 v5 的并行控制，加入流式动作、策略指导和 v4 的持久 Python 会话。快路收到首条完整指令即可提交，后续内容不会再触发动作。',
    example:'游鱼第 4 关中，快路先根据截图点击。慢路根据近期画面编写定位程序，安装后由程序逐帧计算坐标，接管点击并完成关卡。',
    limit:'RC3 按操作返回画面。刷新或指导更新可撤销旧决策，同一次模型解码中不能追加新画面。',
    row:['快慢并行，流式输出','快路或局内程序','慢路可指导、编程和更新控制器']
  },
  {
    id:'fast', name:'v5.1 Fast', family:'AMP1', title:'只保留快速决策',
    about:'关闭后台规划和程序生成，单独测试最新画面、动作流与过期检查能做到什么。',
    change:'模型同时参考当前画面、上一张不同的画面和最近三条动作。只取第一条完整的 JSON 指令，宿主检查后执行。',
    example:'点数题可直接按键作答。游鱼持续移动时，模型每次都要重新定位目标并给出点击坐标。',
    limit:'动态任务中，等待超过 1.25 秒可主动刷新一次。旧请求仍计费用，刷新也占用动作预算。',
    row:['单路流式输出','快速模型','关闭慢路与局内程序']
  },
  {
    id:'v5', name:'v5', family:'AMP1', title:'让操作与编程并行',
    about:'过去模型编程时游戏里没有新操作。v5 将两件事拆开，让前台代理先行动，后台模型同时写程序。',
    change:'快路等完整回复，慢路可以保留、撤下或替换控制器。程序针对当前帧提出动作或提示，放弃时由快路继续。',
    example:'在游鱼任务中，前台先用模型寻找鱼。后台写好颜色检测函数后，同一个函数就能连续处理新画面。',
    limit:'程序需要在局内生成。发布要经过隔离加载，过期帧上的动作不能直接写回游戏。',
    row:['快慢并行，整条回复','快路或局内程序','后台编程与前台操作并行']
  },
  {
    id:'v41', name:'v4.1', family:'AMP1', title:'给长对话腾出空间',
    about:'保留 v4 的工具调用方式，调整每一轮送入模型的内容，让重要的代码和执行结果留得更久。',
    change:'当前输入已有任务规则时，移除历史中的重复副本。工具回执只保留一份，复盘阶段仍需保留可用的规则。',
    example:'离线重放一条 2048 轨迹，末轮输入从约 110 KB 降到 69 KB，保留了全部历史轮次。',
    limit:'这是同一轨迹上的上下文修复。输入长度的变化不能直接换算为模型能力提升。',
    row:['串行工具对话','持久 Python 程序','减少规则与回执的重复']
  },
  {
    id:'v4', name:'v4', family:'AMP1', title:'把程序执行纳入工具对话',
    about:'模型可调用 python 执行代码，或调用 finish 提交结束请求。下一轮能读到先前的工具调用和运行反馈。',
    change:'使用结构化工具接口，保留工具对话，接近上下文预算时分阶段裁剪。超时后尝试恢复解释器。',
    example:'推箱子时，模型先用 Python 从画面建立地图。下一轮看到定位偏差，可以修订对象，再运行之前定义的寻路函数。',
    limit:'模型思考和执行程序仍是串行的。实时任务中，编程耗时也会消耗游戏时间。',
    row:['串行工具对话','持久 Python 程序','结构化工具与超时恢复']
  },
  {
    id:'v3', name:'v3', family:'Python Harness', title:'让视觉程序用上科学计算库',
    about:'保持 v2 的观测和执行循环，扩展 Python 沙箱。模型可以直接用常见数值库、图像库和图算法编写工具。',
    change:'沙箱预装 NumPy、Pillow、SciPy 和 NetworkX。支持按指定版本安装额外依赖，记录本局环境。',
    example:'处理棋盘时，将截图转为数组，按颜色分出格子，再把索引画回图片交给模型检查。',
    limit:'基础环境只读，另装的包仅在本局生效。运行库本身不提供关卡地图或解法。',
    row:['串行编程','持久 Python 程序','科学计算库与局内依赖']
  },
  {
    id:'v2', name:'v2', family:'Python Harness', title:'看见程序处理过的画面',
    about:'模型既能拿到游戏原图，也能把程序画出的标记、裁剪图和地图送回下一轮。',
    change:'增加 image、show 和工作记忆接口，带回最近三轮程序及结果。模型可以记录预测，再拿下一帧核对。',
    example:'推箱子时，模型可以把它识别的箱子和目标圈出来，再检查预测中的箱子是否被推到了预期位置。',
    limit:'重复画面只触发提示。是否陷入死局、预测是否正确，都需要模型继续判断。',
    row:['串行编程','持久 Python 程序','衍生图、近期代码与预测核对']
  },
  {
    id:'v1', name:'v1', family:'Python Harness', title:'一次决策执行多步操作',
    about:'把模型的主要输出从单个工具动作扩展为一段 Python。变量、导入和函数可以在同一局中延续。',
    change:'隔离的解释器通过游戏 SDK 操作环境。宿主逐条检查动作与预算，返回输出、异常和最新观测。',
    example:'模型写一个沿路径移动的函数，一次提交就能连续按多次方向键。下一轮可以直接复用函数。',
    limit:'解释器只保留局内状态。正式评测使用冻结工作区，不会把这一局写出的代码自动带到下一局。',
    row:['串行编程','持久 Python 程序','函数复用与多步操作']
  }
];

const ports = [
  {
    id:'freefall', name:'Freefall', family:'Freefall · 适配版', title:'边生成，边检查输入',
    about:'模型从截图生成操作命令。适配器按流读取，交给安全门检查允许的按键和动作，再交由游戏执行。',
    change:'保留 Brain、SafetyGate 和 StructuredDecider。适配层把动作转成 GameBench 输入，并将观察结果送回模型。',
    example:'推箱子时模型可以连续输出方向指令。每条指令都要单独通过检查，下一次观察再确认位置。',
    limit:'确认规则只适用于隔离游戏允许的输入。完成检查也占调用预算。',
    row:['流式命令','通过检查的模型指令','逐条检查输入与完成请求']
  },
  {
    id:'pure', name:'Pure GUI', family:'GameStation', title:'直接从截图选择动作',
    about:'每轮把当前画面和近期截图历史交给视觉语言模型，由它选择一项游戏操作。',
    change:'模型直接使用游戏工具。适配器按本题开放的动作表检查参数，并将动作绑定到发起决策的画面。',
    example:'看到骰子后，模型数出点数，选择对应数字键。下一次决策再读取新画面。',
    limit:'一次决策只选择一个工具。连续目标需要多次请求。',
    row:['逐轮图像决策','GUI 工具','自动带入截图历史']
  },
  {
    id:'vista', name:'VISTA GUI', family:'GameStation', title:'主动查图，再决定如何操作',
    about:'模型可以选择执行游戏动作，也可以先调用独立的 VISTA 进程检查视觉细节和管理记忆。',
    change:'在 GUI 动作之外增加感知和记忆工具。工具结果进入下一轮决策，查图本身不产生游戏输入。',
    example:'面对密集棋盘，模型可以先检查目标区域，再根据工具返回的像素信息决定点击位置。',
    limit:'主动查图会占用请求额度。实时任务中的目标可能在检查期间移动。',
    row:['逐轮选择工具','GUI 工具','主动检查图像与记忆']
  },
  {
    id:'direct', name:'Direct', family:'Coding4Games', title:'把文本指令映射成游戏操作',
    about:'直接给模型公开画面和允许的命令格式。模型生成动作文本，适配器解析后提交给游戏。',
    change:'保留上游 Direct 的决策循环，按任务接入 GameBench 的动作词表，并校验指令来源。',
    example:'模型观察目标位置，给出一条点击指令。适配器将其转换为宿主接受的坐标和设备操作。',
    limit:'响应速度专项采用单次决策一条命令，执行下一步时必须使用更新后的帧。',
    row:['文本动作决策','动作解析器','RC3 逐帧限制为单条动作']
  },
  {
    id:'vicor', name:'ViCoR', family:'ViCoR · Full', title:'由主模型登记快速反应规则',
    about:'主模型通过 VISTA 循环规划，也可登记反应规则。规则触发时，快速分支能在主模型仍在推理时提交动作。',
    change:'主路和反应分支共享动作仲裁。快速操作改变了环境后，宿主需要检查尚未执行的主路决策是否仍有效。',
    example:'主模型可以先指定需要关注的视觉变化。满足触发条件时，快速模型根据画面选择具体动作。',
    limit:'这里展示 Full 模式。Pure-VLM 对照关闭规则和快速推理，只保留主模型路径。',
    row:['主模型与规则触发的快路','主路或反应分支','按条件响应视觉变化']
  }
];

const colors = {
  game:['#e8eff5','#4a657a','#213b51'], fast:['#dcf5ec','#087f70','#075e54'],
  slow:['#e1ecfa','#376cb0','#234f88'], code:['#fff0d2','#c47b17','#884e06']
};
const legends = {game:'游戏与反馈', fast:'快速决策', slow:'慢速思考', code:'局内程序'};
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
  const lines=label.split('|'), shift=symbol?14:0;
  const top=y+h/2-(lines.length-1)*10;
  return box(x,y,w,h,white?'#fff':fill,stroke)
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
function duplex(hybrid){
  const top=hybrid?'当前帧与前一变化帧':'当前游戏画面';
  return node(64,18,296,53,'实时游戏环境','game','game')
    +node(470,18,296,53,top,'game','eye')
    +arrow('M360 44H468')+label(415,35,'观察')
    +arrow('M618 71V96H212V119')+arrow('M618 96V119')
    +panel(64,121,296,272,'fast','System 1 · 快速 Agent','fast')
    +panel(470,121,296,272,'slow','System 2 · 慢速 Agent','slow')
    +node(84,169,256,58,'Qwen3.8 Flash|Thinking OFF','fast','',true)
    +node(84,254,256,46,hybrid?'流式读取首条完整动作':'等待完整 JSON 回复','fast','',true)
    +node(84,327,256,46,hybrid?'中断与过期动作检查':'检查动作与源帧','fast','',true)
    +arrow('M212 227V252','fast')+arrow('M212 300V325','fast')
    +node(490,169,242,58,'Qwen3.8 Flash|Thinking ON','slow','',true)
    +node(490,254,242,46,hybrid?'持久 Python 解释器':'生成独立 Python 模块','slow','',true)
    +node(490,327,242,46,hybrid?'工具历史与执行反馈':'保留、替换或撤下模块','slow','',true)
    +arrow('M611 227V252','slow')+arrow('M611 300V325','slow')
    +(hybrid ? arrow('M732 350H749V198H734','slow',true)
       +arrow('M490 188H342','slow')+label(415,178,'策略指导','slow') : '')
    +node(470,419,296,52,'CV 与控制程序','code','code')
    +arrow(hybrid?'M490 277H456V406H618V417':'M618 373V417','slow')
    +arrow('M766 44H789V444H768','game')+label(779,406,'新帧')
    +arrow('M470 445H411V218H342','code')+label(413,254,'视觉提示','code')
    +node(64,494,296,54,'统一动作仲裁器','game','send')
    +node(470,494,296,54,'近期轨迹与回执','game','memory')
    +arrow('M212 373V492','fast')+label(212,435,'候选动作','fast')
    +arrow('M618 471V483H320V492','code')+label(412,472,'直接控制','code')
    +arrow('M360 521H468')+label(415,511,'记录')
    +arrow('M64 521H26V44H62')+label(29,285,'执行')
    +arrow('M766 521H817V96H620','game',true)+label(711,88,'两路共享历史');
}

// Single-loop diagrams have the same reading order, with version-specific branches.
const flows = {
  fast:['实时游戏环境','当前帧与前一变化帧','快路输入','最近三条动作','Qwen3.8 Flash|Thinking OFF','流式输出 JSON','动作检查','读取首条完整指令','检查帧与中断状态','提交合法动作','动态题可主动刷新','旧请求失去操作权'],
  v41:['游戏环境','当前画面与任务','上下文整理','读取历史工具对话','清除重复规则和回执','按预算分阶段裁剪','工具会话','模型选择工具','持久 Python 执行','SDK 提交动作','保留当前任务规则','输出与图片回到历史'],
  v4:['游戏环境','任务卡与画面','工具对话','模型读取历史与预算','选择 python 或 finish','结构化参数检查','程序执行','持久 Python 解释器','SDK 调用与动作检查','执行并记录结果','可提交结束请求','异常与图像回到对话'],
  v3:['游戏环境','截图与近期记录','模型编程','读取任务与运行库','编写 Python 程序','按需指定依赖版本','科学计算环境','隔离的 Python 解释器','图像处理与计算','SDK 提交动作','局内可安装依赖','返回计算结果与图像'],
  v2:['游戏环境','原图与衍生图','模型工作记忆','读取近期代码与结果','记录地图、计划与预测','编写下一段程序','图像与操作','读取图像 · image','标注并展示 · show','SDK 执行与重新观察','保留最近三轮','返回新画面，核对预测'],
  v1:['游戏环境','任务与截图','模型决策','理解目标与操作说明','编写 Python 代码','提交本轮程序','持久解释器','复用局内变量与函数','一次调用多步 SDK','逐条检查与执行','局内复用代码','返回执行输出与异常'],
  freefall:['游戏环境','当前截图与反馈','Freefall Brain','读取目标与界面','模型流式生成命令','解析操作指令','SafetyGate','检查输入权限','确认允许的游戏操作','适配器发出设备输入','逐条审查','观察结果返回模型'],
  pure:['游戏环境','当前画面与工具表','Pure GUI','回填近期截图历史','视觉模型选择工具','生成一条操作','输入适配','校验工具参数','绑定决策源帧','发出游戏输入','单步决策','下一轮重新观察'],
  vista:['游戏环境','当前画面与工具表','VISTA GUI','读取画面及记忆','模型选择一项工具','提交 GUI 指令','输入适配','校验操作参数','绑定决策源帧','发出游戏输入','可先查图或读写记忆','执行后重新观察'],
  direct:['游戏环境','公开画面与命令表','Direct 模型','读取任务与控制说明','选择操作','输出文本命令','命令解析','识别指令和参数','核对当前帧与动作限制','提交单条操作','单次一条命令','输入后重新获取画面']
};
function loop(id){
  const [game,obs,left,a,b,c,right,d,e,f,side,back]=flows[id];
  const program=id.startsWith('v') && id!=='vista';
  const l=program?'slow':'fast',r=program?'code':'game';
  const lane=(x,t,title,items,symbol)=>panel(x,125,302,302,t,title,symbol)
    +items.map((v,i)=>node(x+18,184+i*89,266,54,v,t,'',true)).join('')
    +arrow('M'+(x+151)+' 238v33',t)+arrow('M'+(x+151)+' 327v33',t);
  return node(78,24,300,56,game,'game','game')+node(462,24,300,56,obs,'game','eye')
    +arrow('M378 52H460')+arrow('M612 80V102H228V123')
    +lane(77,l,left,[a,b,c],l)+lane(461,r,right,[d,e,f],program?'code':'send')
    +arrow('M361 389H419V211H477',l)+label(419,298,'提交',l)
    +arrow('M612 416V509H32V52H76')+label(31,277,'执行')
    +label(325,514,back)+label(612,467,side,r)
    +(id==='vista' ? node(78,449,300,42,'VISTA · 查图与记忆','slow','memory')
      +arrow('M95 300H61V470H76','slow')+arrow('M378 470H400V169H228V182','slow',true) : '');
}
function vicor(){
  return node(70,20,292,54,'实时游戏环境','game','game')
    +node(478,20,292,54,'画面与公开状态','game','eye')
    +arrow('M362 47H476')+arrow('M624 74V100H216V126')+arrow('M624 100V126')
    +panel(70,128,292,272,'slow','VISTA 主路','slow')
    +panel(478,128,292,272,'fast','快速反应分支','fast')
    +node(90,184,252,60,'主模型观察与决策','slow','',true)
    +node(90,309,252,60,'主路动作','slow','',true)
    +arrow('M216 244V307','slow')
    +node(498,184,252,60,'检查已登记的规则','fast','',true)
    +node(498,309,252,60,'快速模型选择动作','fast','',true)
    +arrow('M624 244V307','fast')+label(624,282,'规则触发','fast')
    +arrow('M342 214H496','slow')+label(420,203,'登记规则','slow')
    +node(263,456,314,65,'动作仲裁器|检查介入与过期决策','game','send')
    +arrow('M216 369V427H328V454','slow')+arrow('M624 369V427H512V454','fast')
    +arrow('M263 489H31V47H68')+label(148,479,'提交有效输入');
}
const entries=[...home,...ports];
const find=id=>entries.find(item=>item.id===id);
const el=id=>document.getElementById(id);
const title=item=>item.id==='freefall'?item.family:item.family+' '+item.name;
function figure(item){
  const paths=Object.entries(colors).map(([key,c])=>
    `<marker id="arr-${key}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${c[1]}"/></marker>`).join('');
  const body=item.id==='vicor'?vicor():flows[item.id]?loop(item.id):duplex(item.id==='hybrid');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 570" width="840" height="570" role="img" aria-label="${title(item)} 架构图" font-family="system-ui, PingFang SC, Microsoft YaHei, sans-serif">
    <title>${title(item)}</title><desc>${item.about} ${item.change}</desc>
    <defs>${paths}<pattern id="dot" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1" fill="#dce6ed"/></pattern></defs>
    <rect width="840" height="570" fill="#f7fafc"/><rect width="840" height="570" fill="url(#dot)"/>
    ${body}</svg>`;
}
function keyFor(item){
  if(item.id==='vicor') return {slow:'主路',fast:'快速反应',game:'游戏与仲裁'};
  if(!flows[item.id]) return legends;
  if(item.id==='vista') return {fast:'模型决策',slow:'感知与记忆',game:'游戏与输入'};
  if(home.includes(item) && item.id!=='fast') return {slow:'模型与上下文',code:'程序执行',game:'游戏与反馈'};
  return {fast:'模型决策',game:'游戏与输入'};
}
function render(){
  const item=find(location.hash.slice(1)) || home[0];
  const own=home.includes(item), group=own?home:ports;
  const active=x=>item===x?' aria-current="page"':'';
  document.title=title(item)+' · Harness 版本 · GameBench';
  document.querySelectorAll('.switch a').forEach((link,i)=>{
    if(i===Number(!own)) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  const wasFocused=el('versions').contains(document.activeElement);
  el('versions').innerHTML=group.map(x=>`<a href="#${x.id}"${active(x)}>${x.name}</a>`).join('');
  if(wasFocused) el('versions').querySelector('[aria-current]').focus({preventScroll:true});
  el('caption').textContent=title(item);
  el('diagram').innerHTML=figure(item);
  el('legend').innerHTML=Object.entries(keyFor(item)).map(([key,value])=>
    `<span><i style="background:${colors[key][0]}"></i>${value}</span>`).join('');
  el('guide').innerHTML=`<small>${own?'自研版本':'移植对照'}　/　${item.name}</small>
    <h2>${item.title}</h2><p>${item.about}</p>
    <div style="--accent:#86e4c1"><h3>${own?'设计变化':'接入方式'}</h3><p>${item.change}</p></div>
    <div style="--accent:#88bfff"><h3>${item.id==='hybrid'?'实测片段 · 游鱼点击':'运行示例'}</h3><p>${item.example}</p></div>
    <div style="--accent:#f4c67d"><h3>适用边界</h3><p>${item.limit}</p></div>`;
  el('matrix').innerHTML=group.map(x=>`<tr class="${x===item?'current':''}"><td><a href="#${x.id}"${active(x)}>${x.name}</a></td>${x.row.map(v=>'<td>'+v+'</td>').join('')}</tr>`).join('');
  el('scope').textContent=own?'v1 至 v3 是早期 Python Harness。v4 起对齐 AMP1，版本号沿用 GameBench 内部命名。v5.1 Fast 与 Hybrid 为同版的两种配置。':'图中展示 GameBench 的适配方式，各项目独立演进。响应速度专项沿用 RC3 实时时钟和动作预算。';
  if(document.querySelector('dialog').open) document.querySelector('dialog').close();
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
  const url=URL.createObjectURL(new Blob([figure(item)],{type:'image/svg+xml;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='GameBench-'+(home.includes(item)?item.family.replace(' ','-')+'-':'')+item.name.replaceAll(' ','-')+'.svg';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
};
el('matrix').onclick=event=>{
  if(event.target.closest('a') && !event.ctrlKey && !event.metaKey) document.querySelector('main').scrollIntoView();
};
window.addEventListener('hashchange',render);
render();
