// 24 纯计算：练谈判打分 / 让步怎么折成钱 / 帮手的真实成本和要我处理。没有 DOM，check.py 用 node 跑 selfTest。
export const METERS = ['money', 'trust', 'risk'];
const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;
const num = x => (Number.isFinite(+x) ? +x : 0);
export const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);

/* ---------- 练谈判 ---------- */
export const total = o => METERS.reduce((s, k) => s + num(o.fx?.[k]), 0);
// 选项顺序每局打乱（同一局刷新不变），免得「好答案总在第一个」
export function order(n, seed) {
  const a = [...Array(n).keys()]; let s = (seed >>> 0) || 1;
  for (let i = n - 1; i > 0; i--) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const j = Math.floor((s / 4294967296) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// picks = 每轮选的选项下标。分数 = 实际得分在「每轮最差」到「每轮最好」之间的位置；谈崩了后面几轮按最差算
export function result(d, picks) {
  const m = { money: 50, trust: 50, risk: 50 }; let got = 0, best = 0, worst = 0, stopped = false;
  d.rounds.forEach((r, i) => {
    const v = r.options.map(total), hi = Math.max(...v), lo = Math.min(...v), o = stopped ? null : r.options[picks[i]];
    best += hi; worst += lo;
    if (!o) { got += lo; return; }
    got += total(o); METERS.forEach(k => { m[k] = Math.max(0, Math.min(100, m[k] + num(o.fx[k]))); });
    if (o.stop) stopped = true;
  });
  const score = best > worst ? Math.round(((got - worst) / (best - worst)) * 100) : 0;
  return { m, score, stopped, done: stopped || picks.length >= d.rounds.length, grade: stopped ? 'lose' : score >= 80 ? 'win' : score >= 50 ? 'soso' : 'lose' };
}

/* ---------- 备战卡：所有金额同一种货币，按每件算 ---------- */
export const PREP0 = { price: 100, cost: 78, qty: 300, fixed: 1500, minM: 12, cut: 10, days: 0, dep0: 30, dep1: 30, lead: 60, rate: 6, samples: 0, sampleCost: 300, rush: 0, newQty: 300, cur: 'CNY' };
export function prep(P) {
  const p = num(P.price), c = num(P.cost), q = Math.max(1, num(P.qty)), F = num(P.fixed), nq = Math.max(1, num(P.newQty) || q), rate = num(P.rate) / 100;
  const m = Math.min(0.95, num(P.minM) / 100), floor = Math.ceil(((c + F / q) / (1 - m)) * 100 - 1e-6) / 100;
  // 账期：我先垫的钱（成本 − 已收定金）多压几天；定金变少：那部分钱从备料起多垫一个生产周期
  const d1 = num(P.dep1) / 100, d0 = num(P.dep0) / 100;
  const items = [
    { k: 'cut', v: (p * num(P.cut)) / 100 },
    { k: 'days', v: (Math.max(0, c - d1 * p) * rate * num(P.days)) / 365 },
    { k: 'dep', v: ((d0 - d1) * p * rate * num(P.lead)) / 365 },
    { k: 'samples', v: (num(P.samples) * num(P.sampleCost)) / q },
    { k: 'rush', v: num(P.rush) },
    { k: 'newQty', v: F / nq - F / q },
  ].map(x => ({ ...x, v: r2(x.v) }));
  const sum = r2(items.reduce((s, x) => s + x.v, 0)), eff = r2(p - sum);
  const margin = x => (x > 0 ? (x - c - F / q) / x : -1);
  const u = p * (1 - num(P.cut) / 100) - c;                       // 降价后每件还剩多少（不含一次性费用）
  return { floor, items, sum, eff, m0: margin(p), m1: margin(eff), ok: eff >= floor, room: r2(p - floor), same: num(P.cut) > 0 && p > c ? (u > 1e-9 ? Math.ceil(((p - c) * q) / u - 1e-9) : null) : q };
}
// 让步阶梯：越让越小，最后留 5% 不说；没空间就空
export function ladder(price, floor) {
  const g = price - floor; if (g <= 0) return [];
  let acc = 0; return [0.5, 0.3, 0.15].map(s => { acc += s; const at = Math.ceil((price - g * acc) * 100 - 1e-6) / 100; return { at, give: r2(g * s), pct: (g * s) / price }; });
}

/* ---------- 我的帮手 ---------- */
export const HST = ['found', 'trial', 'work', 'stop'];
// 真实单价 = (给他的钱 + 平台费 + 我返工的时间) ÷ 能用的件数
export function trueCost(h) {
  const n = num(h.accepted); if (n <= 0) return null;
  return r2((num(h.fee) * (1 + num(h.plat) / 100) + num(h.fix) * num(h.hour)) / n);
}
export function rate(h, role) {
  const cs = role?.criteria || []; let s = 0, w = 0;
  for (const c of cs) { const v = num(h.marks?.[c.id]); if (v) { s += v * c.weight; w += 5 * c.weight; } }
  return w ? { score: Math.round((s / w) * 100), full: cs.every(c => num(h.marks?.[c.id]) > 0) } : null;
}
export function helperActs(S, roles, today) {
  const R = Object.fromEntries(roles.map(r => [r.id, r])), out = [];
  for (const h of S) {
    if (h.status === 'stop') continue;
    const r = rate(h, R[h.role]), add = (k, bad, x) => out.push({ h, k, bad: !!bad, x });
    for (const s of h.steps || []) {
      if (s.paid && !s.ok) add('early', true, s.what);           // 没验收就付了
      else if (s.ok && !s.paid) add('pay', false, s.what);
      else if (!s.ok && s.due && s.due < today) add('late', true, s.what);
    }
    if (h.status === 'found' && h.created && addDays(h.created, 7) <= today) add('stale');
    if (h.status === 'trial' && !h.delivered && h.due && h.due < today) add('trialLate', true);
    if (h.status === 'trial' && h.delivered && !r?.full) add('mark');
    if (h.status === 'trial' && h.delivered && r?.full) add('decide', false, r.score);
    if (h.status === 'work' && !h.nda) add('nda', true);
    if (h.status === 'work' && r && r.score < 60) add('low', true, r.score);
  }
  return out.sort((a, b) => b.bad - a.bad);
}

export function selfTest() {
  const bad = [], eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(`${n}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); };
  const o = (a, b, c, x) => ({ fx: { money: a, trust: b, risk: c }, ...x });
  const d = { rounds: [{ options: [o(10, 5, 5), o(0, 5, 0), o(-10, -5, -5)] }, { options: [o(5, 5, 0), o(0, 0, 0), o(-5, -5, -20, { stop: true })] }] };
  eq('全好', result(d, [0, 0]).score, 100); eq('全好等级', result(d, [0, 0]).grade, 'win');
  eq('中', result(d, [1, 1]).score, 69); eq('中等级', result(d, [1, 1]).grade, 'soso');   // (5+0+50)÷(30+50)=68.75
  eq('谈崩', result(d, [0, 2]).grade, 'lose'); eq('谈崩停', result(d, [0, 2]).stopped, true); eq('表', result(d, [0, 0]).m, { money: 65, trust: 60, risk: 55 });
  eq('没打完', result(d, [0]).done, false);
  eq('打乱是排列', [1, 2, 3, 99].every(s => order(3, s).slice().sort().join() === '0,1,2'), true);
  eq('会打乱', new Set([...Array(60).keys()].map(s => order(3, s * 7919 + 1).join())).size, 6);
  const P = { ...PREP0 };                                            // 成本 78 + 1500/300=5 → 83；÷0.88 = 94.318… → 94.32
  let r = prep(P); eq('底价', r.floor, 94.32); eq('降 10%', r.eff, 90); eq('破底', r.ok, false); eq('毛利', r2(r.m0 * 100), 17); eq('同利润数量', r.same, 550);   // 22×300÷12
  r = prep({ ...P, cut: 5, days: 60, dep1: 0, samples: 3 });         // 5；78×6%×60/365=0.77；30×6%×60/365=0.30；900/300=3
  eq('折成钱', r.items.map(x => x.v), [5, 0.77, 0.3, 3, 0, 0]); eq('合计', r.sum, 9.07);
  eq('量少', prep({ ...P, cut: 0, newQty: 100 }).items[5].v, 10); eq('刚好守住', prep({ ...P, price: 94.32, cut: 0 }).ok, true); eq('差一分', prep({ ...P, price: 94.31, cut: 0 }).ok, false);
  eq('降到成本以下', prep({ ...P, cut: 22 }).same, null); eq('不降', prep({ ...P, cut: 0 }).same, 300);
  eq('阶梯', ladder(100, 90).map(x => x.at), [95, 92, 90.5]); eq('没空间', ladder(90, 90), []);
  eq('阶梯不破底', ladder(10.01, 10).every(x => x.at >= 10), true);
  eq('真实单价', trueCost({ fee: 1000, plat: 5, fix: 3, hour: 50, accepted: 10 }), 120); eq('没成品', trueCost({ fee: 9 }), null);
  const role = { id: 'x', criteria: [{ id: 'a', weight: 3 }, { id: 'b', weight: 1 }] };
  eq('打分', rate({ marks: { a: 5, b: 1 } }, role), { score: 80, full: true }); eq('没打完分', rate({ marks: { a: 5 } }, role), { score: 100, full: false }); eq('没打', rate({}, role), null);
  const A = h => helperActs([{ role: 'x', ...h }], [role], '2027-01-10').map(a => a.k);
  eq('试单当天不催', A({ status: 'trial', due: '2027-01-10' }), []); eq('试单过一天', A({ status: 'trial', due: '2027-01-09' }), ['trialLate']);
  eq('等打分', A({ status: 'trial', due: '2027-01-01', delivered: true }), ['mark']); eq('等决定', A({ status: 'trial', delivered: true, marks: { a: 4, b: 4 } }), ['decide']);
  eq('没签保密', A({ status: 'work' }), ['nda']); eq('分低', A({ status: 'work', nda: true, marks: { a: 2, b: 4 } }), ['low']); eq('60 不算低', A({ status: 'work', nda: true, marks: { a: 3, b: 3 } }), []);
  eq('先付后验', A({ status: 'work', nda: true, steps: [{ what: 'x', paid: true }] }), ['early']); eq('验了没付', A({ status: 'work', nda: true, steps: [{ ok: true }] }), ['pay']);
  eq('这期今天到期不催', A({ status: 'work', nda: true, steps: [{ due: '2027-01-10' }] }), []); eq('这期过一天', A({ status: 'work', nda: true, steps: [{ due: '2027-01-09' }] }), ['late']);
  eq('6 天', A({ status: 'found', created: '2027-01-04' }), []); eq('7 天', A({ status: 'found', created: '2027-01-03' }), ['stale']); eq('停用不催', A({ status: 'stop', steps: [{ ok: true }] }), []);
  return bad;
}
