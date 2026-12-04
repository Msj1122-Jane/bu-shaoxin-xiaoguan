# V5 剧情数据格式（给转写的人看）

来源稿：`docs/narrative/叙事重构总设计文档.txt`（Gemini 一至四批合集）。目标：把稿子**照原文**转成游戏数据，不改剧情、不重写台词；只在超字数、格式不合、说话人不对时最小修改。
写法基础见 `docs/CONTENT_SPEC.md`（§2 可用 id、§3 条件 need、§4 效果 fx、§5 常客线、§7 场景）。本文件写的是 V5 新增和改变的部分，冲突时以本文件为准。

## 1. 一段剧情放哪

| 稿子里的"时段" | 放成什么 |
|---|---|
| 早市 | 常客的**节拍 beat**（`beats` 数组）。玩家在早市里点"…"展开的小对话写进 `say.chat`。 |
| 早市，但有【选择】 | 节拍照写（对白进 chat），选择挪到**当晚收摊戏**：节拍写 `after: '<场景 id>'`，场景里放选择。早市里不能弹选择。 |
| 收摊后 | 常客自己的 `scenes` 里一场 `when: 'close'` 的戏，加 `auto: true`（引擎按条件排期），`need.day` 写可发生的日子。稿子写"必发/强制"的加 `force: true`（到最后一天一定演）。 |
| 下午（地点） | 常客自己的 `scenes` 里一场 `when: 'town'` 的戏，写 `at: '<地点 id>'`。人要按作息在那个地点才演（引擎判断）。 |
| 早市前（主线） | `scenes.js` 的 `main` 里 `when: 'open'`。 |

"看过 X" → `need: { seen: ['x_id'] }`（节拍和场景的 id 都算）。"好感 ≥ n" → `need: { aff: { zhao: n } }`。
"错过会怎样"：没有后果的不用写；有"第二天有人提一句"的写 `miss: '一句话（≤30 字）'`，`missWho: '说话人 id'`（只用于 town 和 close 场景）。"错过则学不会某菜"不用写，天然就学不到。

## 2. 地点 id（`at`）

`shop` 小馆 · `tailor` 小满改衣 · `depot` 7 路总站 · `lane` 老小区 · `school` 学校与图书馆 · `veg` 菜市场 · `whole` 批发市场 · `park` 桥头公园 · `hospital` 医院后门 · `talent` 人才市场 · `wharf` 码头夜市（18 点后）· `heyi` 何姨女儿家（要解锁）

常客下午作息（引擎已定）：赵爷爷 park 15–17:30（雨天 lane）· 小宋 hospital 15–17 · 老葛 talent 14–17 · 阿力 lane 13–15:30、wharf 18–19:30 · 龚师傅 depot 13–15 · 小满 tailor 13–19 · 小郑 school 14–18 · 老秦 veg 13–15。town 场景的 `at` 必须是这个人会出现的地点（何姨线除外）。

## 3. 说话人

`z` 老周 · `n` 老周心里的话（旁白，第一人称） · 常客 id（zhao song ge ali gong man zheng qin） · 配角 id：`landlord` 汪姐 · `hu` 老胡 · `inspector` 小陈 · `peer` 早餐车老板 · `heyi` 何姨 · `doudou` 豆豆 · `tangtang` 糖糖 · `wu` 吴奶奶 · `wang` 王阿姨 · `neighbor` 街坊 · `guifen` 桂芬 · `vlogger` 探店博主 · `tv` 记者 · `aunty` 刘姐 · `kid` 学生娃 · `best`（好感最高的常客）。
节拍 `say.chat` 里只用 `a`（这位常客）、`b`（同行的人，赵爷爷这里是豆豆）、`z`。

## 4. 字数

- 早市气泡 `say.in/good/ok/bad/slow/out` 和 `barks`：≤ 16 字。
- `say.chat` 每句 ≤ 30 字（V5 放宽），一组 3–6 句。
- 场景对白、旁白：≤ 40 字。选项 `label` ≤ 9 字，`hint` ≤ 12 字（只写看得见的代价）。
- 超了就在标点处拆成两句，不要删内容。

## 5. 常客文件 `src/content/arcs_a.js`、`arcs_b.js`

格式同 CONTENT_SPEC §5，另外：
- 节拍 id 用稿子编号小写：`zhao_01`、`song_04a`（按油质分叉的写 a/b，用同一个 `group`）。
- 每位常客保留：`first`（一句描写）、`usual`（老样子，沿用旧文件）、`facts`（小本子 6–8 条，第一人称，旧文件里合适的可沿用）、`mementos`、`barks`（沿用旧文件）、`epilogue`（留一条兜底即可，结局里的归宿改在 endings.js）。
- `scenes` 里放这位常客的收摊戏和下午戏。
- 稿子里"✦ 学会「X」"→ `fx: { unlock: 'dishId' }`；"留下「X」"→ 在 `mementos` 里定义并 `fx: { memento: 'm_x' }`；好感变化 → `fx: { aff: { id: n } }`；其他后果用旗标 `fx: { set: ['<常客id>_xxx'] }`。
- 赵爷爷多给钱：用现成机制 `act: 'overpay'`（玩家点硬币＝还回去），不要另写选择。
- 老葛记账：选了"行，记账上"设旗标 `ge_credit`；之后他来吃早饭的节拍写 `act: 'credit'`，GE_07 两清那天写 `act: 'repay'`。

## 6. 主线 `src/content/scenes.js` 的 `main`

保留这些 id（引擎和测试认它们）：`m01_open` `m01_close` `m02_close` `m07_close` `m09_open` `m12_open` `m15_open` `m18_open` `m22_open` `m26_close` `m27_open` `m28_close` `crisis` `rescue`。新增：`m14_close`（CAL_14）`m21_close`（CAL_21）`m18_close`（视频当晚小郑坦白）`prs02_open`（早餐车）`prs07_open` `prs07_close`（并线通知早晚两段）`prs08_close`（老胡最后的买卖）。

- **日历节点**：写 `day: n`（固定那天）。
- **压力事件**：不写 `day`，写 `window: [最早, 最晚]`、`normal: 常规那天`、`early: { 提前的条件 }`；早晚两段的，早段写 `close: '<晚段 id>'`，晚段写 `when: 'close'`、`window` 同早段、`follow: true`。
  - m09_open：window [8,11]，normal 9，early `{ cash: [-100000, 450] }`
  - prs02_open：[9,12]，normal 10，early `{ rep: [55] }`
  - m12_open：[11,14]，normal 12，early `{ any: [{ flags: ['s_hu_supply'] }, { weather: 'rain' }] }`
  - m15_open：[13,17]，normal 15，early `{ oilAge: [3] }`
  - m18_open：[17,19]，normal 18，early `{ aff: { zheng: 4 } }`，close 'm18_close'（视频口碑分好/翻车两版用 `if: { flags: ['viral_good'] }`，旗标引擎会设）
  - m22_open：[21,23]，normal 22
  - prs07_open：[23,24]，normal 23，close 'prs07_close'
  - prs08_close：`day: 25`，`when: 'close'`
- **选项 label 必须用下面这些**（模拟器靠它们选路线）：
  - m09_open：`自己扛着` `换老胡的货` `跟着涨价`；prs02_open：`不跟` `加量不加价` `跟着降价`；m12_open：`只要有票的` `收下` `不做羊肉`
  - m18_close：`拉开后厨帘子` `贴出进货单` `照常做`；m22_open：`只收皮钱` `今天不收钱` `照牌价卖`；prs07_close：`贴在门口` `去桥头试卖` `先不声张`
  - prs08_close：`推回去涨五毛` `收下这批货` `硬扛不涨价`；m26_close：`签，续租` `请街坊凑` `不签了`；crisis：`停业整改` `逐个退赔` `硬撑`
- **选项效果**（沿用旧文件里同名选项的 fx；新的照下面）：
  - prs08_close：`推回去涨五毛` → `fx: { set: ['up5'] }`；`收下这批货` → `fx: { cash: 300, burn: 30, set: ['hu_bulk'] }`；`硬扛不涨价` → `fx: { set: ['hold_price'] }`
  - m26_close：`请街坊凑` 的 `need: { affSum: [35] }`；其余沿用旧文件。
  - prs07_close：`去桥头试卖` → `fx: { set: ['s_bridge_stall'] }`；`先不声张` → `fx: { set: ['s_route_hidden'], rep: -2 }`；`贴在门口` → `fx: { aff: { gong: 2 }, set: ['s_route_posted'] }`
- **危机** `crisis`：稿子里小宋病人找上门（SONG_04 分支 B）就是这场。写在 `crisis` 里，选项用上面三个 label，旗标沿用 `crisis_rectify` `crisis_refund` `crisis_hold`。
- 旧文件里稿子没覆盖的事件（`events` 数组：增香粉、收废油、帮工、探店博主、团购、电视台、水黄了、剩下的、检修、雨天外卖、评论等）**保留**；`e_peer` 和 `e_move` 删掉（换成 prs02_open 和何姨线）。

## 7. 何姨线（scenes.js 的 `main`）

- HE_01 合进 `m01_close`，末尾 `fx: { set: ['he1'] }`。
- HE_02 `he02`：`when: 'open'`、`window: [12,16]`、`normal: 14`、`early: {}`、`need: { flags: ['he1'] }`，王阿姨（wang）在开门前来喝最后一碗；末尾 `fx: { set: ['he2'] }`。
- HE_03 `he03`：`when: 'town'`、`at: 'veg'`、`who: 'qin'`、`need: { day: [20,24], flags: ['he2'], seen: ['qin_06'] }`；末尾 `set: ['he3']`。
- HE_04 `he04`：`when: 'town'`、`at: 'depot'`、`who: 'gong'`、`need: { day: [21,25], flags: ['he1','he2','he3'], aff: { gong: 4 } }`；末尾 `set: ['heyi_lead']`（地图上解锁何姨家）。
- HE_05 `he05` + HE_06 `he06`：`when: 'town'`、`at: 'heyi'`（不写 who）、`need: { day: [22,27], flags: ['heyi_lead'] }`，he06 再加 `seen: ['he05']`；he05 末尾 `set: ['he_met']`。

## 8. 结局 `src/content/endings.js`

8 个 id 不变：E_HONEST（END_01）· E_CANTEEN（02）· E_PRIVATE（03）· E_REOPEN（04）· E_PILLS（05）· E_FAREWELL（06）· E_TRANSFER（07）· E_SOMEONE（08）。
每个结局：`title` `sign`（稿子"招牌上的字"，"（空着）"写空字符串）`mood`（一句）`text`（稿子"结局收尾"拆成 2–3 段，每段 ≤ 70 字）`letter`（沿用旧文件）`last`（≤ 16 字），新增 `fates`：
```js
fates: { zhao: '…', song: '…', ge: '…', ali: '…', gong: '…', man: '…', zheng: '…', qin: '…', heyiMet: '…', heyiNot: '…' }
```
每条 ≤ 60 字，照稿子。`echoes` 沿用旧文件，删掉和新剧情冲突的（例如提到不存在的旗标）。

## 9. 地点小事 `src/content/idle.js`（新文件）

```js
BSX.define('content/idle', function () {
  return {
    shop: [ [['n', '下午店里静悄悄的，水槽龙头一滴一滴往下掉水。'], ['z', '拿生料带缠了两圈，还是渗。']], … 4 段 ],
    tailor: [ … ], depot: [ … ], lane: [ … ], school: [ … ], veg: [ … ], whole: [ … ], park: [ … ], hospital: [ … ], talent: [ … ], wharf: [ … ], heyi: [ … ]
  };
});
```
每段 2–3 句，`[说话人, 话]`。小事里的说话人可以是上面的 id，也可以直接写名字（如 `'调度员'` `'钓鱼老头'` `'摊主'`）。稿子里写成"老秦：把旁边那筐……没开腔。"这种其实是旁白的，改成 `'n'`。每句 ≤ 40 字。

## 10. 交稿前自查

```
cd /Users/msj/WorkBuddy/2026-10-14-00-18-19/bu-shaoxin-game
/Users/msj/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node tools/validate.js
/Users/msj/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node -e "require('./src/modules.js');require('./src/content/arcs_a.js')"
```
文件能加载、校验没有属于自己文件的错误即可（引擎同时在改，别的文件的报错不归你管）。不要改 `src/core`、`src/ui`、`src/game`、`tools` 下的文件，不要用 git。
