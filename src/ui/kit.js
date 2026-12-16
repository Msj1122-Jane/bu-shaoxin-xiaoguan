// 界面零件：日历页、零钱盒、木牌按钮、纸、黑板、图章、手绘小图标。所有界面共用，保证像同一款游戏。
BSX.define('ui/kit', function (require) {
  var U = require('ui/ui');
  var Fx = require('game/fx');
  var C = require('content/config');
  var K = {};
  var INK = '#3b2a1a', PAPER = '#fbf5e4', WOOD = '#b9793f', WOODD = '#6e4224', TEAL = '#2f6f66', RED = '#b8432f';
  K.col = { ink: INK, paper: PAPER, wood: WOOD, woodD: WOODD, teal: TEAL, red: RED, mute: '#8d7a60', gold: '#e8b54a' };
  K.weather = function (ctx, w, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 40, s / 40);
    if (w === 'sun') { ctx.fillStyle = '#f0a830'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill(); ctx.strokeStyle = '#f0a830'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 + (t || 0) * 0.3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); ctx.stroke(); } }
    else { ctx.fillStyle = w === 'rain' ? '#8fa2b4' : '#c4ccd2'; ctx.beginPath(); ctx.arc(-7, 0, 8, 0, 7); ctx.arc(3, -5, 10, 0, 7); ctx.arc(11, 1, 7, 0, 7); ctx.fill(); ctx.fillRect(-8, 0, 20, 8); if (w === 'rain') { ctx.strokeStyle = '#4a8ab8'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; for (var j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(-8 + j * 9, 12); ctx.lineTo(-11 + j * 9, 19); ctx.stroke(); } } }
    ctx.restore();
  };
  K.weatherName = { sun: '晴', cloud: '阴', rain: '雨' };
  // 日历页：第几天、天气、离月底（加宽至 194px，彻底避免「天」字溢框）
  K.dayChip = function (ctx, s, x, y, t) {
    var w = 194, h = 56;
    ctx.fillStyle = 'rgba(26,15,6,.36)'; U.rr(ctx, x + 2, y + 4, w, h, 9); ctx.fill();
    var pg = ctx.createLinearGradient(0, y, 0, y + h); pg.addColorStop(0, '#fdf8ec'); pg.addColorStop(1, '#f1e4c6');
    ctx.fillStyle = pg; U.rr(ctx, x, y, w, h, 9); ctx.fill();
    ctx.strokeStyle = '#7e5d34'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; U.rr(ctx, x + 2, y + 2, w - 4, h - 4, 7); ctx.stroke();
    // 撕页红底日期块
    var rg = ctx.createLinearGradient(0, y + 3, 0, y + h - 3); rg.addColorStop(0, '#c84d37'); rg.addColorStop(1, '#9e3322');
    ctx.fillStyle = rg; U.rr(ctx, x + 3, y + 3, 60, h - 6, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,235,200,.45)'; ctx.beginPath(); ctx.arc(x + 15, y + 9, 2, 0, 7); ctx.arc(x + 51, y + 9, 2, 0, 7); ctx.fill();
    U.text(ctx, '第', x + 13, y + 23, { size: 13, color: '#ffe9d0', bold: true });
    U.text(ctx, String(s.day), x + 33, y + 45, { size: 30, bold: true, align: 'center', color: '#fff8e8' });
    U.text(ctx, '天', x + 52, y + 45, { size: 13, color: '#ffe9d0', bold: true, align: 'center' });
    K.weather(ctx, s.today ? s.today.weather : 'sun', x + 86, y + 28, 34, t);
    U.text(ctx, K.weatherName[s.today ? s.today.weather : 'sun'], x + 112, y + 25, { size: 18, bold: true, color: INK });
    U.text(ctx, s.day >= s.days ? '月底收官' : '还剩 ' + (s.days - s.day) + ' 天', x + 112, y + 46, { size: 15, bold: s.day >= 24, color: s.day >= 24 ? RED : '#7d684c' });
  };
  // 铁皮零钱盒
  K.tin = function (ctx, x, y, cash, pop) {
    var k = 1 + (pop || 0) * 0.12;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(24,14,6,.36)'; U.rr(ctx, -28, -14, 60, 40, 7); ctx.fill();
    var tg = ctx.createLinearGradient(0, -18, 0, 22); tg.addColorStop(0, '#5a9b90'); tg.addColorStop(1, '#396e65');
    ctx.fillStyle = tg; U.rr(ctx, -30, -18, 60, 40, 7); ctx.fill(); ctx.strokeStyle = '#1b423c'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#2d5c54'; ctx.fillRect(-30, -6, 60, 4); ctx.fillStyle = '#f0c258'; U.rr(ctx, -8, -9, 16, 10, 2); ctx.fill();
    ctx.strokeStyle = '#8a5d14'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.26)'; ctx.fillRect(-25, -15, 50, 3);
    ctx.restore();
    var str = '¥' + (cash / 100).toFixed(cash % 100 ? 1 : 0), neg = cash < 0;
    U.text(ctx, str, x + 38, y + 12, { size: 26, bold: true, color: neg ? '#ffb0a0' : '#fff8e8', stroke: 'rgba(42,22,8,.92)', strokeW: 5 });
  };
  // 深色磨砂胶囊底托（时钟、顶部工具栏共用）
  K.pill = function (ctx, x, y, w, h, r) {
    ctx.fillStyle = 'rgba(24,17,11,.74)'; U.rr(ctx, x, y, w, h, r == null ? h / 2 : r); ctx.fill();
    ctx.strokeStyle = 'rgba(242,216,162,.28)'; ctx.lineWidth = 1.5; ctx.stroke();
  };
  K.icon = function (ctx, kind, x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 24, s / 24); ctx.fillStyle = col || PAPER; ctx.strokeStyle = col || PAPER; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'pause') { ctx.fillRect(-7, -8, 5, 16); ctx.fillRect(2, -8, 5, 16); }
    else if (kind === 'book') { U.rr(ctx, -9, -10, 18, 20, 2); ctx.fill(); ctx.fillStyle = TEAL; ctx.fillRect(-5, -6, 10, 3); ctx.fillRect(-5, 0, 7, 3); }
    else if (kind === 'gear') { for (var i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * Math.PI / 4); ctx.fillRect(-2.5, -11, 5, 6); ctx.restore(); } ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); ctx.fill(); }
    else if (kind === 'close') { ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(7, 7); ctx.moveTo(7, -7); ctx.lineTo(-7, 7); ctx.stroke(); }
    else if (kind === 'back') { ctx.beginPath(); ctx.moveTo(4, -8); ctx.lineTo(-5, 0); ctx.lineTo(4, 8); ctx.stroke(); }
    else if (kind === 'play') { ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(8, 0); ctx.lineTo(-5, 8); ctx.closePath(); ctx.fill(); }
    else if (kind === 'fast') { ctx.beginPath(); ctx.moveTo(-9, -7); ctx.lineTo(0, 0); ctx.lineTo(-9, 7); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(1, -7); ctx.lineTo(10, 0); ctx.lineTo(1, 7); ctx.closePath(); ctx.fill(); }
    else if (kind === 'skip') { ctx.beginPath(); ctx.moveTo(-8, -7); ctx.lineTo(3, 0); ctx.lineTo(-8, 7); ctx.closePath(); ctx.fill(); ctx.fillRect(5, -7, 4, 14); }
    else if (kind === 'log') { for (var j = -1; j <= 1; j++) { ctx.beginPath(); ctx.moveTo(-8, j * 6); ctx.lineTo(8, j * 6); ctx.stroke(); } }
    ctx.restore();
  };
  // 圆木钮
  K.iconBtn = function (ctx, id, x, y, s, kind, onTap, o) {
    o = o || {};
    var st = U.hit(id, x, y, s, s, { onTap: onTap, label: o.label || id, disabled: o.disabled }), p = st.pressed ? 2 : 0;
    ctx.save(); if (o.disabled) ctx.globalAlpha = 0.4;
    ctx.fillStyle = 'rgba(24,14,6,.36)'; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2 + 4, s / 2, 0, 7); ctx.fill();
    var bg = ctx.createLinearGradient(0, y + p, 0, y + p + s);
    if (o.on) { bg.addColorStop(0, '#f4ca62'); bg.addColorStop(1, '#d49a34'); }
    else if (st.hover) { bg.addColorStop(0, '#459085'); bg.addColorStop(1, '#2b665d'); }
    else { bg.addColorStop(0, '#3a7f75'); bg.addColorStop(1, '#245850'); }
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2 + p, s / 2, 0, 7); ctx.fill();
    ctx.strokeStyle = o.on ? '#7d5210' : '#193e38'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,225,.24)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2 + p, s / 2 - 2.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    K.icon(ctx, kind, x + s / 2, y + s / 2 + p, s * 0.5, o.on ? INK : PAPER);
    if (o.text) {
      ctx.font = U.font(13, 'bold');
      var tw = ctx.measureText(o.text).width + 12;
      ctx.fillStyle = 'rgba(24,17,11,.74)'; U.rr(ctx, x + s / 2 - tw / 2, y + s + 4, tw, 19, 9); ctx.fill();
      U.text(ctx, o.text, x + s / 2, y + s + 17, { size: 13, bold: true, align: 'center', color: '#fff6df' });
    }
    if (st.focus) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 3; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s / 2 + 5, 0, 7); ctx.stroke(); }
    ctx.restore(); return st;
  };
  // 纸张面板（复古双线框 + 暖纸渐变 + 可选锯齿小票底边）
  K.paper = function (ctx, x, y, w, h, o) {
    o = o || {};
    var rad = o.r != null ? o.r : 10;
    ctx.fillStyle = 'rgba(24,14,6,.36)'; U.rr(ctx, x + 4, y + 7, w, h, rad); ctx.fill();
    if (o.serrated) {
      ctx.save();
      ctx.beginPath(); ctx.moveTo(x + rad, y); ctx.lineTo(x + w - rad, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - 8);
      for (var sx = x + w; sx > x; sx -= 14) { ctx.lineTo(Math.max(x, sx - 7), y + h); ctx.lineTo(Math.max(x, sx - 14), y + h - 8); }
      ctx.lineTo(x, y + rad); ctx.quadraticCurveTo(x, y, x + rad, y); ctx.closePath();
      var sg = ctx.createLinearGradient(0, y, 0, y + h); sg.addColorStop(0, o.fill || '#fdf9ee'); sg.addColorStop(1, '#f3e8cc');
      ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = o.line || '#9c7e50'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.restore();
    } else {
      var pg = ctx.createLinearGradient(0, y, 0, y + h); pg.addColorStop(0, o.fill || '#fdf8eb'); pg.addColorStop(1, o.fill || '#f4e9cf');
      ctx.fillStyle = pg; U.rr(ctx, x, y, w, h, rad); ctx.fill();
      ctx.strokeStyle = o.line || '#9b7c4f'; ctx.lineWidth = 2.5; ctx.stroke();
      if (w > 180 && h > 110 && !o.plain) {
        ctx.strokeStyle = 'rgba(155,124,79,.26)'; ctx.lineWidth = 1.2; U.rr(ctx, x + 6, y + 6, w - 12, h - 12, Math.max(3, rad - 4)); ctx.stroke();
      }
    }
    if (o.lines) { ctx.strokeStyle = 'rgba(120,150,170,.24)'; ctx.lineWidth = 1.4; ctx.beginPath(); for (var yy = y + (o.top || 56); yy < y + h - 12; yy += o.lines) { ctx.moveTo(x + 16, yy); ctx.lineTo(x + w - 16, yy); } ctx.stroke(); }
    if (o.pin) {
      ctx.fillStyle = 'rgba(30,16,6,.28)'; ctx.beginPath(); ctx.arc(x + w / 2 + 2, y + 15, 6.5, 0, 7); ctx.fill();
      ctx.fillStyle = o.pin; ctx.beginPath(); ctx.arc(x + w / 2, y + 13, 6.5, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(40,18,8,.45)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(x + w / 2 - 2, y + 10.5, 2, 0, 7); ctx.fill();
    }
  };
  // 黑板（实木斜框 + 粉笔灰肌理 + 底部粉笔槽）
  K.board = function (ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(24,14,6,.4)'; U.rr(ctx, x + 4, y + 7, w, h, 10); ctx.fill();
    var wg = ctx.createLinearGradient(x, y, x + w, y + h); wg.addColorStop(0, '#9c6734'); wg.addColorStop(1, '#6f431d');
    ctx.fillStyle = wg; U.rr(ctx, x, y, w, h, 10); ctx.fill(); ctx.strokeStyle = '#4e2c12'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,224,175,.22)'; ctx.lineWidth = 1.5; U.rr(ctx, x + 3, y + 3, w - 6, h - 6, 8); ctx.stroke();
    var bg = ctx.createLinearGradient(0, y + 10, 0, y + h - 10); bg.addColorStop(0, '#325146'); bg.addColorStop(1, '#243c34');
    ctx.fillStyle = bg; U.rr(ctx, x + 10, y + 10, w - 20, h - 20, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(18,32,26,.65)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.03)'; for (var i = 0; i < 6; i++) ctx.fillRect(x + 22 + i * (w - 44) / 6, y + 16 + (i * 37) % (h - 60), (w - 44) / 7, 26);
    // 底部粉笔槽与两小截粉笔
    ctx.fillStyle = '#7a4a22'; U.rr(ctx, x + 28, y + h - 12, w - 56, 10, 4); ctx.fill();
    ctx.fillStyle = '#f4f0e0'; U.rr(ctx, x + w - 110, y + h - 15, 24, 5, 2); ctx.fill();
    ctx.fillStyle = '#f2d27a'; U.rr(ctx, x + w - 78, y + h - 15, 18, 5, 2); ctx.fill();
  };
  // 木牌按钮（主行动 / 次行动 / 纸卡选项，带高光斜边和清晰选中态）
  K.tag = function (ctx, id, x, y, w, h, label, o) {
    o = o || {};
    var st = U.hit(id, x, y, w, h, { onTap: o.onTap, onDown: o.onDown, disabled: o.disabled, label: label }), p = st.pressed ? 2.5 : 0, kind = o.kind || 'wood';
    var topCol = { wood: '#d69758', teal: '#3a8479', paper: '#fdf9ee', red: '#ca503a', dark: 'rgba(38,30,22,.78)' }[kind];
    var botCol = { wood: '#b27138', teal: '#235951', paper: '#f2e6cb', red: '#9c3221', dark: 'rgba(22,17,12,.82)' }[kind];
    var line = { wood: WOODD, teal: '#183e38', paper: '#a38556', red: '#6d2014', dark: 'rgba(255,240,210,.45)' }[kind];
    var tc = kind === 'paper' ? INK : '#fff8e8';
    ctx.save(); if (o.disabled) ctx.globalAlpha = 0.45;
    ctx.fillStyle = 'rgba(24,14,6,.36)'; U.rr(ctx, x + 2, y + 6, w, h, 10); ctx.fill();
    var g = ctx.createLinearGradient(0, y + p, 0, y + p + h);
    if (o.selected) { g.addColorStop(0, '#f4ca62'); g.addColorStop(1, '#d99e32'); }
    else { g.addColorStop(0, topCol); g.addColorStop(1, botCol); }
    ctx.fillStyle = g; U.rr(ctx, x, y + p, w, h, 10); ctx.fill();
    ctx.strokeStyle = o.selected ? '#8a5812' : line; ctx.lineWidth = o.selected ? 3 : 2.6; ctx.stroke();
    // 顶边微高光 + 细内边
    ctx.fillStyle = o.selected ? 'rgba(255,252,230,.38)' : kind === 'paper' ? 'rgba(255,255,255,.55)' : 'rgba(255,244,215,.18)';
    U.rr(ctx, x + 4, y + p + 2.5, w - 8, Math.min(8, h * 0.22), 5); ctx.fill();
    if (kind === 'teal' && !o.selected) { ctx.strokeStyle = 'rgba(246,216,144,.32)'; ctx.lineWidth = 1.2; U.rr(ctx, x + 4, y + p + 4, w - 8, h - 8, 7); ctx.stroke(); }
    if (st.hover && !o.disabled) { ctx.fillStyle = 'rgba(255,250,235,.14)'; U.rr(ctx, x, y + p, w, h, 10); ctx.fill(); }
    if (kind === 'wood' && !o.selected) { ctx.strokeStyle = 'rgba(84,44,14,.18)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x + 10, y + p + h * 0.35); ctx.bezierCurveTo(x + w * 0.3, y + p + h * 0.42, x + w * 0.7, y + p + h * 0.28, x + w - 10, y + p + h * 0.37); ctx.moveTo(x + 10, y + p + h * 0.72); ctx.bezierCurveTo(x + w * 0.3, y + p + h * 0.64, x + w * 0.7, y + p + h * 0.78, x + w - 10, y + p + h * 0.7); ctx.stroke(); }
    var sub = o.sub ? 10 : 0;
    U.text(ctx, label, x + w / 2, y + h / 2 + p - sub + 1, { size: o.size || 24, bold: true, align: 'center', base: 'middle', color: o.selected ? INK : tc, maxW: w - 18 });
    if (o.sub) U.text(ctx, o.sub, x + w / 2, y + h / 2 + p + 15, { size: 14, align: 'center', base: 'middle', color: o.selected ? '#5a3d14' : kind === 'paper' ? '#7d684c' : 'rgba(255,248,232,.84)', maxW: w - 14 });
    if (st.focus) { ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 3; ctx.setLineDash([6, 4]); U.rr(ctx, x - 4, y - 4, w + 8, h + 8, 12); ctx.stroke(); }
    ctx.restore(); return st;
  };
  K.stamp = function (ctx, x, y, text, col, rot, size) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot == null ? -0.14 : rot); size = size || 26;
    ctx.font = U.font(size, 'bold'); var w = ctx.measureText(text).width + 22;
    ctx.strokeStyle = col || RED; ctx.lineWidth = 3.5; ctx.globalAlpha = 0.9; U.rr(ctx, -w / 2, -size * 0.8, w, size * 1.6, 5); ctx.stroke();
    U.text(ctx, text, 0, size * 0.36, { size: size, bold: true, align: 'center', color: col || RED });
    ctx.restore();
  };
  K.dim = function (ctx, a) { ctx.fillStyle = 'rgba(18,13,9,' + a + ')'; ctx.fillRect(0, 0, 1280, 720); };
  K.yuan = function (fen) { var v = fen / 100; return (v < 0 ? '−' : '') + '¥' + Math.abs(v).toFixed(Math.abs(fen) % 100 ? 1 : 0); };
  // 中式古铜时辰钟：卯时/辰时 + 6:00 → 9:00
  K.clock = function (ctx, x, y, frac, closing) {
    var m = Math.round(360 + Math.min(1, frac) * 180), hh = Math.floor(m / 60), mm = m % 60, str = hh + ':' + (mm < 10 ? '0' : '') + mm;
    var shichen = hh < 7 ? '卯时' : '辰时';
    ctx.save();
    ctx.fillStyle = 'rgba(24,15,9,.82)'; U.rr(ctx, x - 102, y - 19, 204, 38, 19); ctx.fill();
    ctx.strokeStyle = closing ? '#e8862a' : 'rgba(218,172,96,.72)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#b8432f'; U.rr(ctx, x - 94, y - 12, 34, 24, 12); ctx.fill();
    U.text(ctx, shichen, x - 77, y + 5, { size: 13, bold: true, kai: true, align: 'center', color: '#fff3d8' });
    U.text(ctx, str, x - 52, y + 7, { size: 19, bold: true, color: '#fff8e8' });
    ctx.fillStyle = 'rgba(255,240,210,.18)'; U.rr(ctx, x + 2, y - 4, 88, 8, 4); ctx.fill();
    var cg = ctx.createLinearGradient(x + 2, 0, x + 90, 0);
    cg.addColorStop(0, closing ? '#e8862a' : '#e0a23c'); cg.addColorStop(1, closing ? '#ffba66' : '#fff0a0');
    ctx.fillStyle = cg; U.rr(ctx, x + 2, y - 4, Math.max(6, 88 * Math.min(1, frac)), 8, 4); ctx.fill();
    ctx.restore();
  };
  return K;
});
