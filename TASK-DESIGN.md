# GameBench 四类任务设计 · structure-2

本版按 V4.0.1 目录 ID 给游戏选择一个优先开发方向，给每道题选择一种结构。分类只描述出题方式，原有版本、八维归属、计分资格、成绩与回放保持原样。脚本、截图阈值或进度事件不足以证明通关时，保留原来的限制。候选新题只有经实现、验收和单独登记才能进入实验。

## 怎样选类型

| 类型 | 最小评测单位 | 排序或依赖 | 例子 |
|---|---|---|---|
| Level | 一张地图、一章或一道完整的固定布局谜题 | 保留原关卡顺序，能独立复位。原版序号不代表难度一定上升 | Neverball 每张地图独立核对本局金币、时间、终点与原生回放 |
| Match | 一局独立重开的比赛或棋局 | 同样胜负规则下，优先调原生档位、对手或布局。每档多组初态复测 | 扫雷揭开全部安全格，中心开局分别用 14 和 18 雷 |
| Mission | 有可验证终态的任务链，或可接入链的阶段目标 | 长对局可拆成阶段。父节点通过后才开放直接子节点，兄弟分支独立 | Mineclonia 采集后分别制作或交付 |
| Skill | 一项受控操作、信号判断或认知技能 | 并列可测，允许同一技能改变精度、干扰或时间窗 | QuestBox 交替出拳考动作控制，让过勾拳考响应速度 |

游戏主类与单题结构可以不同。Helltaker 适合按章通关，现有指定格停步只属于 Skill。Wordle 六猜是 Match，分类列词是 Skill。已在对局中获得 100 分只表示一个 Mission 里程碑，不能宣称赢得整局。技术实现用内置规则、游戏日志或原生回放均不自动决定结构。

## 给运行端的设计约定

- 结构标签不改变历史题面。设计示例的 key 在各自示例内唯一，id 指向现有目录题，空 id 是提案。parent 仅表示 Mission 硬依赖，Level 和 Match 由数组顺序给出展示次序，Skill 无先后。树形演示没有运行游戏或写入实验记录。
- 新 Mission 批次需冻结任务、初态、预算、判分版本和分支清单。父节点经本局证据确认成功后，记录父 episode 和状态快照。从同一快照分别派生子分支，禁止从别的实验或失败尝试拼接状态。无法存档时只接受同一条已核验轨迹复现的等价状态。复现失败记环境异常。
- 未通过父题时，后代标记未解锁，其他已开放分支照常评测。父题只计一次。未解锁和异常仍保留在计划分母中，不作为有效零分，也不得在覆盖不全时发布整套正式总分。比较时核对同题有效集合，同时展示有效数、计划数、未解锁数。
- 合格题只进一个主维度，在维度内先按同一游戏平均，再按游戏等权。技能题与其他结构共用八维，不产生第九项或额外总分。增加同游戏同维度的试题不会增加这款游戏在该维度的相对权重。
- 新题先给出完成标准、失败条件、预算和结果证据。对信号类题，固定视觉提示与控制权限，对照保留与屏蔽信号后的表现。非视觉感知当前没有合格成绩，嗅觉未测。分支深度、原作难度与实测难度各自记录，均不直接加权。

## 读取结构

主入口 design.html 负责展示结构，evaluation.html 展示逐题表。两者按当前任务 ID 互相定位。访问 design.html?task=mineclonia_collect_oak 可直接定位采集题，design.html?example=Mission&view=demo 只打开模拟树。

task-structures.json 由同一目录派生。classes 按单题类型分组，每个 games 条目对应一个游戏或环境在该类型下的题目。同一个游戏可以分布在多个类型，按题目 ID 只计一次。工程主类 primary 表示开发方向。首次发布包含 67 组结构，179 道独立题。

| 字段 | 解释 |
|---|---|
| groups[].ids | 引用 nodes 的有序 ID 列表，所有组恰好覆盖本游戏此类题目 |
| groups[].mode | sequence 为关卡展示顺序，tiers 为配置档位，parallel 为并列变体，paths 为独立任务的阶段展示 |
| nodes[id] | 题名、目标、能力、核验方法与证据、版本去向和局限 |
| requires | 实际跨题前置 ID。当前均为空，展示顺序不能用于解锁 |
| steps | Mission 题面阶段摘要，不能替代判分器或证明已发生该事件 |
| proposal | 仅模拟的树，status 为 demo_only，不能作为新增题或实际运行依赖 |

## 维护

官网的 evaluation.csv 与 games.html 提供目录及游戏 ID。tools/task_design.py 中的 GAMES 保存各游戏开发方向、默认题型和建议，classify 处理单题差异。design-examples.json 维护四例。添加新任务时先人工复核分类、目录版本和预期数量，再更新校验。页面刷新后在本站根目录运行以下命令。

```sh
python3 tools/build_library.py
python3 tools/task_design.py
python3 tools/task_structures.py
python3 tools/design_links.py
python3 tools/task_design.py --check
python3 tools/design_links.py --check
python3 tools/task_structures.py --check
python3 -B -m unittest discover -s tools tools.test_library
```

task-design.csv 供筛选，task-design.js 供静态页面共用。独立规则练习和专项环境不计入图鉴游戏数量。分类表可按任务 ID 与 evaluation.csv 连接，历史 Neverball 两个旧 ID 通过历史 ID 字段关联，禁止把旧成绩记到新版。
