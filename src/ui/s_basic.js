// 加载、标题、暂停与设置。标题画面的目的只有一个：让人想把这家店的灯拉亮。
BSX.define('ui/s_basic', function (require) {
  var A = require('game/assets');
  var U = require('ui/ui');
  var K = require('ui/kit');
  var Fx = require('game/fx');
  var Au = require('game/audio');
  var Shop = require('game/shop');
  var Cast = require('content/cast');
  var Story = require('content/story');

  function Loading(app) {
    var self = this; this.app = app; this.name = 'loading'; this.p = 0; this.t = 0; this.skip = false;
    this.motes = [];
    for (var i = 0; i < 24; i++) this.motes.push({ x: (i * 57) % 1280, y: 120 + (i * 89) % 520, r: 1.5 + (i % 3) * 0.9, ph: i * 1.1, sp: 10 + (i % 4) * 5 });
    Au.setScene({ place: 'title', rain: 0, crowd: 0.15, dawn: 0.5, music: 'dawn' });
    A.loadGroup('title', function (p) { self.p = p; }, function () { self.p = 1; A.loadGroup('boot', null, function () { A.loadGroup('chars', null, function () { A.loadGroup('late', null, null); }); }); });
  }
  Loading.prototype.pointer = function (type) { if (type === 'down' && this.p >= 1 && this.t > 0.4) { this.skip = true; Au.play('shutter', { vol: 0.45 }); } return null; };
  Loading.prototype.key = function (k) { if ((k === ' ' || k === 'Enter') && this.p >= 1) this.skip = true; };
  Loading.prototype.update = function (dt) {
    this.t += dt;
    var ready = this.p >= 1;
    if (ready && (this.skip || (this.app.manual && this.t > 0.3) || this.t > 4.4)) this.app.go(Title, {}, true);
  };
  Loading.prototype.draw = function (ctx) {
    var t = this.t, cx = 640;
    var bg = A.img('bg_intro_dawn') || A.img('bg_title');
    // 1. 电影级缓推镜头：凌晨五点半柳河街江南巷口像素插画
    ctx.fillStyle = '#19141d'; ctx.fillRect(0, 0, 1280, 720);
    var reveal = Fx.ease.out3(Math.min(1, t / 1.1));
    if (bg) {
      var zoom = 1.09 - Math.min(1, t / 4.4) * 0.07;
      var panX = (1 - Math.min(1, t / 4.4)) * -18;
      ctx.save();
      ctx.globalAlpha = reveal;
      ctx.translate(640 + panX, 360); ctx.scale(zoom, zoom); ctx.translate(-640, -360);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bg, 0, 0, 1280, 720);
      ctx.imageSmoothingEnabled = true;
      ctx.restore();
    }
    // 2. 暖灯与红灯笼呼吸光晕 + 蒸笼/油锅袅袅升腾的晨雾热气
    if (reveal > 0.1) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      var pulse = 0.88 + Math.sin(t * 2.4) * 0.12;
      Shop.glow(ctx, 344, 294, 150, '255,112,56', (0.28 * pulse * reveal).toFixed(2));
      Shop.glow(ctx, 442, 368, 220, '255,198,112', (0.24 * pulse * reveal).toFixed(2));
      Shop.glow(ctx, 636, 336, 115, '255,118,58', (0.22 * pulse * reveal).toFixed(2));
      Shop.glow(ctx, 1020, 560, 200, '255,210,136', (0.14 * pulse * reveal).toFixed(2));
      ctx.restore();
      // 铺子里飘出来的白色热气团
      for (var s = 0; s < 6; s++) {
        var sp = (t * 0.42 + s * 0.17) % 1;
        var sx = 395 + (s % 3) * 44 + Math.sin(t * 1.8 + s * 2) * 10;
        var sy = 450 - sp * 110;
        ctx.fillStyle = 'rgba(255,248,234,' + (Math.sin(sp * Math.PI) * 0.24 * reveal).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, 12 + sp * 22, 0, 7); ctx.fill();
      }
      // 飘浮的晨光微尘
      this.motes.forEach(function (m) {
        var mx = (m.x + t * m.sp) % 1280, my = m.y + Math.sin(t * 1.4 + m.ph) * 14;
        var ma = (0.18 + Math.sin(t * 2.5 + m.ph) * 0.14) * reveal;
        ctx.fillStyle = 'rgba(255,236,184,' + ma.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(mx, my, m.r, 0, 7); ctx.fill();
      });
    }
    // 3. 电影宽银幕上下暗角 + 右侧中式水墨留白渐变
    var vg = ctx.createRadialGradient(540, 360, 260, 640, 360, 860);
    vg.addColorStop(0, 'rgba(18,12,16,0)'); vg.addColorStop(1, 'rgba(14,10,12,.58)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, 1280, 720);
    var botG = ctx.createLinearGradient(0, 560, 0, 720);
    botG.addColorStop(0, 'rgba(16,10,8,0)'); botG.addColorStop(1, 'rgba(14,9,6,.82)');
    ctx.fillStyle = botG; ctx.fillRect(0, 560, 1280, 160);

    // 4. 右上方中式竖排卷轴招牌 + 朱红篆印（雅致、清晰、留足观赏时间）
    var cardK = t > 0.45 ? Fx.ease.out3(Math.min(1, (t - 0.45) / 0.85)) : 0;
    if (cardK > 0) {
      var sx0 = 1042, sy0 = 64, sw = 124, sh = 356;
      ctx.save(); ctx.globalAlpha = cardK;
      ctx.translate(0, (1 - cardK) * -20);
      // 宣纸卷轴底 + 复古青釉上下轴头与回纹细框
      ctx.fillStyle = 'rgba(14,8,4,.44)'; U.rr(ctx, sx0 + 6, sy0 + 8, sw, sh, 8); ctx.fill();
      var pg = ctx.createLinearGradient(0, sy0, 0, sy0 + sh);
      pg.addColorStop(0, '#fcf6e4'); pg.addColorStop(1, '#efe1be');
      ctx.fillStyle = pg; U.rr(ctx, sx0, sy0, sw, sh, 8); ctx.fill();
      ctx.strokeStyle = '#7d5630'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = 'rgba(47,111,102,.48)'; ctx.lineWidth = 1.5; U.rr(ctx, sx0 + 8, sy0 + 8, sw - 16, sh - 16, 4); ctx.stroke();
      // 上下深木卷轴木杆 + 铜端头
      ctx.fillStyle = '#5a361a'; U.rr(ctx, sx0 - 12, sy0 - 6, sw + 24, 14, 5); ctx.fill();
      ctx.fillStyle = '#5a361a'; U.rr(ctx, sx0 - 12, sy0 + sh - 8, sw + 24, 14, 5); ctx.fill();
      ctx.fillStyle = '#d4a252'; ctx.fillRect(sx0 - 10, sy0 - 4, 8, 10); ctx.fillRect(sx0 + sw + 2, sy0 - 4, 8, 10);
      ctx.fillRect(sx0 - 10, sy0 + sh - 6, 8, 10); ctx.fillRect(sx0 + sw + 2, sy0 + sh - 6, 8, 10);
      // 竖排楷书店名
      '不烧心小馆'.split('').forEach(function (ch, idx) {
        U.text(ctx, ch, sx0 + sw / 2, sy0 + 68 + idx * 54, { size: 46, bold: true, kai: true, align: 'center', color: '#243e38' });
      });
      // 朱红小印章（1.1s 时落印弹跳）
      if (t > 1.05) {
        var sk = Fx.ease.back(Math.min(1, (t - 1.05) / 0.35));
        ctx.save(); ctx.translate(sx0 + sw - 30, sy0 + sh - 46); ctx.scale(sk, sk); ctx.rotate(-0.08);
        ctx.fillStyle = '#b83c2a'; U.rr(ctx, -17, -17, 34, 34, 5); ctx.fill();
        ctx.strokeStyle = '#f6d8b4'; ctx.lineWidth = 1.5; U.rr(ctx, -14, -14, 28, 28, 3); ctx.stroke();
        U.text(ctx, '早', 0, 7, { size: 21, bold: true, kai: true, align: 'center', color: '#fff3de' });
        ctx.restore();
      }
      // 卷轴旁一行竖排小字：柳河街 · 五点半
      '柳河街·五点半'.split('').forEach(function (ch, idx) {
        U.text(ctx, ch, sx0 - 30, sy0 + 54 + idx * 28, { size: 20, bold: true, kai: true, align: 'center', color: '#fcefd0', stroke: 'rgba(24,14,8,.88)', strokeW: 4 });
      });
      ctx.restore();
    }

    // 5. 底部诗意导语 + 雅致细金进度条 + 轻点跳过提示
    var quoteK = t > 0.9 ? Math.min(1, (t - 0.9) / 0.8) : 0;
    if (quoteK > 0) {
      U.text(ctx, '“天还没亮，先替这条街把第一口热乎气点着。”', cx, 622, { size: 24, bold: true, kai: true, align: 'center', color: '#fff2d2', stroke: 'rgba(22,12,6,.9)', strokeW: 5, alpha: quoteK });
    }
    var barW = 360, barY = 656, showP = Math.min(1, Math.max(this.p * 0.55, t / 3.8));
    ctx.fillStyle = 'rgba(255,244,218,.18)'; U.rr(ctx, cx - barW / 2, barY, barW, 6, 3); ctx.fill();
    var bg2 = ctx.createLinearGradient(cx - barW / 2, 0, cx + barW / 2, 0); bg2.addColorStop(0, '#c88432'); bg2.addColorStop(1, '#ffe492');
    ctx.fillStyle = bg2; U.rr(ctx, cx - barW / 2, barY, Math.max(8, barW * showP), 6, 3); ctx.fill();
    var hint = this.p >= 1 ? '轻点任意处 · 推门开张' : '正在生火备料…';
    U.text(ctx, hint, cx, 690, { size: 15, align: 'center', color: '#e6d2a8', alpha: this.p >= 1 ? 0.65 + Math.sin(t * 4) * 0.3 : 0.75 });
  };
  Loading.prototype.describe = function () { return { p: this.p }; };

  // 标题页在 ui/s_title
  function Title(app, p) { return new (require('ui/s_title').Title)(app, p); }

  // ───────── 暂停 / 设置
  function Pause(app, p) { this.app = app; this.name = p.settings ? 'settings' : 'pause'; this.settings = !!p.settings; this.t = 0; }
  var Pp = Pause.prototype;
  Pp.update = function (dt) { this.t += dt; };
  Pp.draw = function (ctx) {
    var app = this.app, s = app.settings, self = this, k = Fx.ease.out3(Math.min(1, this.t * 5));
    K.dim(ctx, 0.55 * k);
    U.hit('pause_bg', 0, 0, 1280, 720, { label: '遮罩', minSize: 0 });
    var x = 360, y = 96 + (1 - k) * 30, w = 560, h = 528;
    K.paper(ctx, x, y, w, h, { pin: K.col.teal });
    U.text(ctx, this.settings ? '设置' : '歇一会儿', x + w / 2, y + 58, { size: 32, bold: true, align: 'center', color: K.col.ink });
    function steps(id, label, key, yy) {
      U.text(ctx, label, x + 44, yy + 30, { size: 22, bold: true, color: K.col.ink });
      for (var i = 0; i <= 4; i++) (function (i) { var v = i / 4, on = Math.abs(s[key] - v) < 0.13; K.tag(ctx, id + i, x + 190 + i * 66, yy, 56, 44, i === 0 ? '关' : String(i), { kind: on ? 'teal' : 'paper', size: 19, onTap: function () { s[key] = v; app.applySettings(); Au.play('good'); } }); })(i);
    }
    function toggle(id, label, key, xx, yy) { K.tag(ctx, id, xx, yy, 228, 46, label + (s[key] ? '：开' : '：关'), { kind: s[key] ? 'teal' : 'paper', size: 19, onTap: function () { s[key] = !s[key]; app.applySettings(); } }); }
    steps('vm', '音乐', 'music', y + 86); steps('vs', '音效', 'sfx', y + 144);
    toggle('t_vib', '震动', 'vibrate', x + 44, y + 210); toggle('t_auto', '剧情自动播放', 'autoPlay', x + 288, y + 210);
    toggle('t_hint', '操作提示', 'hints', x + 44, y + 266); toggle('t_low', '省电画面', 'lowFx', x + 288, y + 266);
    K.tag(ctx, 't_text', x + 44, y + 322, 228, 46, '字号：' + (s.textScale > 1.05 ? '大' : '标准'), { kind: 'paper', size: 19, onTap: function () { s.textScale = s.textScale > 1.05 ? 1 : 1.14; app.applySettings(); } });
    K.tag(ctx, 't_full', x + 288, y + 322, 228, 46, '全屏', { kind: 'paper', size: 19, onTap: function () { app.P.fullscreen(); } });
    if (this.settings) K.tag(ctx, 'p_close', x + 150, y + 430, 260, 62, '好了', { kind: 'teal', onTap: function () { app.closeOverlay(); } });
    else {
      K.tag(ctx, 'p_resume', x + 44, y + 430, 228, 62, '接着忙', { kind: 'teal', onTap: function () { app.closeOverlay(); } });
      K.tag(ctx, 'p_title', x + 288, y + 430, 228, 62, '回到门口', { kind: 'wood', sub: app.state && app.state.phase === 'service' ? '今天的早市要重来' : '进度已存', onTap: function () { require('game/stations').silence(); app.closeOverlay(); app.state = null; app.go(Title, {}, true); } });
    }
    U.text(ctx, '不烧心小馆 · 第二版 · 画面与文字含 AI 辅助创作', x + w / 2, y + h - 16, { size: 13, align: 'center', color: K.col.mute });
  };
  Pp.describe = function () { return { settings: this.app.settings }; };
  return { Loading: Loading, Title: Title, Pause: Pause };
});
