// 灶台：粥锅、油锅、煎锅、面锅、豆浆桶、小炉。全部在台面上就地操作，不弹特写、不暂停店面。
// 两种原型：
//   桶/锅（粥锅、豆浆桶、小炉）——整批备好，盛出即成；要照看（搅锅底、添米、磨豆、接到线）。
//   火候格（油锅、煎锅、面锅）——下锅后随时间变熟：点一下翻面/点水/翻炒，正好时再点一下出锅。
// press(x,y) 返回动作：{tap:fn} 立即生效；{grab:{dish, make()}, tap:fn} 可点可拖；{hold:{end()}} 按住。
BSX.define('game/stations', function (require) {
  var A = require('game/assets');
  var U = require('ui/ui');
  var Fx = require('game/fx');
  var Au = require('game/audio');
  var C = require('content/config');
  var D = require('content/dishes');
  var TEAL = '#2d6c63', TEALD = '#19423c', CREAM = '#f6eedb', STEEL = '#d4cec0', LINE = '#3d2a1b';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function mix(c1, c2, k) { k = clamp(k, 0, 1); return 'rgb(' + Math.round(lerp(c1[0], c2[0], k)) + ',' + Math.round(lerp(c1[1], c2[1], k)) + ',' + Math.round(lerp(c1[2], c2[2], k)) + ')'; }
  // 熟度颜色：生 → 金黄 → 焦褐 → 黑
  function doneCol(d, raw) { raw = raw || [246, 232, 198]; if (d < 0.9) return mix(raw, [238, 174, 62], d / 0.9); if (d < 1.3) return mix([238, 174, 62], [156, 86, 28], (d - 0.9) / 0.4); return mix([156, 86, 28], [44, 34, 28], (d - 1.3) / 0.3); }
  function ell(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.2832); }
  function badge(ctx, x, y, n, warn, teal) {
    var t = String(n), w = Math.max(36, 18 + t.length * 13);
    ctx.fillStyle = 'rgba(20,10,4,.35)'; U.rr(ctx, x - w / 2 + 1, y - 13, w, 30, 9); ctx.fill();
    ctx.fillStyle = warn ? '#b8432f' : teal ? '#28645b' : '#fff6df'; U.rr(ctx, x - w / 2, y - 15, w, 30, 9); ctx.fill();
    ctx.strokeStyle = warn ? '#6d2014' : teal ? '#143832' : '#8a683a'; ctx.lineWidth = 2; ctx.stroke();
    U.text(ctx, t, x, y + 1, { size: 17, bold: true, align: 'center', base: 'middle', color: (warn || teal) ? '#fff7e2' : '#3b2a1a' });
  }
  // 复古搪瓷 + 不锈钢燃气灶座（锅气拉满时底座泛暖红光）
  function stove(ctx, x, y, w, h, on, fever) {
    ctx.fillStyle = 'rgba(18,10,4,.45)'; U.rr(ctx, x - 3, y + 6, w + 6, h, 12); ctx.fill();
    // 机身主色：青釉金属渐变
    var sg = ctx.createLinearGradient(0, y, 0, y + h);
    sg.addColorStop(0, '#3a8076'); sg.addColorStop(0.28, TEAL); sg.addColorStop(1, '#1c4942');
    ctx.fillStyle = sg; U.rr(ctx, x, y, w, h, 11); ctx.fill();
    ctx.strokeStyle = '#14322d'; ctx.lineWidth = 3; ctx.stroke();
    // 顶部不锈钢承热板
    var tg = ctx.createLinearGradient(0, y + 2, 0, y + 16);
    tg.addColorStop(0, '#dbd6c8'); tg.addColorStop(1, '#8c867a');
    ctx.fillStyle = tg; U.rr(ctx, x + 5, y + 3, w - 10, 12, 5); ctx.fill();
    // 底部面板铭牌凹槽
    ctx.fillStyle = 'rgba(12,30,26,.34)'; U.rr(ctx, x + 12, y + h - 33, w - 24, 24, 7); ctx.fill();
    // 指示灯
    ctx.fillStyle = fever ? '#ffcf54' : on ? '#f08a38' : '#555';
    ctx.beginPath(); ctx.arc(x + 24, y + h - 21, 4, 0, 7); ctx.fill();
    if (on) { ctx.fillStyle = fever ? 'rgba(255,210,80,.45)' : 'rgba(240,140,60,.35)'; ctx.beginPath(); ctx.arc(x + 24, y + h - 21, 8, 0, 7); ctx.fill(); }
    // 三个复古胶木旋钮
    for (var i = 0; i < 3; i++) {
      var kx = x + w / 2 + (i - 1) * 36 + 6, ky = y + h - 21;
      ctx.fillStyle = '#182422'; ctx.beginPath(); ctx.arc(kx, ky + 1.5, 9.5, 0, 7); ctx.fill();
      ctx.fillStyle = CREAM; ctx.beginPath(); ctx.arc(kx, ky, 9, 0, 7); ctx.fill();
      ctx.strokeStyle = '#6d6250'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = on ? (fever ? '#e85d2a' : '#d89632') : '#7a7a6e';
      ctx.save(); ctx.translate(kx, ky); ctx.rotate(on ? (i === 1 ? 0.55 : -0.35) : 0);
      ctx.fillRect(-1.8, -7.5, 3.6, 8); ctx.restore();
    }
  }
  // 燃气灶蓝心橙焰（锅气暴走时火苗更旺、带金星）
  function flame(ctx, x, y, w, t, fever) {
    var cnt = 8, mul = fever ? 1.38 : 1;
    for (var i = 0; i < cnt; i++) {
      var fx = x - w / 2 + (i + 0.5) * w / cnt, h = (9 + Math.sin(t * 11 + i * 1.7) * 3.5) * mul;
      ctx.fillStyle = fever ? '#ff6a24' : '#e88224';
      ctx.beginPath(); ctx.moveTo(fx - 6, y); ctx.quadraticCurveTo(fx, y - h * 2.1, fx + 6, y); ctx.fill();
      ctx.fillStyle = fever ? '#ffe87c' : '#ffd27a';
      ctx.beginPath(); ctx.moveTo(fx - 3.2, y); ctx.quadraticCurveTo(fx, y - h * 1.25, fx + 3.2, y); ctx.fill();
      ctx.fillStyle = 'rgba(110,196,255,.72)';
      ctx.beginPath(); ctx.moveTo(fx - 2, y); ctx.quadraticCurveTo(fx, y - h * 0.6, fx + 2, y); ctx.fill();
    }
  }
  // 古铜火候盘：外嵌古铜描边与微光刻度，绿→金橙→暗红，翻面时朱金印章闪“翻”，正好时金星打勾
  var GREEN = [92, 178, 84], ORANGE = [243, 154, 30], RED = [214, 52, 36];
  function cookRing(ctx, x, y, r, it, w, t) {
    var d = it.d, a0 = -Math.PI / 2, full = Math.PI * 2, lw = Math.max(5.5, r * 0.4), need = it.need || 0;
    var split = need ? 0.92 / (need + 1) : 0.5, k = clamp(d / w[0], 0, 1);
    function arc(f0, f1, col) { if (f1 <= f0) return; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, r, a0 + full * f0, a0 + full * f1); ctx.stroke(); }
    // 古铜外圈与胡桃暗底
    ctx.fillStyle = 'rgba(20,12,6,.88)'; ctx.beginPath(); ctx.arc(x, y, r + lw / 2 + 3.5, 0, full); ctx.fill();
    ctx.strokeStyle = '#c8984c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + lw / 2 + 2.5, 0, full); ctx.stroke();
    ctx.lineCap = 'butt'; ctx.lineWidth = lw; ctx.strokeStyle = 'rgba(255,244,218,.15)'; ctx.beginPath(); ctx.arc(x, y, r, 0, full); ctx.stroke();
    var ready = !it.burnt && d >= w[0] && d <= w[1], over = !it.burnt && d > w[1];
    if (it.burnt) arc(0, 1, '#2a1f18');
    else if (d < w[0]) { arc(0, Math.min(k, split), 'rgb(88,176,120)'); if (k > split) arc(split, k, mix([88, 176, 120], ORANGE, 0.58 + 0.42 * (k - split) / (1 - split))); }
    else if (ready) {
      arc(0, 1, mix(ORANGE, [255, 214, 78], 0.5 + Math.sin(t * 10) * 0.5));
      ctx.save(); ctx.globalAlpha = 0.55 + Math.sin(t * 10) * 0.28; ctx.lineWidth = 3; ctx.strokeStyle = '#ffe88a'; ctx.beginPath(); ctx.arc(x, y, r + lw / 2 + 5.5, 0, full); ctx.stroke(); ctx.restore();
    } else { var o = clamp((d - w[1]) / Math.max(0.05, 1.5 - w[1]), 0, 1); arc(0, 1, o < 0.6 ? mix(ORANGE, RED, o / 0.6) : mix(RED, [70, 30, 22], (o - 0.6) / 0.4)); }
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff8e8';
    for (var j = 1; j <= need; j++) { var ta = a0 + full * 0.92 * j / (need + 1), done = it.flips >= j; ctx.globalAlpha = done ? 0.35 : 1; ctx.beginPath(); ctx.moveTo(x + Math.cos(ta) * (r - lw / 2 - 1), y + Math.sin(ta) * (r - lw / 2 - 1)); ctx.lineTo(x + Math.cos(ta) * (r + lw / 2 + 1), y + Math.sin(ta) * (r + lw / 2 + 1)); ctx.stroke(); ctx.globalAlpha = 1; }
    var fs = Math.round(r * 0.95);
    if (!it.burnt && it.flips < need) {
      var due = (it.flips + 1) / (need + 1) * w[0] * 0.92;
      if (d >= due) { ctx.fillStyle = 'rgba(255,222,110,' + (0.82 + Math.sin(t * 12) * 0.18).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(x, y, r - lw / 2 + 0.5, 0, full); ctx.fill(); U.text(ctx, '翻', x, y + 1, { size: fs, bold: true, kai: true, align: 'center', base: 'middle', color: '#6b2808' }); }
    } else if (ready) { ctx.strokeStyle = '#fff9e6'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r * 0.36, y); ctx.lineTo(x - r * 0.08, y + r * 0.28); ctx.lineTo(x + r * 0.4, y - r * 0.3); ctx.stroke(); ctx.lineCap = 'butt'; }
    else if (over) U.text(ctx, '!', x, y + 1, { size: fs + 2, bold: true, align: 'center', base: 'middle', color: '#ff8a6a' });
  }
  // 源头青花瓷小碟：Nano Banana 中式青花瓷碟盛着生坯，有客人点时泛暖金光微跳
  function source(ctx, x, y, dish, n, t, want) {
    var bob = want && n > 0 ? Math.sin(t * 7) * 2.5 : 0;
    ctx.fillStyle = 'rgba(16,8,2,.38)'; ell(ctx, x, y + 26, 44, 13); ctx.fill();
    var pl = A.img('cn_plate');
    if (pl) {
      if (want && n > 0) {
        ctx.save(); ctx.globalAlpha = 0.45 + Math.sin(t * 7) * 0.2;
        ctx.strokeStyle = '#ffe078'; ctx.lineWidth = 3; ell(ctx, x, y + 14, 46, 22); ctx.stroke();
        ctx.restore();
      }
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(pl, x - 44, y - 10, 88, 52);
      ctx.imageSmoothingEnabled = true; ctx.restore();
    } else {
      ctx.fillStyle = want && n > 0 ? '#fffbe6' : '#f4efe2'; ell(ctx, x, y + 16, 40, 15); ctx.fill();
      ctx.strokeStyle = want && n > 0 ? '#e8a828' : '#2f6f66'; ctx.lineWidth = want && n > 0 ? 3 : 2.2; ctx.stroke();
    }
    ctx.save(); if (n <= 0) ctx.globalAlpha = 0.32;
    A.food(ctx, dish, x - 33, y - 34 + bob, 66, {});
    ctx.restore();
    badge(ctx, x + 32, y + 20, n, n <= 0);
  }

  // ───────── 出品评分（送到客人手上那一刻算）
  function windowOf(it, env) {
    var d = D.byId[it.dish], lv = env.lv[d.st] || 0, a = 0.78 - lv * C.skillWindow, b = 1.0 + lv * 0.02;
    if (d.oil) { var c = (a + b) / 2, w = (b - a) * C.oilWindow(env.oilAge); a = c - w / 2; b = c + w / 2; }
    return [a, b];
  }
  function quality(it, mod, env) {
    var d = D.byId[it.dish], q;
    if (d.cook) {
      var w = windowOf(it, env), tg = mod === '嫩' ? [w[0] - 0.2, w[0] - 0.01] : mod === '老' ? [w[1] + 0.01, w[1] + 0.22] : w;
      var dist = it.d < tg[0] ? tg[0] - it.d : it.d > tg[1] ? it.d - tg[1] : 0;
      q = 1 - dist * 2.3; if (it.d < 0.45) q = Math.min(q, 0.3);
      q *= Math.pow(0.78, it.miss || 0);
      if (d.oil) q += C.oilQ(env.oilAge);
      if (mod && dist === 0) q += 0.03;
    } else q = it.q0;
    var age = env.t - it.out, hold = d.hold * (env.s.upg.shelf ? 1.6 : 1);
    if (mod === '温') q += age >= 5 ? 0.03 : -0.2;
    else if (age > hold) q -= Math.min(0.3, (age - hold) * 0.012);
    if (it.powdered) q += 0.14;
    return clamp(q + C.matQ[env.s.plan.mat] + (env.s.today.pantryQ || 0), 0.1, 1);
  }
  function word(q) { return q >= 0.92 ? '正好' : q >= 0.78 ? '不错' : q >= 0.6 ? '还行' : '差点'; }

  // ───────── 火候格灶台（油锅 / 煎锅 / 面锅）
  function SlotStation(type, dishes, r, env) {
    this.type = type; this.dishes = dishes; this.r = r; this.env = env; this.t = 0;
    this.n = type === 'fryer' ? C.fryerSlots(env.s) : 3;
    this.slots = []; for (var i = 0; i < this.n; i++) this.slots.push(null);
    this.cx = r.x + r.w / 2; this.cy = r.y + Math.round(r.h * 0.56);
    this.rx = Math.min(r.w * 0.45, type === 'fryer' ? 148 : 124); this.ry = this.rx * (type === 'fryer' ? 0.44 : 0.54);
    this.smokeT = 0; this.popT = 0;
  }
  var SP = SlotStation.prototype;
  SP.slotPos = function (i) {
    var cx = this.cx, cy = this.cy, rx = this.rx, ry = this.ry;
    if (this.type === 'fryer') {
      var n = this.n, sw = Math.min(this.r.w - 14, 248), per = Math.min(44, sw * 0.68 / n);
      return { x: cx + (i - (n - 1) / 2) * per, y: this.r.y + this.r.h - 152, r: Math.min(20, per / 2) };
    }
    if (this.type === 'griddle') {
      var P = [[-0.46, -0.22], [0.46, -0.22], [0, 0.36]][i];
      return { x: cx - 10 + P[0] * 78, y: this.r.y + this.r.h - 140 + P[1] * 50, r: 26 };
    }
    var P2 = [[-0.44, -0.2], [0.44, -0.2], [0, 0.36]][i];
    return { x: cx + P2[0] * 68, y: this.r.y + this.r.h - 172 + P2[1] * 38, r: 24 };
  };
  SP.srcPos = function (i) { var n = this.dishes.length, gap = Math.min(84, (this.r.w - 14) / n); return { x: this.cx + (i - (n - 1) / 2) * gap, y: this.r.y + 38 }; };
  SP.speed = function (dish) {
    var d = D.byId[dish], mul = (this.env.powderT > 0 && this.type !== 'boil') ? 1.55 : 1;
    return (1 / d.cook.t) * (d.oil ? C.oilSpeed(this.env.oilAge) : 1) * mul;
  };
  SP.free = function () { for (var i = 0; i < this.n; i++) if (!this.slots[i]) return i; return -1; };
  SP.count = function (dish) { return this.slots.filter(function (s) { return s && s.dish === dish && !s.burnt; }).length; };
  // 智能挑最该下锅的一样（点锅体直接下锅时用）
  SP.pickDish = function () {
    var env = this.env, best = null;
    for (var i = 0; i < this.dishes.length; i++) {
      var d = this.dishes[i];
      if ((env.stock[d] || 0) <= 0) continue;
      if (env.svc.wants(d) > this.count(d)) return d;
      if (!best) best = d;
    }
    return best || this.dishes[0];
  };
  SP.add = function (dish) {
    var env = this.env, i = this.free();
    if ((env.stock[dish] || 0) <= 0) { env.svc.say(this.cx, this.r.y + 40, '备的卖完了'); Au.play('wrong'); return false; }
    if (i < 0) { env.svc.say(this.cx, this.cy - 40, '锅里满了'); Au.play('wrong'); return false; }
    env.stock[dish]--; env.svc.cooked(dish); this.popT = 1;
    var pow = env.powderT > 0 && this.type !== 'boil';
    this.slots[i] = { dish: dish, d: 0, flips: 0, need: D.byId[dish].cook.flips, born: this.t, drop: 0, fa: 0, cued: 0, rdy: false, powdered: pow };
    var p = this.slotPos(i);
    if (this.type === 'fryer') { Au.play('drop_oil'); Fx.burst(p.x, p.y, 'oil', 11, 12); }
    else if (this.type === 'griddle') { Au.play(dish === 'egg' ? 'crack' : 'pan_in'); Fx.burst(p.x, p.y, 'steam', 4, 10); }
    else { Au.play('noodle'); Fx.burst(p.x, p.y, 'splash', 8, 9); }
    return true;
  };
  SP.flip = function (i) {
    var it = this.slots[i], p = this.slotPos(i), d = D.byId[it.dish]; it.flips++; it.fa = 1;
    var verb = d.cook.verb || '翻面';
    if (verb === '点水' || verb === '加水') { Au.play('water'); Fx.burst(p.x, p.y, 'splash', 8, 8); Fx.burst(p.x, p.y - 8, 'steam', 5, 10); }
    else if (verb === '翻炒') { Au.play('toss'); Fx.burst(p.x, p.y - 6, 'rice', 9, 10); }
    else { Au.play('flip'); Fx.burst(p.x, p.y, this.type === 'fryer' ? 'oil' : 'steam', 6, 8); }
    this.env.svc.say(p.x, p.y - 34, verb, 16);
  };
  SP.take = function (i) {
    var it = this.slots[i]; this.slots[i] = null;
    Au.play(this.type === 'fryer' ? 'fish' : this.type === 'boil' ? 'basket' : 'rack');
    return { dish: it.dish, d: it.d, miss: Math.max(0, it.need - it.flips), out: this.env.t, st: this.type, powdered: !!it.powdered };
  };
  SP.update = function (dt) {
    this.t += dt; if (this.popT > 0) this.popT = Math.max(0, this.popT - dt * 5);
    var env = this.env, active = 0, old = this.type !== 'boil' && env.oilAge >= 3;
    for (var i = 0; i < this.n; i++) {
      var it = this.slots[i]; if (!it) continue;
      active++;
      if (env.powderT > 0 && this.type !== 'boil') it.powdered = true;
      var w = windowOf(it, env), sp = this.speed(it.dish), p = this.slotPos(i);
      if (it.d > w[1] && this.type === 'boil' && (env.lv.boil || 0) >= 2) sp *= 0.55;
      var before = it.d; it.d += dt * sp; it.drop = Math.min(1, it.drop + dt * 5); if (it.fa > 0) it.fa = Math.max(0, it.fa - dt * 3.2);
      if (before < w[0] && it.d >= w[0]) { it.rdy = true; Fx.burst(p.x, p.y - 8, 'glint', 4, 12); Au.play('good', { vol: 0.55, pitch: 1.3 }); }
      var due = (it.flips + 1) / (it.need + 1) * w[0] * 0.92;
      if (it.flips < it.need && it.d >= due && it.cued <= it.flips) { it.cued = it.flips + 1; if (this.type === 'griddle' && (env.lv.griddle || 0) >= 2) Au.play('spoon', { vol: 0.7 }); }
      if (!it.burnt && it.d >= 1.5) { it.burnt = true; Au.play('burnt'); Fx.burst(p.x, p.y - 6, 'smoke', 8, 10); env.svc.wasted(it.dish); env.svc.say(p.x, p.y - 34, '糊了', 18, '#3a2a20'); }
      if (!Fx.lowFx && Math.random() < dt * (this.type === 'boil' ? 1.6 : 2.8)) Fx.burst(p.x + (Math.random() - 0.5) * 20, p.y - 4, this.type === 'boil' ? 'steam' : it.d > w[1] + 0.12 ? 'smoke' : this.type === 'fryer' ? 'oil' : 'steam', 1, 4);
    }
    if ((old || (env.powderT > 0 && this.type !== 'boil')) && active) { this.smokeT -= dt; if (this.smokeT <= 0) { this.smokeT = env.s.upg.hood ? 0.85 : 0.34; Fx.burst(this.cx + (Math.random() - 0.5) * this.rx, this.cy - this.ry, env.powderT > 0 ? 'glint' : 'smoke', 1, 12); } }
    var lv = active / this.n;
    if (this.type === 'fryer') { Au.loop('sizzle', lv); Au.loop('smoke', old && active ? 0.5 : 0); } else if (this.type === 'griddle') Au.loop('griddle', lv); else Au.loop('boil', 0.25 + lv * 0.6);
  };
  SP.press = function (x, y) {
    var self = this, env = this.env, i, p;
    // 1. 点生坯搪瓷盘：直接下锅
    for (i = 0; i < this.dishes.length; i++) {
      p = this.srcPos(i);
      if (Math.abs(x - p.x) < 48 && Math.abs(y - p.y) < 46) {
        var dish = this.dishes[i];
        return { tap: function () { var ok = self.add(dish); if (ok && self.type === 'fryer' && (env.lv.fryer || 0) >= 2 && self.free() >= 0 && (env.stock[dish] || 0) > 0 && env.svc.wants(dish) > 1) self.add(dish); } };
      }
    }
    // 2. 点锅里正在做的食物：翻面 / 出锅 / 拖拽
    for (i = 0; i < this.n; i++) {
      var it = this.slots[i]; if (!it) continue; p = this.slotPos(i);
      var hw = this.type === 'fryer' ? p.r + 8 : 44, hh = this.type === 'fryer' ? 68 : 44;
      if (Math.abs(x - p.x) <= hw && Math.abs(y - p.y) <= hh) return this.slotAction(i);
    }
    // 3. 直觉兜底：直接点油锅/煎锅/面锅本体空位，顺手把当前最需要的那样生坯直接下锅！
    if (Math.abs(x - this.cx) <= this.rx + 12 && Math.abs(y - this.cy) <= this.ry + 24) {
      return { tap: function () { var pick = self.pickDish(); if (pick) self.add(pick); } };
    }
    return null;
  };
  SP.slotAction = function (i) {
    var self = this, it = this.slots[i], env = this.env, p = this.slotPos(i);
    if (it.burnt) return { tap: function () { self.slots[i] = null; Au.play('trash'); Fx.burst(p.x, p.y, 'dust', 6, 8); } };
    var grab = { dish: it.dish, x: p.x, y: p.y, make: function () { return self.slots[i] === it ? self.take(i) : null; } };
    return { grab: grab, tap: function () {
      if (self.slots[i] !== it) return;
      if (it.flips < it.need) { self.flip(i); return; }
      if (it.d < 0.45) { it.fa = 0.6; env.svc.say(p.x, p.y - 34, '还没熟', 16); Au.play('wrong', { vol: 0.5 }); return; }
      env.svc.smart(grab);
    } };
  };
  SP.points = function () {
    var o = {}, self = this;
    this.dishes.forEach(function (d, i) { var p = self.srcPos(i); o['src_' + d] = [p.x, p.y]; });
    for (var i = 0; i < this.n; i++) { var p = this.slotPos(i); o['slot' + i] = [p.x, p.y]; }
    return o;
  };
  SP.describe = function () { var env = this.env; return { type: this.type, slots: this.slots.map(function (it) { return it ? { dish: it.dish, d: +it.d.toFixed(2), flips: it.flips, need: it.need, win: windowOf(it, env).map(function (v) { return +v.toFixed(2); }), burnt: !!it.burnt } : null; }) }; };
  function drawItem(ctx, st, it, p, t) {
    var d = it.d, dish = it.dish, drop = Fx.ease.back(it.drop), puff = 1 + Math.min(1, d) * 0.14, sq = 1 + it.fa * 0.25, hop = Math.sin(it.fa * Math.PI) * 16;
    ctx.save(); ctx.translate(p.x, p.y - hop); ctx.scale(drop * sq * puff, drop * (2 - sq) * puff);
    var col = doneCol(d), dark = doneCol(d + 0.25);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(70,38,12,.8)';
    if (dish === 'youtiao') {
      // 炸油条：两根蓬松金黄麻花条，完整浸在不锈钢油槽里
      var w = Math.min(p.r * 0.66, 11), L = 23 + Math.min(1, d) * 6;
      for (var k = -1; k <= 1; k += 2) {
        ctx.fillStyle = k * (it.flips % 2 ? -1 : 1) > 0 ? col : dark;
        U.rr(ctx, k * w * 0.5 - w * 0.55, -L, w * 1.1, L * 2, w * 0.55); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,250,220,.32)'; ctx.fillRect(-w * 0.72, -L + 6, 2.5, L * 1.1); ctx.fillRect(w * 0.18, -L + 9, 2, L * 0.85);
      if (d > 0.55 && !it.burnt) { ctx.fillStyle = 'rgba(255,246,200,.45)'; ctx.beginPath(); ctx.arc(-4, -9, 2.2, 0, 7); ctx.arc(4, 6, 2.2, 0, 7); ctx.fill(); }
    } else if (dish === 'tangyou') { [[-9, -14], [8, -8], [-6, 6], [9, 14]].forEach(function (q, j) { ctx.fillStyle = j % 2 ? col : dark; ctx.beginPath(); ctx.arc(q[0], q[1], 10.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(q[0] - 5, q[1] - 6, 3.5, 3.5); }); }
    else if (dish === 'scallion') { ctx.fillStyle = col; ell(ctx, 0, 0, 30, 20); ctx.fill(); ctx.stroke(); ctx.strokeStyle = dark; ctx.lineWidth = 1.6; ctx.beginPath(); for (var a = 0; a < 12; a += 0.4) { var rr = a * 2.1; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.66); } ctx.stroke(); ctx.fillStyle = '#5aa04a'; [[-12, -4], [8, -8], [14, 5], [-4, 9], [2, -2]].forEach(function (q) { ctx.fillRect(q[0], q[1], 4.5, 2.5); }); }
    else if (dish === 'egg') { ctx.fillStyle = mix([255, 252, 242], [226, 170, 90], clamp((d - 0.7) / 0.8, 0, 1)); ctx.beginPath(); ctx.ellipse(0, 0, 28, 19, 0.2, 0, 7); ctx.fill(); ctx.stroke(); if (it.flips % 2 === 0) { ctx.fillStyle = '#f5b423'; ctx.beginPath(); ctx.arc(3, -1, 9.5, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.fillRect(-1, -6, 4.5, 3); } else { ctx.fillStyle = 'rgba(190,120,50,.5)'; ell(ctx, 0, 0, 16, 10); ctx.fill(); } }
    else if (dish === 'shengjian') { [[-12, -8], [12, -8], [-12, 9], [12, 9]].forEach(function (q) { ctx.fillStyle = mix([250, 244, 228], [222, 168, 84], clamp(d / 1.1, 0, 1)); ctx.beginPath(); ctx.arc(q[0], q[1], 11.5, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(q[0], q[1], 3, 0, 7); ctx.fill(); }); if (it.flips >= 1 && d < 1.0) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ell(ctx, 0, 0, 30, 21); ctx.fill(); } }
    else if (dish === 'friedrice') { ctx.fillStyle = mix([250, 244, 222], [226, 180, 96], clamp(d / 1.1, 0, 1)); ell(ctx, 0, 2, 29, 19); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f2c94c'; [[-10, -4], [6, -8], [12, 3], [-3, 6], [-14, 6], [2, -1]].forEach(function (q) { ctx.fillRect(q[0], q[1], 5, 4); }); ctx.fillStyle = '#5aa04a'; [[-6, -9], [10, -2], [-11, 1], [4, 9]].forEach(function (q) { ctx.fillRect(q[0], q[1], 4, 2); }); }
    else {
      var rise = it.rdy ? Math.sin(t * 5 + p.x) * 2 - 3 : 2;
      ctx.translate(0, rise);
      if (dish === 'dumpling') { [[-11, -6], [9, -8], [-3, 6], [13, 6]].forEach(function (q, j) { ctx.fillStyle = '#f8f2e2'; ctx.beginPath(); ctx.ellipse(q[0], q[1], 10, 6.5, j * 0.5, 0, 7); ctx.fill(); ctx.stroke(); }); }
      else if (dish === 'tangyuan') { [[-10, -6], [8, -8], [-2, 6], [12, 6], [-14, 6]].forEach(function (q) { ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.arc(q[0], q[1], 7.5, 0, 7); ctx.fill(); ctx.stroke(); }); }
      else if (dish === 'mutton') { [[-10, -5], [6, -7], [-2, 5], [12, 5]].forEach(function (q, j) { ctx.fillStyle = mix([200, 120, 110], [150, 104, 84], clamp(d, 0, 1)); ctx.beginPath(); ctx.ellipse(q[0], q[1], 11, 5.5, j * 0.7, 0, 7); ctx.fill(); ctx.stroke(); }); }
      else { ctx.strokeStyle = dish === 'mixian' ? '#fbfaf2' : '#f0d890'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; for (var j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc((j - 2) * 6, Math.sin(j * 2.1) * 5, 11, j * 1.1, j * 1.1 + 3.6); ctx.stroke(); } if (dish === 'poachnoodle') A.drawEgg(ctx, 2, -2, 8); if (dish === 'chicken') { ctx.fillStyle = '#f6e2a0'; ctx.fillRect(-9, -3, 8, 5); ctx.fillRect(4, 2, 8, 5); } }
    }
    ctx.restore();
  }
  SP.draw = function (ctx) {
    var r = this.r, env = this.env, cx = this.cx, cy = this.cy, rx = this.rx, ry = this.ry, t = this.t, i, self = this;
    var fever = !!(env.fever), pow = env.powderT > 0 && this.type !== 'boil';
    var spImg = A.img(this.type === 'fryer' ? 'cn_fryer' : this.type === 'griddle' ? 'cn_griddle' : 'cn_boil');
    if (spImg) {
      var sh = this.type === 'fryer' ? 248 : 238;
      var sw = this.type === 'fryer' ? Math.min(r.w - 14, 248) : Math.round(sh * spImg.width / spImg.height);
      var dx = cx - sw / 2 + (this.type === 'griddle' ? 12 : 0), dy = r.y + r.h - sh - 2;
      // 底座落影 + 锅气暴走暖焰底光
      ctx.fillStyle = 'rgba(12,6,2,.45)'; ell(ctx, cx, r.y + r.h - 6, sw * 0.48, 12); ctx.fill();
      if (fever) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        var fg = ctx.createRadialGradient(cx, dy + sh * 0.72, 10, cx, dy + sh * 0.72, sw * 0.56);
        fg.addColorStop(0, 'rgba(255,156,48,.34)'); fg.addColorStop(1, 'rgba(255,120,30,0)');
        ctx.fillStyle = fg; ctx.fillRect(dx - 24, dy + sh * 0.3, sw + 48, sh * 0.7);
        ctx.restore();
      }
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(spImg, dx, dy, sw, sh);
      ctx.imageSmoothingEnabled = true; ctx.restore();
      // 炉膛内跳动小火光
      flame(ctx, cx, dy + sh * 0.68, sw * 0.5, t, fever);
      if (this.type === 'fryer') {
        // 动态热油液面严丝合缝铺在不锈钢油槽内壁之中
        var vx = dx + sw * 0.135, vy = dy + sh * 0.275, vw = sw * 0.73, vh = sh * 0.205;
        var k = clamp(env.oilAge / 5, 0, 1);
        var oilG = ctx.createLinearGradient(0, vy, 0, vy + vh);
        oilG.addColorStop(0, pow ? '#fce068' : mix([248, 202, 84], [122, 74, 28], k));
        oilG.addColorStop(0.65, pow ? '#eaa828' : mix([226, 166, 54], [92, 54, 18], k));
        oilG.addColorStop(1, mix([182, 116, 28], [62, 36, 12], k));
        ctx.fillStyle = oilG; U.rr(ctx, vx, vy, vw, vh, 8); ctx.fill();
        ctx.save(); U.rr(ctx, vx, vy, vw, vh, 8); ctx.clip();
        ctx.fillStyle = pow ? 'rgba(255,246,178,.36)' : 'rgba(255,244,200,' + (0.28 - k * 0.14).toFixed(2) + ')';
        for (i = 0; i < 3; i++) { ell(ctx, vx + ((i * 67 + t * 18) % (vw + 50)) - 25, vy + 14 + i * (vh - 22) / 2, 30, 3.5); ctx.fill(); }
        for (i = 0; i < 7; i++) {
          var bp = (t * 1.4 + i * 0.23) % 1, bx = vx + 16 + ((i * 37) % Math.max(20, vw - 32)), by = vy + 12 + ((i * 23) % Math.max(16, vh - 22));
          ctx.strokeStyle = 'rgba(255,248,220,' + ((1 - bp) * (0.48 - k * 0.2)).toFixed(2) + ')'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(bx, by, 2 + bp * 5, 0, 7); ctx.stroke();
        }
        ctx.restore();
      } else if (this.type === 'boil') {
        // 翻滚清汤泡铺在大汤锅口里
        var bx0 = cx, by0 = dy + sh * 0.26, brx = sw * 0.34, bry = sh * 0.155;
        var bg = ctx.createRadialGradient(bx0, by0, 8, bx0, by0, brx); bg.addColorStop(0, '#96b4ae'); bg.addColorStop(1, '#50726e');
        ctx.fillStyle = bg; ell(ctx, bx0, by0, brx, bry); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.46)'; ctx.lineWidth = 1.8;
        for (i = 0; i < 6; i++) { var bp2 = (t * 1.1 + i * 0.37) % 1, px2 = bx0 + Math.cos(i * 2.4) * brx * 0.6, py2 = by0 + Math.sin(i * 1.7) * bry * 0.55; ctx.globalAlpha = 1 - bp2; ctx.beginPath(); ctx.arc(px2, py2, 2.5 + bp2 * 7, 0, 7); ctx.stroke(); }
        ctx.globalAlpha = 1;
      } else if (pow) {
        ctx.fillStyle = 'rgba(255,214,90,.18)'; ell(ctx, cx - 10, dy + sh * 0.43, 78, 48); ctx.fill();
      }
    } else {
      stove(ctx, cx - rx * 0.96, cy + ry * 0.5, rx * 1.92, r.y + r.h - 6 - (cy + ry * 0.5), true, fever);
      flame(ctx, cx, cy + ry * 0.98, rx * 1.24, t, fever);
    }
    var anyEmpty = this.free() >= 0 && this.dishes.some(function (d) { return (env.stock[d] || 0) > 0 && env.svc.wants(d) > self.count(d); });
    for (i = 0; i < this.n; i++) {
      var p = this.slotPos(i), it = this.slots[i];
      if (this.type === 'boil') {
        ctx.fillStyle = 'rgba(30,52,50,.32)'; ctx.beginPath(); ctx.arc(p.x, p.y, 24, 0, 7); ctx.fill();
        ctx.strokeStyle = '#d4cec0'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.arc(p.x, p.y, 24, 0, 7); ctx.stroke();
        ctx.strokeStyle = '#b47c3e'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(p.x + 17, p.y - 17); ctx.lineTo(p.x + 34, p.y - 38); ctx.stroke();
      } else if (!it) {
        ctx.strokeStyle = anyEmpty ? 'rgba(255,244,196,' + (0.28 + Math.sin(t * 6) * 0.14).toFixed(2) + ')' : 'rgba(255,240,200,.14)';
        ctx.setLineDash([4, 5]); ctx.lineWidth = 1.8;
        if (this.type === 'fryer') { U.rr(ctx, p.x - p.r * 0.68, p.y - 24, p.r * 1.36, 48, 8); ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(p.x, p.y, 22, 0, 7); ctx.stroke(); }
        ctx.setLineDash([]);
      }
      if (it) {
        var w2 = windowOf(it, env), fr = this.type === 'fryer', readyNow = !it.burnt && it.d >= w2[0] && it.d <= w2[1];
        if (readyNow) { ctx.save(); ctx.globalAlpha = 0.36 + Math.sin(t * 10) * 0.14; ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(p.x, p.y, fr ? p.r + 10 : 30, 0, 7); ctx.fill(); ctx.restore(); }
        drawItem(ctx, this, it, p, t);
        var rr2 = fr ? Math.min(18, p.r * 0.85) : 17, ry2 = Math.min(r.y + r.h - rr2 - 10, fr ? p.y + 46 : p.y + 28);
        cookRing(ctx, p.x, ry2, rr2, it, w2, t);
      }
    }
    this.dishes.forEach(function (d, j) {
      var sp = self.srcPos(j), want = env.svc.wants(d) > self.count(d);
      source(ctx, sp.x, sp.y, d, env.stock[d] || 0, t, want);
    });
  };

  // ───────── 粥锅
  function Pot(dishes, r, env) {
    this.type = 'pot'; this.dishes = dishes; this.r = r; this.env = env; this.t = 0;
    this.cap = C.potCap(env.s);
    this.base = dishes.indexOf('congee') >= 0 ? 'congee' : dishes[0];
    this.tops = dishes.filter(function (d) { return D.byId[d].top; });
    this.total = function () { var n = 0; dishes.forEach(function (d) { n += env.stock[d] || 0; }); return n; };
    this.servings = Math.min(this.cap, this.total()); this.cookT = 0; this.batch = 0;
    this.stick = 0; this.scorched = false; this.stirT = 0; this.ladleT = 0;
    this.cx = r.x + r.w / 2 - (this.tops.length ? 6 : 0); this.cy = r.y + Math.round(r.h * 0.56); this.rx = Math.min(r.w * 0.41, 122); this.ry = this.rx * 0.54;
  }
  var PP = Pot.prototype;
  PP.reserve = function () { return Math.max(0, this.total() - this.servings - this.batch); };
  PP.count = function () { return 0; };
  PP.spoon = function () { return { x: this.cx + 76, y: this.r.y + this.r.h - 216 }; };
  PP.sack = function () { return { x: this.r.x + 44, y: this.r.y + 42 }; };
  PP.topPos = function (i) { return { x: this.r.x + this.r.w - 42 - i * 74, y: this.r.y + 38 }; };
  PP.potQ = function () { return 0.93 + (this.stick < 0.5 ? 0.07 : 0) - (this.scorched ? 0.3 : 0); };
  PP.update = function (dt) {
    this.t += dt; var env = this.env;
    if (this.stirT > 0) this.stirT = Math.max(0, this.stirT - dt * 1.8);
    if (this.ladleT > 0) this.ladleT = Math.max(0, this.ladleT - dt * 3);
    if (this.cookT > 0) { this.cookT -= dt; if (this.cookT <= 0) { this.servings += this.batch; this.batch = 0; Au.play('lid'); Fx.burst(this.cx, this.cy - 20, 'steam', 10, 30); env.svc.say(this.cx, this.cy - 50, '新的一锅好了', 18); } }
    if (this.servings > 0) { this.stick += dt / (40 + (env.lv.pot || 0) * 14); if (this.stick >= 1 && !this.scorched) { this.scorched = true; Au.play('burnt', { vol: 0.6 }); env.svc.say(this.cx, this.cy - 50, '糊底了', 18, '#3a2a20'); } }
    else { this.stick = 0; this.scorched = false; }
    if (!Fx.lowFx && this.servings > 0 && Math.random() < dt * 1.6) Fx.burst(this.cx + (Math.random() - 0.5) * this.rx, this.cy - 10, 'steam', 1, 6);
    Au.loop('simmer', this.servings > 0 || this.cookT > 0 ? 0.6 : 0);
  };
  PP.stir = function () { this.stirT = 1; this.stick = Math.max(0, this.stick - 0.55); Au.play('stir'); Fx.burst(this.cx, this.cy - 14, 'steam', 4, 16); };
  PP.refill = function () {
    var env = this.env, n = Math.min(this.cap - this.servings, this.reserve());
    if (this.cookT > 0) { env.svc.say(this.cx, this.cy - 50, '这锅还在熬', 16); return; }
    if (n <= 0) { env.svc.say(this.sack().x + 30, this.sack().y - 20, this.reserve() <= 0 ? '备的米用完了' : '锅还满着', 16); Au.play('wrong', { vol: 0.5 }); return; }
    this.batch = n; this.cookT = 9; Au.play('rice'); Fx.burst(this.cx, this.cy - 8, 'rice', 12, 24);
    if (this.servings <= 0) { this.stick = 0; this.scorched = false; }
  };
  PP.grabFor = function (dish, x, y) {
    var self = this, env = this.env;
    return { dish: dish, x: x, y: y, make: function () {
      if (self.servings < 1 || (env.stock[dish] || 0) < 1) { env.svc.say(self.cx, self.cy - 50, self.cookT > 0 ? '还在熬' : (env.stock[dish] || 0) < 1 ? '卖完了' : '锅空了，添米', 16); Au.play('wrong', { vol: 0.5 }); return null; }
      self.servings--; env.stock[dish]--; env.svc.cooked(dish); self.ladleT = 1; Au.play('ladle'); Fx.burst(self.cx, self.cy - 10, 'drop', 5, 12);
      return { dish: dish, q0: self.potQ(), out: env.t, st: 'pot' };
    } };
  };
  PP.press = function (x, y) {
    var self = this, sp = this.spoon(), sk = this.sack(), i;
    if (Math.hypot(x - sp.x, y - sp.y) < 48) return { tap: function () { self.stir(); } };
    if (Math.abs(x - sk.x) < 46 && Math.abs(y - sk.y) < 46) return { tap: function () { self.refill(); } };
    for (i = 0; i < this.tops.length; i++) { var tp = this.topPos(i); if (Math.abs(x - tp.x) < 46 && Math.abs(y - tp.y) < 46) return { grab: this.grabFor(this.tops[i], tp.x, tp.y) }; }
    var dx = (x - this.cx) / (this.rx + 18), dy = (y - this.cy) / (this.ry + 24);
    if (dx * dx + dy * dy <= 1) {
      if (this.servings <= 0 && this.reserve() > 0 && this.cookT <= 0) return { tap: function () { self.refill(); } };
      if (this.dishes.indexOf('congee') >= 0) return { grab: this.grabFor('congee', this.cx, this.cy) };
    }
    return null;
  };
  PP.points = function () { var o = { take: [this.cx, this.cy + 6], stir: [this.spoon().x, this.spoon().y], refill: [this.sack().x, this.sack().y] }, self = this; this.tops.forEach(function (d, i) { var p = self.topPos(i); o['top_' + d] = [p.x, p.y]; }); return o; };
  PP.describe = function () { return { type: 'pot', servings: this.servings, reserve: this.reserve(), stick: +this.stick.toFixed(2), scorched: this.scorched, cooking: this.cookT > 0 }; };
  PP.draw = function (ctx) {
    var r = this.r, env = this.env, cx = this.cx, cy = this.cy, rx = this.rx, ry = this.ry, t = this.t, i, self = this;
    var fever = !!(env.fever), potImg = A.img('cn_pot'), sackImg = A.img('cn_sack');
    var mx = cx, my = cy, mrx = rx - 9, mry = ry - 7;
    if (potImg) {
      var sh = 240, sw = Math.round(sh * potImg.width / potImg.height), dx = cx - sw / 2, dy = r.y + r.h - sh - 2;
      ctx.fillStyle = 'rgba(12,6,2,.45)'; ell(ctx, cx, r.y + r.h - 6, sw * 0.48, 12); ctx.fill();
      if (fever) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        var fg = ctx.createRadialGradient(cx, dy + sh * 0.72, 10, cx, dy + sh * 0.72, sw * 0.56);
        fg.addColorStop(0, 'rgba(255,156,48,.34)'); fg.addColorStop(1, 'rgba(255,120,30,0)');
        ctx.fillStyle = fg; ctx.fillRect(dx - 24, dy + sh * 0.3, sw + 48, sh * 0.7);
        ctx.restore();
      }
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(potImg, dx, dy, sw, sh);
      ctx.imageSmoothingEnabled = true; ctx.restore();
      flame(ctx, cx, dy + sh * 0.68, sw * 0.48, t, fever);
      mx = cx; my = dy + sh * 0.21; mrx = sw * 0.335; mry = sh * 0.155;
    } else {
      stove(ctx, cx - rx * 0.96, cy + ry * 0.55, rx * 1.92, r.y + r.h - 6 - (cy + ry * 0.55), true, fever);
      flame(ctx, cx, cy + ry + 22, rx * 1.24, t, fever);
      ctx.fillStyle = STEEL; ell(ctx, cx, cy, rx, ry); ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 3; ctx.stroke();
    }
    var lvl = clamp(this.servings / this.cap, 0, 1), cooking = this.cookT > 0;
    if (this.servings > 0 || cooking) {
      var k = 0.78 + 0.22 * Math.max(lvl, cooking ? 0.6 : 0), sy = my + (1 - k) * 10;
      var cg = ctx.createRadialGradient(mx - 14, sy - 6, 6, mx, sy, mrx * k);
      cg.addColorStop(0, cooking && this.servings <= 0 ? '#f0f2e8' : this.scorched ? '#e4d4b0' : '#fffdf4');
      cg.addColorStop(1, cooking && this.servings <= 0 ? '#dce0d2' : this.scorched ? '#d2be96' : '#eee2c4');
      ctx.fillStyle = cg; ell(ctx, mx, sy, mrx * k, mry * k); ctx.fill();
      ctx.save(); ell(ctx, mx, sy, mrx * k, mry * k); ctx.clip();
      if (this.stick > 0.45) { ctx.strokeStyle = 'rgba(150,96,40,' + clamp((this.stick - 0.45) * 1.1, 0, 0.75).toFixed(2) + ')'; ctx.lineWidth = 8; ell(ctx, mx, sy, mrx * k * 0.94, mry * k * 0.94); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,.72)'; for (i = 0; i < 9; i++) { ctx.fillRect(mx + Math.cos(i * 2.3 + this.stirT * 6) * mrx * 0.54 * k, sy + Math.sin(i * 1.9 + this.stirT * 6) * mry * 0.48 * k, 5, 2.5); }
      ctx.strokeStyle = 'rgba(196,178,136,.85)'; ctx.lineWidth = 1.8;
      for (i = 0; i < 4; i++) { var bp = (t * (cooking ? 1.5 : 0.6) + i * 0.24) % 1; ctx.globalAlpha = 1 - bp; ctx.beginPath(); ctx.arc(mx + Math.cos(i * 2.6 + 1) * mrx * 0.45 * k, sy + Math.sin(i * 1.7) * mry * 0.42 * k, 2 + bp * 7, 0, 7); ctx.stroke(); }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    // 搅粥大木勺
    var sp = this.spoon(), a = this.stirT > 0 ? this.stirT * 12 : 0, tipx = mx + Math.cos(a) * mrx * 0.36, tipy = my + Math.sin(a) * mry * 0.36, urge = this.stick > 0.55 && this.stirT <= 0 ? Math.sin(t * 10) * 3.5 : 0;
    ctx.strokeStyle = '#5e3614'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tipx, tipy); ctx.lineTo(sp.x + urge, sp.y); ctx.stroke();
    ctx.strokeStyle = '#c88e46'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tipx, tipy - 1); ctx.lineTo(sp.x + urge, sp.y - 1); ctx.stroke();
    ctx.fillStyle = '#a46c32'; ctx.beginPath(); ctx.arc(sp.x + urge, sp.y, 8.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#4e2c10'; ctx.lineWidth = 2; ctx.stroke();
    if (this.stick > 0.55 && this.stirT <= 0) { ctx.save(); ctx.globalAlpha = 0.65 + Math.sin(t * 8) * 0.3; U.text(ctx, '搅一搅', sp.x + 4, sp.y - 18, { size: 17, bold: true, align: 'center', color: '#ffe57f', stroke: 'rgba(60,30,10,.92)', strokeW: 4 }); ctx.restore(); }
    if (this.ladleT > 0) { var ly = my - 26 * Math.sin(this.ladleT * Math.PI); ctx.fillStyle = STEEL; ell(ctx, mx - 10, ly, 16, 10); ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#fffaf0'; ell(ctx, mx - 10, ly, 12, 6); ctx.fill(); }
    // 中式粗布红绳米袋
    var sk = this.sack(), res = this.reserve(), want = this.servings <= 2 && res > 0 && !cooking;
    ctx.save(); ctx.translate(sk.x, sk.y + (want ? Math.sin(t * 7) * 2.5 : 0));
    ctx.fillStyle = 'rgba(16,8,2,.38)'; ell(ctx, 0, 29, 32, 8); ctx.fill();
    if (sackImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(sackImg, -32, -38, 64, 76);
      ctx.imageSmoothingEnabled = true;
    } else {
      ctx.fillStyle = '#d9c7a0'; U.rr(ctx, -28, -22, 56, 50, 12); ctx.fill(); ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    ctx.restore();
    badge(ctx, sk.x + 28, sk.y + 24, '备' + res, res <= 0);
    if (cooking) U.ring(ctx, sk.x, sk.y + 2, 36, 1 - this.cookT / 9, '#ffe28a', 5);
    else if (want) { ctx.save(); ctx.globalAlpha = 0.65 + Math.sin(t * 8) * 0.3; U.text(ctx, '添米', sk.x, sk.y - 32, { size: 17, bold: true, align: 'center', color: '#ffe57f', stroke: 'rgba(60,30,10,.92)', strokeW: 4 }); ctx.restore(); }
    this.tops.forEach(function (d, j) { var tp = self.topPos(j); source(ctx, tp.x, tp.y, d, env.stock[d] || 0, t, env.svc.wants(d) > 0); });
    badge(ctx, cx + 82, r.y + r.h - 22, this.servings + '碗', this.servings <= 0, true);
  };

  // ───────── 豆浆桶
  function Soy(dishes, r, env) {
    this.type = 'soy'; this.dishes = dishes; this.r = r; this.env = env; this.t = 0;
    this.cap = 10; this.cups = Math.min(this.cap, env.stock.soy || 0);
    this.fill = 0; this.pouring = false; this.grinding = false; this.grind = 0; this.spillT = 0; this.millA = 0; this.cupPop = 0;
    this.cx = r.x + r.w * 0.56; this.top = r.y + 16;
  }
  var YP = Soy.prototype;
  YP.reserve = function () { return Math.max(0, (this.env.stock.soy || 0) - this.cups); };
  YP.count = function () { return 0; };
  YP.cupPos = function () { return { x: this.cx + 24, y: this.r.y + this.r.h - 46 }; };
  YP.mill = function () { return { x: this.r.x + 42, y: this.r.y + this.r.h - 68 }; };
  YP.update = function (dt) {
    this.t += dt; var env = this.env, lv = env.lv.soy || 0;
    if (this.spillT > 0) this.spillT -= dt;
    if (this.cupPop > 0) this.cupPop = Math.max(0, this.cupPop - dt * 5);
    if (this.pouring) {
      var rate = 0.64, lo = 0.8 - lv * 0.025; if (this.fill > lo - 0.04) rate *= lv >= 2 ? 0.45 : 0.75;
      var f0 = this.fill; this.fill += dt * rate; Au.loop('pour', 1, this.fill);
      if (f0 < lo && this.fill >= lo) { Au.play('good', { vol: 0.75, pitch: 1.5 }); if (env.svc.buzz) env.svc.buzz(); }
      if (this.fill >= 1.08) this.endPour(true);
    } else Au.loop('pour', 0, 0);
    if (this.grinding) { this.grind += dt / 2.1; this.millA += dt * 7; Au.loop('grind', 1); if (this.grind >= 1) { var n = Math.min(this.cap - this.cups, this.reserve()); this.cups += n; this.grind = 0; this.grinding = false; Au.play('lid'); env.svc.say(this.mill().x + 20, this.mill().y - 40, '磨好 ' + n + ' 杯', 17); } }
    else Au.loop('grind', 0);
  };
  YP.endPour = function (over) {
    if (!this.pouring) return; this.pouring = false;
    var f = this.fill, env = this.env, lv = env.lv.soy || 0, c = this.cupPos(), lo = 0.8 - lv * 0.025;
    if (f < 0.3) {
      // 短点不再静默失败：明确提醒“按住不松”
      this.fill = 0; this.cupPop = 1; Au.play('cup', { vol: 0.45 });
      env.svc.say(c.x, c.y - 54, '按住不松，接到绿线！', 17, '#ffe57f');
      return;
    }
    var q = over ? 0.78 : f >= lo && f <= 1.0 ? 1 : f >= lo - 0.14 ? 0.84 : 0.62;
    if (over) { this.spillT = 0.5; Au.play('spill'); Fx.burst(c.x, c.y - 10, 'splash', 10, 12); env.svc.say(c.x, c.y - 50, '溢了', 17); if (this.cups > 1 && Math.random() < 0.5) { this.cups--; env.stock.soy--; env.svc.wasted('soy'); } }
    else { Au.play('cup'); env.svc.say(c.x, c.y - 50, q >= 1 ? '正好' : q >= 0.8 ? '差一点满' : '不满', 17, q >= 1 ? '#fff3b8' : null); }
    this.cups--; env.stock.soy--; env.svc.cooked('soy');
    this.fill = 0;
    env.svc.produce({ dish: 'soy', q0: q, out: env.t, st: 'soy' }, c.x, c.y - 10);
  };
  YP.press = function (x, y) {
    var self = this, env = this.env, c = this.cupPos(), m = this.mill();
    if (Math.abs(x - m.x) < 46 && Math.abs(y - m.y) < 54) {
      if (this.reserve() <= 0 || this.cups >= this.cap) { return { tap: function () { env.svc.say(m.x + 20, m.y - 40, self.reserve() <= 0 ? '豆子磨完了' : '桶还满着', 16); Au.play('wrong', { vol: 0.5 }); } }; }
      this.grinding = true; return { hold: { end: function () { self.grinding = false; } } };
    }
    if (Math.abs(x - c.x) < 76 && y > this.r.y + 8 && y < this.r.y + this.r.h) {
      if (this.cups <= 0) return { tap: function () { env.svc.say(c.x, c.y - 50, self.reserve() > 0 ? '桶空了，先磨豆' : '豆浆卖完了', 16); Au.play('wrong', { vol: 0.5 }); } };
      if (!env.svc.canTake('soy')) return { tap: function () { env.svc.say(c.x, c.y - 50, '台面满了', 16); Au.play('wrong', { vol: 0.5 }); } };
      this.pouring = true; this.fill = Math.max(this.fill, 0.02);
      return { hold: { end: function () { self.endPour(false); } } };
    }
    return null;
  };
  YP.points = function () { var c = this.cupPos(), m = this.mill(); return { pour: [c.x, c.y], mill: [m.x, m.y] }; };
  YP.describe = function () { return { type: 'soy', cups: this.cups, reserve: this.reserve(), fill: +this.fill.toFixed(2), pouring: this.pouring, grinding: this.grinding, band: [0.8 - (this.env.lv.soy || 0) * 0.025, 1.0] }; };
  YP.draw = function (ctx) {
    var r = this.r, cx = this.cx, top = this.top, t = this.t, c = this.cupPos(), m = this.mill();
    var soyImg = A.img('cn_soy'), millImg = A.img('cn_mill');
    var spoutX = c.x, spoutY = top + 160;
    ctx.fillStyle = 'rgba(14,8,2,.42)'; ell(ctx, cx + 6, r.y + r.h - 14, 72, 13); ctx.fill();
    if (soyImg) {
      var sh = 178, sw = Math.round(sh * soyImg.width / soyImg.height), dx = cx - sw / 2 - 4, dy = top - 2;
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(soyImg, dx, dy, sw, sh);
      ctx.imageSmoothingEnabled = true; ctx.restore();
      U.text(ctx, '豆浆', dx + sw * 0.36, dy + sh * 0.57, { size: 19, bold: true, kai: true, align: 'center', color: TEALD });
      // 动态液位同步到玻璃管内
      var lv = this.cups / this.cap;
      ctx.fillStyle = '#fff9e6'; ctx.fillRect(dx + sw * 0.68, dy + sh * 0.66 - 38 * lv, 6, 38 * lv);
      spoutX = dx + sw * 0.80; spoutY = dy + sh * 0.89;
    } else {
      ctx.fillStyle = TEAL; U.rr(ctx, cx - 54, top + 16, 108, 126, 16); ctx.fill(); ctx.strokeStyle = '#122e2a'; ctx.lineWidth = 3; ctx.stroke();
    }
    // 青花瓷早茶杯 + 瓷碟垫 + 倾倒奶流与热沫（告别素白梯形纸杯）
    var cw = 48, ch = 50, cyTop = c.y - ch / 2 - this.cupPop * 5;
    // 底部青花小瓷碟
    ctx.fillStyle = '#e8e0cc'; ell(ctx, c.x, c.y + ch / 2 + 1, 30, 8); ctx.fill();
    ctx.strokeStyle = '#3a6490'; ctx.lineWidth = 1.6; ell(ctx, c.x, c.y + ch / 2 + 1, 29, 7.5); ctx.stroke();
    if (this.pouring || this.fill > 0) {
      var sw2 = 5.5 + Math.sin(t * 28) * 1.2;
      ctx.fillStyle = '#fffdf4'; ctx.fillRect(c.x - sw2 / 2, Math.min(spoutY, cyTop - 10), sw2, Math.max(0, cyTop + ch - Math.min(spoutY, cyTop - 10) - ch * Math.min(1, this.fill)));
    }
    var cupG = ctx.createLinearGradient(c.x - cw / 2, 0, c.x + cw / 2, 0);
    cupG.addColorStop(0, '#ded6c2'); cupG.addColorStop(0.32, '#fffcf2'); cupG.addColorStop(1, '#cfc5ae');
    ctx.fillStyle = cupG; ctx.beginPath(); ctx.moveTo(c.x - cw / 2, cyTop); ctx.lineTo(c.x + cw / 2, cyTop); ctx.lineTo(c.x + cw / 2 - 6, cyTop + ch); ctx.lineTo(c.x - cw / 2 + 6, cyTop + ch); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3e2d1e'; ctx.lineWidth = 2.2; ctx.stroke();
    // 青花瓷纹腰带 + 釉口蓝线
    ctx.strokeStyle = '#3a6490'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(c.x - cw / 2 + 2, cyTop + 4); ctx.lineTo(c.x + cw / 2 - 2, cyTop + 4); ctx.stroke();
    ctx.fillStyle = 'rgba(58,100,144,.22)'; ctx.fillRect(c.x - cw / 2 + 5, cyTop + 17, cw - 10, 12);
    ctx.fillStyle = '#3a6490';
    for (var qi = -1; qi <= 1; qi++) { ctx.beginPath(); ctx.arc(c.x + qi * 11, cyTop + 23, 2.6, 0, 7); ctx.fill(); }
    var f = Math.min(1, this.fill);
    if (f > 0) {
      ctx.save(); ctx.beginPath(); ctx.rect(c.x - cw / 2, cyTop + ch * (1 - f), cw, ch * f); ctx.clip();
      ctx.fillStyle = '#fff9eb'; ctx.beginPath(); ctx.moveTo(c.x - cw / 2 + 2, cyTop); ctx.lineTo(c.x + cw / 2 - 2, cyTop); ctx.lineTo(c.x + cw / 2 - 6, cyTop + ch - 2); ctx.lineTo(c.x - cw / 2 + 6, cyTop + ch - 2); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (this.pouring) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(c.x - 5, cyTop + ch * (1 - f), 4, 0, 7); ctx.arc(c.x + 5, cyTop + ch * (1 - f) - 1, 3.5, 0, 7); ctx.fill(); }
    }
    var lo = 0.8 - (this.env.lv.soy || 0) * 0.025;
    ctx.strokeStyle = '#2d7a66'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(c.x - cw / 2 - 4, cyTop + ch * (1 - lo)); ctx.lineTo(c.x - cw / 2 + 6, cyTop + ch * (1 - lo)); ctx.moveTo(c.x + cw / 2 + 4, cyTop + ch * (1 - lo)); ctx.lineTo(c.x + cw / 2 - 6, cyTop + ch * (1 - lo)); ctx.stroke();
    badge(ctx, cx - 50, top + 8, this.cups + '杯', this.cups <= 0);
    // 中式青石小石磨
    var res = this.reserve(), want = this.cups <= 2 && res > 0 && !this.grinding;
    ctx.fillStyle = 'rgba(14,8,2,.38)'; ell(ctx, m.x, m.y + 32, 38, 10); ctx.fill();
    if (millImg) {
      ctx.save(); ctx.translate(m.x, m.y + 4);
      if (this.grinding) ctx.rotate(Math.sin(this.millA * 2) * 0.08);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(millImg, -44, -40, 88, 80);
      ctx.imageSmoothingEnabled = true; ctx.restore();
    } else {
      ctx.fillStyle = '#8b867e'; U.rr(ctx, m.x - 27, m.y, 54, 26, 8); ctx.fill(); ctx.strokeStyle = '#484540'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    if (res > 0) badge(ctx, m.x + 24, m.y + 34, res, false);
    if (this.grinding) U.ring(ctx, m.x, m.y + 4, 38, this.grind, '#ffe28a', 5);
    else if (want) { ctx.save(); ctx.globalAlpha = 0.65 + Math.sin(t * 8) * 0.3; U.text(ctx, '按住磨豆', m.x + 6, m.y - 34, { size: 16, bold: true, align: 'center', color: '#ffe57f', stroke: 'rgba(60,30,10,.92)', strokeW: 4 }); ctx.restore(); }
    else if (this.cups > 0 && !this.pouring && this.env.s.day <= 3) { ctx.save(); ctx.globalAlpha = 0.72; U.text(ctx, '按住接', c.x, c.y + ch / 2 + 18, { size: 14, bold: true, align: 'center', color: '#fff8e8', stroke: 'rgba(60,30,10,.92)', strokeW: 4 }); ctx.restore(); }
    if (this.pouring) this.drawGauge(ctx, lo);
  };
  // 中式古铜玻璃量杯刻度管（胡桃木托 + 古铜包箍 + 玻璃反光 + 奶浪气泡 + 翡翠正好带 + 朱红印签）
  YP.drawGauge = function (ctx, lo) {
    var f = this.fill, t = this.t, gw = 76, gh = 182, gx = this.cx - gw / 2, gy = this.r.y - gh - 16, MAX = 1.1;
    var Y = function (v) { return gy + gh - 20 - (gh - 42) * clamp(v, 0, MAX) / MAX; };
    var inner = { x: gx + 18, w: gw - 36, top: Y(MAX), bot: Y(0) };
    var good = f >= lo && f <= 1.0, over = f > 1.0;
    ctx.save();
    // 落影与古铜胡桃木外框
    ctx.fillStyle = 'rgba(14,8,2,.48)'; U.rr(ctx, gx + 4, gy + 7, gw, gh, 16); ctx.fill();
    var bodyG = ctx.createLinearGradient(gx, 0, gx + gw, 0);
    bodyG.addColorStop(0, '#5a361a'); bodyG.addColorStop(0.5, '#7c4c26'); bodyG.addColorStop(1, '#4a2b14');
    ctx.fillStyle = bodyG; U.rr(ctx, gx, gy, gw, gh, 15); ctx.fill();
    ctx.strokeStyle = good ? '#ffe078' : over ? '#e85d44' : '#d4a252'; ctx.lineWidth = good ? 3.5 : 2.5; ctx.stroke();
    // 上下古铜包箍
    var brassG = ctx.createLinearGradient(gx, 0, gx + gw, 0);
    brassG.addColorStop(0, '#9e702e'); brassG.addColorStop(0.45, '#f2cc78'); brassG.addColorStop(1, '#8c6024');
    ctx.fillStyle = brassG; U.rr(ctx, gx - 3, gy + 2, gw + 6, 13, 6); ctx.fill();
    U.rr(ctx, gx - 3, gy + gh - 15, gw + 6, 13, 6); ctx.fill();
    ctx.strokeStyle = '#4a2c10'; ctx.lineWidth = 1.5; ctx.strokeRect(gx - 2, gy + 3, gw + 4, 11); ctx.strokeRect(gx - 2, gy + gh - 14, gw + 4, 11);
    // 玻璃内胆底色
    ctx.fillStyle = '#241c16'; U.rr(ctx, inner.x, inner.top, inner.w, inner.bot - inner.top, 9); ctx.fill();
    ctx.save(); U.rr(ctx, inner.x, inner.top, inner.w, inner.bot - inner.top, 9); ctx.clip();
    // 溢出警戒朱红区 + 翡翠“正好”甜区
    ctx.fillStyle = 'rgba(196,62,42,.48)'; ctx.fillRect(inner.x, inner.top, inner.w, Y(1.0) - inner.top);
    ctx.fillStyle = good ? 'rgba(84,196,148,.62)' : 'rgba(58,148,118,.44)'; ctx.fillRect(inner.x, Y(1.0), inner.w, Y(lo) - Y(1.0));
    // 缓缓上涨的香浓豆浆液面（带细腻波纹与上升奶泡）
    var ly = Y(f);
    var milkG = ctx.createLinearGradient(inner.x, 0, inner.x + inner.w, 0);
    milkG.addColorStop(0, over ? '#f2c2ae' : '#ebe0c4'); milkG.addColorStop(0.45, over ? '#ffe2d4' : '#fffdf4'); milkG.addColorStop(1, over ? '#e4b09c' : '#dfd2b4');
    ctx.fillStyle = milkG;
    ctx.beginPath(); ctx.moveTo(inner.x, inner.bot); ctx.lineTo(inner.x, ly);
    ctx.quadraticCurveTo(inner.x + inner.w * 0.5, ly - 3 + Math.sin(t * 16) * 2.5, inner.x + inner.w, ly);
    ctx.lineTo(inner.x + inner.w, inner.bot); ctx.closePath(); ctx.fill();
    // 液面泡沫冠与上升微泡
    if (f > 0.05) {
      ctx.fillStyle = 'rgba(255,255,255,.88)';
      ctx.beginPath(); ctx.ellipse(inner.x + inner.w * 0.5, ly, inner.w * 0.44, 3, 0, 0, 7); ctx.fill();
      for (var bi = 0; bi < 3; bi++) {
        var by2 = inner.bot - ((t * 58 + bi * 32) % Math.max(12, inner.bot - ly));
        ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(inner.x + 10 + bi * 10, by2, 2.2, 0, 7); ctx.fill();
      }
    }
    // 玻璃竖向高光
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(inner.x + 4, inner.top + 4, 5, inner.bot - inner.top - 8);
    ctx.restore();
    // 外框精细铜刻度线 + 中文标注
    ctx.strokeStyle = '#f6dca0'; ctx.lineWidth = 2;
    [lo, 1.0].forEach(function (v) {
      var yy = Y(v);
      ctx.beginPath(); ctx.moveTo(inner.x - 6, yy); ctx.lineTo(inner.x + 5, yy); ctx.moveTo(inner.x + inner.w - 5, yy); ctx.lineTo(inner.x + inner.w + 6, yy); ctx.stroke();
    });
    U.text(ctx, '满', gx + gw - 7, Y(1.0) + 4, { size: 11, bold: true, align: 'center', color: '#ffd8c4' });
    U.text(ctx, '好', gx + gw - 7, (Y(lo) + Y(1.0)) / 2 + 4, { size: 11, bold: true, align: 'center', color: '#a8f2d0' });
    // 顶部中式印签提示牌
    var msg = over ? '溢出来啦！' : good ? '正好 · 松手！' : f >= lo - 0.12 ? '快到刻线' : '按住接豆浆';
    var pw = 118, ph = 32, px = this.cx - pw / 2, py = gy - ph - 8;
    ctx.save();
    if (good) { var sc = 1 + Math.sin(t * 14) * 0.06; ctx.translate(this.cx, py + ph / 2); ctx.scale(sc, sc); ctx.translate(-this.cx, -(py + ph / 2)); }
    ctx.fillStyle = over ? '#a63020' : good ? '#266c5a' : '#4a2e18'; U.rr(ctx, px, py, pw, ph, 9); ctx.fill();
    ctx.strokeStyle = good ? '#ffe284' : '#d4a252'; ctx.lineWidth = 2; ctx.stroke();
    U.text(ctx, msg, this.cx, py + 22, { size: 16, bold: true, kai: true, align: 'center', color: good ? '#fff6c8' : '#fff3dc' });
    ctx.restore();
    ctx.restore();
  };

  // ───────── 小炉（茶叶蛋砂锅、叶儿粑竹蒸笼：早上备好，顺手拿）
  function Side(dishes, r, env) { this.type = 'side'; this.dishes = dishes; this.r = r; this.env = env; this.t = 0; this.cx = r.x + r.w / 2; }
  var DP = Side.prototype;
  DP.count = function () { return 0; };
  DP.pos = function (i) { var n = this.dishes.length; return { x: this.cx, y: this.r.y + (n === 1 ? 156 : 82 + i * 132) }; };
  DP.update = function (dt) { this.t += dt; if (!Fx.lowFx && Math.random() < dt * 0.9) { var p = this.pos(0); Fx.burst(p.x + (Math.random() - 0.5) * 30, p.y - 20, 'steam', 1, 6); } };
  DP.press = function (x, y) {
    var self = this, env = this.env;
    for (var i = 0; i < this.dishes.length; i++) { var p = this.pos(i); if (Math.abs(x - p.x) < 68 && Math.abs(y - p.y) < 60) return { grab: (function (dish, p2) { return { dish: dish, x: p2.x, y: p2.y, make: function () { if ((env.stock[dish] || 0) < 1) { env.svc.say(p2.x, p2.y - 50, '卖完了', 16); Au.play('wrong', { vol: 0.5 }); return null; } env.stock[dish]--; env.svc.cooked(dish); Au.play('spoon'); return { dish: dish, q0: 0.95, out: env.t, st: 'side' }; } }; })(this.dishes[i], p) }; }
    return null;
  };
  DP.points = function () { var o = {}, self = this; this.dishes.forEach(function (d, i) { var p = self.pos(i); o['src_' + d] = [p.x, p.y]; }); return o; };
  DP.describe = function () { return { type: 'side' }; };
  DP.draw = function (ctx) {
    var self = this, env = this.env;
    this.dishes.forEach(function (d, i) {
      var p = self.pos(i), n = env.stock[d] || 0;
      var img = A.img(d === 'teaegg' ? 'cn_teaegg' : 'cn_steamer');
      ctx.fillStyle = 'rgba(14,8,2,.38)'; ell(ctx, p.x, p.y + 40, 56, 12); ctx.fill();
      if (img) {
        var w = d === 'teaegg' ? 128 : 114, h = Math.round(w * img.height / img.width);
        ctx.save(); ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, p.x - w / 2, p.y - h / 2 + 4, w, h);
        ctx.imageSmoothingEnabled = true; ctx.restore();
      } else {
        ctx.fillStyle = d === 'teaegg' ? '#8a5a3a' : '#c99a5a'; U.rr(ctx, p.x - 50, p.y - 6, 100, 46, 14); ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 3; ctx.stroke();
      }
      badge(ctx, p.x + 42, p.y + 32, n, n <= 0);
    });
  };

  // 按今天菜单在台面上排灶台。area = {x, y, w, h}
  function layout(menu, area, env) {
    var types = D.stationsFor(menu), W = { pot: 1, fryer: 1.06, griddle: 1, boil: 1, soy: 0.72, side: 0.62 }, MAXW = { pot: 310, fryer: 330, griddle: 300, boil: 300, soy: 220, side: 190 };
    var gap = 8, sum = 0; types.forEach(function (k) { sum += W[k]; });
    var unit = Math.min(310, (area.w - gap * (types.length - 1)) / sum), widths = types.map(function (k) { return Math.min(MAXW[k], unit * W[k]); });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (types.length - 1), x = area.x + Math.max(0, (area.w - total) / 2), out = [];
    types.forEach(function (k, i) {
      var r = { x: x, y: area.y, w: widths[i], h: area.h }, ds = menu.filter(function (id) { return D.byId[id].st === k; });
      out.push(k === 'pot' ? new Pot(ds, r, env) : k === 'soy' ? new Soy(ds, r, env) : k === 'side' ? new Side(ds, r, env) : new SlotStation(k, ds, r, env));
      x += widths[i] + gap;
    });
    return out;
  }
  function silence() { ['sizzle', 'smoke', 'griddle', 'boil', 'simmer', 'grind'].forEach(function (n) { Au.loop(n, 0); }); Au.loop('pour', 0, 0); }
  return { layout: layout, quality: quality, word: word, windowOf: windowOf, doneCol: doneCol, badge: badge, silence: silence };
});
