// 07 供应商比价：纯计算，不碰页面。金额统一成「不含税人民币 / 每个需要的单位」。
export const VAT = 0.13;                       // 国内货物增值税 13%（含税价先除 1.13 再比）
export const STATUS = ['new', 'sample', 'active', 'drop'];
const num = (v, d = 0) => (Number.isFinite(+v) && v !== '' && v != null ? +v : d);

// 不含税人民币单价
export function unitNet(s, fx) {
  const p = num(s.price) * (s.cur === 'USD' ? num(fx, 7) : 1);
  return s.tax && s.cur !== 'USD' ? p / (1 + VAT) : p;
}
// 真实单价：起订量不够也得买满，多出来的先当压货算进去；运费打样费摊进去
export function landed(s, need) {
  const qty = Math.max(1, num(need.qty, 1));
  const buy = Math.max(qty, num(s.moq));
  const u = unitNet(s, need.fx);
  const total = buy * u + num(s.freight);
  return { unit: u, buy, left: buy - qty, total, eff: total / qty };
}
// 核资质进度：checks = {id: 'ok' | 'bad'}；list = check.json 里适用这类供应商的条目
export function checkState(s, list) {
  const mine = list.filter(c => (c.applies || []).includes(s.type));
  const c = s.checks || {};
  const all = mine.reduce((a, x) => a + x.weight, 0);
  const got = mine.reduce((a, x) => a + (c[x.id] === 'ok' ? x.weight : 0), 0);
  return {
    pct: all ? Math.round(got / all * 100) : 0,
    ok: mine.filter(x => c[x.id] === 'ok').length, n: mine.length,
    bad: mine.filter(x => c[x.id] === 'bad').map(x => x.id),
    blocked: mine.some(x => x.weight === 3 && c[x.id] === 'bad'),
    todo3: mine.filter(x => x.weight === 3 && !c[x.id]).map(x => x.id),
  };
}
export const WEIGHTS = { price: 4, lead: 2, quality: 2, check: 2 };
// 排名：同类里比。价格分 = 最低真实单价 / 自己；交期来得及 100，每晚 1 天扣 10；品质 1–5 星；资质 = 核完比例。
// 重点项没过的（blocked）和已淘汰的永远排最后。没填价格的不给价格分，也不参与「最低价」。
export function rank(list, need, checks, w = WEIGHTS) {
  const rows = list.filter(s => s.type === need.type && s.status !== 'drop').map(s => ({ s, l: landed(s, need), c: checkState(s, checks), unitBad: !!(need.unit && s.unit && s.unit !== need.unit) }));
  const priced = rows.filter(r => num(r.s.price) > 0 && !r.c.blocked && !r.unitBad);
  const min = priced.length ? Math.min(...priced.map(r => r.l.eff)) : 0;
  const W = ['price', 'lead', 'quality', 'check'].reduce((a, k) => a + Math.max(0, num(w[k])), 0);
  for (const r of rows) {
    const has = num(r.s.price) > 0 && !r.unitBad;   // 按公斤报的不能跟按米报的比
    const lead = num(r.s.lead, NaN);
    r.late = Number.isFinite(lead) ? Math.max(0, lead - num(need.days)) : null;
    const p = { price: has && min ? Math.min(100, min / r.l.eff * 100) : 0, lead: r.late == null ? 0 : Math.max(0, 100 - 10 * r.late), quality: Math.min(5, Math.max(0, num(r.s.q))) * 20, check: r.c.pct };
    r.parts = p;
    r.score = W ? Math.round(['price', 'lead', 'quality', 'check'].reduce((a, k) => a + p[k] * Math.max(0, num(w[k])), 0) / W) : 0;
    r.priced = has;
    r.best = has && !r.c.blocked && r.l.eff === min;
  }
  return rows.sort((a, b) => (a.c.blocked - b.c.blocked) || b.score - a.score || a.l.eff - b.l.eff);
}
// 要我处理：跟进日到了；在合作却有重点项没核 / 没过
export function actions(list, checks, today) {
  const out = [];
  for (const s of list) {
    if (s.status === 'drop') continue;
    const c = checkState(s, checks);
    if (s.next && s.next <= today) out.push({ s, k: 'due', n: s.next });
    if (s.status === 'active' && c.blocked) out.push({ s, k: 'blocked' });
    else if (s.status === 'active' && c.todo3.length) out.push({ s, k: 'todo3', n: c.todo3.length });
  }
  return out;
}
// 展会：今天还没结束的最近一届；days = 离开幕天数（正在开 = 0）
export function nextFair(f, today) {
  const x = (f.next || []).filter(n => n.end >= today).sort((a, b) => a.start.localeCompare(b.start))[0];
  if (!x) return null;
  return { ...x, days: Math.max(0, Math.round((Date.parse(x.start) - Date.parse(today)) / 864e5)) };
}
export function selfTest() {
  const bad = [], eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(`${n}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); };
  const near = (n, a, b) => { if (Math.abs(a - b) > 1e-6) bad.push(`${n}: ${a} ≠ ${b}`); };
  const need = { type: 'fabric', qty: 500, days: 20, fx: 7 };
  near('含税折不含税', unitNet({ price: 22.6, tax: true, cur: 'CNY' }, 7), 20);
  near('美元不扣税', unitNet({ price: 2, tax: true, cur: 'USD' }, 7), 14);
  const a = { id: 'a', type: 'fabric', price: 20, cur: 'CNY', moq: 1000, freight: 0, lead: 20, q: 5, checks: {} };
  const b = { id: 'b', type: 'fabric', price: 30, cur: 'CNY', moq: 100, freight: 500, lead: 21, q: 5, checks: {} };
  eq('起订量压货', landed(a, need), { unit: 20, buy: 1000, left: 500, total: 20000, eff: 40 });
  eq('起订量刚好', landed({ ...a, moq: 500 }, need).left, 0);
  eq('运费摊进去', landed(b, need).eff, 31);
  const ck = [{ id: 'x', weight: 3, applies: ['fabric'] }, { id: 'y', weight: 1, applies: ['fabric', 'trim'] }, { id: 'z', weight: 3, applies: ['factory'] }];
  eq('资质百分比', checkState({ type: 'fabric', checks: { x: 'ok' } }, ck).pct, 75);
  eq('不适用的不算', checkState({ type: 'fabric' }, ck).n, 2);
  eq('重点没过 = 卡住', checkState({ type: 'fabric', checks: { x: 'bad' } }, ck).blocked, true);
  eq('小项没过不卡', checkState({ type: 'fabric', checks: { y: 'bad' } }, ck).blocked, false);
  const w0 = { price: 1, lead: 0, quality: 0, check: 0 };
  const r = rank([a, b], need, ck, w0);
  eq('便宜单价不等于便宜', r.map(x => [x.s.id, x.score, x.best]), [['b', 100, true], ['a', 78, false]]);   // 31/40 = 77.5
  eq('刚好来得及 / 晚一天', rank([a, b], need, ck, { lead: 1 }).map(x => [x.s.id, x.score]), [['a', 100], ['b', 90]]);
  eq('卡住的排最后且不当最低价', rank([{ ...b, checks: { x: 'bad' } }, a], need, ck, w0).map(x => [x.s.id, x.best]), [['a', true], ['b', false]]);
  eq('没填价不给价格分', rank([{ ...a, price: '' }], need, ck, w0)[0].score, 0);
  eq('单位不同不比价', rank([{ ...a, unit: 'm' }, { ...b, price: 1, unit: 'kg' }], { ...need, unit: 'm' }, ck, w0).map(x => [x.s.id, x.score, x.best, x.unitBad]), [['a', 100, true, false], ['b', 0, false, true]]);
  eq('别的类型和淘汰的不进来', rank([{ ...a, type: 'trim' }, { ...b, status: 'drop' }], need, ck).length, 0);
  eq('跟进当天就提醒', actions([{ ...a, next: '2026-12-29' }], ck, '2026-12-29').map(x => x.k), ['due']);
  eq('明天的不提醒', actions([{ ...a, next: '2026-12-30' }], ck, '2026-12-29').length, 0);
  eq('在合作没核重点', actions([{ ...a, status: 'active' }], ck, '2026-12-29').map(x => [x.k, x.n]), [['todo3', 1]]);
  eq('核完就消失', actions([{ ...a, status: 'active', checks: { x: 'ok' } }], ck, '2026-12-29').length, 0);
  const f = { next: [{ start: '2027-03-10', end: '2027-03-12' }, { start: '2026-12-28', end: '2026-12-29' }] };
  eq('最后一天还算在开', nextFair(f, '2026-12-29').days, 0);
  eq('过了就看下一届', nextFair(f, '2026-12-30').days, 70);
  eq('没公布', nextFair({ next: [] }, '2026-12-29'), null);
  return bad;
}
