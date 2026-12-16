// 常客线 A：赵爷爷和豆豆 / 小宋 / 老葛 / 阿力。V5：照 docs/narrative/叙事重构总设计文档.txt 第五部分 5.1–5.4 转写，格式见 docs/narrative/FORMAT_V5.md。
// 早市段落 → beats（chat 里 a=常客 b=同行的人 z=老周）；收摊后 → scenes 里 when:'close'；下午 → scenes 里 when:'town' + at。
// 备注：zhao_06 这一拍只有豆豆一个人来（台词全是豆豆的口吻，chat 里用 b）。
BSX.define('content/arcs_a', function () {
  return {

    /* ───────────── 赵爷爷和豆豆 ZHAO_01–07 ───────────── */
    zhao: {
      first: '军绿马甲，布钱包，带着换牙的孙子。',
      usual: ['congee', 'youtiao', 'youtiao:嫩'],
      facts: {
        f_usual: '白粥一碗，油条两根。一根我单炸嫩的，豆豆在换牙。',
        f_twice: '爷爷把钱给了两回。多出的硬币还带着布钱包的温气。',
        f_count: '豆豆现在自己管钱包，数两遍才推给我。',
        f_chess: '桥头下棋，爷爷把走过的那步又要走一回。',
        f_class: '豆豆读三年二班。作业本落在我这儿过。',
        f_salt: '爷爷说去买盐，我在咸菜摊前找着他，手是空的。',
        f_card: '爷爷钱包里有张卡片：正面写家，背面写老样子。',
        f_essay: '豆豆的作文写的是我这儿。第一句：它还没有名字。'
      },
      mementos: {
        m_homework: { name: '作业本里的一页', text: '封面写着"三年二班"。凳子上捡的，第二天还回去了。', kind: 'paper' },
        m_essay: { name: '作文《我家楼下的早餐店》', text: '第一句："它还没有名字。"老师批了个优。', kind: 'paper' }
      },
      beats: [
        // ZHAO_01 换牙的油条（第 1–3 天，初次到店）
        { id: 'zhao_01', need: { day: [1, 3] }, key: true, at: 'early',
          order: ['congee', 'youtiao', 'youtiao:嫩'], act: 'coins',
          say: {
            in: '白粥一碗，油条两根哈。',
            chat: [['a', '一根炸嫩点，娃儿在换牙。'], ['b', '漏风！我掉了两颗大门牙！'], ['z', '那嫩的我单炸，不跟老的一锅。'], ['a', '钱是数好的，你点一哈。'], ['b', '爷爷在屋头数了两遍！']],
            good: '豆豆，慢慢嚼，莫噎到。', ok: '要得，能吃。', bad: '嫩那根炸硬了嘛。', slow: '娃儿七点二十要到校。', out: '明天还是这个点哈。'
          },
          fx: { fact: ['zhao', 'f_usual'] }, fxGood: { aff: { zhao: 1 } } },

        // ZHAO_02 数两遍（第 4–6 天）：多给钱用现成机制 overpay，点硬币＝还回去
        { id: 'zhao_02', need: { day: [4, 6], seen: ['zhao_01'] }, key: true, at: 'early',
          order: 'usual', hide: true, act: 'overpay',
          say: {
            in: '老周，老样子。',
            chat: [['a', '钱我给过没得？刚才摸钱包还在的嘛。'], ['a', '再给一道，多了你退我。'], ['b', '爷爷……周爷爷，他刚才给过了的。']],
            good: '这粥熬出米油了。', ok: '要得。', bad: '豆豆说，有点糊。', slow: '我不急，是豆豆急。', out: '豆豆，钱给了没得？'
          },
          fx: { fact: ['zhao', 'f_twice'] } },

        // ZHAO_02 收下多给的钱的后果："豆豆以后自己管钱包，每次数两遍才推过来"，赵爷爷好感 -2
        { id: 'zhao_02k', need: { day: [7, 12], flags: ['kept_extra'], seen: ['zhao_02'] }, key: true, at: 'early',
          order: 'usual', hide: true, act: 'coins',
          say: {
            in: '老样子。',
            chat: [['b', '钱我来数。'], ['b', '一、二、三……我数两遍。'], ['a', '这娃儿，现在管我的钱包了。']],
            good: '还是这个味道。', ok: '要得。', bad: '豆豆说，今天的糊了。', slow: '不急，我们等嘛。', out: '钱给了没得？哦，给了。'
          },
          fx: { aff: { zhao: -2 }, fact: ['zhao', 'f_count'] } },

        // ZHAO_04 的前因：作业本落在凳子上（当晚收摊接 ZHAO_04）
        { id: 'zhao_04_hw', need: { day: [9, 12], seen: ['zhao_02'] }, key: true, at: 'early',
          order: 'usual', hide: true,
          say: {
            in: '老样子。豆豆，坐到写。',
            good: '写完了？那快吃。', ok: '要得。', bad: '豆豆说油条咬不动。', slow: '哦豁，要打预备铃了。', out: '书包！书包背起。'
          },
          leave: { memento: 'm_homework', line: '凳子上落了本作业本，封面写着三年二班。' },
          fx: { fact: ['zhao', 'f_class'] },
          after: 'zhao_04' },

        // ZHAO_05 错过的后果："邻居把爷爷送回"
        { id: 'zhao_05_miss', need: { day: [19, 20], unseen: ['zhao_05'], seen: ['zhao_04'] }, key: true, act: 'absent',
          remark: { who: 'walkin', line: '赵家老爷子买盐走岔了，邻居送回来的。' } },

        // ZHAO_06 老样子卡片（第 19–23 天，早市＋收摊后）：早上豆豆一个人来，选择挪到当晚
        { id: 'zhao_06', need: { day: [19, 23], seen: ['zhao_04'] }, key: true, at: 'early',
          order: 'usual', hide: true, togo: true, act: 'coins',
          say: {
            in: '爷爷今天不认得路了。',
            chat: [['b', '周爷爷，钱我数了三遍。'], ['b', '老样子，打包。']],
            good: '对的！跟爷爷买的一样。', ok: '谢谢周爷爷。', bad: '不对……爷爷那根不是这样。', slow: '爷爷在屋头等我。', out: '我认得路。我走了哈。'
          },
          fxGood: { aff: { zhao: 1 }, set: ['zhao_remembered'] },
          after: 'zhao_06_close' },

        // ZHAO_07 得了优的作文（第 27–28 天，必发，按是否还钱分化）
        { id: 'zhao_07r', group: 'zhao_07', need: { day: [27, 28], flags: ['returned_extra'] }, key: true, at: 'early',
          order: 'usual', hide: true,
          say: {
            in: '老样子。',
            chat: [['b', '周爷爷，我作文得了优！写的是《我家楼下的早餐店》！'], ['a', '你这店不多收钱，我记得到。就是店名，老是记不住。'], ['z', '还没起呢。您帮我想一个？']],
            good: '还是这个味道。', ok: '要得。', bad: '豆豆说，今天的糊了。', slow: '不急，我们等嘛。', out: '明天还是这个点哈。'
          },
          leave: { memento: 'm_essay', line: '粥碗底下压着一张作文本，第一句写着：“它还没有名字。”' },
          fx: { aff: { zhao: 1 }, fact: ['zhao', 'f_essay'] } },

        { id: 'zhao_07k', group: 'zhao_07', need: { day: [27, 28] }, key: true, at: 'early',
          order: 'usual', hide: true, act: 'coins',
          say: {
            in: '老样子。',
            chat: [['b', '周爷爷，我作文得了优！写的是《我家楼下的早餐店》！'], ['a', '你这店的店名，老是记不住。'], ['z', '还没起呢。您帮我想一个？']],
            good: '还是这个味道。', ok: '要得。', bad: '豆豆说，今天的糊了。', slow: '不急，我们等嘛。', out: '钱给了没得？哦，给了。'
          },
          leave: { memento: 'm_essay', line: '粥碗底下压着一张作文本，第一句写着：“它还没有名字。”' },
          fx: { fact: ['zhao', 'f_essay'] } }
      ],
      barks: {
        in: ['老周，老样子。', '老样子，一根炸嫩点。', '豆豆，叫周爷爷。', '还是这个点，老样子哈。'],
        inRain: ['落雨，豆豆非要去踩水。', '伞在滴水，我放门口哈。', '落雨天，粥要烫的。'],
        inOilOld: ['今天油条颜色深了点。', '豆豆说油条有点苦。', '老周，这油该换了吧？'],
        inPriceUp: ['涨了？……那就一根嘛。', '牌子上的数改了哦。', '我再数一哈。钱不够了。'],
        inPriceDown: ['便宜了？莫亏到自己。', '那给豆豆加个蛋。', '价低了，量莫少哈。'],
        inBusy: ['人多，我们靠边等。', '豆豆，莫挤到人家。', '不急，先紧上班的。'],
        good: ['豆豆吃得香。', '这粥有米油，巴适。', '嫩那根，刚刚好。', '豆豆，碗都舔干净了。'],
        ok: ['要得。', '能吃。', '还将就。'],
        bad: ['豆豆说，糊了。', '嫩那根炸硬了。', '粥稀了点哦。', '他咬不动，我掰给他。'],
        slow: ['娃儿要迟到了。', '豆豆，再等一哈。', '七点二十要到校的。'],
        out: ['明天还是这个点。', '豆豆，跟周爷爷说再见。', '钱给了吧？……给了。', '这条街从前是河，小龚晓得。']
      },
      epilogue: [
        { text: '赵爷爷还来，有时认得你，有时不认得。豆豆认得。老样子，他替爷爷记着。' }
      ],
      scenes: {
        // ZHAO_03 树底下的棋（下午 · 桥头公园 · 第 6–11 天 · 好感 ≥ 2）
        zhao_03: { id: 'zhao_03', title: '树底下的棋', when: 'town', at: 'park', light: 'day',
          need: { day: [6, 11], aff: { zhao: 2 } },
          beats: [
            ['n', '黄桷树底下一盘象棋围了五六个人，赵爷爷背着手站最前头。'],
            { enter: 'zhao', slot: 1 }, { enter: 'doudou', slot: 2 },
            ['zhao', '老周！来来来，帮我参谋哈，这步马往哪儿跳？'],
            ['doudou', '周爷爷，我爷爷刚才那步已经走过了。'],
            ['zhao', '走过了？……哦，走过了。那就该他了嘛。'],
            ['n', '他说得很快，像是要把刚才那一下盖过去。'],
            { fx: { fact: ['zhao', 'f_chess'] } },
            { exit: 'zhao' }, { exit: 'doudou' }
          ] },

        // ZHAO_04 作业本（收摊后 · 第 9–13 天 · 看过 ZHAO_02）✦ 学会「豆浆泡油条」
        zhao_04: { id: 'zhao_04', title: '作业本', when: 'close', auto: true, light: 'dusk',
          need: { day: [9, 13], seen: ['zhao_04_hw'] },
          miss: '周爷爷，我的作业本落这儿了，我来拿。', missWho: 'doudou',
          beats: [
            ['n', '卷帘门拉到一半，底下露出一双旧布鞋。是赵爷爷，没带豆豆。'],
            { enter: 'zhao', slot: 1 },
            ['zhao', '我来拿个东西。……拿啥子来着，你看我这脑壳。'],
            { prop: 'homework', label: '作业本' },
            ['z', '是不是三年二班的作业本？凳子上捡的，我收起了。'],
            ['zhao', '对对对！豆豆在屋头急得哭。前两天，我是不是多给了你钱？'],
            ['z', '您等一下，把油条掰进豆浆泡软了带回去，换牙的也咬得动。'],
            { do: 'tap', label: '把油条掰进豆浆' },
            { fx: { unlock: 'soyyt' } },
            { prop: 'homework', off: true },
            ['n', '他把作业本揣进马甲拍了两下。走到门口，又拍了一下。'],
            { exit: 'zhao' }
          ] },

        // ZHAO_05 买盐（下午 · 桥头公园 · 第 14–18 天 · 好感 ≥ 4）
        zhao_05: { id: 'zhao_05', title: '买盐', when: 'town', at: 'park', light: 'day',
          need: { day: [14, 18], aff: { zhao: 4 } },
          beats: [
            ['n', '黄桷树下的石阶上，豆豆一个人抱着蓝书包坐着，两只小手把书包带攥得发白。'],
            { enter: 'doudou', slot: 1 },
            ['doudou', '周爷爷……我在等爷爷。他说去街口买包盐，已经一个多钟头了。'],
            ['z', '莫哭，莫慌。爷爷穿的那件军绿马甲？我们顺着菜市场一路找过去。'],
            ['n', '豆豆牵着我衣角小跑，路过菜摊时老秦朝咸菜摊那头抬了抬下巴。'],
            ['n', '在咸菜摊前找着了老爷子。他手里捏着张揉皱的五块钱，盯着腌萝卜出神。'],
            { enter: 'zhao', slot: 2 },
            ['zhao', '豆豆？你咋个跑这儿来了？放学了？……老周你也来买盐啊？'],
            ['doudou', '爷爷，你忘拿盐了。我们回家吧，天要凉了。'],
            ['z', '嗯，顺路我也买包盐。走，一起往回溜达，顺便去店里喝口温水。'],
            ['zhao', '要得，要得……你看我这脑壳，一转眼就忘了手里拿钱干啥子。'],
            ['n', '豆豆悄悄松开我的衣角，转去牵住爷爷那只空着的手，回头冲我轻轻点了下头。'],
            { fx: { fact: ['zhao', 'f_salt'] } },
            { exit: 'zhao' }, { exit: 'doudou' }
          ] },

        // ZHAO_06 老样子卡片（收摊后那一半，接早市的 zhao_06）
        zhao_06_close: { id: 'zhao_06_close', title: '老样子卡片', when: 'close', light: 'dusk',
          beats: [
            { enter: 'doudou', slot: 1 }, { enter: 'zhao', slot: 2 },
            ['n', '傍晚店里只剩一盏暖灯，豆豆攥着爷爷洗发白的军绿袖口进来，递给我一张硬纸片。'],
            { prop: 'paper', label: '硬纸片' },
            ['doudou', '正面写着我们家门牌，背面是我抄的老样子。“嫩”字不会写，我画了颗缺角的牙。'],
            ['zhao', '老周，见笑了……我要是哪天早上又走岔了，他自己来买，你多照看一哈。'],
            ['z', '啥子见笑不见笑。这画得比我写的字清楚多了，缺牙的油条，我闭着眼都炸得出。'],
            { choice: [
              { label: '每天留一份', hint: '每天搭一份备料', fx: { aff: { zhao: 3 }, set: ['zhao_keep'] },
                then: [
                  ['z', '往后六点四十，我准时晾好装袋，就放柜台角上等你们来取。'],
                  ['doudou', '谢谢周爷爷！我明天带糖糖一块来吃！']
                ] },
              { label: '来了现做', hint: '不占备料', fx: { set: ['zhao_fresh'] },
                then: [
                  ['z', '来了现做，出锅还烫手，吃着香。'],
                  ['zhao', '要得，不给店里添麻烦。']
                ] }
            ] },
            ['n', '爷孙俩走到巷口，路灯把一高一矮两个影子拉得很长。我把那张纸片压在了玻璃底下。'],
            { fx: { fact: ['zhao', 'f_card'] } },
            { prop: 'paper', off: true },
            { exit: 'zhao' }, { exit: 'doudou' }
          ] }
      }
    },

    /* ───────────── 小宋 SONG_01–07 ───────────── */
    // SONG_04 分支 B（病人家属找上门）是主线 crisis（scenes.js），这里只写分支 A。"翻脸"＝危机里选了硬撑（crisis_hold）。
    song: {
      first: '开门第一个。外套底下是护士服。',
      usual: ['congee:温'],
      facts: {
        f_plain: '她六点整到，第一个。白粥晾两分钟，不要油的。',
        f_nose: '她鼻子灵。我的油用到第几天，她进门就闻得出。',
        f_canteen: '她跟出院的病人说，柳河街有家粥是熬的。说的是我这儿。',
        f_ward: '科里出院六个，她在我这儿订了六碗晾温的粥。',
        f_resign: '她那张纸写了三个月，没交。',
        f_twelve: '阿力在她们科十二床陪过床，坐着睡的。',
        f_board: '护士站小黑板上，她写了我家电话。'
      },
      mementos: {
        m_band: { name: '一条住院腕带', text: '蓝色的。出院那天来喝粥的街坊剪下来，留在了柜台上。', kind: 'paper' },
        m_letter: { name: '没封口的信封', text: '她拿回去了。凳子上留了个圆印子，是粥碗压的。', kind: 'paper' }
      },
      beats: [
        // SONG_01 胃不接诊（第 1–3 天，初次到店）
        { id: 'song_01', need: { day: [1, 3] }, key: true, at: 'open',
          order: ['congee:温'],
          say: {
            in: '白粥，一碗。',
            chat: [['a', '晾两分钟再装，不要油的。'], ['z', '油条刚出锅，来一根？您刚下夜班，眼睛都是红的。'], ['a', '不了。我的胃今天罢工，不接诊。十四张床，一宿没坐。'], ['a', '烫的咽不下去，我喉咙下班了。站着喝，坐下就睡着了。']],
            good: '嗯。是米熬出来的。', ok: '可以。', bad: '锅底糊了，有苦味。', slow: '我站着都能睡着。', out: '明天还这个点。'
          },
          fx: { fact: ['song', 'f_plain'] }, fxGood: { aff: { song: 1 } } },

        // SONG_02 鼻子比化验单准（第 5–10 天）：A 油 ≤ 1 天 / B 油 ≥ 3 天
        { id: 'song_02a', group: 'song_02', need: { day: [5, 10], seen: ['song_01'], oilAge: [0, 1] }, key: true, at: 'open',
          order: 'usual', hide: true,
          say: {
            in: '老样子。今天油是新的。',
            chat: [['z', '你咋晓得？我天不亮才换的。'], ['a', '闻的，病房里练出来的。这屋里，病人待得住。']],
            good: '嗯。就是这个。', ok: '可以。', bad: '今天粥不如油。', slow: '没事。这屋里不呛。', out: '走了。回去补觉。'
          },
          fx: { fact: ['song', 'f_nose'], aff: { song: 1 } } },

        { id: 'song_02b', group: 'song_02', need: { day: [5, 10], seen: ['song_01'], oilAge: [3] }, key: true, at: 'open',
          order: 'usual', hide: true,
          say: {
            in: '老样子。……你这油几天了？',
            chat: [['a', '有点哈了。'], ['z', '粥里又没放油。'], ['a', '油锅在屋里，我鼻子比化验单准。'], ['a', '胃不好的闻着就反酸，建议换。']],
            good: '粥是好的。油不是。', ok: '可以。', bad: '粥都串上油味了。', slow: '我门口等。里头呛。', out: '油该换了。我走了。'
          },
          fx: { fact: ['song', 'f_nose'], aff: { song: -1 } } },

        // SONG_04 出院第一顿 · 分支 A（第 13–17 天，油 ≤ 2 天且烧心 < 35；强制）
        { id: 'song_04a', need: { day: [13, 17], any: [{ seen: ['song_02a'] }, { seen: ['song_02b'] }], oilAge: [0, 2], burn: [0, 34], not: ['crisis_rectify', 'crisis_refund', 'crisis_hold'] },
          key: true, at: 'open', act: 'big', togo: true,
          note: '今早六碗白粥，晾温，打包。—消化科 宋',
          order: ['congee:温', 'congee:温', 'congee:温', 'congee:温', 'congee:温', 'congee:温'],
          say: {
            in: '条子看见了吧？',
            chat: [['a', '六碗白粥，晾温，打包。盖子别扣死，会闷出水。'], ['z', '六碗，你一个人喝得完？你们科还管饭？'], ['a', '科里今天出院六个。不管饭，是我多嘴。……我就管这一顿。']],
            good: '六碗都是温的。可以。', ok: '行，我拎走了。', bad: '这几碗我不敢给病人。', slow: '七点交班，我得走了。', out: '钱在这儿，你点点。'
          },
          leave: { memento: 'm_band', line: '收摊时有个戴蓝色住院腕带的街坊来喝粥，走时剪下腕带留在了柜台上。' },
          fx: { fact: ['song', 'f_ward'], rep: 1 }, fxGood: { aff: { song: 2 } }, fxBad: { aff: { song: -1 } } },

        // SONG_04 分支 B 选了"硬撑不认账"的后果："从此不再光顾，擦掉黑板电话"
        { id: 'song_hold', need: { day: [5, 25], flags: ['crisis_hold'] }, key: true, act: 'absent',
          remark: { who: 'ali', line: '宋护士把黑板上你家电话擦了。' } },

        // ALI_06 的第二天："小宋喝粥时提了一句"
        { id: 'song_12', need: { day: [19, 24], seen: ['ali_06'], not: ['crisis_hold'] }, key: true, at: 0.45,
          order: 'usual', hide: true,
          say: {
            in: '白粥，晾温。',
            chat: [['a', '戴头盔那个骑手，昨晚在我们科十二床陪床，坐着睡的。']],
            good: '嗯。是米熬的。', ok: '可以。', bad: '今天不如昨天。', slow: '再等要交班了。', out: '走了。回去睡觉。'
          },
          fx: { fact: ['song', 'f_twelve'] } },

        // SONG_06 的前因：早上落了个信封（当晚收摊接 SONG_06）
        { id: 'song_06_env', need: { day: [19, 23], not: ['crisis_hold'] }, key: true, at: 'open',
          order: 'usual', hide: true,
          say: {
            in: '老样子。',
            good: '……嗯？哦。喝完了。', ok: '可以。', bad: '今天粥不对。', slow: '不急。我眯一会儿。', out: '几点了？我得走了。'
          },
          leave: { memento: 'm_letter', line: '凳子上落了个信封，没封口。' },
          after: 'song_06' },

        // SONG_07 准予食用（第 26–28 天，油 ≤ 1 天，未翻脸）
        { id: 'song_07', need: { day: [26, 28], oilAge: [0, 1], not: ['crisis_hold'] }, key: true, at: 'open',
          order: ['congee:温', 'youtiao:嫩'],
          say: {
            in: '白粥晾温。再来根嫩油条。',
            chat: [['z', '你不是不要油的？'], ['a', '今天的油，准予食用。我下个月还上夜班。'], ['a', '护士站小黑板上，我写了你家电话。明天还是第一个。']],
            good: '头一回吃你的油条。', ok: '可以。', bad: '油条还是算了。', slow: '今天不赶。我调休。', out: '明天还是第一个。'
          },
          fx: { set: ['song_stay'], fact: ['song', 'f_board'] }, fxGood: { aff: { song: 2 } } }
      ],
      barks: {
        in: ['白粥。别的我闻都不想闻。', '老样子。', '白粥，晾温。谢谢。', '老样子。不要油的。'],
        inRain: ['伞又忘在科里了。', '下雨，急诊又要爆。', '粥。我淋了一路。'],
        inOilOld: ['你这油，第几天了？', '油有点哈。', '今天我在门口喝。', '这味，病人闻不得。'],
        inPriceUp: ['涨了？粥也涨？', '可以。夜班费没涨。', '涨就涨，别减米。'],
        inPriceDown: ['便宜了。米没少吧？', '降价了？油还换吗？', '别亏本。我还要来的。'],
        inBusy: ['今天比急诊人还多。', '我排着。站得住。', '第一个也要排？可以。'],
        good: ['嗯。是米熬的。', '温的，正好。', '活过来了。', '这碗能给病人喝。'],
        ok: ['可以。', '还行。', '能喝。'],
        bad: ['烫。咽不下去。', '有糊味。', '粥串了油味。', '今天不如昨天。'],
        slow: ['我站着能睡着。', '再等要交班了。', '快点，眼皮要闭了。'],
        out: ['走了。回去睡觉。', '明天还这个点。', '九点收摊。真好。', '周叔，记得换油。']
      },
      epilogue: [
        { text: '小宋没辞。下了夜班还是第一个到，白粥，晾温，站着喝完。那封信，她说找不着了。' }
      ],
      scenes: {
        // SONG_03 食堂的粥（下午 · 医院后门 · 第 7–13 天 · 好感 ≥ 2）
        song_03: { id: 'song_03', title: '食堂的粥', when: 'town', at: 'hospital', light: 'day',
          need: { day: [7, 13], aff: { song: 2 } },
          beats: [
            ['n', '医院后门台阶上，小宋穿着便服，端着一个铝饭盒。'],
            { enter: 'song', slot: 1 },
            ['song', '周叔？路过？来看看我们食堂的粥，不用尝，看。'],
            ['z', '米都没开花，这是开水泡的饭。'],
            ['song', '我们科病人出院头一顿就吃这个。我跟他们说，柳河街有家粥是熬的。'],
            ['song', '莫多熬，照现在这样熬就行。油勤换，我鼻子灵。'],
            { fx: { fact: ['song', 'f_canteen'] } },
            { exit: 'song' }
          ] },

        // SONG_05 折起来的纸（下午 · 医院后门 · 第 15–20 天 · 好感 ≥ 4，未翻脸）
        song_05: { id: 'song_05', title: '折起来的纸', when: 'town', at: 'hospital', light: 'day',
          need: { day: [15, 20], aff: { song: 4 }, not: ['crisis_hold'] },
          beats: [
            ['n', '医院后门的风带着股消毒水味。她坐在花坛沿上，把一张白纸反复折成了火柴盒大小。'],
            { enter: 'song', slot: 1 },
            ['song', '周叔，你当年从食品厂出来，是自己想走的，还是厂里让走的？'],
            ['z', '厂里让的。管了二十年后勤，一纸通知贴在公告栏，饭卡第二天就刷不开了。'],
            ['song', '我手里这张是自己写的。辞职报告，写好三个月了，一直在口袋里揣着。'],
            ['z', '……太累了？夜班连轴转，铁打的人也熬不住。'],
            ['song', '熬夜我不怕。十二床那个吴奶奶，昨天送外卖的阿力还坐床边陪到半夜。'],
            ['song', '我是怕哪天我真走了，出院的老人问吃啥子，没人告诉他们去柳河街喝碗干净粥。'],
            ['n', '她把那张折得起毛边的纸又塞回护士服兜里，拍了拍手站起来。'],
            ['z', '明早六点，头一锅白粥我提前十分钟盛出来晾着。'],
            { fx: { fact: ['song', 'f_resign'] } },
            { exit: 'song' }
          ] },

        // SONG_06 没封口的信封（收摊后 · 第 19–23 天 · 未翻脸）
        song_06: { id: 'song_06', title: '没封口的信封', when: 'close', auto: true, light: 'dusk',
          need: { day: [19, 23], seen: ['song_06_env'], not: ['crisis_hold'] },
          beats: [
            ['n', '天擦黑，小宋回来了，外套底下还是那身护士服。'],
            { enter: 'song', slot: 1 },
            ['song', '周叔，我早上是不是落了个信封？……没封口，你没看？'],
            { prop: 'envelope', label: '没封口的信封' },
            ['z', '压在零钱盒底下。就看见“申请”两个字，不是故意的。'],
            ['song', '改了四遍，主任名字都写错过一回。周叔，你这儿真不招人？'],
            { choice: [
              { label: '先喝碗粥', hint: '搭一碗晾温的粥', fx: { cash: -3, set: ['song_bowl'], aff: { song: 1 } },
                then: [{ sfx: 'pour' }, ['z', '先喝碗粥。'], ['song', '你一辈子就会这一句。'], ['n', '她笑着骂完，把信封揣回兜里，先不交了。']] },
              { label: '我只租了一个月', hint: '说实话，丢面子', fx: { set: ['song_truth'], aff: { song: 2 } },
                then: [['z', '我这店只租了一个月。'], ['song', '二十八天还五点起？行，我也再上一个月。']] },
              { label: '招，明早五点到', hint: '每天工钱 35 元', fx: { set: ['song_offer'] },
                then: [['z', '招。明早五点到。'], ['song', '比夜班还早，我再想想。']] }
            ] },
            { prop: 'envelope', off: true },
            { exit: 'song' }
          ] }
      }
    },

    /* ───────────── 老葛 GE_01–07 ───────────── */
    // GE_04 选"行，记账上"设 ge_credit（同时设旧旗标 ge_books，晚账的"细账"还在读它）；之后的早饭节拍 act:'credit'，GE_07 那天 act:'repay'。
    ge: {
      first: '旧西装袖口磨得发亮。推了推眼镜，先盯着价牌看。',
      usual: ['congee', 'youtiao'],
      facts: {
        f_ask: '他先问价，再点。问一声，心里踏实。',
        f_pen: '他腿上的报纸，招聘版被红笔圈了四个。红笔给了我。',
        f_acct: '他落下的纸上写着：成本会计，十九年。',
        f_home: '他上个月起就没班上了。家里不知道，领带照样打。',
        f_books: '他替我理账，早饭记账上，找着活一笔笔还。',
        f_form: '他填表：成本会计，十九年。最后那家去年十一月倒的。',
        f_wife: '钱是他爱人给的。头一个礼拜她就知道了。'
      },
      mementos: {
        m_resume: { name: '一份简历', text: '"成本会计，十九年。期望薪资：面议。"照片上的西装是新的。', kind: 'paper' },
        m_ledger: { name: '老葛理的账', text: '横平竖直，一笔不差。最后一页只有两个字：两清。', kind: 'book' }
      },
      beats: [
        // GE_01 先问价（第 1–4 天，初次到店）
        { id: 'ge_01', need: { day: [1, 4] }, key: true, at: 'rush',
          order: ['congee', 'youtiao'],
          say: {
            in: '劳驾，粥多少钱一碗？',
            chat: [['a', '看见了，问一声心里踏实。'], ['a', '麻烦您，一碗粥，一根油条。'], ['a', '按理说……喝碗粥，这儿能坐多久？'], ['z', '随便坐，我这儿不赶人。'], ['a', '多谢。我八点半的班，到点就走。']],
            good: '实在。粥是稠的。', ok: '还说得过去。', bad: '按这个价，粥稀了。', slow: '不赶。我八点半的班。', out: '到点了，上班去。'
          },
          fx: { fact: ['ge', 'f_ask'] }, fxGood: { aff: { ge: 1 } } },

        // GE_03 落下的简历（第 10–14 天）
        { id: 'ge_03', need: { day: [10, 14], seen: ['ge_01'] }, key: true, at: 'rush',
          order: 'usual', hide: true,
          say: {
            in: '喂？是我，是我。',
            chat: [['a', '……好的好的，我等通知。'], ['z', '公司的事？'], ['a', '推销保险的。现在推销的说话也客气。'], ['a', '麻烦您，再给杯白开水。']],
            good: '这个能顶到中午。', ok: '还说得过去。', bad: '这个不太顶饱。', slow: '我不赶。今天不赶。', out: '……到点了。走了。'
          },
          leave: { memento: 'm_resume', line: '他走后，桌上落了张纸："成本会计，十九年。期望薪资：面议。"' },
          fx: { fact: ['ge', 'f_acct'] } },

        // GE_04 选"小本生意不赊"或错过 GE_04 的后果："老葛改去站台吃便宜早点"
        { id: 'ge_cart', need: { day: [18, 23], not: ['ge_credit', 'ge_charity'], any: [{ flags: ['ge_refused'] }, { unseen: ['ge_04'] }] },
          key: true, act: 'absent',
          remark: { who: 'gong', line: '老葛啊？在站台早餐车那儿站着吃呢。' },
          fx: { set: ['ge_cart'] } },

        // GE_04 选"账不用，饭照吃"的后果："我不是来讨饭的"，从此不再进门
        { id: 'ge_charity', need: { day: [18, 23], flags: ['ge_charity'] }, key: true, act: 'absent',
          remark: { who: 'gong', line: '老葛这几天从你门口过，都不抬头。' } },

        // 记账以后的早饭（act:'credit'）
        { id: 'ge_c1', need: { day: [15, 21], flags: ['ge_credit'] }, key: true, at: 'rush',
          order: 'usual', hide: true, act: 'credit',
          say: {
            in: '老样子。记账上。',
            good: '实在。这顿记原价。', ok: '还过得去。照记。', bad: '糊了也记原价。规矩。', slow: '我不赶。账还没对完。', out: '今天这笔，我记上了。'
          } },

        // GE_06 良心不入账（第 22–25 天 · 答应记账）
        { id: 'ge_06', need: { day: [22, 25], flags: ['ge_credit'] }, key: true, at: 'rush',
          order: 'usual', hide: true, act: 'credit',
          say: {
            in: '老样子。记账上。',
            chat: [['a', '你把豆子钱记成了收入。我用红笔改过来了，你看得清。'], ['a', '昨天那个大学生请我吃面，问我成本怎么摊。'], ['a', '我说，良心不入账。'], ['z', '那它记在哪一栏？'], ['a', '……记在回头客那一栏。']],
            good: '实在。', ok: '还说得过去。', bad: '今天这粥对不住这价。', slow: '我不赶。我看账。', out: '今天这笔，我记上了。'
          } },

        { id: 'ge_c2', need: { day: [23, 26], flags: ['ge_credit'] }, at: 'rush',
          order: 'usual', hide: true, act: 'credit',
          say: {
            in: '老样子。记账上。',
            good: '实在。这顿记原价。', ok: '还过得去。照记。', bad: '糊了也记原价。规矩。', slow: '我不赶。账还没对完。', out: '今天这笔，我记上了。'
          } },

        // GE_07 两清（第 27–28 天，续租之后）：早上把欠的连今天的一起付清，当晚收摊结账
        { id: 'ge_07', need: { day: [27, 28], flags: ['ge_credit'] }, key: true, at: 'rush',
          order: 'usual', act: 'repay',
          say: {
            in: '老样子。账今天结清。',
            good: '实在。一直都实在。', ok: '还说得过去。', bad: '最后一笔，给我糊了。', slow: '我不赶。还没到一号。', out: '收摊我再来。有本账。'
          },
          fx: { set: ['ge_repaid'] },
          after: 'ge_07_close' }
      ],
      barks: {
        in: ['劳驾，粥今天什么价？', '老样子。价没动吧？', '麻烦您，哪样最顶饱？', '还是靠墙那个座。'],
        inRain: ['下雨，我多坐一会儿。', '皮鞋进水了。不碍事。', '雨天，公司……不急。'],
        inOilOld: ['油条颜色不太对。', '这油，折旧折过头了。', '油钱省了，药钱补。'],
        inPriceUp: ['涨了？那少要一样。', '涨五毛，一月十五块。', '那……就一杯豆浆吧。', '我算算。……算了。'],
        inPriceDown: ['降了？别做亏本账。', '那劳驾，加根油条。', '薄利，就得靠量。'],
        inBusy: ['人多，我让个座？', '我往角上挪挪。', '生意好，账更要清。'],
        good: ['实在。', '这顿值这个价。', '稠。能顶到中午。', '按理说，这价你亏了。'],
        ok: ['还说得过去。', '还行。', '对得起这个价。'],
        bad: ['这价，不该是这个味。', '粥稀了。', '凉的。我不说第二回。', '糊了。糊了也是成本。'],
        slow: ['我不赶。', '不急，八点半的班。', '慢点没事，别出错。'],
        out: ['到点了，上班去。', '座给您腾出来了。', '明天还这个价吧？', '走了。去公司。']
      },
      epilogue: [
        { text: '老葛还是先问价，再点最顶饱的，八点半起身说去公司。你没问是哪家。' }
      ],
      scenes: {
        // GE_02 等客户（下午 · 人才市场 · 第 6–11 天 · 好感 ≥ 2）
        ge_02: { id: 'ge_02', title: '等客户', when: 'town', at: 'talent', light: 'day',
          need: { day: [6, 11], aff: { ge: 2 } },
          beats: [
            ['n', '人才市场门口长椅上，坐着个穿旧西装的背影，袖口发亮。'],
            { enter: 'ge', slot: 1 },
            ['ge', '哟，老周。巧了，我在这儿……等个客户。这儿凉快。'],
            ['n', '他腿上那张报纸，招聘版被红笔圈了四个。'],
            ['z', '葛哥，你那支红笔借我用用，我记个账。'],
            ['ge', '……拿去。用完不用还了，我包里还有一支。'],
            { fx: { fact: ['ge', 'f_pen'] } },
            { exit: 'ge' }
          ] },

        // GE_04 粗账（收摊后 · 第 14–17 天 · 经历过第 15 天检查或第 15 天后）
        ge_04: { id: 'ge_04', title: '粗账', when: 'close', auto: true, light: 'dusk',
          need: { day: [14, 17], seen: ['ge_01'], any: [{ seen: ['m15_open'] }, { day: [15] }] },
          beats: [
            ['n', '收摊了，老葛还坐着，戴着老花镜批改我那本乱账。'],
            { enter: 'ge', slot: 1 },
            { prop: 'ledger', label: '老周的账本' },
            ['ge', '进货和流水混记在一页，这不合规矩。我干了十九年成本会计。'],
            { if: { seen: ['ge_03'] },
              then: [['z', '那张简历我捡着了，没往外说。你那写字楼……不用去了？']],
              else: [['z', '你那写字楼……不用去了？']] },
            ['ge', '上个月起，家里还不知道。领带是她买的，每天照样打着出门。'],
            ['ge', '这样，账我替你理清，早饭在你这儿记一个月账，找着活一笔笔还。'],
            { fx: { fact: ['ge', 'f_home'] } },
            { choice: [
              { label: '行，记账上', hint: '一个月早饭先欠着', fx: { set: ['ge_credit', 'ge_books'], aff: { ge: 3 }, fact: ['ge', 'f_books'] },
                then: [{ sfx: 'page' }, ['z', '行，记账上。']] },
              { label: '账不用，饭照吃', hint: '白送一个月早饭', fx: { set: ['ge_charity'], aff: { ge: -2 } },
                then: [['z', '账不用，饭照吃。'], ['ge', '我不是来讨饭的。']] },
              { label: '小本生意不赊', hint: '现钱现货', fx: { set: ['ge_refused'] },
                then: [['z', '小本生意，不赊。现钱现货。']] }
            ] },
            { prop: 'ledger', off: true },
            { exit: 'ge' }
          ] },

        // GE_05 一张表（下午 · 人才市场 · 第 18–23 天 · 好感 ≥ 4，答应记账）
        ge_05: { id: 'ge_05', title: '一张表', when: 'town', at: 'talent', light: 'day',
          need: { day: [18, 23], aff: { ge: 4 }, flags: ['ge_credit'] },
          beats: [
            ['n', '人才市场走廊的长椅上，老葛把简历垫在公文包上，笔尖悬在半空落不下去。'],
            { enter: 'ge', slot: 1 },
            ['ge', '老周？……劳驾，“空窗期”这一栏，您说空着体面，还是如实写上好？'],
            ['z', '干过啥就写啥嘛。你替我理的那本账，市监局看了都没挑出刺。'],
            ['ge', '成本会计，干了整整十九年。最后那家去年十一月资金链断了，连解散饭都没吃。'],
            ['n', '他低头捋平西装袖口那圈磨亮的线头，轻轻叹了口气。'],
            ['ge', '你那间小馆暖和，三块钱一杯豆浆能坐一个钟头，还没人白眼。按理说，挺划算。'],
            ['z', '划算你就多坐。等哪天真入职了，记账那页我给你划个大红勾。'],
            ['n', '他笑了笑，低头把表格一格一格填满，字写得方正工整，像在做年终总账。'],
            { fx: { fact: ['ge', 'f_form'] } },
            { exit: 'ge' }
          ] },

        // GE_07 两清（收摊后 · 第 27–28 天 · 答应记账；强制）
        ge_07_close: { id: 'ge_07_close', title: '两清', when: 'close', auto: true, force: true, light: 'dusk',
          need: { day: [27, 28], flags: ['ge_credit'], seen: ['ge_07'] },
          beats: [
            ['n', '老葛双手把账本推过来，像递一份年终报表。'],
            { enter: 'ge', slot: 1 },
            { prop: 'ledger', label: '理好的账' },
            ['ge', '下月一号报到，管成本，小公司。这件西装袖口总算不用再磨了。'],
            ['z', '恭喜。……我嘴笨，就这一句。'],
            ['ge', '账今天结清，最后一页写的是“两清”。钱是她给的，头一个礼拜她就知道了。'],
            ['ge', '饭盒她照样装，一句没问。头月工资下来，我在你店里请你吃早饭，我记账。'],
            { fx: { memento: 'm_ledger', fact: ['ge', 'f_wife'], set: ['ge_clear'] } },
            { prop: 'ledger', off: true },
            { exit: 'ge' }
          ] }
      }
    },

    /* ───────────── 阿力 ALI_01–07 ───────────── */
    ali: {
      first: '头盔没摘，站着吃，电瓶车没熄火。',
      usual: ['soy', 'youtiao', 'congee:温'],
      facts: {
        f_fast: '他要快的。头盔不摘，站着吃，车没熄火。',
        f_two: '他每天多带一碗白粥，让我晾一下再装。说是客人备注，牙不好。',
        f_charge: '充电二十分钟，他眯十五分钟。头盔睡觉也不摘。',
        f_slip: '那碗粥没有单号。头一个月是她儿子点的，后来不点了。',
        f_wu: '六楼吴奶奶。他手磕了那天，是我送上去的。',
        f_hosp: '吴奶奶夜里被救护车接走了。那碗粥他不要了。',
        f_bed: '他在小宋她们科十二床陪床，坐着睡的。',
        f_ten: '靠门那张凳腿缠了胶布，写着"力"。这十分钟算他自己的。'
      },
      mementos: {
        m_slip: { name: '一张手写的条子', text: '"六楼吴 白粥一碗 晾一下再装 牙不好 敲门轻点"。没有单号。', kind: 'note' },
        m_stool: { name: '靠门的那张凳子', text: '凳腿上缠了圈电工胶布，写着"力"。每天十分钟。', kind: 'tool' }
      },
      beats: [
        // ALI_01 车没熄火（第 1–4 天，初次到店）
        { id: 'ali_01', need: { day: [1, 4] }, key: true, at: 'rush',
          order: ['soy', 'youtiao'],
          say: {
            in: '豆浆油条！要快的！',
            chat: [['z', '坐着吃嘛，凳子空着。'], ['a', '不坐不坐，车还支在路边没熄火！'], ['a', '手上挂三单，还剩——四分钟！走了！']],
            good: '行，够快。', ok: '走了走了。', bad: '油条是凉的啊。', slow: '哎这单要超时了！', out: '走了！'
          },
          fx: { fact: ['ali', 'f_fast'] }, fxGood: { aff: { ali: 1 } } },

        // ALI_02 牙不好（第 4–8 天）
        { id: 'ali_02', need: { day: [4, 8], seen: ['ali_01'] }, key: true, at: 'rush', togo: true,
          order: ['soy', 'youtiao', 'congee:温'],
          say: {
            in: '周叔，豆浆油条！',
            chat: [['a', '再加碗白粥带走！晾一下再装啊。'], ['z', '凉了不好喝。'], ['a', '客人备注的，牙不好。六楼没电梯，我爬上去正好温热。'], ['z', '哪个客人这么讲究？'], ['a', '明天还要一碗啊！走了！']],
            good: '温的，行。', ok: '走了。', bad: '太烫了，没法送。', slow: '粥那单要超了！', out: '明天还要一碗啊。'
          },
          fx: { fact: ['ali', 'f_two'] } },

        // ALI_02 的"明天还要一碗"：第二天起照常多买一碗（老样子）
        { id: 'ali_02b', need: { day: [5, 10], seen: ['ali_02'] }, key: true, at: 'rush', togo: true,
          order: 'usual', hide: true,
          say: {
            in: '老样子！粥晾一下啊。',
            good: '温的，行。', ok: '走了。', bad: '太烫了，没法送。', slow: '粥那单要超了！', out: '明天还要一碗啊。'
          } },

        // ALI_04 没有单号（第 11–16 天，雨天早市＋收摊后）：纸条落在凳子底下，选择挪到当晚
        { id: 'ali_04', need: { day: [11, 16], weather: 'rain', seen: ['ali_02'] }, key: true, at: 'late',
          order: 'usual', hide: true,
          say: {
            in: '周叔……老样子。',
            good: '……暖过来了。', ok: '行。', bad: '凉的。跟外头一样。', slow: '没事。今天不赶了。', out: '六楼还等着。走了。'
          },
          leave: { memento: 'm_slip', line: '凳子底下落了张手写纸条，墨泡开了。' },
          after: 'ali_04_close' },

        // ALI_06 十二床（第 18–22 天，强制）
        { id: 'ali_06', need: { day: [18, 22], seen: ['ali_02'] }, key: true, at: 'rush',
          order: ['soy', 'youtiao'],
          say: {
            in: '老样子。……今天粥不要了。',
            chat: [['z', '今天没那一碗？'], ['a', '敲了，没人开门。对门说夜里救护车来过。'], ['a', '……我先跑单，手里还挂两单！']],
            good: '嗯。', ok: '走了。', bad: '……算了。', slow: '今天不催你。', out: '走了。'
          },
          fx: { fact: ['ali', 'f_hosp'] } },

        // ALI_06 的第二天："阿力没来。小宋喝粥时提了一句"
        { id: 'ali_06b', need: { day: [19, 23], seen: ['ali_06'] }, key: true, act: 'absent',
          remark: { who: 'song', line: '那个骑手，昨晚在我们科陪床。' },
          fx: { fact: ['ali', 'f_bed'] } },

        // ALI_07 这十分钟算我的（第 25–28 天，昨天出餐快）
        { id: 'ali_07', group: 'ali_07', need: { day: [25, 28], seen: ['ali_06'], fast: true }, key: true, at: 'rush',
          order: 'usual', hide: true,
          say: {
            in: '老样子。',
            chat: [['z', '粥又要了？'], ['a', '昨天出的院，又回六楼了。我坐十分钟再送。'], ['z', '不怕超时？系统不是在读秒？'], ['a', '没事，这十分钟算我自己的。']],
            good: '坐着吃，是不一样。', ok: '行。', bad: '坐下才吃出来，凉的。', slow: '不催。我坐着等。', out: '到点了。六楼。'
          },
          leave: { memento: 'm_stool', line: '他拿电工胶布在靠门那张凳腿上缠了一圈，写了个“力”字。' },
          fx: { set: ['ali_ten'], fact: ['ali', 'f_ten'] }, fxGood: { aff: { ali: 2 } } },

        // ALI_07 错过："若出餐慢则阿力改去别处买粥"
        { id: 'ali_07s', group: 'ali_07', need: { day: [28, 28], seen: ['ali_06'] }, key: true, act: 'absent',
          remark: { who: 'walkin', line: '那个骑手，改去别家买粥了。' },
          fx: { set: ['ali_elsewhere'] } }
      ],
      barks: {
        in: ['周叔，老样子，快的！', '豆浆油条，走着吃。', '啥最快来啥。', '老样子。别太烫啊。'],
        inRain: ['雨天单多，快快快。', '雨衣不脱了，滴水莫怪。', '来碗热的，手僵了。', '路滑，粥盖紧点。'],
        inOilOld: ['油条有股味啊。', '今天不要油条了。', '这油，客人要投诉的。'],
        inPriceUp: ['涨了？一单才四块。', '那油条不要了。', '行吧，快就行。'],
        inPriceDown: ['便宜了？那加个蛋。', '周叔，降价别降速啊。', '行，多来一根。'],
        inBusy: ['排这么长？要超时了。', '周叔，能先出我的吗？', '我站门口，好了喊我。'],
        good: ['行，够快。', '够劲。', '温的，正好。', '这速度，五星好评。'],
        ok: ['走了。', '行。', '还成。'],
        bad: ['凉的。', '粥太烫，没法送。', '下回别这样啊。', '油条软了。'],
        slow: ['超时了超时了！', '又要扣钱了。', '周叔，还剩三十秒！', '我手上还有三单！'],
        out: ['走了！', '明天还来。', '六楼还等着。', '车没熄火，走了。']
      },
      epilogue: [
        { text: '阿力还来，雨天来得多。头盔不摘，车不熄火，一碗晾温的粥挂在车把上。' }
      ],
      scenes: {
        // ALI_03 充电二十分钟（傍晚 · 码头夜市 · 第 7–13 天 · 好感 ≥ 2）
        ali_03: { id: 'ali_03', title: '充电二十分钟', when: 'town', at: 'wharf', light: 'night',
          need: { day: [7, 13], aff: { ali: 2 } },
          beats: [
            { enter: 'ali', slot: 1 },
            ['ali', '周叔！你也来充电？哦你没车。那你来夜市干啥？'],
            ['z', '随便走走。你晚饭吃了没？'],
            ['ali', '吃了吃了，冷饭不算吃。电充满二十分钟，我正好眯十五分钟。'],
            ['z', '你那头盔，睡觉也不摘？'],
            ['ali', '摘了就起不来了。周叔你走吧，我闭会儿眼。'],
            { fx: { fact: ['ali', 'f_charge'] } },
            { exit: 'ali' }
          ] },

        // ALI_04 没有单号（收摊后那一半，接雨天早市的 ali_04）
        ali_04_close: { id: 'ali_04_close', title: '没有单号', when: 'close', light: 'rain',
          beats: [
            { sfx: 'rain' },
            ['n', '阿力一瘸一拐进来，雨衣撕了口子，走后凳子底下落了张泡开墨的手写纸条。'],
            { enter: 'ali', slot: 1 },
            { prop: 'paper', label: '泡开墨的纸条' },
            { do: 'hold', label: '按住，卧一个荷包蛋' },
            { sfx: 'sizzle' },
            ['z', '不是平台的票，没单号。坐下吃，刚下的荷包蛋面，没单号的我这儿也有。'],
            ['ali', '……头一个月是她儿子在平台上点的。后来不点了，她还天天开着门等。'],
            ['ali', '我一敲门，她就说“小伙子来了”，也不问钱。一碗粥嘛，多跑一单就有了。'],
            { fx: { fact: ['ali', 'f_slip'] } },
            { choice: [
              { label: '粥钱以后算我的', hint: '每天少收一碗粥钱', fx: { aff: { ali: 3 }, unlock: 'poachnoodle', set: ['ali_share'] },
                then: [['ali', '不行不行……一人一半。']] },
              { label: '钱照收，先出你的', hint: '别的客人多等一会', fx: { aff: { ali: 2 }, unlock: 'poachnoodle', set: ['ali_priority'] },
                then: [['ali', '这个比免单实在。']] }
            ] },
            { prop: 'paper', off: true },
            { exit: 'ali' }
          ] },

        // ALI_05 六楼（下午 · 老小区 · 第 14–19 天 · 好感 ≥ 4，看过 ALI_04）
        ali_05: { id: 'ali_05', title: '六楼', when: 'town', at: 'lane', light: 'day',
          need: { day: [14, 19], aff: { ali: 4 }, seen: ['ali_04'] },
          beats: [
            ['n', '老小区没电梯。阿力拎着保温桶在楼梯口等我，手背擦破了皮。'],
            { enter: 'ali', slot: 1 },
            ['ali', '周叔，帮个忙。六楼吴奶奶，我今天手被车把磕了。'],
            { exit: 'ali' },
            ['n', '爬上六楼敲开虚掩的木门，吴奶奶探出头。'],
            { enter: 'wu', slot: 2 },
            ['wu', '小阿力今天咋个换人了？'],
            ['z', '他手磕了，粥还温着。明天还是他来。'],
            { fx: { fact: ['ali', 'f_wu'], aff: { ali: 1 } } },
            { exit: 'wu' }
          ] }
      }
    }
  };
});
