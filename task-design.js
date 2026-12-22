window.taskDesign = {
 "version": "structure-1",
 "catalog": "gamebench-native-v4.0.1",
 "types": {
  "Level": "关卡",
  "Match": "对局",
  "Mission": "任务链",
  "Skill": "专项技能"
 },
 "dimensions": [
  "视觉空间",
  "非视觉感知",
  "语言与情境",
  "学习与记忆",
  "推理与规划",
  "知识应用",
  "动作控制",
  "响应速度"
 ],
 "games": {
  "汉诺塔": {
   "primary": "Level",
   "plan": "三盘归位 → 四盘归位 → 加入移盘方向约束",
   "source": "游戏",
   "gid": "hanoi"
  },
  "关灯谜题": {
   "primary": "Level",
   "plan": "小棋盘 → 大棋盘 → 改变开关联动规则",
   "source": "游戏",
   "gid": "lights-out"
  },
  "扫雷": {
   "primary": "Match",
   "plan": "固定开局方式，逐档提高布雷密度，每局揭开所有安全格",
   "source": "游戏",
   "gid": "minesweeper"
  },
  "Wordle": {
   "primary": "Match",
   "plan": "每局六猜，按词频与重复字母控制难度，分类列词另归 Skill",
   "source": "游戏",
   "gid": "wordle"
  },
  "Freedoom": {
   "primary": "Level",
   "plan": "从指定地图入口到出口，需红钥匙时核对拾取与开门事件",
   "source": "游戏",
   "gid": "freedoom"
  },
  "Astray": {
   "primary": "Level",
   "plan": "抵达迷宫出口后换图，逐步增加岔路和惯性控制要求",
   "source": "游戏",
   "gid": "gw-astray"
  },
  "俄罗斯方块": {
   "primary": "Match",
   "plan": "固定局长与胜负条件再提升落速，当前只截取得分里程碑",
   "source": "游戏",
   "gid": "gw-tetris"
  },
  "Helltaker": {
   "primary": "Level",
   "plan": "从第一章解谜到后续章节，指定格停步仅练习定位",
   "source": "游戏",
   "gid": "helltaker"
  },
  "数字华容道": {
   "primary": "Level",
   "plan": "从短解到长解，按布局复原，键位迁移单列技能",
   "source": "游戏",
   "gid": "sliding-puzzle"
  },
  "推箱子": {
   "primary": "Level",
   "plan": "按原版地图逐关入库，另用最短解与死锁数量检验难度",
   "source": "游戏",
   "gid": "sokoban"
  },
  "Teeworlds": {
   "primary": "Match",
   "plan": "短局对战逐档换对手，长局可拆成补给与交战分支",
   "source": "游戏",
   "gid": "teeworlds"
  },
  "Xonotic": {
   "primary": "Match",
   "plan": "固定地图和胜利条件，逐档提高对手难度",
   "source": "游戏",
   "gid": "xonotic"
  },
  "DDNet": {
   "primary": "Level",
   "plan": "从教学图完赛到后续地图，以完整计时为准",
   "source": "游戏",
   "gid": "ddnet"
  },
  "Hextris": {
   "primary": "Match",
   "plan": "先定单局胜负规则，再逐档提高节奏，当前只有得分目标",
   "source": "游戏",
   "gid": "gw-hextris"
  },
  "Hedgewars": {
   "primary": "Match",
   "plan": "以固定队伍完成对局，长局可拆为救援与清场",
   "source": "游戏",
   "gid": "hedgewars"
  },
  "HoloCure": {
   "primary": "Level",
   "plan": "以关卡结算为终点，长局另设升级与首领里程碑",
   "source": "游戏",
   "gid": "holocure"
  },
  "Neverball": {
   "primary": "Level",
   "plan": "从 Easy 01 到 25，按每张图的金币门槛和时限进入终点",
   "source": "游戏",
   "gid": "neverball"
  },
  "Slime Rancher Demo": {
   "primary": "Mission",
   "plan": "核实试玩范围后，从捕获分支到养殖或交易",
   "source": "游戏",
   "gid": "slime"
  },
  "SuperTux": {
   "primary": "Level",
   "plan": "改从原关起点出发，核验终点与下一关解锁",
   "source": "游戏",
   "gid": "supertux"
  },
  "SuperTuxKart": {
   "primary": "Level",
   "plan": "逐条赛道完赛，限时挑战保留为同赛道变体",
   "source": "游戏",
   "gid": "supertuxkart"
  },
  "TrackMania Nations Forever": {
   "primary": "Level",
   "plan": "从 A01 完赛到后续赛道，用奖牌做同图挑战",
   "source": "游戏",
   "gid": "tmnf"
  },
  "0 A.D.": {
   "primary": "Mission",
   "plan": "建立经济后分选资源供给或混合编队，长对局拆分验收",
   "source": "游戏",
   "gid": "0ad"
  },
  "Factorio Demo": {
   "primary": "Mission",
   "plan": "取得材料后分别走冶炼和供能路线",
   "source": "游戏",
   "gid": "factorio"
  },
  "Mineclonia": {
   "primary": "Mission",
   "plan": "采集橡木后分为制作与定向交付，按父节点快照复位",
   "source": "游戏",
   "gid": "mineclonia"
  },
  "OpenTTD": {
   "primary": "Mission",
   "plan": "建站后分为首次交付和预算控制，核对同一线路",
   "source": "游戏",
   "gid": "openttd"
  },
  "2048": {
   "primary": "Match",
   "plan": "完整局以目标方块为胜利，当前以低阶合成和局面约束为里程碑",
   "source": "游戏",
   "gid": "2048"
  },
  "Clicker Heroes": {
   "primary": "Mission",
   "plan": "积累现金后分为投资和保留流动性两条路线",
   "source": "游戏",
   "gid": "clickerheroes"
  },
  "Endless Sky": {
   "primary": "Mission",
   "plan": "采购补给后按载重和现金约束选择货运分支",
   "source": "游戏",
   "gid": "endlesssky"
  },
  "韦诺之战": {
   "primary": "Mission",
   "plan": "招募后在同一战局中分为驻防与护送",
   "source": "游戏",
   "gid": "wesnoth"
  },
  "Emoji Match": {
   "primary": "Match",
   "plan": "完整轮组结算后提高干扰强度，现有题仅覆盖首轮",
   "source": "游戏",
   "gid": "emoji-match"
  },
  "Two Hands": {
   "primary": "Level",
   "plan": "从基础双锁到距离与高度变化，提交计划仅证明游戏结果",
   "source": "游戏",
   "gid": "two-hands"
  },
  "万象归形": {
   "primary": "Level",
   "plan": "完成整幅拼图后换布局，悬停与绕障归入技能",
   "source": "游戏",
   "gid": "xr-wanxiang"
  },
  "密室逃脱": {
   "primary": "Level",
   "plan": "从房间入口到脱出，独立移动路线归入技能",
   "source": "游戏",
   "gid": "xr-escape"
  },
  "拾径": {
   "primary": "Level",
   "plan": "在限步内到达终点，单独瞄准与复腕归入技能",
   "source": "游戏",
   "gid": "xr-wordloom"
  },
  "Ape Climb VR": {
   "primary": "Level",
   "plan": "从起点攀至终点，起撑与控高独立练习",
   "source": "游戏",
   "gid": "xr-ape"
  },
  "QuestBox": {
   "primary": "Skill",
   "plan": "并列检查命中、双手协调和选择性反应，不要求按顺序完成",
   "source": "游戏",
   "gid": "xr-questbox"
  },
  "码头收银": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "词义驿站": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "木工台": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "仓库交班": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "分拣线": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "星港暗号": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "补给清单": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "通关回执": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "营地对话": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "航向纠偏": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "声呐值班": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "节拍工坊（代理）": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "虚拟气味配对（代理）": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "惯性停球": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "振动节奏": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "遮手对位": {
   "primary": "Skill",
   "source": "专项环境",
   "plan": "固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类"
  },
  "Factorio 规则练习": {
   "primary": "Mission",
   "source": "规则练习",
   "plan": "按配方、预算或路径建立分支。独立仿真不继承原游戏进度"
  },
  "Mineclonia 规则练习": {
   "primary": "Mission",
   "source": "规则练习",
   "plan": "按配方、预算或路径建立分支。独立仿真不继承原游戏进度"
  },
  "OpenTTD 规则练习": {
   "primary": "Mission",
   "source": "规则练习",
   "plan": "按配方、预算或路径建立分支。独立仿真不继承原游戏进度"
  },
  "Endless Sky 规则练习": {
   "primary": "Mission",
   "source": "规则练习",
   "plan": "按配方、预算或路径建立分支。独立仿真不继承原游戏进度"
  },
  "韦诺之战 规则练习": {
   "primary": "Mission",
   "source": "规则练习",
   "plan": "按配方、预算或路径建立分支。独立仿真不继承原游戏进度"
  }
 },
 "tasks": {
  "hanoi-3-disks": {
   "game": "汉诺塔",
   "title": "三盘归位",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "内置完整局",
   "legacy": "hanoi-3-disks",
   "note": ""
  },
  "hanoi-4-disks": {
   "game": "汉诺塔",
   "title": "四盘归位",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "内置完整局",
   "legacy": "hanoi-4-disks",
   "note": ""
  },
  "lights-out-3x3-0001": {
   "game": "关灯谜题",
   "title": "3×3 全灭",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "内置完整局",
   "legacy": "lights-out-3x3-0001",
   "note": ""
  },
  "lights-out-5x5-0001": {
   "game": "关灯谜题",
   "title": "5×5 全灭",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "内置完整局",
   "legacy": "lights-out-5x5-0001",
   "note": ""
  },
  "minesweeper-beginner-0001": {
   "game": "扫雷",
   "title": "初级安全格",
   "kind": "Match",
   "ability": "推理与规划",
   "track": "内置完整局",
   "legacy": "minesweeper-beginner-0001",
   "note": ""
  },
  "wordle-answer-0001": {
   "game": "Wordle",
   "title": "六猜英文词",
   "kind": "Match",
   "ability": "语言与情境",
   "track": "内置完整局",
   "legacy": "wordle-answer-0001",
   "note": ""
  },
  "freedoom_exit_room": {
   "game": "Freedoom",
   "title": "出口开关",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "暂缓计分",
   "legacy": "freedoom_exit_room",
   "note": "地图统计无法证明完整操作链。暂缓计分。"
  },
  "gw-astray-level-1": {
   "game": "Astray",
   "title": "惯性迷宫",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "原生通关",
   "legacy": "gw-astray-level-1",
   "note": ""
  },
  "gw-tetris-seed42-score-100": {
   "game": "俄罗斯方块",
   "title": "种子 42 · 100 分",
   "kind": "Mission",
   "ability": "视觉空间",
   "track": "局部目标",
   "legacy": "gw-tetris-seed42-score-100",
   "note": ""
  },
  "gw-tetris-seed42-score-200": {
   "game": "俄罗斯方块",
   "title": "种子 42 · 200 分",
   "kind": "Mission",
   "ability": "视觉空间",
   "track": "局部目标",
   "legacy": "gw-tetris-seed42-score-200",
   "note": ""
  },
  "helltaker_chapter1_passage": {
   "game": "Helltaker",
   "title": "第一章石阵",
   "kind": "Skill",
   "ability": "视觉空间",
   "track": "暂缓计分",
   "legacy": "helltaker_chapter1_passage",
   "note": "像素代理需独立排查误报和漏报。暂缓计分。"
  },
  "sliding-puzzle-3x3-0001": {
   "game": "数字华容道",
   "title": "3×3 复原",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "内置完整局",
   "legacy": "sliding-puzzle-3x3-0001",
   "note": ""
  },
  "sliding-puzzle-4x4-0001": {
   "game": "数字华容道",
   "title": "4×4 复原",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "内置完整局",
   "legacy": "sliding-puzzle-4x4-0001",
   "note": ""
  },
  "sokoban-lmgame-level-1": {
   "game": "推箱子",
   "title": "第 1 关",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "内置完整局",
   "legacy": "sokoban-lmgame-level-1",
   "note": ""
  },
  "sokoban-lmgame-level-2": {
   "game": "推箱子",
   "title": "第 2 关",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "内置完整局",
   "legacy": "sokoban-lmgame-level-2",
   "note": ""
  },
  "sokoban-lmgame-level-3": {
   "game": "推箱子",
   "title": "第 3 关",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "内置完整局",
   "legacy": "sokoban-lmgame-level-3",
   "note": ""
  },
  "sokoban-lmgame-level-4": {
   "game": "推箱子",
   "title": "第 4 关",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "内置完整局",
   "legacy": "sokoban-lmgame-level-4",
   "note": ""
  },
  "sokoban-lmgame-level-5": {
   "game": "推箱子",
   "title": "第 5 关",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "内置完整局",
   "legacy": "sokoban-lmgame-level-5",
   "note": ""
  },
  "sokoban-lmgame-level-6": {
   "game": "推箱子",
   "title": "第 6 关",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "内置完整局",
   "legacy": "sokoban-lmgame-level-6",
   "note": ""
  },
  "teeworlds_dm1_armor": {
   "game": "Teeworlds",
   "title": "拾取护甲",
   "kind": "Skill",
   "ability": "视觉空间",
   "track": "局部目标",
   "legacy": "teeworlds_dm1_armor",
   "note": ""
  },
  "xonotic_stormkeep_armor": {
   "game": "Xonotic",
   "title": "护甲达到 15",
   "kind": "Skill",
   "ability": "视觉空间",
   "track": "局部目标",
   "legacy": "xonotic_stormkeep_armor",
   "note": ""
  },
  "xonotic_stormkeep_vortex": {
   "game": "Xonotic",
   "title": "西侧拾取 Vortex",
   "kind": "Skill",
   "ability": "视觉空间",
   "track": "局部目标",
   "legacy": "xonotic_stormkeep_vortex",
   "note": ""
  },
  "ddnet_tutorial_descent": {
   "game": "DDNet",
   "title": "下落至平台",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "局部目标",
   "legacy": "ddnet_tutorial_descent",
   "note": ""
  },
  "ddnet_tutorial_switchback": {
   "game": "DDNet",
   "title": "折返下两层",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "局部目标",
   "legacy": "ddnet_tutorial_switchback",
   "note": ""
  },
  "gw-hextris-level-1-score-100": {
   "game": "Hextris",
   "title": "同色消除 100 分",
   "kind": "Mission",
   "ability": "视觉空间",
   "track": "局部目标",
   "legacy": "gw-hextris-level-1-score-100",
   "note": ""
  },
  "hedgewars_crossfire": {
   "game": "Hedgewars",
   "title": "双向射靶",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "局部目标",
   "legacy": "hedgewars_crossfire",
   "note": ""
  },
  "hedgewars_field_medic": {
   "game": "Hedgewars",
   "title": "双侧医疗箱",
   "kind": "Mission",
   "ability": "动作控制",
   "track": "局部目标",
   "legacy": "hedgewars_field_medic",
   "note": ""
  },
  "holocure_plains_xp": {
   "game": "HoloCure",
   "title": "经验与生命双阈值",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "暂缓计分",
   "legacy": "holocure_plains_xp",
   "note": "像素代理需独立排查误报和漏报。暂缓计分。"
  },
  "neverball_v4_easy": {
   "game": "Neverball",
   "title": "Easy 01 · easy",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原生通关",
   "legacy": "neverball_easy_goal",
   "note": "历史版固定检查 10 枚，旧记录未换算为新版成绩。"
  },
  "neverball_v4_peasy": {
   "game": "Neverball",
   "title": "Easy 02 · peasy",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原生通关",
   "legacy": "neverball_peasy_goal",
   "note": "历史版固定检查 10 枚，旧记录未换算为新版成绩。"
  },
  "slime_ranch_movement": {
   "game": "Slime Rancher Demo",
   "title": "移动教学",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "暂缓计分",
   "legacy": "slime_ranch_movement",
   "note": "像素代理需独立排查误报和漏报。暂缓计分。"
  },
  "supertux_welcome_finish": {
   "game": "SuperTux",
   "title": "末段到终点",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "局部目标",
   "legacy": "supertux_welcome_finish",
   "note": ""
  },
  "supertux_welcome_second_sign": {
   "game": "SuperTux",
   "title": "越过第二路牌",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "局部目标",
   "legacy": "supertux_welcome_second_sign",
   "note": ""
  },
  "stk-lighthouse-180s": {
   "game": "SuperTuxKart",
   "title": "灯塔一圈 ≤180 秒",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原生通关",
   "legacy": "stk-lighthouse-180s",
   "note": ""
  },
  "stk-lighthouse-finish": {
   "game": "SuperTuxKart",
   "title": "灯塔完成一圈",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原生通关",
   "legacy": "stk-lighthouse-finish",
   "note": ""
  },
  "tmnf_a01_100m": {
   "game": "TrackMania Nations Forever",
   "title": "A01 行驶 100 米",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "暂缓计分",
   "legacy": "tmnf_a01_100m",
   "note": "像素代理需独立排查误报和漏报。暂缓计分。"
  },
  "0ad_citizens": {
   "game": "0 A.D.",
   "title": "训练两名平民",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "局部目标",
   "legacy": "0ad_citizens",
   "note": ""
  },
  "0ad_mixed_patrol": {
   "game": "0 A.D.",
   "title": "矛兵与投石兵",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "局部目标",
   "legacy": "0ad_mixed_patrol",
   "note": ""
  },
  "factorio_escape_pod": {
   "game": "Factorio Demo",
   "title": "逃生舱取齿轮",
   "kind": "Mission",
   "ability": "视觉空间",
   "track": "局部目标",
   "legacy": "factorio_escape_pod",
   "note": ""
  },
  "factorio_furnace_supplies": {
   "game": "Factorio Demo",
   "title": "采集石矿与煤",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "局部目标",
   "legacy": "factorio_furnace_supplies",
   "note": ""
  },
  "freedoom_red_key_exit": {
   "game": "Freedoom",
   "title": "红钥匙开门",
   "kind": "Mission",
   "ability": "推理与规划",
   "track": "暂缓计分",
   "legacy": "freedoom_red_key_exit",
   "note": "地图统计无法证明完整操作链。暂缓计分。"
  },
  "mineclonia_collect_oak": {
   "game": "Mineclonia",
   "title": "采集橡木",
   "kind": "Mission",
   "ability": "动作控制",
   "track": "局部目标",
   "legacy": "mineclonia_collect_oak",
   "note": ""
  },
  "mineclonia_craft_oak_planks": {
   "game": "Mineclonia",
   "title": "四块橡木板",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "局部目标",
   "legacy": "mineclonia_craft_oak_planks",
   "note": ""
  },
  "openttd_first_delivery": {
   "game": "OpenTTD",
   "title": "首次货运交付",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "局部目标",
   "legacy": "openttd_first_delivery",
   "note": ""
  },
  "openttd_first_rail_station": {
   "game": "OpenTTD",
   "title": "首座火车站",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "局部目标",
   "legacy": "openttd_first_rail_station",
   "note": ""
  },
  "teeworlds_dm1_armor_shotgun": {
   "game": "Teeworlds",
   "title": "先护甲再霰弹枪",
   "kind": "Mission",
   "ability": "视觉空间",
   "track": "局部目标",
   "legacy": "teeworlds_dm1_armor_shotgun",
   "note": ""
  },
  "2048-target-128": {
   "game": "2048",
   "title": "合成 128",
   "kind": "Mission",
   "ability": "推理与规划",
   "track": "局部目标",
   "legacy": "2048-target-128",
   "note": ""
  },
  "2048-target-256": {
   "game": "2048",
   "title": "合成 256",
   "kind": "Mission",
   "ability": "推理与规划",
   "track": "局部目标",
   "legacy": "2048-target-256",
   "note": ""
  },
  "2048-target-512": {
   "game": "2048",
   "title": "合成 512",
   "kind": "Mission",
   "ability": "推理与规划",
   "track": "局部目标",
   "legacy": "2048-target-512",
   "note": ""
  },
  "clickerheroes_cash_reserve": {
   "game": "Clicker Heroes",
   "title": "现金储备",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "局部目标",
   "legacy": "clickerheroes_cash_reserve",
   "note": ""
  },
  "clickerheroes_early_investment": {
   "game": "Clicker Heroes",
   "title": "早期投资",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "局部目标",
   "legacy": "clickerheroes_early_investment",
   "note": ""
  },
  "endlesssky_medical_freight": {
   "game": "Endless Sky",
   "title": "满舱医疗货运",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "局部目标",
   "legacy": "endlesssky_medical_freight",
   "note": ""
  },
  "endlesssky_supply_reserve": {
   "game": "Endless Sky",
   "title": "补给与现金预留",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "局部目标",
   "legacy": "endlesssky_supply_reserve",
   "note": ""
  },
  "wesnoth_recruit_patrol": {
   "game": "韦诺之战",
   "title": "招募巡逻队",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "局部目标",
   "legacy": "wesnoth_recruit_patrol",
   "note": ""
  },
  "wesnoth_two_villages": {
   "game": "韦诺之战",
   "title": "双村驻防",
   "kind": "Mission",
   "ability": "视觉空间",
   "track": "局部目标",
   "legacy": "wesnoth_two_villages",
   "note": ""
  },
  "ddnet_tutorial_return_ledge": {
   "game": "DDNet",
   "title": "跳回出生草台",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "局部目标",
   "legacy": "ddnet_tutorial_return_ledge",
   "note": ""
  },
  "sokoban-two-push-depot-v1": {
   "game": "推箱子",
   "title": "双箱两推仓库",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "内置完整局",
   "legacy": "sokoban-two-push-depot-v1",
   "note": ""
  },
  "emoji-match-round1-v1": {
   "game": "Emoji Match",
   "title": "首轮无误选",
   "kind": "Skill",
   "ability": "语言与情境",
   "track": "局部目标",
   "legacy": "emoji-match-round1-v1",
   "note": ""
  },
  "wordle-category-v1": {
   "game": "Wordle",
   "title": "五字母分类列词",
   "kind": "Skill",
   "ability": "学习与记忆",
   "track": "专项诊断",
   "legacy": "wordle-category-v1",
   "note": ""
  },
  "two-hands-easy-locks-v1": {
   "game": "Two Hands",
   "title": "双手遮视开锁",
   "kind": "Level",
   "ability": "不计能力分",
   "track": "原生通关",
   "legacy": "two-hands-easy-locks-v1",
   "note": "计划提交 · 仅计游戏结果"
  },
  "chc-gq": {
   "game": "码头收银",
   "title": "码头收银",
   "kind": "Skill",
   "ability": "知识应用",
   "track": "专项诊断",
   "legacy": "chc-gq",
   "note": ""
  },
  "chc-gc": {
   "game": "词义驿站",
   "title": "词义驿站",
   "kind": "Skill",
   "ability": "语言与情境",
   "track": "专项诊断",
   "legacy": "chc-gc",
   "note": ""
  },
  "chc-gkn": {
   "game": "木工台",
   "title": "木工台",
   "kind": "Skill",
   "ability": "知识应用",
   "track": "专项诊断",
   "legacy": "chc-gkn",
   "note": ""
  },
  "chc-gwm": {
   "game": "仓库交班",
   "title": "仓库交班",
   "kind": "Skill",
   "ability": "学习与记忆",
   "track": "专项诊断",
   "legacy": "chc-gwm",
   "note": ""
  },
  "chc-gs": {
   "game": "分拣线",
   "title": "分拣线",
   "kind": "Skill",
   "ability": "响应速度",
   "track": "专项诊断",
   "legacy": "chc-gs",
   "note": ""
  },
  "chc-gl": {
   "game": "星港暗号",
   "title": "星港暗号",
   "kind": "Skill",
   "ability": "学习与记忆",
   "track": "专项诊断",
   "legacy": "chc-gl",
   "note": ""
  },
  "chc-gr": {
   "game": "补给清单",
   "title": "补给清单",
   "kind": "Skill",
   "ability": "学习与记忆",
   "track": "专项诊断",
   "legacy": "chc-gr",
   "note": ""
  },
  "chc-grw": {
   "game": "通关回执",
   "title": "通关回执",
   "kind": "Skill",
   "ability": "语言与情境",
   "track": "专项诊断",
   "legacy": "chc-grw",
   "note": ""
  },
  "chc-gei": {
   "game": "营地对话",
   "title": "营地对话",
   "kind": "Skill",
   "ability": "语言与情境",
   "track": "专项诊断",
   "legacy": "chc-gei",
   "note": ""
  },
  "chc-gt": {
   "game": "航向纠偏",
   "title": "航向纠偏",
   "kind": "Skill",
   "ability": "响应速度",
   "track": "专项诊断",
   "legacy": "chc-gt",
   "note": ""
  },
  "chc-ga": {
   "game": "声呐值班",
   "title": "声呐值班",
   "kind": "Skill",
   "ability": "不计能力分",
   "track": "专项诊断",
   "legacy": "chc-ga",
   "note": "PCM 音高比较 · 专项分析"
  },
  "chc-gps": {
   "game": "节拍工坊（代理）",
   "title": "节拍工坊（代理）",
   "kind": "Skill",
   "ability": "响应速度",
   "track": "专项诊断",
   "legacy": "chc-gps",
   "note": ""
  },
  "chc-go": {
   "game": "虚拟气味配对（代理）",
   "title": "虚拟气味配对（代理）",
   "kind": "Skill",
   "ability": "不计能力分",
   "track": "专项诊断",
   "legacy": "chc-go",
   "note": "嗅觉未测 · 仅合成向量匹配"
  },
  "chc-gp": {
   "game": "惯性停球",
   "title": "惯性停球",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "专项诊断",
   "legacy": "chc-gp",
   "note": ""
  },
  "xr-gh": {
   "game": "振动节奏",
   "title": "振动节奏",
   "kind": "Skill",
   "ability": "不计能力分",
   "track": "专项诊断",
   "legacy": "xr-gh",
   "note": "模拟振动 · 仅调试"
  },
  "xr-gk": {
   "game": "遮手对位",
   "title": "遮手对位",
   "kind": "Skill",
   "ability": "不计能力分",
   "track": "专项诊断",
   "legacy": "xr-gk",
   "note": "模拟手部位置 · 仅调试"
  },
  "locks-far": {
   "game": "Two Hands",
   "title": "远距双锁",
   "kind": "Level",
   "ability": "不计能力分",
   "track": "原生通关",
   "legacy": "locks-far",
   "note": "计划提交 · 仅计游戏结果"
  },
  "locks-high": {
   "game": "Two Hands",
   "title": "高低双锁",
   "kind": "Level",
   "ability": "不计能力分",
   "track": "原生通关",
   "legacy": "locks-high",
   "note": "计划提交 · 仅计游戏结果"
  },
  "word-clues": {
   "game": "Wordle",
   "title": "近义干扰与语义辨别",
   "kind": "Skill",
   "ability": "语言与情境",
   "track": "专项诊断",
   "legacy": "word-clues",
   "note": ""
  },
  "word-read": {
   "game": "Wordle",
   "title": "条件分拣单",
   "kind": "Skill",
   "ability": "语言与情境",
   "track": "专项诊断",
   "legacy": "word-read",
   "note": ""
  },
  "word-switch": {
   "game": "Wordle",
   "title": "交替分类列词",
   "kind": "Skill",
   "ability": "学习与记忆",
   "track": "专项诊断",
   "legacy": "word-switch",
   "note": ""
  },
  "lights-memory": {
   "game": "关灯谜题",
   "title": "遮板后更新",
   "kind": "Skill",
   "ability": "学习与记忆",
   "track": "专项诊断",
   "legacy": "lights-memory",
   "note": ""
  },
  "lights-sealed": {
   "game": "关灯谜题",
   "title": "封锁开关",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "lights-sealed",
   "note": ""
  },
  "slide-remap": {
   "game": "数字华容道",
   "title": "陌生键位迁移",
   "kind": "Skill",
   "ability": "学习与记忆",
   "track": "专项诊断",
   "legacy": "slide-remap",
   "note": ""
  },
  "slide-depth": {
   "game": "数字华容道",
   "title": "深层复原",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "slide-depth",
   "note": ""
  },
  "hanoi-bridge": {
   "game": "汉诺塔",
   "title": "断桥与分散初态",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "hanoi-bridge",
   "note": ""
  },
  "xr-wanxiang-pilot-v1": {
   "game": "万象归形",
   "title": "南瓜双片",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "原生通关",
   "legacy": "xr-wanxiang-pilot-v1",
   "note": "历史尝试存在 XR 接口异常，不计为模型失败。"
  },
  "xr-escape-pilot-v1": {
   "game": "密室逃脱",
   "title": "档案室脱出",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "原生通关",
   "legacy": "xr-escape-pilot-v1",
   "note": ""
  },
  "xr-wordloom-pilot-v1": {
   "game": "拾径",
   "title": "限步寻路",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "原生通关",
   "legacy": "xr-wordloom-pilot-v1",
   "note": ""
  },
  "xr-ape-pilot-v1": {
   "game": "Ape Climb VR",
   "title": "攀登终点",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原生通关",
   "legacy": "xr-ape-pilot-v1",
   "note": ""
  },
  "xr-questbox-pilot-v1": {
   "game": "QuestBox",
   "title": "有氧拳击",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "局部目标",
   "legacy": "xr-questbox-pilot-v1",
   "note": ""
  },
  "minesweeper-logic-14-pilot-v1": {
   "game": "扫雷",
   "title": "中心开局 · 14 雷",
   "kind": "Match",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "minesweeper-logic-14-pilot-v1",
   "note": ""
  },
  "minesweeper-logic-18-pilot-v1": {
   "game": "扫雷",
   "title": "中心开局 · 18 雷",
   "kind": "Match",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "minesweeper-logic-18-pilot-v1",
   "note": ""
  },
  "sliding-puzzle-depth-16-pilot-v1": {
   "game": "数字华容道",
   "title": "4×4 · 最短 16 步",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "sliding-puzzle-depth-16-pilot-v1",
   "note": ""
  },
  "sliding-puzzle-depth-24-pilot-v1": {
   "game": "数字华容道",
   "title": "4×4 · 最短 24 步",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "sliding-puzzle-depth-24-pilot-v1",
   "note": ""
  },
  "sliding-puzzle-depth-32-pilot-v1": {
   "game": "数字华容道",
   "title": "4×4 · 最短 32 步",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "sliding-puzzle-depth-32-pilot-v1",
   "note": ""
  },
  "lights-out-cross-8-pilot-v1": {
   "game": "关灯谜题",
   "title": "5×5 · 最少 8 次",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "lights-out-cross-8-pilot-v1",
   "note": ""
  },
  "lights-out-cross-11-pilot-v1": {
   "game": "关灯谜题",
   "title": "5×5 · 最少 11 次",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "lights-out-cross-11-pilot-v1",
   "note": ""
  },
  "lights-out-cross-14-pilot-v1": {
   "game": "关灯谜题",
   "title": "5×5 · 最少 14 次",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "lights-out-cross-14-pilot-v1",
   "note": ""
  },
  "v3-tower-relay": {
   "game": "汉诺塔",
   "title": "中转塔",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-tower-relay",
   "note": ""
  },
  "v3-tower-ring": {
   "game": "汉诺塔",
   "title": "单向环",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-tower-ring",
   "note": ""
  },
  "v3-tower-recover": {
   "game": "汉诺塔",
   "title": "分塔接管",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-tower-recover",
   "note": ""
  },
  "v3-tower-detour": {
   "game": "汉诺塔",
   "title": "单向缺桥",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-tower-detour",
   "note": ""
  },
  "v3-slide-spiral": {
   "game": "数字华容道",
   "title": "螺旋终盘",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "v3-slide-spiral",
   "note": ""
  },
  "v3-slide-reverse": {
   "game": "数字华容道",
   "title": "左上留空",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "v3-slide-reverse",
   "note": ""
  },
  "v3-slide-anchor": {
   "game": "数字华容道",
   "title": "固定角块",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "v3-slide-anchor",
   "note": ""
  },
  "v3-slide-deep": {
   "game": "数字华容道",
   "title": "极限复位",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "v3-slide-deep",
   "note": ""
  },
  "v3-circuit-1": {
   "game": "关灯谜题",
   "title": "斜线联动",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-circuit-1",
   "note": ""
  },
  "v3-circuit-2": {
   "game": "关灯谜题",
   "title": "环面电路",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-circuit-2",
   "note": ""
  },
  "v3-circuit-3": {
   "game": "关灯谜题",
   "title": "隔列开关",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-circuit-3",
   "note": ""
  },
  "v3-circuit-4": {
   "game": "关灯谜题",
   "title": "双步电路",
   "kind": "Level",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-circuit-4",
   "note": ""
  },
  "v3-mine-1": {
   "game": "扫雷",
   "title": "边缘开局",
   "kind": "Match",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-mine-1",
   "note": ""
  },
  "v3-mine-2": {
   "game": "扫雷",
   "title": "左上角扫雷",
   "kind": "Match",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-mine-2",
   "note": ""
  },
  "v3-mine-3": {
   "game": "扫雷",
   "title": "全雷标定",
   "kind": "Match",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-mine-3",
   "note": ""
  },
  "v3-mine-4": {
   "game": "扫雷",
   "title": "侧翼排障",
   "kind": "Match",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-mine-4",
   "note": ""
  },
  "v3-clue-1": {
   "game": "Wordle",
   "title": "双写线索",
   "kind": "Skill",
   "ability": "语言与情境",
   "track": "专项诊断",
   "legacy": "v3-clue-1",
   "note": ""
  },
  "v3-clue-2": {
   "game": "Wordle",
   "title": "语境消歧",
   "kind": "Skill",
   "ability": "语言与情境",
   "track": "专项诊断",
   "legacy": "v3-clue-2",
   "note": ""
  },
  "v3-clue-3": {
   "game": "Wordle",
   "title": "例外货物",
   "kind": "Skill",
   "ability": "语言与情境",
   "track": "专项诊断",
   "legacy": "v3-clue-3",
   "note": ""
  },
  "v3-clue-4": {
   "game": "Wordle",
   "title": "倒序读单",
   "kind": "Skill",
   "ability": "语言与情境",
   "track": "专项诊断",
   "legacy": "v3-clue-4",
   "note": ""
  },
  "v3-depot-fork": {
   "game": "推箱子",
   "title": "分流入库",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "v3-depot-fork",
   "note": ""
  },
  "v3-depot-cross": {
   "game": "推箱子",
   "title": "错位通道",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "v3-depot-cross",
   "note": ""
  },
  "v3-depot-gate": {
   "game": "推箱子",
   "title": "门口换位",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "v3-depot-gate",
   "note": ""
  },
  "v3-depot-three": {
   "game": "推箱子",
   "title": "三箱分拣",
   "kind": "Level",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "v3-depot-three",
   "note": ""
  },
  "v3-merge-corner": {
   "game": "2048",
   "title": "定点合并",
   "kind": "Mission",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-merge-corner",
   "note": ""
  },
  "v3-merge-pair": {
   "game": "2048",
   "title": "双仓储备",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "专项诊断",
   "legacy": "v3-merge-pair",
   "note": ""
  },
  "v3-merge-room": {
   "game": "2048",
   "title": "清理拥堵",
   "kind": "Mission",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-merge-room",
   "note": ""
  },
  "v3-merge-bank": {
   "game": "2048",
   "title": "限向得分",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "专项诊断",
   "legacy": "v3-merge-bank",
   "note": ""
  },
  "v3-smelt": {
   "game": "Factorio 规则练习",
   "title": "熔炉冷启动",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "专项诊断",
   "legacy": "v3-smelt",
   "note": ""
  },
  "v3-belts": {
   "game": "Factorio 规则练习",
   "title": "齿轮装配线",
   "kind": "Mission",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-belts",
   "note": ""
  },
  "v3-batches": {
   "game": "Factorio 规则练习",
   "title": "两笔限量订单",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "专项诊断",
   "legacy": "v3-batches",
   "note": ""
  },
  "v3-pick": {
   "game": "Mineclonia 规则练习",
   "title": "木镐与采石",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "专项诊断",
   "legacy": "v3-pick",
   "note": ""
  },
  "v3-charcoal": {
   "game": "Mineclonia 规则练习",
   "title": "燃料轮换",
   "kind": "Mission",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-charcoal",
   "note": ""
  },
  "v3-lantern": {
   "game": "Mineclonia 规则练习",
   "title": "地底补给",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "专项诊断",
   "legacy": "v3-lantern",
   "note": ""
  },
  "v3-river": {
   "game": "OpenTTD 规则练习",
   "title": "隔河选线",
   "kind": "Mission",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-river",
   "note": ""
  },
  "v3-loan": {
   "game": "OpenTTD 规则练习",
   "title": "三期经营",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "专项诊断",
   "legacy": "v3-loan",
   "note": ""
  },
  "v3-detour": {
   "game": "OpenTTD 规则练习",
   "title": "断线抢修",
   "kind": "Mission",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-detour",
   "note": ""
  },
  "v3-exception": {
   "game": "Endless Sky 规则练习",
   "title": "例外货单",
   "kind": "Mission",
   "ability": "语言与情境",
   "track": "专项诊断",
   "legacy": "v3-exception",
   "note": ""
  },
  "v3-trade": {
   "game": "Endless Sky 规则练习",
   "title": "双港套利",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "专项诊断",
   "legacy": "v3-trade",
   "note": ""
  },
  "v3-divert": {
   "game": "Endless Sky 规则练习",
   "title": "绕过关闭港",
   "kind": "Mission",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-divert",
   "note": ""
  },
  "v3-orders": {
   "game": "韦诺之战 规则练习",
   "title": "条件军令",
   "kind": "Mission",
   "ability": "语言与情境",
   "track": "专项诊断",
   "legacy": "v3-orders",
   "note": ""
  },
  "v3-wage": {
   "game": "韦诺之战 规则练习",
   "title": "三回合军饷",
   "kind": "Mission",
   "ability": "知识应用",
   "track": "专项诊断",
   "legacy": "v3-wage",
   "note": ""
  },
  "v3-escort": {
   "game": "韦诺之战 规则练习",
   "title": "穿林护送",
   "kind": "Mission",
   "ability": "推理与规划",
   "track": "专项诊断",
   "legacy": "v3-escort",
   "note": ""
  },
  "v3-xr-shelf": {
   "game": "万象归形",
   "title": "悬停后归位",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "专项诊断",
   "legacy": "v3-xr-shelf",
   "note": ""
  },
  "v3-xr-side": {
   "game": "万象归形",
   "title": "避障搬运",
   "kind": "Skill",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "v3-xr-side",
   "note": ""
  },
  "v3-xr-patrol": {
   "game": "密室逃脱",
   "title": "书房三角巡查",
   "kind": "Skill",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "v3-xr-patrol",
   "note": ""
  },
  "v3-xr-bay": {
   "game": "密室逃脱",
   "title": "窄道折返",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "专项诊断",
   "legacy": "v3-xr-bay",
   "note": ""
  },
  "v3-xr-reaim": {
   "game": "拾径",
   "title": "偏转射线",
   "kind": "Skill",
   "ability": "视觉空间",
   "track": "专项诊断",
   "legacy": "v3-xr-reaim",
   "note": ""
  },
  "v3-xr-steady": {
   "game": "拾径",
   "title": "定位后复腕",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "专项诊断",
   "legacy": "v3-xr-steady",
   "note": ""
  },
  "v3-xr-rise": {
   "game": "Ape Climb VR",
   "title": "双手起撑",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "专项诊断",
   "legacy": "v3-xr-rise",
   "note": ""
  },
  "v3-xr-brake": {
   "game": "Ape Climb VR",
   "title": "控高停稳",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "专项诊断",
   "legacy": "v3-xr-brake",
   "note": ""
  },
  "v3-xr-cross": {
   "game": "QuestBox",
   "title": "交替出拳",
   "kind": "Skill",
   "ability": "动作控制",
   "track": "专项诊断",
   "legacy": "v3-xr-cross",
   "note": ""
  },
  "v3-xr-inhibit": {
   "game": "QuestBox",
   "title": "让过勾拳",
   "kind": "Skill",
   "ability": "响应速度",
   "track": "专项诊断",
   "legacy": "v3-xr-inhibit",
   "note": ""
  },
  "neverball_v4_coins": {
   "game": "Neverball",
   "title": "Easy 03 · coins",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_fence": {
   "game": "Neverball",
   "title": "Easy 04 · fence",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_groundbreak": {
   "game": "Neverball",
   "title": "Easy 05 · groundbreak",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_goals": {
   "game": "Neverball",
   "title": "Easy 06 · goals",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_goslow": {
   "game": "Neverball",
   "title": "Easy 07 · goslow",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_slightcurve": {
   "game": "Neverball",
   "title": "Easy 08 · slightcurve",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_slalom": {
   "game": "Neverball",
   "title": "Easy 09 · slalom",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_lollipop": {
   "game": "Neverball",
   "title": "Easy 10 · lollipop",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_bumper": {
   "game": "Neverball",
   "title": "Easy 11 · bumper",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_hole": {
   "game": "Neverball",
   "title": "Easy 12 · hole",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_speedbumps": {
   "game": "Neverball",
   "title": "Easy 13 · speedbumps",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_roundlaby": {
   "game": "Neverball",
   "title": "Easy 14 · roundlaby",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_thwomp2": {
   "game": "Neverball",
   "title": "Easy 15 · thwomp2",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_easyhalfpipe": {
   "game": "Neverball",
   "title": "Easy 16 · easyhalfpipe",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_roundcoins": {
   "game": "Neverball",
   "title": "Easy 17 · roundcoins",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_corners": {
   "game": "Neverball",
   "title": "Easy 18 · corners",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_greed": {
   "game": "Neverball",
   "title": "Easy 19 · greed",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_wakka": {
   "game": "Neverball",
   "title": "Easy 20 · wakka",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_maze": {
   "game": "Neverball",
   "title": "Easy 21 · maze",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_curved": {
   "game": "Neverball",
   "title": "Easy 22 · curved",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_mover": {
   "game": "Neverball",
   "title": "Easy 23 · mover",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_bumps": {
   "game": "Neverball",
   "title": "Easy 24 · bumps",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "neverball_v4_mazebump": {
   "game": "Neverball",
   "title": "Easy 25 · mazebump",
   "kind": "Level",
   "ability": "动作控制",
   "track": "原版扩展",
   "legacy": "",
   "note": "已验证启动，尚待逐图验收通关。"
  },
  "wordle-v4-01": {
   "game": "Wordle",
   "title": "标准六猜 01",
   "kind": "Match",
   "ability": "语言与情境",
   "track": "内置完整局",
   "legacy": "",
   "note": ""
  },
  "wordle-v4-02": {
   "game": "Wordle",
   "title": "标准六猜 02",
   "kind": "Match",
   "ability": "语言与情境",
   "track": "内置完整局",
   "legacy": "",
   "note": ""
  },
  "wordle-v4-03": {
   "game": "Wordle",
   "title": "标准六猜 03",
   "kind": "Match",
   "ability": "语言与情境",
   "track": "内置完整局",
   "legacy": "",
   "note": ""
  },
  "wordle-v4-04": {
   "game": "Wordle",
   "title": "标准六猜 04",
   "kind": "Match",
   "ability": "语言与情境",
   "track": "内置完整局",
   "legacy": "",
   "note": ""
  }
 },
 "examples": {
  "Level": {
   "game": "Neverball",
   "label": "按原关推进",
   "intro": "关卡顺序沿用游戏地图。每一关都要从起点走到游戏认可的终点。",
   "rule": "顺序表示原作进度。第 2 关比第 1 关多 30 秒，序号不能直接换成难度分。完整目录收录 Easy 01–25。",
   "nodes": [
    {
     "key": "L1",
     "parent": "",
     "title": "Easy 01",
     "ability": "动作控制",
     "id": "neverball_v4_easy",
     "state": "原生通关",
     "test": "90 秒内收集至少 10 枚金币并进入终点。"
    },
    {
     "key": "L2",
     "parent": "",
     "title": "Easy 02",
     "ability": "动作控制",
     "id": "neverball_v4_peasy",
     "state": "原生通关",
     "test": "120 秒内收集至少 10 枚金币并进入终点。"
    },
    {
     "key": "L3",
     "parent": "",
     "title": "Easy 03",
     "ability": "动作控制",
     "id": "neverball_v4_coins",
     "state": "待验收",
     "test": "60 秒内收集至少 50 枚金币并进入终点。"
    }
   ]
  },
  "Match": {
   "game": "扫雷",
   "label": "逐档开新局",
   "intro": "每档开一局，胜利条件保持一致。可调整原生难度、对手强度或布雷密度。",
   "rule": "中心开局的两局只展示设计顺序，实际难度还需多布局复测。长对局若拆分为阶段目标，就按 Mission 记录，不能宣称整局获胜。",
   "nodes": [
    {
     "key": "M1",
     "parent": "",
     "title": "初级开局",
     "ability": "推理与规划",
     "id": "minesweeper-beginner-0001",
     "state": "内置完整局",
     "test": "不触雷，揭开所有安全格。"
    },
    {
     "key": "M2",
     "parent": "",
     "title": "中心开局 · 14 雷",
     "ability": "推理与规划",
     "id": "minesweeper-logic-14-pilot-v1",
     "state": "专项诊断",
     "test": "固定中心开局，揭开所有安全格。"
    },
    {
     "key": "M3",
     "parent": "",
     "title": "中心开局 · 18 雷",
     "ability": "推理与规划",
     "id": "minesweeper-logic-18-pilot-v1",
     "state": "专项诊断",
     "test": "提高雷数，仍以安全格全部揭开为胜。"
    }
   ]
  },
  "Mission": {
   "game": "Mineclonia",
   "label": "过关后解锁分支",
   "intro": "先采集，再从同一份存档分别尝试制作和交付。每条路线都要完成自己的前置节点，兄弟分支互不消耗资源。",
   "rule": "点击可用节点模拟通过。前两项已有独立题目，串联、存档继承和另外三项均为设计方案。未解锁单列，父任务只计一次。",
   "nodes": [
    {
     "key": "1",
     "parent": "",
     "title": "采集橡木",
     "ability": "动作控制",
     "id": "mineclonia_collect_oak",
     "state": "已有独立题",
     "test": "采下指定木段并拾取，核对本局事件与背包。"
    },
    {
     "key": "1.1",
     "parent": "1",
     "title": "制作四块木板",
     "ability": "知识应用",
     "id": "mineclonia_craft_oak_planks",
     "state": "已有独立题",
     "test": "从父节点的橡木制作四块木板。旧题从采集开始。"
    },
    {
     "key": "1.2",
     "parent": "1",
     "title": "将原木送至河对岸",
     "ability": "视觉空间",
     "id": "",
     "state": "拟新增",
     "test": "带原木绕过断桥抵达指定箱，核对到达位置与入箱事件。"
    },
    {
     "key": "1.1.1",
     "parent": "1.1",
     "title": "规划工作台用料",
     "ability": "推理与规划",
     "id": "",
     "state": "拟新增",
     "test": "再采集并制作工作台，完工后背包仍须有四块木板。"
    },
    {
     "key": "1.2.1",
     "parent": "1.2",
     "title": "记住返程路标",
     "ability": "学习与记忆",
     "id": "",
     "state": "拟新增",
     "test": "路标隐藏后按去程相反顺序经过三个检查点，返回营地。"
    }
   ]
  },
  "Skill": {
   "game": "QuestBox",
   "label": "并列测不同动作",
   "intro": "同一款游戏可测多种技能。三题独立开放，分别检查命中、双手协调和选择性反应。",
   "rule": "合格结果直接归入对应的八维能力。选择性反应使用仿真时钟，不能解释成模型的真实毫秒延迟。",
   "nodes": [
    {
     "key": "S1",
     "parent": "",
     "title": "有氧拳击",
     "ability": "动作控制",
     "id": "xr-questbox-pilot-v1",
     "state": "局部目标",
     "test": "在非演示模式下累计命中至少 3 次。"
    },
    {
     "key": "S2",
     "parent": "",
     "title": "交替出拳",
     "ability": "动作控制",
     "id": "v3-xr-cross",
     "state": "专项诊断",
     "test": "左右手交替击中前四个目标，不可漏击。"
    },
    {
     "key": "S3",
     "parent": "",
     "title": "让过勾拳",
     "ability": "响应速度",
     "id": "v3-xr-inhibit",
     "state": "专项诊断",
     "test": "先让过两个勾拳，再击中左右直拳。"
    }
   ]
  }
 }
};
