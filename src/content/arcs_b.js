// 常客线 B：龚师傅 / 小满 / 小郑 / 老秦。格式见 docs/narrative/FORMAT_V5.md（V5），基础字段见 docs/CONTENT_SPEC.md §5、§7。
// 剧情来源：docs/narrative/叙事重构总设计文档.txt 第五部分 5.5–5.8。
// 早市段落 → beats（对白进 say.chat）；收摊后 → scenes 里 when:'close' + auto；下午 → scenes 里 when:'town' + at。
// QIN_01 养锅由主线 m02_close 负责，这里从 QIN_02 写起。
// 自造旗标一律带前缀 gong_ / man_ / zheng_ / qin_。
BSX.define('content/arcs_b', function () {

  /* ───────────────────────── 龚师傅 ───────────────────────── */
  var gong = {
    first: '六点零五到，嗓门比喇叭大。零钱一个钢镚不差。',
    usual: ['soy', 'youtiao:老'],
    facts: {
      f_exact: '龚师傅开 7 路头班车，六点十分发车。零钱正好，莫数。',
      f_tea: '煮茶叶蛋的茶是龚师傅带的。何姨就拿这个茶煮，蛋壳先敲裂。',
      f_river: '他说柳河街脚底下从前是河。我店门口那块是老码头。',
      f_fresh: '油清亮的时候，他说油条脆得一路上都是香的。',
      f_oil: '油旧了他不骂人，只说今天光灌豆浆。换了油他再要油条。',
      f_retire: '龚师傅二十七号退休，开了三十一年。最后一班，他想开到我门口。',
      f_bridge: '何姨那年修路，天不亮把粥端到桥头去卖，笨了三个月。',
      f_morning: '退休第二天，他八点半才来。四点半就醒了，摸黑走到车场才想起不用去。'
    },
    mementos: {
      m_mug: { name: '搪瓷茶缸', text: '掉了漆，缸底一圈茶垢。他说先搁我架子上，明天还这个点。', kind: 'mug' }
    },
    beats: [
      // GONG_01 豆浆灌缸里
      { id: 'gong_01', need: { day: [2, 4] }, key: true, at: 'early',
        order: ['soy', 'youtiao:老'], act: 'coins',
        say: {
          in: '豆浆灌缸里！油条炸老点！',
          chat: [['a', '油条炸老点，咬下去要听得到响动！'], ['z', '来得及。您开 7 路的？'], ['a', '六点十分头班车，全车人等我一个。'], ['a', '钱正好，莫数了，发车！']],
          good: '要得！是老法子炸的。', ok: '还将就。明天再老点。', bad: '老是老，莫给我炸焦嘛。', slow: '快点哦，车不等人！', out: '走了，发车！'
        },
        fx: { fact: ['gong', 'f_exact'] }, fxGood: { aff: { gong: 1 } } },

      // GONG_02 一包老茶 ✦ 茶叶蛋
      { id: 'gong_02', need: { day: [4, 7], seen: ['gong_01'] }, key: true, at: 'early',
        order: 'usual',
        say: {
          in: '老两样！给你带了包茶。',
          chat: [['a', '搁灶边了。何姨就拿这个茶煮蛋。'], ['z', '您认得何姨？'], ['a', '吃了她十一年早饭噻。'], ['a', '蛋壳先敲裂，才进味。走了！']],
          good: '火候跟上了，有点像她。', ok: '还成。比头回强。', bad: '今天炸嫩了，没得响动。', slow: '老周，还有四分钟哈！', out: '茶叶搁你灶边了。走了！'
        },
        fx: { unlock: 'teaegg', fact: ['gong', 'f_tea'] }, fxGood: { aff: { gong: 1 } } },

      // GONG_04 油旧了不骂人 · 分支 A：油用了 ≤ 1 天
      { id: 'gong_04a', group: 'gong_04', need: { day: [9, 13], seen: ['gong_02'], oilAge: [0, 1] }, key: true, at: 'early',
        order: 'usual', hide: true,
        say: {
          in: '老样子！你晓得的。',
          chat: [['a', '看到你倒油了，清亮！'], ['a', '油条脆得一路上都是香的。']],
          good: '脆！一路上都是香的。', ok: '要得，将就。', bad: '咋个，今天手生了？', slow: '各位乘客，司机还没吃。', out: '走了！明天六点零五。'
        },
        fx: { fact: ['gong', 'f_fresh'] }, fxGood: { aff: { gong: 1 } } },

      // GONG_04 油旧了不骂人 · 分支 B：油用了 ≥ 3 天
      { id: 'gong_04b', group: 'gong_04', need: { day: [9, 13], seen: ['gong_02'], oilAge: [3] }, key: true, at: 'early',
        order: ['soy'],
        say: {
          in: '今天光灌豆浆，不要油条。',
          chat: [['a', '炸老的最吃油，何姨是三天一换。'], ['z', '……我明天换。'], ['a', '我啥子都没说哈。'], ['a', '换了油我再要油条。']],
          good: '豆浆没得毛病。', ok: '嗯。灌满就行。', bad: '咋个豆浆都不烫了？', slow: '算了算了，路上喝。', out: '换了油，我再要油条。'
        },
        fx: { fact: ['gong', 'f_oil'], set: ['gong_sawold'] } },

      // ── 补位节拍（稿子没有单独段落，按稿子写明的后果补的普通来客；校验要求每人 ≥ 8 拍）──
      // GONG_05 之后：他自己记着二十七号
      { id: 'gong_x_count', need: { day: [18, 22], seen: ['gong_05'] }, at: 'early',
        order: 'usual', hide: true,
        say: {
          in: '老样子！剩几趟了。',
          chat: [['a', '二十七号，莫忘了开门。'], ['z', '开。早点开。']],
          good: '安逸。还能吃几回。', ok: '要得。', bad: '今天不脆，扣你一分。', slow: '车不等人，我也不等。', out: '六点零九。走了！'
        },
        fxGood: { aff: { gong: 1 } } },

      // PRS_07 并线通知之后，按老周怎么处理分三种
      { id: 'gong_x_posted', group: 'gong_x_route', need: { day: [24, 26], flags: ['s_route_posted'] }, key: true, at: 'early',
        order: 'usual',
        say: {
          in: '门口贴出来了？厚道。',
          chat: [['a', '要得，老实人的办法。'], ['a', '街坊早晚要晓得，不如从你这儿晓得。'], ['a', '少几个人，你莫怨我。']],
          good: '站撤得脱，这口撤不脱。', ok: '嗯。吃嘛。', bad: '心头有事，吃不出味。', slow: '走了，拿到车上吃。', out: '走了，发车！'
        } },
      { id: 'gong_x_bridge', group: 'gong_x_route', need: { day: [24, 26], flags: ['s_bridge_stall'] }, key: true, at: 'early',
        order: 'usual',
        say: {
          in: '桥头那口子，人多吧？',
          chat: [['a', '那一站我闭到眼睛都报得出。'], ['a', '笨办法，何姨就是这么熬的。']],
          good: '站撤得脱，这口撤不脱。', ok: '嗯。吃嘛。', bad: '心头有事，吃不出味。', slow: '走了，拿到车上吃。', out: '走了，发车！'
        } },
      { id: 'gong_x_hidden', group: 'gong_x_route', need: { day: [24, 26], flags: ['s_route_hidden'] }, key: true, at: 'early',
        order: 'usual',
        say: {
          in: '站的事，你没贴？',
          chat: [['a', '随你。'], ['a', '站牌上贴起的，认得字的都看得到。']],
          good: '嗯，油条还是好的。', ok: '嗯。吃嘛。', bad: '心头有事，吃不出味。', slow: '走了，拿到车上吃。', out: '走了，发车！'
        } },

      // GONG_07 八点半的早饭（必发）· 留下「搪瓷茶缸」
      { id: 'gong_07', need: { day: [28, 28] }, key: true, at: 'late',
        order: [{ wish: '汤水' }],
        say: {
          in: '八点半了，整口带汤的。',
          chat: [['a', '四点半就醒了，摸黑走到车场才想起不用去。'], ['z', '坐嘛，今天不赶车。'], ['a', '不赶车，我还不会点菜了。'], ['a', '茶缸先搁你架子上哈，明天还这个点。']],
          good: '原来早饭可以坐到吃。', ok: '慢慢吃，是这个味。', bad: '不赶车，嘴还刁起来了。', slow: '不急不急。我今天不赶。', out: '明天……还是这个点哈。'
        },
        fx: { memento: 'm_mug', fact: ['gong', 'f_morning'], set: ['gong_mug'] }, fxGood: { aff: { gong: 1 } } }
    ],
    barks: {
      in: ['老样子！六点零五，没晚。', '豆浆灌缸里，灌满！', '油条炸老，零钱正好。', '各位乘客，司机先吃。'],
      inRain: ['落雨天，车要慢慢开。', '雨刮器又该换了。', '这种雨，从前河要涨水。'],
      inOilOld: ['今天油条少来一根。', '锅头颜色深了哈。', '何姨是三天一换。'],
      inPriceUp: ['涨了？等我重数。', '多两毛，零钱要另备。', '贵了嘛，就要炸老点。'],
      inPriceDown: ['便宜了？莫亏到自己。', '零钱还多出两毛。', '薄利可以，油要换哈。'],
      inBusy: ['人多，我掐到表的。', '队都排到站牌了！', '先紧到赶车的做。'],
      good: ['脆！嚼起有响动。', '要得，老得正好。', '这一口顶一上午。', '巴适，没得毛病。'],
      ok: ['还将就。', '要得嘛。', '凑合，没误点。'],
      bad: ['老是老，莫焦嘛。', '今天炸嫩了，没响动。', '豆浆不烫，扣一分。'],
      slow: ['车不等人哦！', '还有三分钟发车。', '算了，拿到路上吃。'],
      out: ['走了，发车！', '六点零九，正点。', '明天见，莫睡过头。', '下一站，车场。']
    },
    epilogue: [
      { text: '7 路头班车换了司机，六点十分照样过站。再没有人跳下来，喊一声“豆浆灌缸里”。' }
    ],
    scenes: {
      // GONG_03 柳河是个码头（下午 · 7 路总站）
      gong_03: { title: '柳河是个码头', when: 'town', at: 'depot', light: 'day',
        need: { day: [6, 12], aff: { gong: 2 } },
        beats: [
          { enter: 'gong', slot: 1 },
          ['n', '龚师傅坐在调度室门口，拿丝瓜瓤刷他那个掉漆的搪瓷缸。'],
          ['gong', '稀客！你晓得柳河街为啥叫柳河街不？以前脚底下就是河，我摸过螃蟹！'],
          ['gong', '你店门口那块是老码头，卖早饭的一直都在那儿。下一站，请带好早饭！'],
          { fx: { fact: ['gong', 'f_river'], aff: { gong: 1 } } },
          { exit: 'gong' }
        ] },

      // GONG_05 二十七号（下午 · 7 路总站）
      gong_05: { title: '二十七号', when: 'town', at: 'depot', light: 'day',
        need: { day: [13, 17], aff: { gong: 4 } },
        beats: [
          { enter: 'gong', slot: 1 },
          ['n', '调度室玻璃门上贴着张新排班表。龚师傅背着手站在前头，身子正好挡住落款。'],
          ['gong', '老周，二十七号你开不开门？千万别关门哈。'],
          ['z', '开嘛，哪天不开？咋个了，那天车队有大单？'],
          ['gong', '是我最后一趟头班车。车队都没几个晓得日子，你嘴巴严实，莫往外摆。'],
          ['z', '……您要退了？开得好好的。'],
          ['gong', '开了三十一年 7 路，方向盘都摸包浆了，到站就该下车咯。'],
          ['gong', '二十七号那趟，我想把车直接停你门口。油条多炸老点，老规矩！'],
          ['n', '他说完拧开搪瓷茶缸抿了一口，抬头望了眼停在场里的绿色大巴。'],
          { fx: { fact: ['gong', 'f_retire'], set: ['gong_retire'], aff: { gong: 1 } } },
          { exit: 'gong' }
        ] },

      // GONG_06 桥头三个月（收摊后 · 并线通知之后）
      gong_06: { title: '桥头三个月', when: 'close', auto: true, light: 'dusk',
        need: { day: [23, 25], seen: ['prs07_open'] },
        beats: [
          { enter: 'gong', slot: 1 },
          ['gong', '柳河街站一撤，早市少一半人。你别慌，何姨那年修路也这么熬过来的。'],
          ['z', '她咋个熬的？'],
          ['gong', '每天天不亮把粥端到桥头去卖，就这么笨，笨了三个月。'],
          { fx: { fact: ['gong', 'f_bridge'] } },
          { exit: 'gong' }
        ] }
    }
  };

  /* ───────────────────────── 小满 ───────────────────────── */
  var man = {
    first: '隔壁改衣的。站我门口数人，嘴里念念有词，一样不买。',
    usual: ['scallion', 'congee:温'],
    facts: {
      f_count: '小满站我门口数人，数到十一个。她说量衣服量惯了，手痒。',
      f_cough: '小满的女儿糖糖气管不好，在后屋咳得像拉风箱。',
      f_smoke: '我的油烟顺着后窗灌进小满店里。油一老，糖糖半夜就咳醒。',
      f_tangtang: '小满每天打包一碗晾温的白粥。糖糖最馋糖油果子。',
      f_cousin: '做白铁皮排烟罩的是小满表哥，她说帮我砍价。',
      f_yeerba: '叶儿粑是小满她妈留下的方子。',
      f_curtain: '我这门框左边矮半公分，小满量了三回。'
    },
    mementos: {
      m_drawing: { name: '糖糖的画', text: '蜡笔画的小馆。烟囱上没画烟。', kind: 'drawing' },
      m_curtain: { name: '蓝布门帘', text: '小满缝的。右下角留了一块空，等绣店名。', kind: 'cloth' }
    },
    beats: [
      // MAN_01 站门口数人
      { id: 'man_01', need: { day: [3, 5] }, key: true, at: 0.5, act: 'peek', order: [],
        say: {
          in: '九个，十个……十一个。',
          chat: [['z', '您数啥子？买东西里边请。'], ['a', '不买，看一哈。量衣服量惯了手痒。'], ['a', '领口紧了点，转不开身。']],
          out: '回了，店里没人守。'
        },
        fx: { fact: ['man', 'f_count'] } },

      // MAN_04 糖油果子（MAN_03 选了换油，或装了排烟罩）✦ 糖油果子
      { id: 'man_04', need: { day: [11, 15], any: [{ flags: ['man_oil'] }, { flags: ['hood'] }], not: ['man_sealed'] }, key: true, at: 'rush',
        order: ['scallion', 'congee:温'], togo: true,
        say: {
          in: '一张葱油饼，再打包碗晾温的白粥。',
          chat: [['a', '糖糖最馋糖油果子。'], ['z', '那个我不会，没炸过。'], ['a', '明天收了摊我来教，比给裤脚锁边还简单。']],
          good: '温的，刚好端回去。', ok: '要得，凑合。', bad: '太烫了，她喝不得。', slow: '娃儿等到上学的！', out: '碗我下午拿来还。'
        },
        fx: { unlock: 'tangyou', fact: ['man', 'f_tangtang'], set: ['man_congee'] }, fxGood: { aff: { man: 1 } } },

      // MAN_06 叶儿粑与蜡笔画 ✦ 叶儿粑，留下「糖糖的画」
      { id: 'man_06', need: { day: [18, 23], aff: { man: 5 }, not: ['man_sealed'] }, key: true, at: 'rush',
        order: 'usual', hide: true, togo: true,
        say: {
          in: '老样子，打包。',
          chat: [['a', '糖糖画了张画非要给你，画的你这店。'], ['a', '烟囱上没画烟。'], ['a', '刚蒸的叶儿粑，我妈留下的方子，你尝尝。'], ['a', '明天学起来卖。'], ['z', '我收了。明天就写上菜单牌。']],
          good: '糖糖说粥有米油了。', ok: '要得。', bad: '今天粥稀了点。', slow: '我店里熨斗还烫着。', out: '画搁柜台上了，莫弄脏。'
        },
        fx: { unlock: 'yeerba', memento: 'm_drawing', fact: ['man', 'f_yeerba'], set: ['man_yeerba'] }, fxGood: { aff: { man: 1 } } },

      // ── 补位节拍（稿子没有单独段落，按稿子写明的后果补的；校验要求每人 ≥ 8 拍）──
      // MAN_03 之前：她在数你起了几锅
      { id: 'man_x_clock', need: { day: [4, 8], seen: ['man_01'] }, at: 'early', act: 'peek', order: [],
        say: {
          in: '老周，你几点起油锅？',
          chat: [['z', '五点四十。吵到您了？'], ['a', '不吵。问个尺寸，好下剪子。'], ['a', '那我五点半关后窗。']],
          out: '十四锅了。我回了。'
        } },

      // MAN_03 选了"罩子再等等"：关窗堵毛巾
      { id: 'man_x_towel', group: 'man_x_03', need: { day: [11, 17], flags: ['man_wait'] }, key: true,
        act: 'absent', order: [],
        remark: { who: 'zhao', line: '隔壁那后窗缝里，又塞上毛巾了。' } },

      // MAN_03 选了"帮她封后窗"：改衣铺没了亮光，不再来买早饭
      { id: 'man_x_dark', group: 'man_x_03', need: { day: [11, 17], flags: ['man_sealed'] }, key: true,
        act: 'absent', order: [],
        remark: { who: 'zhao', line: '小满那后窗封了，大白天都开着灯。' } },

      // 油一老，糖糖半夜就咳醒
      { id: 'man_x_cough', need: { day: [12, 26], oilAge: [3], not: ['hood', 'man_sealed'] }, key: true,
        act: 'absent', order: [],
        remark: { who: 'zhao', line: '豆豆说，他那同桌又没来，咳嗽。' } },

      // 月底前：她的条件
      { id: 'man_x_lease', need: { day: [24, 26], flags: ['man_yeerba'], not: ['man_sealed'] }, key: true, at: 'rush',
        order: 'usual', togo: true,
        say: {
          in: '听说你月底到期？',
          chat: [['z', '到期。续不续还没想好。'], ['a', '你要留下嘛，我有个条件。'], ['a', '油勤换。勤换，窗我就开。'], ['a', '糖糖……想喝你的粥。']],
          good: '吃了一个月，没吃腻。', ok: '行嘛。', bad: '月底了，手莫松。', slow: '不急，今天不赶活。', out: '我回了，针还插起的。'
        } }
    ],
    barks: {
      in: ['葱油饼，打包。', '一张饼，一碗温粥。', '老样子，糖糖等到的。', '饼要软，莫煎硬了。'],
      inRain: ['落雨，窗本来就关起的。', '雨天活少，来坐一哈。', '伞搁门口了，滴水。'],
      inOilOld: ['今天我把窗关了。', '这油，该换了噻。', '味道飘过来了哈。'],
      inPriceUp: ['涨了？布也在涨。', '行嘛，都不容易。', '贵了，饼莫做小了。'],
      inPriceDown: ['便宜了？莫做亏了。', '你这是让利还是甩卖？', '省的钱给糖糖买本子。'],
      inBusy: ['今天二十几个了，我数的。', '人多，我等一哈。', '先紧到上班的。'],
      good: ['手艺不坏。', '糖糖喝得完。', '饼是软的，针脚匀。', '粥有米油了。'],
      ok: ['还行。', '还成，差半寸。', '将就。'],
      bad: ['饼煎苦了。', '粥太烫，她喝不得。', '今天不如昨天。'],
      slow: ['店里没人守。', '熨斗还烫起的！', '娃儿要迟到了。'],
      out: ['回了。', '碗下午还你。', '有活要赶。', '走了，针还插起的。']
    },
    epilogue: [
      { text: '隔壁的缝纫机每天响到天黑。早上五点半，那扇后窗照旧先关上。' }
    ],
    scenes: {
      // MAN_02 一颗扣子（下午 · 小满改衣）
      man_02: { title: '一颗扣子', when: 'town', at: 'tailor', light: 'day',
        need: { day: [5, 9], seen: ['man_01'] },
        beats: [
          { enter: 'man', slot: 1 },
          ['man', '围裙脱下来。你那扣子缝的是死结，线头都没藏，难怪掉。'],
          ['n', '后屋里有个小女孩在咳，一声一声，像拉风箱。'],
          ['man', '糖糖，水在桌上自己喝！……我女儿，气管不好。扣子钉十字了，再掉找我。'],
          { fx: { fact: ['man', 'f_cough'], aff: { man: 1 } } },
          { exit: 'man' }
        ] },

      // MAN_03 后窗（收摊后 · 必发）
      man_03: { title: '后窗', when: 'close', auto: true, force: true, light: 'dusk',
        need: { day: [6, 10] },
        beats: [
          { sfx: 'knock' },
          { enter: 'man', slot: 1 },
          ['n', '卷帘门刚拉下一半，小满攥着块湿毛巾站在门槛外头。'],
          ['man', '你的油烟顺着后窗往我店里灌。糖糖气管不好，油一老，半夜就咳醒。'],
          ['man', '我门口数的不是你客人，是你炸了几锅。你才开张，我实在张不开嘴。'],
          { fx: { fact: ['man', 'f_smoke'] } },
          { choice: [
            { label: '明天就换油', hint: '订一桶新油', fx: { aff: { man: 3 }, set: ['man_oil'] },
              then: [['n', '她没再说啥子，回去把堵后窗的毛巾取了。']] },
            { label: '帮她封后窗', hint: '花 30 元，今晚打胶', fx: { cash: -30, set: ['man_sealed'] },
              then: [['n', '当晚我给她后窗打了胶。改衣铺里从此没了亮光。']] },
            { label: '罩子再等等', hint: '眼下不花钱', fx: { aff: { man: -2 }, set: ['man_wait'] },
              then: [['n', '小满冷着脸回了屋。后窗关死，缝里又堵上了毛巾。']] }
          ] },
          { exit: 'man' }
        ] },

      // MAN_05 窗纱上的油泥（下午 · 小满改衣）
      man_05: { title: '窗纱上的油泥', when: 'town', at: 'tailor', light: 'day',
        need: { day: [14, 19], aff: { man: 4 }, unlocked: ['tangyou'] },
        beats: [
          { enter: 'man', slot: 1 },
          { enter: 'tangtang', slot: 2 },
          ['tangtang', '周爷爷！你炸的糖油果子外脆里糯，豆豆昨天拿两颗弹珠跟我换了半颗！'],
          ['z', '哈哈哈，他换牙咬得动？下回我单炸两个软和的，一人一串。'],
          ['man', '糖糖进去写字。老周，你过来摸摸我这后窗纱。'],
          ['n', '我伸手蹭了一下纱网，指腹只沾了极淡的一层清油印，凑近闻没有哈喇味。'],
          ['man', '前些年隔壁烧焦油那阵，一礼拜纱网就黑得透不过风。你油换得勤，我鼻子晓得。'],
          ['z', '还是有烟往你这儿飘。我过两天去旧货市场问问，排烟罩多少钱一台。'],
          ['man', '莫自己去被人宰。东门做白铁皮那个是我表哥，要装的时候喊我一起去砍价。'],
          { fx: { fact: ['man', 'f_cousin'], set: ['man_cousin'], aff: { man: 1 } } },
          { exit: 'tangtang' },
          { exit: 'man' }
        ] },

      // MAN_07 蓝布门帘（收摊后 · 好感 ≥ 6，未封窗）留下「蓝布门帘」
      man_07: { title: '蓝布门帘', when: 'close', auto: true, light: 'dusk',
        need: { day: [27, 28], aff: { man: 6 }, not: ['man_sealed'] },
        beats: [
          { enter: 'man', slot: 1 },
          { enter: 'tangtang', slot: 2 },
          ['n', '小满抱着一卷蓝布进来，指头上还缠着顶针。'],
          { prop: 'curtain', label: '蓝布门帘' },
          ['man', '旧那块油吃透了，我裁了块新的。你这门框我量了三回，左边矮半公分。'],
          ['tangtang', '周爷爷，右下角是空的！'],
          ['man', '留到绣店名的。再提钱我就拿回去拆了改抹布。踩凳子挂上！'],
          { do: 'hold', label: '按住，把门帘挂上' },
          { fx: { memento: 'm_curtain', fact: ['man', 'f_curtain'], set: ['man_curtain'], aff: { man: 1 } } },
          { exit: 'tangtang' },
          { exit: 'man' }
        ] }
    }
  };

  /* ───────────────────────── 小郑 ───────────────────────── */
  var zheng = {
    first: '豆浆加煎蛋。本子摊在柜台上，问题比钱先掏出来。',
    usual: ['soy', 'egg'],
    facts: {
      f_cost: '小郑问我一根油条成本多少。面、油、气，还有我的人工。我答不上来。',
      f_photo: '他拍我的油锅，说油是清的，能照见人影。',
      f_oilnote: '他问这锅油第几天了，记在本子上。',
      f_19: '他算出来了：一根油条一毛九。算上我的人工，我是在亏本炸油条。',
      f_ge: '小郑请老葛吃过一碗面，聊了一下午。老葛不让写他名字。',
      f_thesis: '他的论文题目叫《一家早餐店的诚实成本》。导师说选题太小。',
      f_ledger: '葛叔帮小郑对过数，一分不差。就差一栏：我每天倒掉多少油。',
      f_appendix: '论文交了。附录全是我这一个月：换了几回油，倒了几碗粥。'
    },
    mementos: {
      m_page: { name: '落下的一页成本表', text: '人工那栏打了个大大的问号。', kind: 'note' },
      m_photo: { name: '清晨的油锅', text: '小郑洗的照片。他说别嫌丑。', kind: 'photo' }
    },
    beats: [
      // ZHENG_01 冒昧的问题
      { id: 'zheng_01', need: { day: [5, 7] }, key: true, at: 0.6,
        order: ['soy', 'egg'],
        say: {
          in: '周叔早！豆浆加煎蛋。',
          chat: [['a', '我能问个冒昧的问题吗？'], ['a', '一根油条成本大概多少钱？'], ['z', '……这个，没算过。'], ['a', '面、油、气，还有您的人工。我帮您算？']],
          good: '蛋边是脆的，记一笔。', ok: '还行，七十分吧。', bad: '蛋煎老了，也记一笔。', slow: '周叔，我八点有课……', out: '明天还来，打扰了！'
        },
        fx: { fact: ['zheng', 'f_cost'] }, fxGood: { aff: { zheng: 1 } } },

      // ZHENG_02 拍张油锅 · 分支 A：油用了 ≤ 1 天
      { id: 'zheng_02a', group: 'zheng_02', need: { day: [8, 12], seen: ['zheng_01'], oilAge: [0, 1] }, key: true, at: 0.6,
        order: 'usual', hide: true,
        say: {
          in: '老样子！能拍张油锅吗？',
          chat: [['a', '油是清的，能照见人影，特别出片。'], ['a', '您几天一换？'], ['z', '三天，何姨留的规矩。']],
          good: '脆边，跟上回一样稳。', ok: '可以，及格线以上。', bad: '今天蛋煎散了哎。', slow: '周叔，八点有课！', out: '照片回头洗给您！'
        },
        fx: { fact: ['zheng', 'f_photo'], set: ['zheng_sawfresh'] }, fxGood: { aff: { zheng: 1 } } },

      // ZHENG_02 拍张油锅 · 分支 B：油用了 ≥ 3 天
      { id: 'zheng_02b', group: 'zheng_02', need: { day: [8, 12], seen: ['zheng_01'], oilAge: [3] }, key: true, at: 0.6,
        order: 'usual',
        say: {
          in: '周叔，这锅油第几天了？',
          chat: [['a', '周叔，这锅油第几天了？'], ['a', '我记一下。能拍张锅吗？'], ['a', '就拍锅。']],
          good: '豆浆没问题，满分。', ok: '嗯，正常发挥。', bad: '豆浆也有点糊味。', slow: '不急，正好写两行。', out: '照片我不乱发，放心。'
        },
        fx: { fact: ['zheng', 'f_oilnote'], set: ['zheng_sawold'] } },

      // ZHENG_04 请葛叔吃面 · 落下一页成本表
      { id: 'zheng_04', need: { day: [13, 16], any: [{ seen: ['zheng_02a'] }, { seen: ['zheng_02b'] }] }, key: true, at: 0.6,
        order: 'usual', hide: true,
        say: {
          in: '老样子，周叔早！',
          chat: [['a', '昨天请葛叔吃了碗面，聊了一下午。'], ['a', '他特别专业，就是让我千万别写他名字。'], ['z', '写？你写啥子？']],
          good: '现做的，人工得算进去。', ok: '嗯，很稳定。', bad: '今天凉了半截。', slow: '我等，正好数数人。', out: '下午还要访谈，先走！'
        },
        leave: { memento: 'm_page', line: '他走后凳子上落了页成本表，人工那栏打了个大大的问号。' },
        fx: { fact: ['zheng', 'f_ge'] } },

      // ── 补位节拍（稿子没有单独段落，按稿子写明的后果补的；校验要求每人 ≥ 8 拍）──
      // 那条视频之后（口碑好 / 翻车）
      { id: 'zheng_x_good', group: 'zheng_x_viral', need: { day: [19, 22], flags: ['viral_good'] }, key: true, at: 0.6,
        order: 'usual', hide: true,
        say: {
          in: '老样子。今天人真多。',
          chat: [['a', '评论区有人问粥多少钱。'], ['z', '那你告诉他嘛。'], ['a', '说了。还说了油三天一换。']],
          good: '还是那个味，我没写错。', ok: '嗯，跟视频里一样。', bad: '今天不如视频里。', slow: '不急，我理理本子。', out: '周叔回见！'
        } },
      { id: 'zheng_x_bad', group: 'zheng_x_viral', need: { day: [19, 22], flags: ['viral_bad'] }, key: true, at: 0.6,
        order: ['soy'],
        say: {
          in: '今天……豆浆就行。',
          chat: [['a', '底下那些评论，我一条条都看了。'], ['a', '我只是照实拍的，没剪。']],
          good: '豆浆没问题，满分。', ok: '嗯。', bad: '这个我也得记。', slow: '我等，多久都等。', out: '明天我还来。'
        } },

      // ZHENG_06 之后：差的那一栏
      { id: 'zheng_x_column', need: { day: [21, 25], any: [{ flags: ['zheng_ask'] }, { flags: ['zheng_ledger'] }] }, at: 0.6,
        order: 'usual', hide: true,
        say: {
          in: '周叔，今天倒了多少？',
          chat: [['a', '倒掉的油，我一天一天记。'], ['a', '最后一栏，快填满了。']],
          good: '脆边，记一笔。', ok: '嗯，数据稳定。', bad: '今天这个，我也照记。', slow: '不急，我理理本子。', out: '明天还来！'
        } },

      // ZHENG_07 论文交了（必发）· 留下「清晨的油锅」
      { id: 'zheng_07', need: { day: [26, 28] }, key: true, at: 'late',
        order: 'usual', hide: true,
        say: {
          in: '老样子！论文交了！',
          chat: [['a', '附录全是您这一个月，换了几回油、倒了几碗粥。'], ['z', '老师咋个说？'], ['a', '导师说数据太琐碎，我说琐碎才是真实的。'], ['a', '给您洗了张照片，别嫌丑。']],
          good: '这口我写进致谢了。', ok: '嗯，跟数据对得上。', bad: '今天这笔，我也照记。', slow: '不急，今天没课了。', out: '毕业了我还来吃！'
        },
        fx: { memento: 'm_photo', fact: ['zheng', 'f_appendix'], set: ['zheng_thesis'] }, fxGood: { aff: { zheng: 1 } } }
    ],
    barks: {
      in: ['周叔早！豆浆加煎蛋。', '老样子，蛋要脆边。', '周叔，今天油第几天？', '老样子，我坐角上写。'],
      inRain: ['下雨，客流会少两成吧？', '本子差点淋湿了。', '雨天的成本怎么算啊？'],
      inOilOld: ['今天不要煎的，谢谢。', '这锅颜色，我记一下。', '周叔，油该换了吧？'],
      inPriceUp: ['涨了五毛？我记一笔。', '涨价前后我都数人。', '学生党，有点肉疼。'],
      inPriceDown: ['降了？毛利还够吗？', '便宜归便宜，别省油。', '这价我得重新算。'],
      inBusy: ['排了十一个，我数的。', '人多，我先写两行。', '翻台率挺高啊。'],
      good: ['脆边，记一笔。', '跟昨天一样稳。', '这个蛋值这个价。', '豆浆是现磨的吧？'],
      ok: ['还行。', '及格。', '嗯，正常。'],
      bad: ['蛋老了。', '豆浆有糊味。', '这个我也得记。'],
      slow: ['八点有课……', '周叔，我要迟到了。', '等了六分钟，我掐的。'],
      out: ['明天还来！', '走了，上课去。', '周叔回见！', '打扰了，谢谢周叔。']
    },
    epilogue: [
      { text: '那个带笔记本的学生毕了业。有人说在别的街上见过他，还是先点豆浆，再问成本。' }
    ],
    scenes: {
      // ZHENG_03 一毛九（下午 · 学校与图书馆）
      zheng_03: { title: '一毛九', when: 'town', at: 'school', light: 'day',
        need: { day: [10, 15], aff: { zheng: 2 } },
        beats: [
          { enter: 'zheng', slot: 1 },
          ['zheng', '周叔！油条成本表我算出来了！面粉、油、气，一根一毛九。'],
          ['zheng', '算上您的人工，按最低工资算，您其实是在亏本炸油条。我能写进论文吗？'],
          ['z', '我没算过我的人工。你写嘛，写好看点。'],
          { fx: { fact: ['zheng', 'f_19'], aff: { zheng: 1 } } },
          { exit: 'zheng' }
        ] },

      // ZHENG_05 论文题目（下午 · 学校与图书馆）
      zheng_05: { title: '论文题目', when: 'town', at: 'school', light: 'day',
        need: { day: [15, 17], aff: { zheng: 4 } },
        beats: [
          ['n', '图书馆门前的石凳上摊着一摞草稿纸，风吹得页角哗哗翻响。'],
          { enter: 'zheng', slot: 1 },
          ['zheng', '周叔，我能问个冒昧的问题吗？您自己算过账，三天换一次油，一个月少赚好几百。'],
          ['zheng', '明知押金卡得死紧，您为什么还坚持倒掉那锅油？'],
          ['z', '没啥子大道理。我在食品厂食堂吃了二十年回锅油，胃早就吃烂了。'],
          ['z', '晓得半夜反酸烧心是啥滋味，自己掌勺了，实在下不去手把旧油端给街坊。'],
          ['n', '小郑停下笔，盯着本子上密密麻麻的表格，半天没说话。'],
          ['zheng', '我毕业论文定题了，叫《一家早餐店的诚实成本》。导师说选题太小，我觉得一点不小。'],
          ['z', '写就写嘛，别把我写得太寒酸就行，回头让街坊笑话。'],
          { fx: { fact: ['zheng', 'f_thesis'], set: ['zheng_title'], aff: { zheng: 1 } } },
          { exit: 'zheng' }
        ] },

      // ZHENG_06 差一栏（收摊后 · 那条视频之后）
      zheng_06: { title: '差一栏', when: 'close', auto: true, light: 'dusk',
        need: { day: [19, 23], seen: ['m18_open'] },
        beats: [
          { enter: 'zheng', slot: 1 },
          ['n', '他把活页本摊开推到零钱盒边上，密密麻麻记的全是我的油锅。'],
          { prop: 'notebook' },
          ['zheng', '葛叔帮我对过数，一分不差。现在就差一栏：您每天倒掉多少油。'],
          { fx: { fact: ['zheng', 'f_ledger'] } },
          { choice: [
            { label: '把账给他看', hint: '进货价都在上面', fx: { aff: { zheng: 3 }, set: ['zheng_ledger'] },
              then: [['n', '他一字不改抄完，把账本原样还进了抽屉。']] },
            { label: '只许问不许抄', hint: '账本不出抽屉', fx: { aff: { zheng: 1 }, set: ['zheng_ask'] },
              then: [['n', '账本没出抽屉。往后他天天来问，问一样记一样。']] }
          ] },
          { prop: 'notebook', off: true },
          { exit: 'zheng' }
        ] }
    }
  };

  /* ───────────────────────── 老秦 ───────────────────────── */
  var qin = {
    first: '三轮车停门口，裤脚带泥。每天最后一个来。',
    usual: ['noodle'],
    facts: {
      f_last: '老秦收了摊才来吃早饭。他说收了摊才算完。',
      f_hu: '老胡的车，一车顶老秦十车。卖剩的蔫菜，老秦自己吃。',
      f_pumpkin: '门口那个老南瓜是老秦自家地里的，放了一冬，不卖，没上秤。',
      f_cart: '老秦的菜是早上四点割的。老胡的货是前天割的，卖得还贱。',
      f_heyi: '老秦刚来柳河街那年，三轮车被收了，是何姨去说的情。',
      f_cost: '何姨借过老秦八百，借条背面写着“不用还了”。他按本钱给我送菜。',
      f_trike: '老秦的三轮骑了十一年，卖了八十块。'
    },
    mementos: {
      m_pumpkin: { name: '老南瓜', text: '老秦自家地里的，放了一冬。莫削皮，蒸了剥。', kind: 'food' }
    },
    beats: [
      // QIN_02 宽汤小面（接主线 m02_close 养锅）✦ 皮蛋瘦肉粥
      { id: 'qin_02', need: { day: [6, 9], seen: ['m02_close'] }, key: true, at: 'last',
        order: [{ wish: '汤水' }],
        say: {
          in: '收了摊才算完。',
          chat: [['a', '筐底剩几个皮蛋，壳有点磕了，给你。'], ['a', '何姨拿它熬粥。'], ['a', '老胡的货车又堵我前头。他一车，顶我一个月。'], ['a', '不说了，面要宽汤。']],
          good: '宽汤，热乎。往后就它。', ok: '要得。', bad: '面坨了。收摊的命。', slow: '不急，我收摊了。', out: '皮蛋搁灶台上了。'
        },
        fx: { unlock: 'pidan', fact: ['qin', 'f_last'] }, fxGood: { aff: { qin: 1 } } },

      // QIN_04 老南瓜（PRS_01 没换老胡的冻品）✦ 南瓜粥，留下「老南瓜」
      { id: 'qin_04', need: { day: [13, 16], not: ['s_hu_supply'] }, key: true, at: 'last',
        order: 'usual', hide: true,
        say: {
          in: '老样子。门口南瓜看到没？',
          chat: [['a', '自家地里的，放了一冬，不卖，没上秤。'], ['a', '莫削皮，蒸了剥。'], ['a', '熬粥，何姨那时候也熬。']],
          good: '这面，吃得踏实。', ok: '行。', bad: '今天面软了。', slow: '你忙你的。', out: '南瓜莫削皮，蒸了剥。'
        },
        fx: { unlock: 'pumpkin', memento: 'm_pumpkin', fact: ['qin', 'f_pumpkin'], set: ['qin_pumpkin'] }, fxGood: { aff: { qin: 1 } } },

      // ── 补位节拍（稿子没有单独段落，按稿子写明的后果补的；校验要求每人 ≥ 8 拍）──
      // PRS_01 选"自己扛着"：每天多送一把带露水的小葱
      { id: 'qin_x_absorb', group: 'qin_x_01', need: { day: [10, 12], flags: ['s_absorb'] }, key: true, at: 'last',
        order: 'usual', hide: true,
        note: '葱多放了一把，带露水的 —秦',
        say: {
          in: '老样子。葱多放了一把。',
          chat: [['a', '涨价的事，对不住。'], ['z', '菜都涨了，该涨就涨。'], ['a', '……你还要我的。我记到的。']],
          good: '嗯。今天面筋道。', ok: '行。', bad: '今天汤咸了。', slow: '不急。你先收拾。', out: '明早有嫩豆苗。'
        } },
      // PRS_01 选"换老胡的货"：老秦菜摊开始剩菜
      { id: 'qin_x_hu', group: 'qin_x_01', need: { day: [10, 12], flags: ['s_hu_supply'] }, key: true, at: 'last',
        order: ['congee'],
        say: {
          in: '今天……来碗粥就行。',
          chat: [['z', '不吃面了？'], ['a', '粥就行。'], ['z', '车上还剩恁多菜？'], ['a', '天阴，今天走得慢。']],
          good: '热的。够了。', ok: '嗯。', bad: '……没事。', slow: '不急。我也没处去。', out: '走了。菜我推回去。'
        } },
      // 换了冻品：老南瓜那几天他没来
      { id: 'qin_x_gone', need: { day: [13, 16], flags: ['s_hu_supply'] }, key: true,
        act: 'absent', order: [],
        remark: { who: 'gong', line: '咦，老秦那三轮今早没见到。' } },

      // QIN_05 选"照价给钱"：明早多带一把葱
      { id: 'qin_x_scallion', need: { day: [18, 21], flags: ['qin_veg_paid'] }, key: true, at: 'last',
        order: 'usual', hide: true,
        note: '葱多带了一把，搁后门了 —秦',
        say: {
          in: '老样子。葱搁后门了。',
          chat: [['a', '昨天那钱，我收了。'], ['a', '菜是菜，钱是钱。'], ['a', '葱多带一把，你莫推。']],
          good: '宽汤，热乎。', ok: '行。', bad: '面坨了。', slow: '你先收拾。', out: '走了。明早四点起。'
        } },

      // QIN_06 之后：何姨
      { id: 'qin_x_heyi', need: { day: [21, 24], flags: ['qin_photo'] }, at: 'last',
        order: 'usual', hide: true,
        say: {
          in: '老样子。下午要落雨。',
          chat: [['a', '何姨来过信没得？'], ['z', '没有。'], ['a', '……她那锅粥，救过急。']],
          good: '跟她那时候一个路子。', ok: '行。', bad: '她不这么下面。', slow: '不急。', out: '走了。车链子要修。'
        } },

      // QIN_07 赎回三轮车之后：按足价
      { id: 'qin_x_stays', need: { day: [26, 28], flags: ['qin_stays'] }, key: true, at: 'last',
        order: 'usual', hide: true,
        say: {
          in: '老样子。秤我没压。',
          chat: [['a', '车停门口了。'], ['a', '往后按足价，菜我挑好的给你。']],
          good: '这碗踏实。', ok: '行。', bad: '月底了，都累。', slow: '不急。', out: '走了。明早四点起。'
        } }
    ],
    barks: {
      in: ['老样子。一碗面。', '收摊了，来碗宽汤面。', '还有面没得？', '最后一个，又是我。'],
      inRain: ['落雨，菜不好卖。', '雨衣搁门口了，滴水。', '淋了一早上，整口热的。'],
      inOilOld: ['面就行，炸的不要。', '油该换了。何姨三天一换。', '今天不加煎蛋。'],
      inPriceUp: ['涨了？菜也涨，没法子。', '该涨。你也要活。', '贵点行，料莫减。'],
      inPriceDown: ['这价，你够本没得？', '便宜了。莫学我。', '薄利？我懂。难。'],
      inBusy: ['这个点还有人？好事。', '我等等，先紧到别人。', '不急，我收摊了。'],
      good: ['宽汤，热乎。', '这碗踏实。', '嗯，一早上值了。', '面筋道。'],
      ok: ['行。', '垫一口。', '嗯。'],
      bad: ['面坨了。', '汤咸了。', '收摊的命，不挑。'],
      slow: ['不急。', '你先收拾。', '我坐一哈。'],
      out: ['走了。明早四点起。', '碗搁这儿了。', '回了，车还要推。', '明天要晴。']
    },
    epilogue: [
      { text: '清晨的柳河街只剩老胡的货车。有人问起那辆三轮，卖菜的都说：早不来了。' }
    ],
    scenes: {
      // QIN_03 收摊的菜（下午 · 菜市场）
      qin_03: { title: '收摊的菜', when: 'town', at: 'veg', light: 'day',
        need: { day: [8, 13], aff: { qin: 2 } },
        beats: [
          { enter: 'qin', slot: 1 },
          ['n', '下午菜市场空了一半，老秦蹲在地上拣剩菜，好的一堆，蔫的一堆。'],
          ['z', '这蔫的拿回去喂鸡？'],
          ['qin', '没鸡，自己吃。好的明早给你送。斜对面那是老胡的车，一车顶我十车。'],
          { fx: { fact: ['qin', 'f_hu'], aff: { qin: 1 } } },
          { exit: 'qin' }
        ] },

      // QIN_05 半筐菜（收摊后 · 必发）
      qin_05: { title: '半筐菜', when: 'close', auto: true, force: true, light: 'dusk',
        need: { day: [17, 20] },
        beats: [
          { enter: 'qin', slot: 1 },
          { prop: 'veg', label: '半筐菜' },
          ['qin', '今天剩了半车。老胡拉来的货卖得比我地头收的还贱。卖不脱的，你拿去。'],
          ['qin', '我说我的菜是早上四点割的，露水还在上头。他笑，他车上那些是前天割的。'],
          { fx: { fact: ['qin', 'f_cart'] } },
          { choice: [
            { label: '照价给钱', hint: '花 40 元', need: { cash: [40] }, fx: { cash: -40, aff: { qin: 3 }, set: ['qin_veg_paid'] },
              then: [['qin', '那我明早多带一把葱。']] },
            { label: '收下，熬成粥', hint: '明天粥料省了', fx: { cash: 15, aff: { qin: 1 }, set: ['qin_veg_taken'] },
              then: [['n', '老秦点了点头。'], ['qin', '莫糟蹋就行。']] },
            { label: '不能白要', hint: '菜他推回去', fx: { aff: { qin: -1 }, set: ['qin_veg_refused'] },
              then: [['n', '老秦苦笑了一下。'], ['qin', '推回去也是喂鸡。']] }
          ] },
          { prop: 'veg', off: true },
          { exit: 'qin' }
        ] },

      // QIN_06 秤盒里的照片（下午 · 菜市场）何姨线索之一
      qin_06: { title: '秤盒里的照片', when: 'town', at: 'veg', light: 'day',
        need: { day: [20, 24], aff: { qin: 4 } },
        beats: [
          { enter: 'qin', slot: 1 },
          ['n', '老秦秤盒盖子里面，用透明胶贴着一张发黄的旧照片，还有张折四折的借条。'],
          ['qin', '刚来柳河街那年，三轮车被收了，是何姨去说的情。我女人住院，她借我八百。'],
          { fx: { fact: ['qin', 'f_heyi'] } },
          ['qin', '借条背面她写“不用还了”。你用她的锅，我就按本钱给你送菜。'],
          { fx: { fact: ['qin', 'f_cost'], set: ['qin_photo'] } },
          { exit: 'qin' }
        ] },

      // QIN_07 最后一筐（收摊后 · 必发）· 一直用鲜货，老秦仍被老胡挤垮卖车
      qin_07a: { title: '最后一筐', when: 'close', auto: true, force: true, light: 'dusk',
        need: { day: [25, 27], not: ['s_hu_supply'] },
        beats: [
          { enter: 'qin', slot: 1 },
          { prop: 'veg', label: '最后一筐菜' },
          ['qin', '下月不出摊了，回乡下。三轮卖了，八十，骑了十一年。最后一筐菜，没打药。'],
          { fx: { fact: ['qin', 'f_trike'] } },
          { choice: [
            { label: '只要你的菜', hint: '花 80 元赎车', need: { cash: [80] }, fx: { cash: -80, aff: { qin: 2 }, set: ['qin_stays'] },
              then: [['n', '三轮车赎回来了。老秦留下了，往后按足价给我送菜。']] },
            { label: '买下这筐', hint: '花 30 元', need: { cash: [30] }, fx: { cash: -30, aff: { qin: 1 }, set: ['qin_home'] },
              then: [['n', '这筐菜我按足价买下了。老秦还是要回乡下。']] },
            { label: '请他吃碗面', hint: '一碗面的料', fx: { cash: -4, set: ['qin_home'] },
              then: [['n', '我给他下了碗宽汤小面，算是送行。']] }
          ] },
          { prop: 'veg', off: true },
          { exit: 'qin' }
        ] },

      // QIN_07 够本吗（收摊后 · 必发）· 用过老胡的货
      qin_07b: { title: '够本吗', when: 'close', auto: true, force: true, light: 'dusk',
        need: { day: [25, 27], flags: ['s_hu_supply'] },
        beats: [
          { enter: 'qin', slot: 1 },
          { prop: 'veg', label: '最后一筐菜' },
          ['n', '我换了老胡的货以后，老秦车上的菜一天比一天剩得多。'],
          ['qin', '下月不出摊了，回乡下。三轮卖了，八十，骑了十一年。最后一筐菜，没打药。'],
          { fx: { fact: ['qin', 'f_trike'] } },
          { choice: [
            { label: '只要你的菜', hint: '花 80 元赎车', need: { cash: [80] }, fx: { cash: -80, aff: { qin: 2 }, set: ['qin_stays'] },
              then: [['n', '三轮车赎回来了。老秦留下了，往后按足价给我送菜。']] },
            { label: '买下这筐', hint: '花 30 元', need: { cash: [30] }, fx: { cash: -30, aff: { qin: 1 }, set: ['qin_home'] },
              then: [['n', '这筐菜我按足价买下了。老秦还是要回乡下。']] },
            { label: '请他吃碗面', hint: '一碗面的料', fx: { cash: -4, set: ['qin_home'] },
              then: [['n', '我给他下了碗宽汤小面，算是送行。']] }
          ] },
          { prop: 'veg', off: true },
          { exit: 'qin' }
        ] }
    }
  };

  return { gong: gong, man: man, zheng: zheng, qin: qin };
});
