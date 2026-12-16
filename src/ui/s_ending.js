// 结局：第 28 天之后，空了一个月的招牌上终于写了字（或者还空着）。
// 不展示"最终数值"，而是把这个月做过的事一件件收回来：那几个选择、每位街坊的后来、小郑论文里的附录、一封信。
BSX.define('ui/s_ending', function (require) {
  var A = require('game/assets');
  var U = require('ui/ui');
  var K = require('ui/kit');
  var Fx = require('game/fx');
  var Au = require('game/audio');
  var Shop = require('game/shop');
  var People = require('game/people');
  var Run = require('core/run');
  var Cast = require('content/cast');
  var Story = require('content/story');
  var SIGN = require('ui/s_title').SIGN;
  var Basic = require('ui/s_basic');
  var INK = '#3b2a1a', MUTE = '#8d7a60';
  var MOOD = { E_HONEST: [255, 246, 226], E_CANTEEN: [255, 240, 214], E_PRIVATE: [250, 226, 196], E_REOPEN: [246, 240, 230], E_SOMEONE: [240, 232, 222], E_PILLS: [170, 176, 190], E_FAREWELL: [236, 196, 170], E_TRANSFER: [150, 160, 196] };

  function Ending(app) {
    var s = app.state;
    this.app = app; this.name = 'ending'; this.s = s; this.t = 0; this.stage = 0; this.st = 0; this.n = 0;
    this.end = Story.endings[s.ending] || Story.endings.E_SOMEONE; this.epi = Run.epilogue(s); this.m = Run.stats(s);
    this.sign = this.end.sign || ''; this.written = 0;
    var from = this.end.letter && this.end.letter.from; this.from = from === 'best' || !from ? Run.best(s) : from;
    Fx.reset(); require('game/stations').silence();
    var endMus = (s.ending === 'E_PILLS' || s.ending === 'E_TRANSFER') ? 'ending_bad' : s.ending === 'E_FAREWELL' ? 'ending_farewell' : 'ending';
    Au.setScene({ place: 'street', rain: 0, crowd: 0, dawn: 1, music: endMus });
    this.stages = ['sign', 'text', 'echo', 'people', 'thesis', 'letter'].filter(function (k) { return k !== 'echo' || this.epi.echoes.length; }, this).filter(function (k) { return k !== 'people' || this.epi.people.length; }, this);
  }
  var P = Ending.prototype;
  P.cur = function () { return this.stages[this.stage]; };
  P.update = function (dt) {
    this.t += dt; this.st += dt;
    if (this.cur() === 'sign' && this.st > 1.2 && this.written < this.sign.length) { var w = Math.min(this.sign.length, Math.floor((this.st - 1.2) / 0.42) + 1); if (w !== this.written) { this.written = w; Au.play('chalk'); } }
  };
  P.advance = function () {
    var c = this.cur();
    if (c === 'sign' && this.st < 1.2 + this.sign.length * 0.42 + 0.6) return;
    if (c === 'text' && this.n < this.end.text.length - 1) { this.n++; this.st = 0; Au.play('page'); return; }
    if (c === 'people' && ((this.pp || 0) + 1) * 3 < this.epi.people.length) { if (this.st < 0.5) return; this.pp = (this.pp || 0) + 1; this.st = 0; Au.play('page'); return; }
    if (c === 'letter') return;
    if (this.st < 0.5) return;
    this.stage++; this.st = 0; this.n = 0; Au.play('page');
  };
  P.pointer = function (type) { if (type === 'down') this.advance(); return null; };
  P.key = function (k) { if (k === ' ' || k === 'Enter') this.advance(); };
  P.draw = function (ctx) {
    var s = this.s, app = this.app, self = this, e = this.end, c = this.cur(), t = this.t;
    var bg = A.img('bg_title') || A.img('bg_ext_morning'); if (bg) { ctx.imageSmoothingEnabled = false; ctx.drawImage(bg, 0, 0, 1280, 720); ctx.imageSmoothingEnabled = true; }
    // 招牌上的字
    if (this.sign) { ctx.save(); ctx.globalAlpha = 0.86; var shown = c === 'sign' ? this.sign.slice(0, this.written) : this.sign; ctx.font = U.font(50, 'bold', true); var full = Math.min(SIGN.w, ctx.measureText(this.sign).width), sx = SIGN.x - full / 2; ctx.textAlign = 'left'; ctx.fillStyle = '#4a2c14'; ctx.fillText(shown, sx, SIGN.y + 18, SIGN.w); ctx.restore(); }
    var m = MOOD[s.ending] || MOOD.E_SOMEONE, k0 = Math.min(1, t / 1.4);
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(' + m.map(function (v) { return Math.round(v * (0.35 + 0.65 * k0)); }).join(',') + ')'; ctx.fillRect(0, 0, 1280, 720); ctx.restore();
    if (s.ending === 'E_TRANSFER' || s.ending === 'E_FAREWELL') { // 灯灭了，店里没人
      ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgb(58,56,70)'; ctx.fillRect(214, 262, 534, 270); ctx.restore();
      if (s.ending === 'E_TRANSFER') { ctx.save(); ctx.translate(520, 330); ctx.rotate(-0.04); ctx.fillStyle = '#fbf5e4'; ctx.fillRect(-70, -44, 140, 88); ctx.strokeStyle = '#b8432f'; ctx.lineWidth = 4; ctx.strokeRect(-70, -44, 140, 88); U.text(ctx, '旺铺转让', 0, 12, { size: 30, bold: true, align: 'center', color: '#b8432f' }); ctx.restore(); }
    } else { ctx.save(); ctx.globalCompositeOperation = 'lighter'; Shop.glow(ctx, 520, 340, 260, '255,196,110', '0.3'); ctx.restore(); if (!Fx.lowFx && Math.random() < 0.2) Fx.burst(318 + Math.random() * 60, 350, 'steam', 1, 8); Fx.drawParts(ctx); }
    var g = ctx.createLinearGradient(0, 470, 0, 720); g.addColorStop(0, 'rgba(18,13,9,0)'); g.addColorStop(1, 'rgba(18,13,9,.82)'); ctx.fillStyle = g; ctx.fillRect(0, 470, 1280, 250);
    var ready = c !== 'sign' || this.st > 1.2 + this.sign.length * 0.42 + 0.3;
    if (ready) { ctx.save(); ctx.globalAlpha = c === 'sign' ? Math.min(1, (this.st - 1.2 - this.sign.length * 0.42 - 0.3) * 2) : 1; U.text(ctx, '第 ' + s.gen + ' 个月 · 结局', 62, 606, { size: 20, color: '#e8d8b8', stroke: 'rgba(20,14,8,.7)' }); U.text(ctx, e.title, 60, 664, { size: 50, bold: true, color: '#fff3d6', stroke: 'rgba(40,22,8,.92)', strokeW: 9, maxW: 640 }); if (e.mood) U.text(ctx, e.mood, 62, 700, { size: 21, color: '#f0e2c4', stroke: 'rgba(20,14,8,.7)', maxW: 640 }); ctx.restore(); }
    var px = 716, py = 96, pw = 524, ph = 500, k = Fx.ease.out3(Math.min(1, this.st * 3));
    function panel(title) { ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * 24); K.paper(ctx, px, py, pw, ph, { pin: K.col.red }); U.text(ctx, title, px + 30, py + 58, { size: 27, bold: true, color: INK }); }
    if (c === 'text') {
      panel('后来');
      var yy = py + 96; e.text.slice(0, this.n + 1).forEach(function (para, i) { ctx.save(); if (i === self.n) ctx.globalAlpha *= Math.min(1, self.st * 2.5); yy += U.para(ctx, para, px + 30, yy, pw - 60, { size: 21, lh: 33, color: INK }) + 18; ctx.restore(); });
      ctx.restore();
    } else if (c === 'echo') {
      panel('这个月，你');
      var y2 = py + 100; this.epi.echoes.forEach(function (tx, i) { var a = Math.max(0, Math.min(1, (self.st - 0.3 - i * 0.7) * 2)); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = K.col.red; ctx.beginPath(); ctx.arc(px + 38, y2 - 6, 5, 0, 7); ctx.fill(); y2 += U.para(ctx, tx, px + 56, y2, pw - 90, { size: 20, lh: 31, color: INK }) + 20; ctx.restore(); });
      ctx.restore();
    } else if (c === 'people') {
      var pg = this.pp || 0, np = Math.ceil(this.epi.people.length / 3); panel('街坊' + (np > 1 ? '  ' + (pg + 1) + ' / ' + np : ''));
      this.epi.people.slice(pg * 3, pg * 3 + 3).forEach(function (p, i) { var y3 = py + 86 + i * 130, a = Math.max(0, Math.min(1, (self.st - 0.2 - i * 0.45) * 2)); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#f2e8d0'; U.rr(ctx, px + 24, y3, 84, 84, 8); ctx.fill(); ctx.strokeStyle = '#c8b48a'; ctx.lineWidth = 1.5; ctx.stroke(); People.portrait(ctx, p.id, px + 26, y3 + 2, 80); U.text(ctx, Story.regs[p.id] ? Story.regs[p.id].name : Story.who(p.id), px + 122, y3 + 24, { size: 20, bold: true, kai: true, color: INK }); U.para(ctx, p.text, px + 122, y3 + 52, pw - 148, { size: 18, lh: 26, color: INK }); ctx.restore(); });
      ctx.restore();
    } else if (c === 'thesis') {
      var zh = s.reg.zheng.met; panel(zh ? '附录 · 小郑的论文' : '账本最后一页');
      if (zh) U.text(ctx, '《一家早餐店的诚实成本》表 3', px + pw - 30, py + 56, { size: 15, align: 'right', color: MUTE });
      var st = s.stats, rows = [
        ['营业', s.hist.filter(function (h) { return !h.closed; }).length + ' 天 · 端出 ' + st.served + ' 位'],
        ['换油', st.oilChanges + ' 回' + (st.oldOilDays ? '（老油用了 ' + st.oldOilDays + ' 天）' : '（顿顿清亮）')],
        ['暖心加料', (st.genUsed || 0) + ' 回' + (st.bestStreak >= 3 ? ' · 最高连击 ×' + st.bestStreak : '')],
        ['台面增香粉', (st.powderUsed || 0) ? '偷偷撒过 ' + st.powderUsed + ' 回' : '一滴未碰'],
        ['进货单贴门框', st.slipDays + ' 天'],
        ['记得"老样子"', st.remembered + ' 回 · 接话 ' + st.chats + ' 回'],
        ['多给的钱', '还了 ' + st.returned + ' 回' + (st.kept ? '，收了 ' + st.kept + ' 回' : '')],
        ['墙上留下的念想', s.mementos.length + ' 样东西'],
        ['零钱盒里还剩', K.yuan(s.cash)]
      ];
      rows.forEach(function (r, i) { var y4 = py + 96 + i * 42; ctx.strokeStyle = 'rgba(120,90,50,.24)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px + 30, y4 + 12); ctx.lineTo(px + pw - 30, y4 + 12); ctx.stroke(); U.text(ctx, r[0], px + 34, y4, { size: 18, color: MUTE }); U.text(ctx, r[1], px + pw - 34, y4, { size: 19, bold: true, align: 'right', color: INK, maxW: pw - 190 }); });
      ctx.restore();
    } else if (c === 'letter') {
      panel('一张字条 · 二十八天志');
      var who = Story.regs[this.from] ? Story.regs[this.from].name : '街坊';
      U.para(ctx, (e.letter && e.letter.text) || '明天还开吧？', px + 34, py + 104, pw - 68, { size: 22, lh: 34, kai: true, bold: true, color: INK });
      U.text(ctx, '—— ' + who, px + pw - 34, py + 224, { size: 19, align: 'right', kai: true, color: MUTE });
      if (Story.regs[this.from]) { ctx.fillStyle = '#f2e8d0'; U.rr(ctx, px + 34, py + 186, 62, 62, 8); ctx.fill(); ctx.strokeStyle = '#c8b48a'; ctx.lineWidth = 1.5; ctx.stroke(); People.portrait(ctx, this.from, px + 36, py + 188, 58); }
      if (e.last && this.st > 0.8) U.text(ctx, e.last, px + pw / 2, py + 276, { size: 20, bold: true, kai: true, align: 'center', color: K.col.teal, alpha: Math.min(1, (this.st - 0.8) * 1.6) });
      // 作者致敬手记（克制、真诚、点题）
      if (this.st > 1.0) {
        var ta = Math.min(1, (this.st - 1.0) * 1.4);
        ctx.save(); ctx.globalAlpha *= ta;
        ctx.fillStyle = 'rgba(47,111,102,.08)'; U.rr(ctx, px + 26, py + 298, pw - 52, 74, 8); ctx.fill();
        ctx.strokeStyle = 'rgba(47,111,102,.28)'; ctx.lineWidth = 1.2; ctx.stroke();
        U.text(ctx, '致凌晨五点先替整条街亮灯的人', px + pw / 2, py + 322, { size: 15, bold: true, kai: true, align: 'center', color: K.col.teal });
        U.text(ctx, '每一口不烧心的早饭背后，都有一个普通人在替陌生人扛着成本。', px + pw / 2, py + 350, { size: 14, align: 'center', color: INK, maxW: pw - 74 });
        ctx.restore();
      }
      ctx.restore();
      if (this.st > 1.2) {
        K.tag(ctx, 'poster', px + 28, py + ph - 102, 166, 62, '存营业志海报', { kind: 'wood', size: 17, sub: '竖版留念长图', onTap: function () { self.savePoster(); } });
        K.tag(ctx, 'again', px + 204, py + ph - 102, 174, 62, '再开一个月', { kind: 'teal', size: 18, sub: '带件旧物重来', onTap: function () { app.state = null; app.store.clearRun(); app.go(Basic.Title, {}, true); } });
        K.tag(ctx, 'home', px + 388, py + ph - 102, 108, 62, '回门口', { kind: 'paper', size: 18, onTap: function () { app.state = null; app.store.clearRun(); app.go(Basic.Title, {}, true); } });
      }
    }
    if (c !== 'letter' && ready && this.st > 0.8) U.text(ctx, '点一下，往下看', 1240, 690, { size: 17, align: 'right', color: '#f0e2c4', alpha: 0.5 + Math.sin(t * 4) * 0.3, stroke: 'rgba(20,14,8,.7)' });
  };
  // 生成 750×1334 中式竖版《柳河街·二十八天营业志》纪念长图（可一键保存发朋友圈）
  P.buildPoster = function () {
    var s = this.s, e = this.end, st = s.stats, W = 750, H = 1334;
    var cv = this.app.P.createCanvas(W, H), c = cv.getContext('2d');
    var bg = A.img('bg_intro_dawn') || A.img('bg_title') || A.img('bg_ending_poster');
    // 1. 顶部江南晨景画幅
    c.fillStyle = '#1e1612'; c.fillRect(0, 0, W, H);
    if (bg) {
      c.save(); c.beginPath(); c.rect(0, 0, W, 456); c.clip();
      var scale = Math.max(W / bg.width, 456 / bg.height), bw = bg.width * scale, bh = bg.height * scale;
      c.imageSmoothingEnabled = false;
      c.drawImage(bg, (W - bw) / 2 - 36, (456 - bh) / 2, bw, bh);
      c.imageSmoothingEnabled = true; c.restore();
    }
    var gTop = c.createLinearGradient(0, 320, 0, 460); gTop.addColorStop(0, 'rgba(30,22,18,0)'); gTop.addColorStop(1, '#f7eed7');
    c.fillStyle = gTop; c.fillRect(0, 320, W, 140);
    // 右上竖排中式招牌卷轴
    var rx = 568, ry = 36, rw = 122, rh = 342;
    c.fillStyle = 'rgba(14,8,4,.42)'; U.rr(c, rx + 5, ry + 7, rw, rh, 8); c.fill();
    c.fillStyle = '#fcf6e4'; U.rr(c, rx, ry, rw, rh, 8); c.fill(); c.strokeStyle = '#7d5630'; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(47,111,102,.42)'; c.lineWidth = 1.5; U.rr(c, rx + 8, ry + 8, rw - 16, rh - 16, 4); c.stroke();
    c.fillStyle = '#5a361a'; U.rr(c, rx - 10, ry - 6, rw + 20, 13, 5); c.fill(); U.rr(c, rx - 10, ry + rh - 7, rw + 20, 13, 5); c.fill();
    var signChars = (this.sign || '不烧心小馆').slice(0, 5).split('');
    signChars.forEach(function (ch, idx) { U.text(c, ch, rx + rw / 2, ry + 66 + idx * 52, { size: 44, bold: true, kai: true, align: 'center', color: '#243e38' }); });
    // 2. 下半宣纸长卷 + 古铜回纹四角边框
    var pg = c.createLinearGradient(0, 456, 0, H); pg.addColorStop(0, '#f7eed7'); pg.addColorStop(1, '#ecdcba');
    c.fillStyle = pg; c.fillRect(0, 456, W, H - 456);
    c.strokeStyle = '#8a6234'; c.lineWidth = 3; U.rr(c, 28, 466, W - 56, H - 498, 12); c.stroke();
    c.strokeStyle = 'rgba(47,111,102,.38)'; c.lineWidth = 1.5; U.rr(c, 40, 478, W - 80, H - 522, 8); c.stroke();
    // 标题与结局
    U.text(c, '柳 河 街 · 二 十 八 天 营 业 志', W / 2, 530, { size: 22, bold: true, kai: true, align: 'center', color: '#2f6f66' });
    U.text(c, '「' + e.title + '」', W / 2, 594, { size: 44, bold: true, kai: true, align: 'center', color: '#3b2a1a', maxW: W - 120 });
    if (e.mood) U.text(c, e.mood, W / 2, 636, { size: 20, kai: true, align: 'center', color: '#7d684c', maxW: W - 130 });
    c.strokeStyle = 'rgba(138,98,52,.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(86, 662); c.lineTo(W - 86, 662); c.stroke();
    // 良心账本数据（4 组清晰大字指标）
    var bestWho = Story.regs[this.from] ? Story.regs[this.from].name : '街坊';
    var items = [
      ['端出热饭', st.served + ' 位街坊'],
      ['换过新油', st.oilChanges + ' 锅' + (st.oldOilDays ? '（老油 ' + st.oldOilDays + ' 天）' : '（锅锅清亮）')],
      ['暖心加料', (st.genUsed || 0) + ' 次 · 最高连击 ×' + (st.bestStreak || 0)],
      ['偏方增香粉', (st.powderUsed || 0) ? '撒过 ' + st.powderUsed + ' 次' : '一滴未碰 · 守住本心'],
      ['最常惦记的熟客', bestWho + ' · 记得老样子 ' + st.remembered + ' 回'],
      ['月底零钱盒', K.yuan(s.cash) + ' · 留念 ' + s.mementos.length + ' 样']
    ];
    items.forEach(function (it, i) {
      var yy = 716 + i * 54;
      U.text(c, it[0], 86, yy, { size: 22, color: '#7d684c' });
      U.text(c, it[1], W - 86, yy, { size: 24, bold: true, align: 'right', color: '#3b2a1a', maxW: 410 });
      c.strokeStyle = 'rgba(138,98,52,.18)'; c.beginPath(); c.moveTo(86, yy + 16); c.lineTo(W - 86, yy + 16); c.stroke();
    });
    // 街坊手写评语 + 朱红落款印章
    c.fillStyle = 'rgba(47,111,102,.08)'; U.rr(c, 74, 1052, W - 148, 134, 10); c.fill();
    c.strokeStyle = 'rgba(47,111,102,.32)'; c.lineWidth = 1.5; c.stroke();
    var quote = (e.letter && e.letter.text) || '在这条街吃了一个月，从没烧过一次心。';
    U.para(c, '“' + quote + '”', 100, 1096, W - 240, { size: 22, lh: 32, kai: true, bold: true, color: '#3b2a1a' });
    U.text(c, '—— ' + bestWho, W - 104, 1168, { size: 19, align: 'right', kai: true, color: '#7d684c' });
    var sealTxt = s.burn <= 20 ? '不烧心' : s.burn >= 70 ? '留胃药' : '烟火气';
    K.stamp(c, W - 134, 1094, sealTxt, '#b83c2a', -0.14, 24);
    // 底部致敬手记
    U.text(c, '献给现实里所有凌晨五点先替整条街亮灯的人', W / 2, 1244, { size: 20, bold: true, kai: true, align: 'center', color: '#2f6f66' });
    U.text(c, '《不烧心小馆》 · 第 ' + s.gen + ' 个月营业留念', W / 2, 1282, { size: 15, align: 'center', color: '#8d7a60' });
    return cv;
  };
  P.savePoster = function () {
    var app = this.app;
    try {
      var cv = this.buildPoster();
      Au.play('stamp');
      if (app.P && app.P.saveImage) {
        app.P.saveImage(cv, '不烧心小馆-二十八天营业志.png').then(function () { app.notice('营业志海报已保存！'); }, function () { app.notice('保存失败，请再试一次'); });
      }
    } catch (err) { app.notice('生成海报失败'); }
  };
  P.describe = function () { return { ending: this.s.ending, title: this.end.title, sign: this.sign, stage: this.cur(), echoes: this.epi.echoes, people: this.epi.people.map(function (p) { return p.id; }) }; };
  return { Ending: Ending };
});
