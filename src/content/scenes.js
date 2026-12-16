// 主线（V5）：日历节点、压力事件、何姨线、危机、救急 ＋ 随机事件。格式见 docs/narrative/FORMAT_V5.md §6–§7、docs/CONTENT_SPEC.md §7。
// 台词照 docs/narrative/叙事重构总设计文档.txt 转写；每句 ≤ 40 字，超了在标点处拆开。
// 'z' 老周 · 'n' 老周心里的话 · 'best' 好感最高的常客（引擎解析）。
// 日历节点写 day；压力事件写 window / normal / early（引擎排期）；何姨线下午戏写 when:'town' + at。
BSX.define('content/scenes', function () {
  var main = {};

  // ───────────────────────── 第 1–7 天：先把门开着 ─────────────────────────

  main.m01_open = { id: 'm01_open', title: '开门', day: 1, when: 'open', light: 'dawn', beats: [
    { do: 'hold', label: '按住，拉起卷帘门' },
    { shutter: 'up' }, { sfx: 'shutter' },
    { prop: 'paper', label: '前任的红字条' },
    ['n', '盘下这间短租二十八天的铺子，灶边压着前任老板何姨留下的油渍红字条：'],
    ['z', '“油三天一换，别省。谁害我关的门，别着了他的道。”——人却一夜没了影。'],
    { prop: 'paper', off: true },
    { enter: 'zhao', slot: 1 },
    ['zhao', '哟，新老板？先来碗热粥两根油条——敢用老油我一口就吃得出！'],
    ['z', '您瞧好！头一锅新油刚滚，现点现炸，保证不烧心！'],
    { exit: 'zhao' },
    { sfx: 'bell' }
  ] };

  // HE_01 抽屉里的暗账（何姨线索 1/4）＋ 条子、粥谱两件纪念物
  main.m01_close = { id: 'm01_close', title: '抽屉里的秘密', day: 1, when: 'close', light: 'dusk', beats: [
    ['n', '头一天收摊，腰快断了，零钱盒里全是滚烫的三块五块零票。'],
    { do: 'tap', label: '拉开柜台下的暗格抽屉' },
    { sfx: 'page' },
    { prop: 'notebook', label: '何姨的粥谱' },
    ['n', '抽屉最里头藏着本蓝皮粥谱，还夹着张被撕掉半截的散装油送货单。'],
    ['z', '“米一水十二，顺一个方向搅”……背面咋还用红笔圈了个“胡”字？'],
    ['n', '何姨这么爱惜锅的人，怎么会突然收摊跑路？这铺子水不浅。'],
    { fx: { memento: 'm_heyi_note' } },
    { fx: { memento: 'm_recipe' } },
    { do: 'tap', label: '把红字条贴在油锅边' },
    { prop: 'notebook', off: true },
    ['z', '贴这儿当警钟！兜里剩的七百块，二十八天里我非把这店撑起来不可。'],
    { fx: { set: ['he1'] } },
    { light: 'night' }
  ] };

  // QIN_01 养锅：老秦出场，学会葱油饼、煎蛋
  main.m02_close = { id: 'm02_close', title: '灶脚藏铁锅', day: 2, when: 'close', light: 'dusk', beats: [
    ['n', '蹲下擦灶脚时，竟摸出个油纸包了四层的沉重铁家伙。'],
    { do: 'hold', label: '按住，把它拖出来' },
    { sfx: 'knock' },
    { enter: 'qin', slot: 2 },
    ['qin', '哟！何姨那口养了十年的老生铁煎锅还在？烙葱油饼起酥，煎蛋都不粘！'],
    ['z', '秦师傅，你认识何姨？她走前咋连心肝宝贝锅都不要了？'],
    ['qin', '嘘——这事别在大门口问。先把锅养热，明早我多给你送把带泥鲜葱！'],
    { sfx: 'sizzle' },
    { fx: { unlock: 'scallion' } },
    { fx: { unlock: 'egg' } },
    ['n', '清油滚过黑亮锅心，“吱”地炸出一股焦香。看来老秦知道内情。'],
    { exit: 'qin' }
  ] };

  // CAL_07 七天一交（房租由引擎扣）
  main.m07_close = { id: 'm07_close', title: '七天交租夜', day: 7, when: 'close', light: 'dusk', beats: [
    { enter: 'landlord', slot: 2 },
    { prop: 'keys', label: '一串钥匙' },
    ['landlord', '老周，第七天啦！二百四房租，我可不是专门来催的——好吧就是专门来催的。'],
    ['z', '早数好了，都在铁盒里。顺便打听下，何姨当时退租到底出了啥事？'],
    { prop: 'lease', label: '续租通知' },
    ['landlord', '别打听别人，先顾自己吧！二十六号晚九点交一千二押金，不然这门脸我租给卤菜店了！'],
    ['z', '卤菜店？对方出价很高？……行，二十六号我把一千二拍你桌上。'],
    { exit: 'landlord' },
    { prop: 'keys', off: true },
    { do: 'tap', label: '把续租单压在账本底下' },
    { prop: 'lease', off: true }, { sfx: 'page' },
    { fx: { memento: 'm_lease' } },
    ['n', '钥匙串叮当走远。何姨刚走就有人高价抢门脸，这巧合也太悬了。'],
    { light: 'night' }
  ] };

  // ───────────────────────── 第 8–14 天：认识这条街 ─────────────────────────

  // PRS_01 都涨了
  main.m09_open = { id: 'm09_open', title: '都涨了', when: 'open', light: 'dawn',
    window: [8, 11], normal: 9, early: { cash: [-100000, 450] }, beats: [
    { enter: 'qin', slot: 1 },
    { prop: 'veg', label: '老秦的菜' },
    ['qin', '老周，米面油这两天都涨了。我这菜……也得加一成。我不好开这个口。'],
    { enter: 'hu', slot: 3 },
    ['hu', '加一成？哎哟老哥，莫算了！我的冻品不涨还降，整箱送到门口，便宜三成！'],
    ['z', '冻了多久的？'],
    ['hu', '冻起的东西哪个问生辰八字嘛，下锅煮透了一个味！'],
    ['n', '老秦没接话，把菜筐往里挪了挪。我看见了。'],
    { fx: { set: ['s_costup'] } },
    { choice: [
      { label: '自己扛着', hint: '进货成本涨两成',
        fx: { aff: { qin: 1 }, set: ['s_absorb'] },
        then: [
          ['z', '照旧送。价钱按你说的，一成就一成。'],
          ['qin', '……要得。葱我多放一把。'],
          ['hu', '老哥有良心。良心几个钱一斤嘛？'],
          ['z', '不晓得。我也想晓得。']
        ] },
      { label: '换老胡的货', hint: '每天进货省 50 元',
        fx: { cash: 50, burn: 4, aff: { qin: -2 }, set: ['s_hu_supply'] },
        then: [
          ['hu', '爽快！明早五点，箱子码到你门口。'],
          { prop: 'veg', off: true },
          ['n', '老秦把菜筐搬回了三轮车。我没好意思去搭手。']
        ] },
      { label: '跟着涨价', hint: '每样涨五毛，客流减',
        fx: { cash: 30, rep: -2, flow: 0.9, aff: { ge: -1 }, set: ['s_raised'] },
        then: [
          ['z', '货照旧。价牌我改一下，各涨五毛。'],
          ['qin', '改嘛。都恼火。'],
          { do: 'tap', label: '把价牌上的数字擦掉' },
          ['n', '粉笔灰落在手背上。五毛，老葛是要皱眉头的。']
        ] }
    ] },
    { prop: 'veg', off: true },
    { exit: 'hu' }, { exit: 'qin' }
  ] };

  // PRS_02 豆浆一块（早餐车价格战）
  main.prs02_open = { id: 'prs02_open', title: '豆浆一块', when: 'open', light: 'dawn',
    window: [9, 12], normal: 10, early: { rep: [55] }, beats: [
    { enter: 'peer', slot: 2 },
    { prop: 'paper', label: '传单' },
    ['peer', '周老板，打个招呼。我的车停公交站那头，豆浆一块，油条买一送一。'],
    ['z', '一块？我算过，一杯光豆子就是八毛的本。你从哪儿找补？'],
    ['peer', '先把人拢过来嘛，亏的后头再找补。混口饭，莫见怪。'],
    ['n', '老葛站在街对面，看看那边红招牌，又看看我这边。'],
    { choice: [
      { label: '不跟', hint: '今天客人少一成半',
        fx: { flow: 0.85, set: ['e_peer_hold'] },
        then: [
          ['z', '我不跟。一块钱的豆浆，我磨不出来。'],
          ['peer', '那老主顾走了，莫怪我哈。']
        ] },
      { label: '加量不加价', hint: '多搭料 25 元',
        fx: { cash: -25, rep: 2, aff: { ge: 1 }, set: ['e_peer_more'] },
        then: [
          ['z', '价不动。粥盛满，油条炸大一号。'],
          ['peer', '要得，各做各的。']
        ] },
      { label: '跟着降价', hint: '今天少赚 40 元',
        fx: { cash: -40, flow: 1.15, set: ['e_peer_follow'] },
        then: [
          ['z', '豆浆今天我也卖一块。'],
          ['peer', '嚯。那就看哪个撑得久嘛。']
        ] }
    ] },
    { prop: 'paper', off: true },
    { exit: 'peer' }
  ] };

  // PRS_03 下回补（无票羊肉）。第 12 天固定下雨；提前到不下雨的日子，第一句改口
  main.m12_open = { id: 'm12_open', title: '下回补', when: 'open', light: 'dawn',
    window: [11, 14], normal: 12, early: { any: [{ flags: ['s_hu_supply'] }, { weather: 'rain' }] }, beats: [
    { if: { weather: 'rain' },
      then: [{ light: 'rain' }, { sfx: 'rain' }],
      else: [] },
    { enter: 'hu', slot: 2 },
    { prop: 'meat', label: '羊肉' },
    { if: { weather: 'rain' },
      then: [['hu', '老哥！这雨一下，就是喝羊肉汤的天！半扇羊，便宜三成，今天就能上锅！']],
      else: [['hu', '老哥！这天一凉，就是喝羊肉汤的天！半扇羊，便宜三成，今天就能上锅！']] },
    ['z', '票呢？检疫的章盖在哪儿？'],
    ['hu', '票嘛下回补！肉你自己看噻，刚解冻的，红润得很！'],
    ['n', '“下回补”。这三个字我在厂里听了二十年，补没补过，签字的人最清楚。'],
    { if: { aff: { qin: 3 } },
      then: [
        { enter: 'qin', slot: 0 },
        ['qin', '我认得一家，带检疫章的。贵，贵一截。'],
        ['hu', '老秦，你卖你的葱嘛。']
      ],
      else: [] },
    { choice: [
      { label: '只要有票的', hint: '多花 40 元',
        fx: { cash: -40, rep: 1, aff: { qin: 1 }, set: ['s_mutton_paper'], unlock: 'mutton' },
        then: [
          ['z', '我要带章的。贵就贵，四十我认。'],
          ['hu', '行行行，讲究人。箱子我搬走，莫后悔哈。'],
          ['z', '后悔了我自己吃药。']
        ] },
      { label: '收下', hint: '便宜三成，解锁羊肉汤',
        fx: { cash: 60, burn: 10, set: ['cheap_mutton'], unlock: 'mutton' },
        then: [
          ['hu', '爽快！兄弟就晓得你是明白人。'],
          ['z', '……票记得补。'],
          ['hu', '补，补。下回嘛。'],
          ['n', '箱子拖进后厨，地上一道水印。我拿拖把抹了。']
        ] },
      { label: '不做羊肉', hint: '菜单不添新菜',
        fx: { set: ['s_no_mutton'] },
        then: [
          ['z', '羊肉我先不做。粥我都还没熬明白。'],
          ['hu', '随你。公交站那辆车，一口气要了两箱。']
        ] }
    ] },
    { prop: 'meat', off: true },
    { exit: 'hu' },
    { if: { aff: { qin: 3 } }, then: [{ exit: 'qin' }], else: [] }
  ] };

  // HE_02 吃了十一年（何姨线索 2/4）：王阿姨开门前来喝最后一碗，点破何姨退场的真正内情
  main.he02 = { id: 'he02', title: '吃了十一年', when: 'open', light: 'dawn',
    window: [12, 16], normal: 14, early: {}, need: { flags: ['he1'] }, beats: [
    { enter: 'wang', slot: 2 },
    ['wang', '老周，盛碗白粥莫太烫！儿子车在桥头催了两道喇叭，我非要喝这最后一碗。'],
    ['z', '王阿姨要出远门？箱子都拉门口了，慢点慢点。'],
    { sfx: 'pour' },
    ['wang', '去外地替小儿子带娃咯。这铺子的粥，我从何姨那阵喝了整整十一年。'],
    ['z', '打听一句，何姨走前抽屉里压着张撕烂的散装油单子，她到底是咋关的门？'],
    ['wang', '先是外头低价车抢客，又有油贩子天天磨她换便宜油。她死倔，宁可多熬两小时硬扛。'],
    ['wang', '结果去年冬天膝盖彻底站不住咯，城北女儿连夜把人硬架走的，锅都没来得及收。'],
    ['wang', '你这粥米油厚，喝下去胃里平，跟她有七分像。火候再稳点就全像了。'],
    { prop: 'paper', label: '粥谱一页' },
    ['z', '照何姨的本子抄了一页，您带上，想喝了在儿子家自己熬。'],
    ['wang', '哟，有心了！铺子守起哈，莫让那些黑心低价把这条街搅浑咯。'],
    { prop: 'paper', off: true },
    { exit: 'wang' },
    { fx: { set: ['he2'] } }
  ] };

  // CAL_14 半月盘点
  main.m14_close = { id: 'm14_close', title: '半月盘点', day: 14, when: 'close', light: 'dusk', beats: [
    { enter: 'landlord', slot: 2 },
    { prop: 'keys', label: '一串钥匙' },
    ['landlord', '半个月咯，二百四。账上替你划了啊。'],
    ['z', '给您。这礼拜早上熟面孔多起来了，七点那阵差点忙不过来。'],
    ['landlord', '人是多了，可我看你进货单全挑贵的买，换油也勤，盒子里攒得下钱不？'],
    ['z', '……慢是慢点，细水长流嘛。我心里有本账。'],
    ['landlord', '你有本账，我也有房贷。隔壁卤菜的昨天又打电话问我空没空出来。'],
    ['landlord', '还有十二天。一千二少一分我都签给别个，到时候莫怪我翻脸哈。'],
    ['n', '话虽说得硬，她走之前顺手替我把歪掉的门挡踢正了。'],
    { prop: 'keys', off: true },
    { exit: 'landlord' },
    { light: 'night' }
  ] };

  // ───────────────────────── 第 15–21 天：选择开始有代价 ─────────────────────────

  // PRS_04 台账（市监局检查）
  main.m15_open = { id: 'm15_open', title: '台账', when: 'open', light: 'dawn',
    window: [13, 17], normal: 15, early: { oilAge: [3] }, beats: [
    { enter: 'inspector', slot: 2 },
    ['inspector', '周师傅？例行突击检查。进货台账、票据、炸锅的油，都亮出来看看。'],
    { prop: 'ledger', label: '台账' }, { sfx: 'page' },
    ['inspector', '最近这条街好几家栽在没票的散装油上。你这本账记得太粗，供货资质漏了不少。'],
    ['z', '厂里以前有会计理大账，我自己记确实乱。回头我按老葛教的格式一笔笔补齐。'],
    { prop: 'oilcan', label: '油桶' },
    { if: { any: [{ oilAge: [4] }, { burn: [50] }] },
      then: [
        ['inspector', '这锅油色都发乌了！按规矩罚一百，三天内必须换新油，我回来复查。'],
        { sfx: 'stamp' },
        { fx: { cash: -100, rep: -10, set: ['s_insp_fine'] } },
        ['z', '……我认罚。今天就倒了换新的。']
      ],
      else: [
        { if: { oilAge: [0, 2], flags: ['slip_ever'] },
          then: [
            ['inspector', '咦，整条街就你一家敢把进货单贴门框上，油也透亮，合格！月底复查台账。'],
            { sfx: 'stamp' },
            { fx: { rep: 5, set: ['s_insp_pass'] } }
          ],
          else: [
            ['inspector', '油色还过得去，顶多再用一天就得换，别拖。'],
            ['inspector', '这回口头提醒不开单，进货票据收齐，别听油贩子糊弄。'],
            { fx: { set: ['s_insp_warn'] } },
            ['z', '要得，明早就换。灶边贴的条子写着呢。']
          ] }
      ] },
    { prop: 'oilcan', off: true }, { prop: 'ledger', off: true },
    { exit: 'inspector' }
  ] };

  // PRS_05 那条视频：早上排队，晚上小郑上门坦白（选择在晚上）
  main.m18_open = { id: 'm18_open', title: '那条视频', when: 'open', light: 'dawn',
    window: [17, 19], normal: 18, early: { aff: { zheng: 4 } }, close: 'm18_close', beats: [
    { prop: 'phone', label: '手机' }, { sfx: 'phone' },
    { enter: 'neighbor', slot: 1 },
    { if: { flags: ['viral_good'] },
      then: [
        ['n', '手机在柜台上震了一早上，门口排起的长队拐到了改衣铺门口。'],
        ['neighbor', '就是这家！视频里说油三天一换，条子就贴在灶台边，真贴了？'],
        ['z', '贴了的。……慢点慢点，都有，莫挤。']
      ],
      else: [
        { if: { flags: ['viral_bad'] },
          then: [
            ['n', '手机在柜台上震了一早上。我还当是催话费的。'],
            ['neighbor', '老周，视频里那桶油，是你家的吧？'],
            ['neighbor', '我不买哈。我就来看一眼。'],
            ['z', '……哪个拍的？'],
            ['neighbor', '不晓得。号是新的。拍得倒是清楚。']
          ],
          else: [
            ['n', '手机在柜台上震了一早上。我还当是催话费的。'],
            ['neighbor', '刷到你家了。底下说“还行，实在”。'],
            ['z', '哪个发的？这条街我都认不得几个人。'],
            ['neighbor', '不晓得。号是新的，没几个粉丝。']
          ] }
      ] },
    ['n', '这半个月我怎么做的，它就怎么拍的。一刀没剪。'],
    { fx: { memento: 'm_video' } },
    { prop: 'phone', off: true },
    { exit: 'neighbor' }
  ] };

  main.m18_close = { id: 'm18_close', title: '上门坦白', when: 'close', light: 'dusk',
    window: [17, 19], follow: true, beats: [
    { enter: 'zheng', slot: 2 },
    ['n', '天刚擦黑，小郑抱着他的笔记本站在门口，进来前把鞋底在蹭垫上搓了两遍。'],
    ['zheng', '周叔，对不起，早上那条视频是我发的。没提前问您，我心里一直发虚。'],
    ['zheng', '我在写毕业论文，《一家早餐店的诚实成本》，半个月记的都是您这儿。'],
    ['z', '坐嘛，站门口当门神？……原来天天坐角落记账的，是在算我的油钱。'],
    ['zheng', '我真没想给您添乱！可评论区现在都在问后厨到底啥样，我不知道怎么回。'],
    ['z', '你拍你的，哪天油旧了也照拍，莫给我留面子。我这十平米，藏不住啥子。'],
    ['n', '话出口倒轻松了。可回头望一眼灶台，心里还是咯噔了一下。'],
    { choice: [
      { label: '拉开后厨帘子', hint: '后厨随便看',
        fx: { set: ['s_curtain_open'] },
        then: [
          { do: 'hold', label: '按住，拉开帘子' },
          { if: { oilAge: [3] },
            then: [
              ['zheng', '这油……比视频里的还深。'],
              ['z', '……是该换了。我认。'],
              ['n', '他把手机举起来了。我没去挡。'],
              { fx: { rep: -4, burn: 5, flowNext: 0.75 } }
            ],
            else: [
              { if: { flags: ['viral_bad'] },
                then: [
                  ['zheng', '咦，今天这油是清的嘛。'],
                  ['zheng', '那视频拍的是哪天的？'],
                  ['z', '前几天的。那天的油，是我舍不得倒。'],
                  { fx: { rep: 2, flowNext: 0.95 } }
                ],
                else: [
                  ['zheng', '锅、油、米袋子，都在明处。'],
                  ['zheng', '要得。明早我把这个也拍上。'],
                  { fx: { rep: 3, flowNext: 1.05 } }
                ] }
            ] }
        ] },
      { label: '贴出进货单', hint: '今天的单子贴门口',
        fx: { set: ['s_slip_day18'] },
        then: [
          { prop: 'slip', label: '进货单' },
          { if: { mat: [0, 0] },
            then: [
              ['zheng', '冻品，批发的。……倒是没藏着。'],
              ['z', '冻的就写冻的。'],
              { fx: { rep: 1, flowNext: 0.95 } }
            ],
            else: [
              { if: { flags: ['viral_bad'] },
                then: [
                  ['zheng', '今天的是好。前几天的单子呢？'],
                  ['z', '……前几天的没留。'],
                  ['zheng', '那就不好说了噻。'],
                  { fx: { rep: 1, flowNext: 0.9 } }
                ],
                else: [
                  ['zheng', '哪家的菜、几点到的，都写着。'],
                  ['zheng', '老秦的葱嘛。他那辆三轮我认得。'],
                  { fx: { rep: 2, flowNext: 1.1 } }
                ] }
            ] },
          { prop: 'slip', off: true }
        ] },
      { label: '照常做', hint: '不解释，开火',
        fx: {},
        then: [
          ['z', '不解释。明天照常开火。'],
          { if: { flags: ['viral_good'] }, then: [{ fx: { flowNext: 1.15 } }], else: [] },
          { if: { flags: ['viral_bad'] }, then: [{ fx: { rep: -2, flowNext: 0.8 } }], else: [] }
        ] }
    ] },
    { exit: 'zheng' }
  ] };

  // CAL_21 最后一周
  main.m21_close = { id: 'm21_close', title: '最后一周', day: 21, when: 'close', light: 'dusk', beats: [
    { enter: 'landlord', slot: 2 },
    { prop: 'keys', label: '一串钥匙' },
    ['landlord', '二十一天了，二百四。下礼拜二十六号直接交押金，不收周租了。'],
    ['z', '汪姐，要是二十六号差一点，能不能宽限两天？'],
    ['landlord', '宽限？我银行房贷可不宽限我！二十六号晚上九点，见钱签字。'],
    { prop: 'keys', off: true },
    { exit: 'landlord' },
    ['n', '她高跟鞋踩得哒哒响走远了。我把盒子里的零钱倒出来，又数了一遍。'],
    { sfx: 'coin' },
    { light: 'night' }
  ] };

  // ───────────────────────── 第 22–28 天：店成了街的一部分 ─────────────────────────

  // PRS_06 只有这口灶亮着（全街停电）
  main.m22_open = { id: 'm22_open', title: '只有这口灶亮着', when: 'open', light: 'candle',
    window: [21, 23], normal: 22, beats: [
    ['n', '凌晨变压器炸了一声，整条柳河街黑透了。只有我这口老煤气灶，还舔着一圈蓝火。'],
    { enter: 'man', slot: 0 },
    ['man', '老周，借个火！我那电饭锅成摆设了。韭菜鸡蛋馅，糖糖一大早替我剁的！'],
    ['z', '你端进来嘛，火旺得很。糖糖没着凉吧？'],
    { if: { aff: { zhao: 3 } }, then: [
      { enter: 'zhao', slot: 1 },
      ['zhao', '豆豆听见糖糖说话，非要过来学包饺子。面我在屋头和好了，和好了的。'],
      ['man', '三年二班俩小活宝凑一块了，我这案板怕是要遭殃。']
    ], else: [] },
    { if: { aff: { ge: 4 } }, then: [
      { enter: 'ge', slot: 2 },
      ['ge', '劳驾，擀面杖借我。以前单位过冬至包饺子，数我擀的皮中间厚边上薄。'],
      ['man', '老葛，西装袖子挽上去点，沾了面粉我可不免费洗哈。']
    ], else: [] },
    { if: { aff: { qin: 3 } }, then: [
      { enter: 'qin', slot: 3 },
      ['qin', '三轮车上还有两棵甜白菜。不够包我再去地里砍。']
    ], else: [] },
    ['z', '案板太窄施展不开。……等一哈，我卸块门板支起来！把抽屉里的白蜡烛全点上！'],
    { prop: 'candle', label: '蜡烛' },
    { do: 'tap', label: '捏三个褶' },
    { fx: { unlock: 'dumpling', memento: 'm_candle' } },
    ['n', '烛光晃在每个人的眉眼上。在厂里二十年，我只管隔着窗口发饭票，'],
    ['n', '头一回这么多人挤在我十平米里，围着一口锅包饺子。'],
    { choice: [
      { label: '只收皮钱', hint: '一份少赚一半',
        fx: { cash: -30, rep: 2, flow: 1.2, set: ['s_dumpling_half'] },
        then: [
          ['z', '馅是你们的。我只收皮钱、火钱。'],
          ['n', '有人往零钱盒里多放了一块。我没看清是谁。']
        ] },
      { label: '今天不收钱', hint: '白忙一个早晨',
        fx: { cash: -80, rep: 3, flow: 1.35, aff: { man: 1, zhao: 1, ge: 1 }, set: ['s_dumpling_free'] },
        then: [
          ['z', '今天这锅不卖。哪个来了哪个吃。'],
          ['n', '烛光底下，队排到了桥头。没有一个人催。']
        ] },
      { label: '照牌价卖', hint: '一分不少收',
        fx: { cash: 40, rep: -1, set: ['s_dumpling_full'] },
        then: [
          ['z', '饺子照牌价。馅钱我回头算给你们。'],
          ['n', '没人开腔。有人把馅盆往回挪了挪。']
        ] }
    ] },
    { sfx: 'sizzle' },
    { exit: 'man' },
    { if: { aff: { zhao: 3 } }, then: [{ exit: 'zhao' }], else: [] },
    { if: { aff: { ge: 4 } }, then: [{ exit: 'ge' }], else: [] },
    { if: { aff: { qin: 3 } }, then: [{ exit: 'qin' }], else: [] }
  ] };

  // PRS_07 并线通知：早上龚师傅带来消息，收摊后拿主意
  main.prs07_open = { id: 'prs07_open', title: '并线通知', when: 'open', light: 'dawn',
    window: [23, 24], normal: 23, close: 'prs07_close', beats: [
    { enter: 'gong', slot: 1 },
    { prop: 'paper', label: '并线通知' },
    ['gong', '老周，车队昨晚刚贴的红头文件，我抄了一份给你看。'],
    ['gong', '7 路下个月跟 12 路并线，柳河街这一站撤销。月底，跟我退休正好同一天。'],
    ['z', '撤了？那每天六点零五下车喝粥的那帮人……'],
    ['gong', '我车上每天四十来号人，一半在这站下。二十碗粥的生意，下月起就没咯。'],
    ['n', '龚师傅把那张折得方方正正的纸按在柜台上，半天没松手。'],
    { prop: 'paper', off: true },
    { exit: 'gong' }
  ] };

  main.prs07_close = { id: 'prs07_close', title: '桥头三个月', when: 'close', light: 'dusk',
    window: [23, 24], follow: true, beats: [
    { enter: 'gong', slot: 1 },
    ['n', '收了摊，龚师傅又折回来，手里拎着他那个掉漆的搪瓷茶缸。'],
    ['gong', '别耷拉个脸嘛。何姨那年门口修路挖了三个月，车都过不来。'],
    ['gong', '她每天天不亮熬好两大桶粥，用小推车推到桥头去卖，就这么笨，笨了三个月。'],
    ['z', '推去桥头？她那腰腿，怕就是那阵落下的病根。'],
    ['gong', '是啊，笨是笨，可路修好那天，桥头的人全跟着走回店里来了。'],
    ['gong', '下个月咋个办，你早点拿个主意。'],
    { choice: [
      { label: '贴在门口', hint: '明天客流少一点',
        fx: { aff: { gong: 2 }, set: ['s_route_posted'] },
        then: [
          { prop: 'paper', label: '并线通知' },
          ['z', '我抄一张贴门口。早晓得，早打算。']
        ] },
      { label: '去桥头试卖', hint: '多备二十碗料',
        fx: { set: ['s_bridge_stall'] },
        then: [
          ['z', '我也笨一回。明早多备二十碗，端去桥头。']
        ] },
      { label: '先不声张', hint: '照常做生意',
        fx: { set: ['s_route_hidden'], rep: -2 },
        then: [
          ['z', '先不声张。最后这几天，照常卖。']
        ] }
    ] },
    { prop: 'paper', off: true },
    { exit: 'gong' }
  ] };

  // PRS_08 老胡最后的买卖（押金前夜）
  main.prs08_close = { id: 'prs08_close', title: '最后的买卖', day: 25, when: 'close', light: 'night', beats: [
    { enter: 'hu', slot: 2 },
    ['n', '刚拉下半扇卷帘门，老胡弯着腰钻进来，身上带着一股冷库冻货的凉气。'],
    ['hu', '老哥，明晚就交押金了吧？站台那辆早餐车今天撤了，豆浆兑水把人喝跑咯。'],
    ['hu', '往后整条柳河街的早饭，归你一家独大！我给你带了个顶实在的门路。'],
    { prop: 'oilcan', label: '散装油' },
    ['hu', '十桶散装油、两箱没票冻肉，半价！货拉进来，明早一开张就净落三百块！'],
    ['z', '……散装白桶？连个厂名和日期都没有。'],
    ['hu', '老哥，明天汪姐可不看你油桶上有没有字，她只认一千二！过了这村没这店咯。'],
    ['n', '我捏了捏围裙兜里那板胃药。二十年前厂里食堂换油，库管也是这么跟我说的。'],
    { if: { cash: [-100000, 1199] },
      then: [
        ['n', '零钱盒里离一千二还差一截。接下这批货，明晚就能稳稳交押金；'],
        ['n', '不接，就得全店涨五毛赌街坊认不认，或者干脆硬扛。']
      ],
      else: [
        ['n', '零钱盒里的数刚够押金。可接下这批货，下个月手头能宽裕一大截。']
      ] },
    { choice: [
      { label: '推回去涨五毛', hint: '赌街坊认不认',
        fx: { set: ['up5'] },
        then: [
          { prop: 'oilcan', off: true },
          ['z', '货你拉回去。明天起，价牌每样涨五毛。']
        ] },
      { label: '收下这批货', hint: '马上进账 300 元',
        fx: { cash: 300, burn: 30, set: ['hu_bulk'] },
        then: [
          ['z', '……搬进来吧。'],
          ['hu', '爽快！明早就能回本。']
        ] },
      { label: '硬扛不涨价', hint: '宁可凑不齐押金',
        fx: { set: ['hold_price'] },
        then: [
          { prop: 'oilcan', off: true },
          ['z', '货不要，价也不动。']
        ] }
    ] },
    { prop: 'oilcan', off: true },
    { exit: 'hu' }
  ] };

  // CAL_26 给句话
  main.m26_close = { id: 'm26_close', title: '给句话', day: 26, when: 'close', light: 'night', beats: [
    { enter: 'landlord', slot: 2 },
    { prop: 'lease', label: '续租合同' },
    ['n', '墙上的挂钟刚指到九点，汪姐就推门进来了，高跟鞋踩得水磨石地咚咚响。'],
    ['landlord', '二十六号晚上九点，一分不差。一千二，签不签，给句痛快话。'],
    ['landlord', '这个数，你怕是做梦都背得到。'],
    ['z', '背得到。这二十六天，每天熄灯前我都把它写在账本最底下。'],
    ['n', '我抬头看一眼门头那块白板。风吹雨打了二十六天，还是一个字没落。'],
    { choice: [
      { label: '签，续租', hint: '付清一千二', need: { cash: [1200] },
        fx: { payDeposit: true, set: ['renewed'] },
        then: [
          { prop: 'cash', label: '押金' },
          { sfx: 'stamp' },
          ['z', '一千二。都是三块两块收起来的，我捋平了扎成捆，您莫嫌零碎。'],
          ['landlord', '零碎的钱才扎实，说明人真进门了。……要得，钥匙你留着。'],
          ['landlord', '对了，卤菜店那边我早上就回绝了。招牌该写了哈，白了一个月怪难看的。']
        ] },
      { label: '请街坊凑', hint: '差的不多，大家凑', need: { affSum: [46], cash: [800] },
        fx: { chipin: true, set: ['chipin'] },
        then: [
          { enter: 'man', slot: 1 },
          { prop: 'envelope', label: '信封' },
          ['man', '汪姐慢着点收合同！差的这几百块，柳河街大伙凑齐了。'],
          ['man', '赵爷爷的硬币、阿力的零票、老秦沾着泥的十块，名字全记里头。'],
          ['man', '莫推老周，信封口我拿缝纫机锁死了，拆不回去。'],
          ['z', '……我都记着。下个月开张，我一家一家还。'],
          ['landlord', '行吧，整条街替你担保，我还能说啥子。钥匙留好。'],
          { exit: 'man' }
        ] },
      { label: '不签了', hint: '月底交钥匙',
        fx: { set: ['left'] },
        then: [
          ['z', '不签了。这二十六天我尽力了，做到二十八号，灶台擦亮了交钥匙。'],
          ['landlord', '真想好了？……那要得。月底我来收，不催你。']
        ] }
    ] },
    { prop: 'lease', off: true },
    { exit: 'landlord' }
  ] };

  // CAL_27 最后一班（按龚师傅好感分 A/B）
  main.m27_open = { id: 'm27_open', title: '最后一班', day: 27, when: 'open', light: 'dawn', beats: [
    { if: { aff: { gong: 5 } },
      then: [
        { bus: true }, { sfx: 'horn' },
        ['n', '六点零五，7 路车没进站牌，打了个转向灯，稳稳停在了我门口。'],
        { enter: 'gong', slot: 1 },
        { prop: 'mug', label: '搪瓷茶缸' },
        ['gong', '各位乘客，终点站柳河街早餐铺到了！全员下车吃饭！我跟调度说了的，绕一脚！'],
        ['z', '……一车人？我粥才熬了两锅！'],
        ['gong', '那就再熬嘛！我开了一辈子车，头一回晚点。油条炸老点，零钱我数好了！'],
        { fx: { flow: 1.5, set: ['s_bus_stop'], memento: 'm_ticket' } },
        { prop: 'mug', off: true },
        { exit: 'gong' }
      ],
      else: [
        { sfx: 'horn' },
        ['n', '车照常进站，照常开走。喇叭比平时多响了两声。'],
        ['z', '他的油条，我多炸老了一根。……车不等人。'],
        { fx: { set: ['s_bus_pass'] } }
      ] }
  ] };

  // CAL_28 落笔：引擎事先设好 end_* 旗标，按结局收尾
  main.m28_close = { id: 'm28_close', title: '落笔', day: 28, when: 'close', light: 'dusk', beats: [
    ['z', '第二十八天。锅刷了，灶还是温的。'],
    { if: { any: [{ flags: ['end_PILLS'] }, { flags: ['end_TRANSFER'] }] },
      then: [
        { enter: 'landlord', slot: 2 },
        ['landlord', '招牌还空着。都最后一天了，今天总该写了。']
      ],
      else: [
        { enter: 'best', slot: 1 },
        ['best', '招牌还空着。都最后一天了，今天总该写了。']
      ] },
    ['z', '写啥子嘛。想了一个月，一个字没想出来。'],
    ['n', '我搬过一条高凳子踩上去，从柜子底下摸出那桶放了二十八天的漆和毛刷。'],
    { if: { flags: ['end_HONEST'] }, then: [
      { do: 'tap', label: '提笔，往白板上写' },
      ['n', '写到“心”字那一点，我手抖了一下，漆落得重。'],
      { if: { flags: ['up5'] }, then: [['n', '为凑押金涨过的那五毛，后来没人再提。']], else: [] },
      ['n', '兜里那板胃药，过了期才想起来扔。']
    ], else: [] },
    { if: { flags: ['end_CANTEEN'] }, then: [
      { do: 'tap', label: '踩上凳子，添一横' },
      ['n', '招牌是粉笔写的，好几个人的笔迹。“堂”字少的那一横是豆豆写的，我踩着凳子添上。'],
      ['n', '落一场雨，要描一回。']
    ], else: [] },
    { if: { flags: ['end_PRIVATE'] }, then: [
      { do: 'tap', label: '提笔，往白板上写' },
      ['n', '门口不排队了，来的人也不看价牌，坐下只说三个字：老样子。'],
      ['n', '七点过后街上就静了，夜里我泡米，正好泡六个人的。']
    ], else: [] },
    { if: { flags: ['end_REOPEN'] }, then: [
      { do: 'tap', label: '提笔，往白板上写' },
      ['n', '整改单我没撕，还贴在门里侧；出事那天的日子，我添在了何姨那张条子底下。'],
      ['n', '重开头一个钟头只来了三个人，第四个在门口站了一阵，抬头看了看招牌，伸手推门。']
    ], else: [] },
    { if: { flags: ['end_PILLS'] }, then: [
      { prop: 'pills', label: '胃药' },
      ['n', '收银台上三盒胃药空了一盒，零钱盒换成了带锁的铁皮箱。'],
      { do: 'tap', label: '提笔，往白板上写' },
      ['n', '“周记早点”四个字很正，挂到哪条街都行。'],
      ['n', '六点整头班车进站，没人下车，我抠出两颗胃药干咽了。'],
      { prop: 'pills', off: true }
    ], else: [] },
    { if: { flags: ['end_FAREWELL'] }, then: [
      { do: 'tap', label: '把白板翻过来' },
      ['n', '招牌正面到底没写字，翻过来背面签满了名字。'],
      ['n', '圆珠笔的、蜡笔的，最底下是茶缸底印的一个圈。'],
      ['n', '我解下洗发白的围裙把白板包了两层，夹在胳膊底下。']
    ], else: [] },
    { if: { flags: ['end_TRANSFER'] }, then: [
      { prop: 'keys', label: '钥匙' },
      ['n', '钥匙在兜里揣了一上午，交出去时是温的。'],
      ['landlord', '招牌一个字没写，倒省得接手卖卤菜的铲。'],
      { prop: 'keys', off: true },
      ['n', '煎锅没带走，扣在灶台底下。']
    ], else: [] },
    { if: { flags: ['end_SOMEONE'] }, then: [
      { do: 'tap', label: '提笔，往白板上写' },
      ['n', '招牌先写了“小馆”两个字，前头空着三个字的地方。'],
      ['best', '前头空的，写啥子？'],
      ['z', '再想想。明天的油是新的，这个我晓得。']
    ], else: [] },
    { exit: 'best' }, { exit: 'landlord' },
    { light: 'night' },
    { do: 'hold', label: '按住，拉下卷帘门' },
    { shutter: 'down' }, { sfx: 'shutter' },
    { if: { flags: ['end_TRANSFER'] }, then: [['n', '锁舌“咔哒”一声。']], else: [] }
  ] };

  // ───────────────────────── 何姨线下午戏（HE_03–HE_06）─────────────────────────

  // HE_03 借条背面（线索 3/4），接在老秦的 QIN_06 之后
  main.he03 = { id: 'he03', title: '借条背面', when: 'town', at: 'veg', who: 'qin',
    need: { day: [20, 24], flags: ['he2'], seen: ['qin_06'] }, beats: [
    { enter: 'qin', slot: 2 },
    ['qin', '老周，何姨走前把老煎锅托付给我，说哪天有肯老实换油的人盘下铺子，再拿出来。'],
    ['qin', '她女儿在城北桂花苑新小区。你找龚师傅打听，何姨走那天就是坐他的 7 路车！'],
    { exit: 'qin' },
    ['n', '原来老煎锅不是忘带走，是何姨故意留给下一任的考题。'],
    { fx: { set: ['he3'] } }
  ] };

  // HE_04 坐 7 路去城北（线索 4/4，解锁何姨女儿家）
  main.he04 = { id: 'he04', title: '坐 7 路去城北', when: 'town', at: 'depot', who: 'gong',
    need: { day: [21, 25], flags: ['he1', 'he2', 'he3'], aff: { gong: 4 } }, beats: [
    { enter: 'gong', slot: 2 },
    ['gong', '打听何姨？巧了，她搬家那天就坐的我那班 7 路！城北桂花苑三楼，下车走五分钟。'],
    ['gong', '她临下车还回望了柳河街一眼。得空带两根新油炸的油条去，她一闻就晓得你过没过关！'],
    { exit: 'gong' },
    { fx: { set: ['heyi_lead'] } }
  ] };

  // HE_05 老煎锅还好使吗
  main.he05 = { id: 'he05', title: '老煎锅还好使吗', lead: '何姨在城北女儿家', when: 'town', at: 'heyi',
    need: { day: [22, 27], flags: ['heyi_lead'] }, beats: [
    { enter: 'heyi', slot: 2 },
    ['n', '三楼阳台上摆着绿萝和两口土陶泡菜坛，墙角立着根红木拐杖。'],
    ['heyi', '小龚昨晚就打电话跟我报信了！快进屋，那口老煎锅还好使不？莫拿洗洁精刷哈！'],
    ['z', '黑亮着呢，老秦手把手教我养的。今早现炸了两根油条，还热乎，您给打个分。'],
    ['heyi', '不用咬，隔着油纸闻起就清亮！看来抽屉里那张“胡”字破单子，你真看懂了？'],
    ['z', '正想问您！那个红圈圈着的“胡”字，是批发市场那个老胡？'],
    ['heyi', '就是他！去年连着三天劝我换没票散装油，我当面撕了单子圈了个字压抽屉底。'],
    ['heyi', '我膝盖撑不住被迫关门，就怕接手的人被低价晃花眼。你没着他的道，要得！'],
    ['n', '她掰了小截油条慢慢嚼着，眼角笑出深纹，像又闻见了柳河街五点半的早风。'],
    { fx: { set: ['he_met'] } }
  ] };

  // HE_06 招牌写啥子（紧接 HE_05）
  main.he06 = { id: 'he06', title: '招牌写啥子', lead: '何姨还有句话想交代', when: 'town', at: 'heyi',
    need: { day: [22, 27], flags: ['heyi_lead'], seen: ['he05'] }, beats: [
    { enter: 'heyi', slot: 2 },
    ['heyi', '听小龚摆，你门头那块白板还空起？我卖了十一年，也只写过“早点”俩字。'],
    ['heyi', '去年冬天要不是膝盖实在站不住，我舍不得走。我就怕新来的人把那口锅砸咯。'],
    ['heyi', '现在尝过你这根油条，我心里那块石头总算落地了。'],
    { choice: [
      { label: '问她招牌该写啥', hint: '听前辈拿主意',
        fx: { set: ['he_sign'] },
        then: [
          ['z', '何姨，您干了十一年，您说我这招牌该写几个啥字？'],
          ['heyi', '我哪晓得嘛！街坊们嘴里天天叫你啥子，你就照着往上写。'],
          ['heyi', '字写歪了不要紧，锅里别歪就行。']
        ] },
      { label: '谢她留下的条子', hint: '说胃病的事',
        fx: { set: ['he_thanks'] },
        then: [
          ['z', '我在食品厂吃了二十年回锅油，胃早就吃坏了，兜里天天揣着胃药。'],
          ['z', '您抽屉里那张条子，不是写给外人的，我是真认。'],
          ['n', '何姨没再说话，起身从阳台抱来一罐酸香扑鼻的老坛泡萝卜。'],
          ['heyi', '拿回去配白粥。胃平了，人就踏实，店也就稳了。']
        ] }
    ] },
    { exit: 'heyi' }
  ] };

  // ───────────────────────── 任意日 ─────────────────────────

  // 危机：小宋的病人家属找上门（SONG_04 分支 B），小宋陪着来
  main.crisis = { id: 'crisis', title: '找上门', when: 'close', light: 'night', beats: [
    { sfx: 'knock' },
    ['n', '天黑透了，卷帘门被人拍得咚咚响。拉开一条缝，小宋扶着个满脸焦急的中年人站门口。'],
    { enter: 'neighbor', slot: 1 },
    { enter: 'song', slot: 2 },
    ['neighbor', '我爸刚出院，宋护士说你这儿粥干净！喝完回去反酸吐了一宿，这咋个算！'],
    { prop: 'paper', label: '病历' },
    ['z', '……慢点说，吃的哪样？昨天卖的粥和油条，我自己收摊也吃了。'],
    ['song', '周叔，是不是你这儿的油惹的事，医院下不了结论。'],
    ['song', '可让你这儿喝出院第一顿，是我写在护士站黑板上的，我得带人来问一句。'],
    ['neighbor', '我不是来敲竹杠的。老周，一条街住着，你给我个实在说法。'],
    ['n', '喉咙口忽然泛起一股熟悉的酸水。那滋味我吃过二十年，骗不了自己。'],
    { choice: [
      { label: '停业整改', hint: '花 400 元，停一天',
        fx: { set: ['crisis_rectify'] },
        then: [
          ['z', '明天不开门。医药费我出，油、锅、料，全部换新的。'],
          { prop: 'paper', label: '停业整改' },
          ['song', '停业条子我帮你写。你那字歪歪扭扭的，病人看着更慌。'],
          ['song', '就写“停业一天，换油”。别的废话一句别写，做出来给街坊看。']
        ] },
      { label: '逐个退赔', hint: '退赔 260 元',
        fx: { set: ['crisis_refund'] },
        then: [
          { prop: 'cash', label: '零钱盒里的钱' },
          ['z', '药费我全包。今天吃过的街坊，来一个我退一个。'],
          ['neighbor', '……要得，冲你这话，我认这个账。'],
          ['song', '周叔，钱退了。那口锅里的油呢？明天还接着用不？'],
          ['z', '……倒了，换新的。']
        ] },
      { label: '硬撑', hint: '明天照常开门',
        fx: { set: ['crisis_hold'] },
        then: [
          ['z', '我的早饭我自己天天吃，我都没事。出院的人本来胃就娇气。'],
          ['song', '周叔，你别拿话顶我。你围裙兜里那板胃药，我头回就看见了。'],
          ['n', '她没再多说一个字，转身扶着人走入夜色里。店门敞着，风直往里灌。']
        ] }
    ] },
    { exit: 'neighbor' }, { exit: 'song' }
  ] };

  main.rescue = { id: 'rescue', title: '零钱盒', when: 'open', light: 'dawn', beats: [
    { enter: 'landlord', slot: 2 },
    ['landlord', '老周，零钱盒拿来我看一眼。莫藏。'],
    ['n', '盒子里几个钢镚，一张进货的欠条。我自己都不想看。'],
    ['landlord', '两天了。明天的货，你拿啥子去进？'],
    ['z', '……米还有半袋。油条可以少炸点。'],
    ['landlord', '我不是来催租的。我是怕你明天这扇门拉不起来。'],
    { choice: [
      { label: '卖一件设备', hint: '到手 300 元',
        fx: { set: ['s_sold'] },
        then: [
          ['landlord', '收旧货的我认得。喊他下午来拉，不杀你价。'],
          ['z', '要得。能卖的先卖一件。煎锅不卖。']
        ] },
      { label: '向小满借', hint: '到手 250 元，要还', need: { aff: { man: 3 } },
        fx: { set: ['s_borrow'] },
        then: [
          { enter: 'man', slot: 1 },
          { prop: 'envelope', label: '信封' },
          ['man', '钱在里头。莫打条子，我记性比尺子准。'],
          ['z', '我还。下个礼拜就开始还。'],
          ['man', '还不上就拿葱油饼抵。糖糖爱吃。'],
          { exit: 'man' }
        ] },
      { label: '再撑一天', hint: '今天少备点货',
        fx: { flow: 0.85, set: ['s_refuse'] },
        then: [
          ['z', '再撑一天。今天少备点，卖完就收。'],
          ['landlord', '犟。……要得，明天我还来。']
        ] }
    ] },
    { exit: 'landlord' }
  ] };

  // ───────────────────────── 事件 ─────────────────────────

  var powderLater = { days: 3, fx: { set: ['e_powder_due'] }, note: '这两天总有人问：粥是不是换了做法。' };

  var events = [

    { id: 'e_powder', title: '增香粉', when: 'open', need: { day: [4, 9] }, weight: 1.3, once: true, cool: 5, beats: [
      { enter: 'powder', slot: 2 },
      { prop: 'powder', label: '增香粉' },
      ['powder', '老板，撒一勺，香得半条街都闻得到！'],
      ['z', '袋子上怎么一个字都没有？'],
      ['powder', '厂里直接出的嘛，省下的包装钱都让给你了。'],
      ['powder', '公交站那辆早餐车，用了一个礼拜，队排好长。'],
      ['z', '里头是啥子？我以前管进货，没字的东西不签收。'],
      ['powder', '哎呀老板，现在你自己当家，哪个要你签字嘛。'],
      { choice: [
        { label: '推回去', hint: '香不过早餐车',
          fx: { flowNext: 0.95 },
          then: [
            ['z', '不要。你拿走。'],
            ['powder', '要得。等你门口没人了，再找我。']
          ] },
        { label: '试一次', hint: '10 元一包，更香',
          fx: { cash: -10, burn: 8, flow: 1.15, set: ['powder_used'], later: powderLater },
          then: [
            ['powder', '一勺就够。多了发苦。'],
            ['n', '我把小包塞进围裙兜。手在兜里捏了半天。']
          ] },
        { label: '用了别声张', hint: '30 元一袋，客更多',
          fx: { cash: -30, burn: 18, flow: 1.25, set: ['powder_used', 'powder_hidden'], later: powderLater },
          then: [
            ['powder', '懂行！哪个问起，都说是换了新米。'],
            ['z', '……嗯。'],
            ['n', '这一声“嗯”，跟我在厂里签字那阵一个声气。']
          ] }
      ] },
      { prop: 'powder', off: true },
      { exit: 'powder' }
    ] },

    { id: 'e_powder_after', title: '香得不对', when: 'close', need: { flags: ['powder_used', 'e_powder_due'] }, weight: 3, once: true, cool: 3, beats: [
      { enter: 'kid', slot: 1 },
      ['kid', '老板，你家粥是不是换配方了？'],
      ['kid', '我同桌说喝完一上午口干，上课一直要水喝。'],
      ['z', '……你同桌喝了几碗？'],
      ['kid', '就一碗。他平时都不喝水的。'],
      { exit: 'kid' },
      { enter: 'song', slot: 2 },
      ['song', '周叔，我也想问。这几天的粥，香得不对。'],
      ['song', '米香是往下沉的。这个香往鼻子里冲。'],
      { choice: [
        { label: '认了', hint: '剩的半袋扔掉',
          fx: { burn: -10, rep: -1, aff: { song: 1 }, clear: ['powder_hidden'], set: ['e_powder_admit'] },
          then: [
            { prop: 'powder', label: '增香粉' },
            ['z', '加了东西。就这袋，没字的。我扔了。'],
            { prop: 'powder', off: true },
            ['song', '嗯。这回不记病历。我就当没闻见过。']
          ] },
        { label: '说是新米', hint: '这事就过去了',
          fx: { burn: 6, aff: { song: -2 }, set: ['powder_hidden', 'e_powder_deny'] },
          then: [
            ['z', '换了新米。东北的，香些。'],
            ['song', '……哦。东北的。'],
            ['n', '她把粥钱放下就走了，没等我找零。']
          ] }
      ] },
      { exit: 'song' }
    ] },

    { id: 'e_recycler', title: '没挂牌的三轮', when: 'close', need: { day: [5], oilAge: [2] }, weight: 1, once: true, cool: 5, beats: [
      { enter: 'recycler', slot: 2 },
      { prop: 'oilcan', label: '废油' },
      ['recycler', '老板，废油有噻？我出四十一桶。'],
      ['z', '回收站的车才给十块。你怎么给得起四十？'],
      ['recycler', '所以找我嘛。现钱，不开票，不啰嗦。'],
      ['z', '拉到哪儿去？'],
      ['recycler', '这个你就莫问了。问了你也睡不着。'],
      ['n', '门口停了辆没挂牌的三轮。桶上的字都磨没了。'],
      ['n', '厂里的废油，每个月也有人来拉。我从来没问过。'],
      { choice: [
        { label: '等回收站的车', hint: '到手 10 元，有收据',
          fx: { cash: 10, burn: -2, set: ['e_oil_legal'] },
          then: [
            ['z', '不卖。我等回收站的车，人家给收据。'],
            ['recycler', '十块钱的命。']
          ] },
        { label: '卖给他', hint: '到手 40 元',
          fx: { cash: 40, burn: 8, set: ['e_oil_sold'] },
          then: [
            { sfx: 'coin' },
            ['recycler', '爽快。下回还找你。'],
            ['n', '桶搬上了三轮，盖子没拧紧。我看见了，没开腔。']
          ] }
      ] },
      { prop: 'oilcan', off: true },
      { exit: 'recycler' }
    ] },

    { id: 'e_helper', title: '招人吗', when: 'close', need: { day: [6], not: ['helper'] }, weight: 1.2, once: true, cool: 5, beats: [
      { enter: 'guifen', slot: 2 },
      ['guifen', '老板，招人不？我在门口看了你三天了。'],
      ['guifen', '你一个人又炸又盛又收钱，油条都炸老了两根。'],
      ['z', '……炸老的那两根，是给龚师傅的。'],
      ['guifen', '哦。那我包子包得快，洗碗收钱都得行，不偷嘴。'],
      ['z', '工钱我给不了多少。'],
      ['guifen', '一天三十五。五点到，收了摊就走。'],
      ['guifen', '下午不得行。屋头离不得人。'],
      { choice: [
        { label: '明早来吧', hint: '每天工钱 35 元',
          fx: { helper: true, set: ['e_guifen_hired'] },
          then: [
            ['z', '明早五点。围裙我这儿有，就是大了点。'],
            ['guifen', '哎！我自己带了的。你看，都系上了。']
          ] },
        { label: '再等等', hint: '还是一个人忙',
          fx: { set: ['e_guifen_wait'] },
          then: [
            ['z', '再等等。眼下我一个人还转得开。'],
            { prop: 'paper', label: '电话号码' },
            ['guifen', '那我留个电话。转不开了就打，我走路十分钟。']
          ] }
      ] },
      { exit: 'guifen' }
    ] },

    { id: 'e_helper_take', title: '保温桶', when: 'close', need: { helper: true, day: [10] }, weight: 1.2, once: true, cool: 5, beats: [
      { enter: 'guifen', slot: 2 },
      ['n', '桂芬的布袋鼓着，露出半个保温桶盖。'],
      ['z', '桂芬。'],
      ['guifen', '……是剩的粥。锅底那点，都起锅巴了。'],
      ['guifen', '我想着反正要倒。老板，我不是那种人，真的。'],
      { choice: [
        { label: '先问问', hint: '每天少卖一碗粥',
          fx: { cash: -10, rep: 1, set: ['e_guifen_trust'] },
          then: [
            ['z', '带给哪个的？'],
            ['guifen', '我婆婆。躺了两年了，只咽得下稀的。'],
            ['z', '往后莫等锅底。头一锅熬好，先给她盛。'],
            ['guifen', '那……那从我工钱里扣。'],
            ['z', '不扣。一碗粥，七毛钱的米。']
          ] },
        { label: '扣一天工钱', hint: '省下 35 元',
          fx: { cash: 35, rep: -1, set: ['e_guifen_docked'],
            later: { days: 3, fx: { rep: -1 }, note: '后来才听说，那粥是带给她卧床的婆婆的。' } },
          then: [
            ['z', '规矩是规矩。今天的工钱不算。'],
            ['guifen', '……哎。'],
            ['n', '她把保温桶里的粥倒回了锅里。一滴没洒。']
          ] },
        { label: '让她别来了', hint: '明天起一个人',
          fx: { helper: false, rep: -1, set: ['e_guifen_fired'],
            later: { days: 2, fx: { rep: -1 }, note: '小满说，桂芬家里有个卧床的婆婆。' } },
          then: [
            ['z', '明天不用来了。工钱结到今天。'],
            ['guifen', '要得。围裙我洗了再还你。'],
            ['n', '话那么密的一个人，走的时候一句都没多说。']
          ] }
      ] },
      { exit: 'guifen' }
    ] },


    { id: 'e_vlogger', title: '免单换视频', when: 'open', need: { day: [9], rep: [55] }, weight: 1, once: true, cool: 5, beats: [
      { enter: 'vlogger', slot: 2 },
      { prop: 'phone', label: '手机支架' },
      ['vlogger', '老板！我粉丝两万，这条街我先拍你家。'],
      ['vlogger', '一套免单，我出一条视频，带定位，稳赚。'],
      ['z', '吃了好，你就说好。那要是不好呢？'],
      ['vlogger', '哎呀，都免单了，自然就是好嘛。'],
      ['z', '那我这三十块，买的是你一句话？'],
      ['vlogger', '老板，你这么说就没意思了。这叫合作。'],
      { choice: [
        { label: '免单', hint: '送出一套 30 元',
          fx: { cash: -30, flow: 1.15, set: ['e_vlog_free'],
            later: { days: 2, fx: { rep: 2, burn: 2 }, note: '那条探店视频里，粥冒着热气。夸得有点过。' } },
          then: [
            ['z', '……要得。坐嘛。'],
            ['vlogger', '老板上道！来，看镜头，笑一个。'],
            ['n', '我笑了。脸上的肉不大听使唤。']
          ] },
        { label: '照价收钱', hint: '他不一定发',
          fx: { rep: 1, set: ['e_vlog_paid'] },
          then: [
            ['z', '该多少是多少。拍，随你拍。'],
            ['vlogger', '……行吧。来碗粥。'],
            ['n', '他付了钱，吃完点了点头。手机一直没举起来。']
          ] },
        { label: '请他走', hint: '少一次露脸',
          fx: { rep: -1, aff: { zheng: 1 }, set: ['e_vlog_refuse'] },
          then: [
            ['z', '不拍。后头还有人等着买。'],
            ['vlogger', '这条街又不止你一家。'],
            ['n', '小郑排在队尾，往本子上记了一行。']
          ] }
      ] },
      { prop: 'phone', off: true },
      { exit: 'vlogger' }
    ] },

    { id: 'e_aunty', title: '三十份', when: 'open', need: { day: [7] }, weight: 1, once: true, cool: 5, beats: [
      { enter: 'aunty', slot: 2 },
      { prop: 'paper', label: '接龙名单' },
      ['aunty', '老周！我们小区群里接龙，要三十份。'],
      ['aunty', '粥加油条。明早七点前，送到门卫室。'],
      ['aunty', '量大嘛，你打个七折。我都跟群里说好了。'],
      ['z', '你都说好了，才来问我？'],
      ['aunty', '哎呀，先说好了才有人接龙噻。'],
      ['z', '七点前……正是我门口人最多的时候。'],
      ['aunty', '所以才来跟你商量嘛。'],
      { choice: [
        { label: '三十份全接', hint: '明天进账 90 元',
          fx: { flowNext: 0.8, set: ['e_group_all'],
            later: { days: 1, fx: { cash: 90, rep: -1 }, note: '三十份七点前送到了。门口有人等不及，走了。' } },
          then: [
            ['z', '接。我四点起来熬。'],
            ['aunty', '爽快！货到了我转你，一分不少。']
          ] },
        { label: '接十五份', hint: '明天进账 45 元',
          fx: { flowNext: 0.92, set: ['e_group_half'],
            later: { days: 1, fx: { cash: 45 }, note: '十五份送到了。刘姐说，下回还是要三十。' } },
          then: [
            ['z', '十五份。再多，门口的人要干等。'],
            ['aunty', '要得嘛。剩下的我找公交站那辆车。']
          ] },
        { label: '不接', hint: '散客照常',
          fx: { aff: { gong: 1 }, set: ['e_group_no'] },
          then: [
            ['z', '接不了。六点零五，有人要赶头班车。'],
            ['aunty', '一个司机顶我三十份？要得，你有原则。']
          ] }
      ] },
      { prop: 'paper', off: true },
      { exit: 'aunty' }
    ] },

    { id: 'e_tv', title: '老街的早晨', when: 'open', need: { day: [11] }, weight: 0.8, once: true, cool: 5, beats: [
      { enter: 'tv', slot: 2 },
      ['tv', '师傅您好，我们台在拍“老街的早晨”。'],
      ['tv', '等下客人来了，您能不能笑得开心一点？'],
      ['z', '我平时就这个脸。'],
      ['tv', '您再端一碗粥，对着镜头说句“几十年老味道”。'],
      ['z', '我开了才十来天。几十年的是前头那位何姨。'],
      ['tv', '没关系，观众看不出来的。'],
      { choice: [
        { label: '照常做', hint: '拍到什么算什么',
          fx: { rep: 2, set: ['e_tv_plain'] },
          then: [
            ['z', '你们拍你们的。那句词我说不出口。'],
            ['n', '后来播出来，镜头里是赵爷爷在低头数硬币。']
          ] },
        { label: '摆拍一回', hint: '今天客流多一成',
          fx: { flow: 1.12, rep: 1, burn: 3, set: ['e_tv_staged'] },
          then: [
            ['z', '几、几十年老味道。'],
            ['tv', '好！再来一条，笑自然一点。'],
            ['z', '……几十年老味道。'],
            ['n', '第二遍顺多了。顺得我自己心头一紧。']
          ] },
        { label: '不拍', hint: '机器转去别家',
          fx: { flow: 0.95, set: ['e_tv_no'] },
          then: [
            ['z', '不拍了。机器挡着人排队了。'],
            ['tv', '行。那我们去公交站那辆车。']
          ] }
      ] },
      { exit: 'tv' }
    ] },

    { id: 'e_water', title: '水黄了', when: 'open', need: { day: [12] }, weight: 0.8, once: true, cool: 5, beats: [
      { enter: 'gong', slot: 1 },
      { prop: 'mug', label: '茶缸' },
      ['gong', '老周！你这个水不对头。'],
      ['gong', '我缸子里接的，茶叶还没放，水先黄了。'],
      { sfx: 'pour' },
      ['n', '我拧开龙头。流出来的水带锈色，一股铁腥气。'],
      ['gong', '准是桥头又在挖管子。年年挖，说下午才修得好。'],
      ['z', '我粥还没下米。一锅要十二碗水。'],
      ['gong', '那你快点拿主意。我那趟头班车，不等人的。'],
      { choice: [
        { label: '买桶装水', hint: '花 40 元',
          fx: { cash: -40, rep: 1, set: ['e_water_buy'] },
          then: [
            ['z', '我去街口扛几桶。四十就四十。'],
            ['gong', '要得！茶我收了班回来再泡。']
          ] },
        { label: '不做汤水', hint: '只卖干的，客人少',
          fx: { flow: 0.75, rep: 1, set: ['e_water_stop'] },
          then: [
            { prop: 'paper', label: '今日无粥' },
            ['z', '粥和豆浆今天不做。我写张条子贴上。'],
            ['gong', '那我干啃油条。要得，炸老点就不噎。']
          ] },
        { label: '烧开了照用', hint: '不花钱，照常卖',
          fx: { burn: 10, set: ['e_water_used'] },
          then: [
            ['z', '烧开了一样的。厂里也是这么……烧开了就行。'],
            ['gong', '……我今天喝自己带的。']
          ] }
      ] },
      { prop: 'mug', off: true },
      { exit: 'gong' }
    ] },

    { id: 'e_leftover', title: '剩下的', when: 'close', need: { day: [3, 8] }, weight: 1.2, once: true, cool: 5, beats: [
      { enter: 'qin', slot: 2 },
      ['n', '锅里剩了两碗粥。筐里四根油条，凉了。'],
      ['qin', '剩了？'],
      ['z', '头几天，备多了。心里没个数。'],
      ['qin', '何姨那阵，剩的都留给巷口那老两口。'],
      ['qin', '收废品的。天天这个点从门口过。'],
      ['z', '我晚饭还没着落。……这个也是饭。'],
      { choice: [
        { label: '留给老两口', hint: '晚饭另买，8 元',
          fx: { cash: -8, set: ['e_leftover_give'],
            later: { days: 2, fx: { rep: 1 }, note: '巷口老两口把门前的纸箱捆走了，没要钱。' } },
          then: [
            { do: 'tap', label: '装袋，挂在门把上' },
            ['qin', '他们不进门的。挂外头就要得。'],
            ['z', '粥我多套了个袋子，怕洒。']
          ] },
        { label: '自己当晚饭', hint: '省一顿饭钱',
          fx: { set: ['e_leftover_self'] },
          then: [
            ['z', '我自己吃。省一顿。'],
            ['n', '凉油条泡粥。吃完，我摸了摸兜里那板药。']
          ] }
      ] },
      { exit: 'qin' }
    ] },

    { id: 'e_gas', title: '检修通知', when: 'open', need: { day: [6] }, weight: 0.9, once: true, cool: 5, beats: [
      { enter: 'landlord', slot: 2 },
      { prop: 'paper', label: '检修通知' },
      ['landlord', '老周，门上贴的通知你没看？'],
      ['landlord', '燃气检修，七点到八点半。灶不准开。'],
      ['z', '七点到八点半？那是我卖得最好的时候。'],
      ['landlord', '跟我说没用。人家是带着表来的。'],
      ['z', '一个半钟头，少说四十碗粥。'],
      ['landlord', '跟我算账？算账我比你凶。咋个弄，快说。'],
      { choice: [
        { label: '等修完再开', hint: '只卖半个早晨',
          fx: { shift: 0.6, rep: 1, set: ['e_gas_wait'] },
          then: [
            ['z', '八点半再开火。'],
            ['landlord', '要得。我喊他们先弄你这一段。']
          ] },
        { label: '赶在七点前卖', hint: '早开早收',
          fx: { shift: 0.75, flow: 1.1, set: ['e_gas_early'] },
          then: [
            ['z', '我现在就开。卖到七点收。'],
            ['landlord', '那你手脚快点。']
          ] },
        { label: '照常开火', hint: '整个早晨照卖',
          fx: { burn: 8, set: ['e_gas_risk'],
            later: { days: 1, fx: { rep: -2 }, note: '有人看见，检修那阵这口灶还开着。' } },
          then: [
            ['z', '我把火关小点。'],
            ['landlord', '……我啥子都没听到哈。我没来过。']
          ] }
      ] },
      { prop: 'paper', off: true },
      { exit: 'landlord' }
    ] },

    { id: 'e_rain_takeout', title: '十一单', when: 'open', light: 'rain', need: { weather: 'rain', day: [3] }, weight: 1.5, once: false, cool: 6, beats: [
      { sfx: 'rain' },
      { enter: 'ali', slot: 2 },
      { prop: 'phone', label: '外卖单' },
      ['ali', '周叔周叔，下雨了，单子爆了！'],
      ['ali', '光你这一家，我手上挂了十一单。十一单！'],
      ['n', '门口几个老人正在收伞，伞尖的水滴了一地。'],
      ['ali', '全接的话我来回跑。就是堂食的要等。'],
      ['z', '你雨衣怎么只穿了半边？'],
      ['ali', '哥……叔，莫管雨衣了，系统在读秒！'],
      { choice: [
        { label: '全接', hint: '今天客流多三成',
          fx: { flow: 1.3, rep: -1, aff: { ali: 1 } },
          then: [
            ['z', '接。路滑，你骑慢点。'],
            ['ali', '慢了要扣钱的！走了走了！']
          ] },
        { label: '接一半', hint: '今天客流多一成',
          fx: { flow: 1.12 },
          then: [
            ['z', '接六单。别的你推了。'],
            ['ali', '要得。六单也够我跑湿一身了。']
          ] },
        { label: '只做堂食', hint: '外卖今天不接',
          fx: { flow: 0.92, rep: 1, aff: { zhao: 1, ali: -1 } },
          then: [
            ['z', '今天不接。门口站的都是老人。'],
            ['ali', '……好嘛。那我去别家等单了。']
          ] }
      ] },
      { prop: 'phone', off: true },
      { exit: 'ali' }
    ] },


    { id: 'e_complaint', title: '评论三百条', when: 'open', need: { day: [13], burn: [35] }, weight: 1.4, once: true, cool: 5, beats: [
      { enter: 'neighbor', slot: 1 },
      { prop: 'phone', label: '投诉视频' },
      ['neighbor', '老周，你看一下这个。昨晚上发的。'],
      ['neighbor', '说在柳河街吃了早饭，烧心烧了一上午。'],
      ['neighbor', '没点名。可评论里有人认出你家门头了。'],
      ['z', '……门头是白的，怎么认得出来？'],
      ['neighbor', '就是白的才好认噻。整条街就你一家没字。'],
      ['neighbor', '三百多条了。你说句话不嘛？'],
      { choice: [
        { label: '公开回应', hint: '今天客人少一成',
          fx: { burn: -12, rep: -2, flow: 0.9, aff: { zheng: 1 }, set: ['e_complaint_public'] },
          then: [
            ['z', '我回。哪天的油、哪家的料，照实写。'],
            ['neighbor', '照实写？那写出来可不好看哦。'],
            ['z', '不好看就不好看。你帮我打字，我说。']
          ] },
        { label: '私下退钱', hint: '退赔 30 元',
          fx: { cash: -30, burn: -6, set: ['e_complaint_refund'] },
          then: [
            ['z', '帮我问一下是哪个。钱我退，药我买。'],
            ['neighbor', '要得。他删不删，我可不敢保。']
          ] },
        { label: '不理', hint: '今天照常开门',
          fx: { rep: -3, burn: 4, flow: 0.88, set: ['e_complaint_ignore'] },
          then: [
            ['z', '没点名。我一回，反倒是认了。'],
            ['n', '到中午，视频底下的评论过了五百。我没再点开。']
          ] }
      ] },
      { prop: 'phone', off: true },
      { exit: 'neighbor' }
    ] }
  ];

  return { main: main, events: events };
});
