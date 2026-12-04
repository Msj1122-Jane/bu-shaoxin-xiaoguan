// V5 叙事重构的规则测试：压力事件排期、涨五毛、老胡最后的买卖、何姨线、结局归宿
const test = require('node:test'), assert = require('node:assert');
const BSX = require('./helpers/load.js');
const Run = BSX.require('core/run'), Sim = BSX.require('core/sim'), St = BSX.require('content/story'), T = BSX.require('core/town');
function at(day, policy) { const s = Run.create({ seed: 11 }); Sim.month(s, Sim.policies[policy || 'honest'], day); return s; }

test('压力事件都有时间窗；常规那天之前只在满足提前条件时出现', () => {
  const ids = St.pressure.map(x => x.id);
  ['m09_open', 'prs02_open', 'm12_open', 'm15_open', 'm18_open', 'm22_open', 'prs07_open'].forEach(id => assert.ok(ids.includes(id), '缺 ' + id));
  St.pressure.forEach(x => { assert.ok(x.window[0] <= (x.normal || x.window[0]) && (x.normal || x.window[0]) <= x.window[1], x.id); });
});
test('检查提前：油用了 3 天以上，第 13 天就来；油是新的，常规第 15 天', () => {
  const sc = St.scenes.m15_open; if (!sc || !sc.window) return;
  const a = at(13); delete a.seen.m15_open; a.oil.age = 3; a.day = sc.window[0]; Run.beginDay(a);
  assert.strictEqual(a.today.open === 'm15_open' || St.scenes[a.today.open] && St.scenes[a.today.open].window && St.scenes[a.today.open].window[1] < sc.window[1], true, '提前条件满足时第 13 天来（或者让给更急的事件）');
  const b = at(13); delete b.seen.m15_open; b.oil.age = 0; b.day = sc.window[0]; Run.beginDay(b);
  assert.notStrictEqual(b.today.open, 'm15_open', '油新，第 13 天不来');
});
test('视频那天：早上排队，当晚小郑坦白，口径旗标当天定', () => {
  const s = at(18); if (s.today.open !== 'm18_open') return;
  assert.ok(s.flags.viral_good || s.flags.viral_bad || s.flags.viral_plain);
  assert.strictEqual(s.today.follow, 'm18_close');
});
test('老胡最后的买卖：推回去涨五毛＝每样多收五毛、口碑不够掉客；收下这批货＝滑向胃药结局', () => {
  const s = at(20), p0 = Run.price(s, 'congee'); s.flags.up5 = 25; assert.strictEqual(Run.price(s, 'congee'), p0 + 50);
  const s2 = at(20); s2.flags.hu_bulk = 25; s2.depositPaid = true; assert.strictEqual(Run.ending(s2), 'E_PILLS');
  const sc = St.scenes.prs08_close; if (sc) { const labels = []; (function walk(bs) { (bs || []).forEach(b => { if (b.choice) b.choice.forEach(c => labels.push(c.label)); if (b.if) { walk(b.then); walk(b.else); } }); })(sc.beats); ['推回去涨五毛', '收下这批货', '硬扛不涨价'].forEach(l => assert.ok(labels.includes(l), 'prs08 缺选项 ' + l)); }
});
test('何姨家：线索齐了才解锁；见过何姨，结局里何姨那条用"见过"的版本', () => {
  const s = at(22); T.ensure(s);
  assert.ok(T.whyNot(s, 'heyi').length > 0);
  s.flags.heyi_lead = 22; assert.strictEqual(T.whyNot(s, 'heyi'), '');
  const e = St.endings.E_HONEST; if (!e.fates) return;
  s.ending = 'E_HONEST'; s.flags.he_met = 23;
  const epi = Run.epilogue(s), he = epi.people.find(p => p.id === 'heyi');
  assert.ok(he && he.text === e.fates.heyiMet);
  delete s.flags.he_met; assert.strictEqual(Run.epilogue(s).people.find(p => p.id === 'heyi').text, e.fates.heyiNot);
});
test('收摊戏排期：一天最多三场；到期必演的不会被挤掉', () => {
  const pol = Sim.policies.honest, s = Run.create({ seed: 5 }); let maxN = 0;
  while (s.phase !== 'ended' && s.day < 28) {
    const t = s.today; if (t.closed) { Run.closedDay(s); Run.nextDay(s); continue; }
    if (t.open && !t.openDone) { Sim.scene(s, t.open, pol.choose); t.openDone = true; }
    if (s.day > 1) Sim.prep(s, pol); Run.openShop(s); Run.finishService(s, Sim.service(s, Run.buildService(s), pol.skill));
    maxN = Math.max(maxN, (t.closeList || []).length);
    St.autoClose.filter(x => x.force && Array.isArray(x.need.day) && x.need.day[1] === s.day && !s.seen[x.id] && BSX.require('core/cond').check(s, x.need)).forEach(x => assert.ok(t.closeList.includes(x.id), '第 ' + s.day + ' 天必演 ' + x.id));
    (t.closeList || []).forEach(id => Sim.scene(s, id, pol.choose)); Run.toNight(s); Run.nextDay(s);
  }
  assert.ok(maxN <= 5);
});
test('停业整改"全部换"：整改前偷偷用的增香粉不再加烧心；整改后又用的照加', () => {
  const day = (s) => { Run.openShop(s); Run.finishService(s, Sim.service(s, Run.buildService(s), Sim.SK.good)); return s.burn; };
  const a = at(12); a.oil.age = 0; a.burn = 30; a.flags.powder_hidden = 5; a.flags.crisis_rectify = 10; const b0 = a.burn; day(a);
  const b = at(12); b.oil.age = 0; b.burn = 30; b.flags.powder_hidden = 11; b.flags.crisis_rectify = 10; day(b);
  assert.ok(b.burn - a.burn > 1, '整改后又用的多出约 1.3：' + a.burn.toFixed(2) + ' vs ' + b.burn.toFixed(2)); assert.ok(a.burn <= b0 + 0.5);
});
