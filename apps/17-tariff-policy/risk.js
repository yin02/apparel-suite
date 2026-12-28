// 17 关税与政治风险：纯计算（不碰 DOM），页面和 check.py 的自检都用它。
// 金额单位 USD/件；税率都存「数字 %」（12.5 = 12.5%）。
const n = v => (Number.isFinite(+v) ? +v : 0);
const pct = v => n(v) / 100;

// 美国按成交价（FOB）计税，其余市场按 CIF（这里 CIF ≈ FOB + 运费，保险忽略不计）。
export const BASIS = { jp: 'cif', us: 'fob', eu: 'cif', uk: 'cif' };

// 客户的落地价（不含可抵扣的进口增值税/消费税）
export function landed(fob, freight, rate, basis) {
  const b = basis === 'fob' ? n(fob) : n(fob) + n(freight);
  return n(fob) + n(freight) + b * pct(rate);
}
// 反过来：要让落地价 = L，FOB 得是多少
export function fobFor(L, freight, rate, basis) {
  return basis === 'fob' ? (n(L) - n(freight)) / (1 + pct(rate)) : n(L) / (1 + pct(rate)) - n(freight);
}

// 关税涨 add 个百分点：share% 由工厂让，其余客户扛。
// fob 现报价；margin 毛利率 %（占 FOB）；floor 我能接受的最低毛利率 %
export function reprice({ fob, freight, rate, add, basis, share, margin, floor }) {
  const r0 = n(rate), r1 = r0 + n(add), s = Math.max(0, Math.min(100, n(share))) / 100;
  const L0 = landed(fob, freight, r0, basis), L1 = landed(fob, freight, r1, basis), extra = L1 - L0;
  const cost = n(fob) * (1 - pct(margin));
  const mk = L => { const f = fobFor(L, freight, r1, basis); return { fob: f, landed: L, margin: f > 0 ? (f - cost) / f * 100 : NaN, cut: n(fob) ? (n(fob) - f) / n(fob) * 100 : 0 }; };
  const all = mk(L0), split = mk(L0 + extra * (1 - s)), none = mk(L1);
  // 守住最低毛利时的 FOB，以及客户至少要扛多少（%）
  const fobFloor = cost / (1 - pct(floor));
  const Lf = landed(fobFloor, freight, r1, basis);
  const clientMin = extra > 0 ? Math.max(0, (Lf - L0) / extra * 100) : 0;
  // 工厂全扛、一分不赚（毛利 = 0）时关税最多能涨到多少个点
  const Lc = basis === 'fob' ? cost : cost + n(freight);
  const maxAdd = Lc > 0 ? ((L0 - cost - n(freight)) / Lc) * 100 - r0 : NaN;
  return { L0, L1, extra, cost, all, split, none, fobFloor, clientMin, maxAdd };
}

// 转产比较：rows = [{id, fob, freight, rate}]，返回按落地价从低到高
export function compareOrigins(rows, basis) {
  const out = rows.map(r => ({ ...r, landed: landed(r.fob, r.freight, r.rate, basis), duty: landed(r.fob, r.freight, r.rate, basis) - n(r.fob) - n(r.freight) }));
  const cn = out.find(r => r.id === 'cn');
  for (const r of out) r.diff = cn && cn.landed ? (r.landed - cn.landed) / cn.landed * 100 : 0;
  return out.sort((a, b) => a.landed - b.landed || a.id.localeCompare(b.id));
}
// 中国再加多少个点，另一产地（总成本 + 一次性换厂成本摊到每件）就更划算；负数 = 现在就更划算
export function breakEven(cn, other, basis, switchCost = 0) {
  const base = basis === 'fob' ? n(cn.fob) : n(cn.fob) + n(cn.freight);
  if (!base) return NaN;
  return (landed(other.fob, other.freight, other.rate, basis) + n(switchCost) - landed(cn.fob, cn.freight, cn.rate, basis)) / base * 100;
}

// 我的盘子：book = {jp:{rev, margin}, ...}（rev 万元/年）；shock = {market, hit(占收入 %), lose(丢单 %)}
// 先丢单：剩下收入 × 让价 hit%。利润减少 = 丢单的毛利 + 剩余收入 × hit%
export function stress(book, shocks) {
  let rev = 0, gp = 0;
  const left = {};
  for (const [k, b] of Object.entries(book)) { rev += n(b.rev); gp += n(b.rev) * pct(b.margin); left[k] = { rev: n(b.rev), margin: n(b.margin) }; }
  const rows = [];
  let gpNow = gp, revNow = rev;
  for (const s of shocks) {
    const b = left[s.market];
    if (!b) { rows.push({ id: s.id, loss: 0, lost: 0 }); continue; }
    const lost = b.rev * pct(s.lose), keep = b.rev - lost, cut = keep * pct(s.hit);
    const loss = lost * pct(b.margin) + cut;
    const newRev = keep - cut;
    const newGp = b.rev * pct(b.margin) - loss;
    b.rev = newRev; b.margin = newRev > 0 ? newGp / newRev * 100 : 0;
    gpNow -= loss; revNow -= lost + cut;
    rows.push({ id: s.id, loss, lost });
  }
  return { rev, gp, revNow, gpNow, rows };
}

/* ---------- 日期 ---------- */
// 「2027-07」这种只有年月的按当月 1 号算
export const dayNum = d => { const [y, m, dd] = String(d).split('-').map(Number); return Date.UTC(y, (m || 1) - 1, dd || 1) / 864e5; };
export const daysTo = (d, today) => dayNum(d) - dayNum(today);
// 日历：所有政策的日期摊平；past=false 只要今天及以后的，近的在前
export function agenda(list, today, past = false) {
  const all = list.flatMap(p => (p.dates || []).map(x => ({ ...x, id: p.id, market: p.market, left: daysTo(x.d, today) })));
  return all.filter(x => (past ? x.left < 0 : x.left >= 0)).sort((a, b) => (past ? b.left - a.left : a.left - b.left) || a.id.localeCompare(b.id));
}
// 要我处理：我做的市场里影响 ≥2、没失效、动作还没全打勾的；影响大的在前，其次日期近的在前
export function impactOf(p, mine) {
  const im = p.impact || {};
  return Math.max(mine.includes('jp') ? n(im.japan) : 0, p.market === 'cn' || p.market === 'other' || mine.includes(p.market) ? (p.market === 'jp' ? n(im.japan) : mine.length ? n(im.export) * (p.market === 'cn' || p.market === 'other' ? (mine.some(m => m !== 'jp') ? 1 : 0) : 1) : 0) : 0);
}
export function todo(list, mine, done, today) {
  const next = p => { const a = agenda([p], today); return a.length ? a[0].left : 99999; };
  return list.filter(p => p.status !== 'ended' && impactOf(p, mine) >= 2 && (p.actions || []).some((_, i) => !(done[p.id] || []).includes(i)))
    .sort((a, b) => impactOf(b, mine) - impactOf(a, mine) || next(a) - next(b) || a.id.localeCompare(b.id));
}

export function selfTest() {
  const bad = [];
  const near = (a, b, w) => { if (!(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)))) bad.push([w, a, b]); };
  const eq = (a, b, w) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push([w, a, b]); };
  near(landed(10, 1, 20, 'fob'), 13, '美国按 FOB'); near(landed(10, 1, 20, 'cif'), 13.2, 'CIF 计税');
  near(fobFor(13, 1, 20, 'fob'), 10, 'FOB 反推'); near(fobFor(13.2, 1, 20, 'cif'), 10, 'CIF 反推');
  // FOB 10、运费 1、税 20% → 再加 10 点，美国：多 1.00；工厂全扛 FOB = 12/1.3；毛利 20% → 成本 8
  const a = reprice({ fob: 10, freight: 1, rate: 20, add: 10, basis: 'fob', share: 50, margin: 20, floor: 10 });
  near(a.extra, 1, '多交的税'); near(a.all.fob, 12 / 1.3, '工厂全扛'); near(a.split.fob, 12.5 / 1.3, '各扛一半'); near(a.none.fob, 10, '客户全扛');
  near(a.all.margin, (12 / 1.3 - 8) / (12 / 1.3) * 100, '全扛后毛利'); near(a.fobFloor, 8 / 0.9, '保底 FOB');
  near(a.clientMin, (8 / 0.9 * 1.3 + 1 - 13) * 100 > 0 ? (8 / 0.9 * 1.3 + 1 - 13) * 100 : 0, '客户最少扛');
  near(a.maxAdd, 30, '最多能扛到（12/8−1=50%，减现有 20）');
  const c = reprice({ fob: 10, freight: 1, rate: 10, add: 10, basis: 'cif', share: 0, margin: 20, floor: 19 });
  near(c.extra, 1.1, 'CIF 多交'); near(c.maxAdd, (12.1 / 9 - 1) * 100 - 10, 'CIF 最多扛');
  near(landed(c.fobFloor, 1, 20, 'cif'), c.L0 + c.extra * c.clientMin / 100, '客户最少扛（CIF）自洽');
  const r = compareOrigins([{ id: 'cn', fob: 10, freight: 1, rate: 30 }, { id: 'vn', fob: 10, freight: 1, rate: 10 }], 'fob');
  eq(r.map(x => x.id), ['vn', 'cn'], '排序'); near(r[0].diff, -2 / 14 * 100, '差价%');
  near(breakEven({ fob: 10, freight: 1, rate: 10 }, { fob: 11, freight: 1, rate: 10 }, 'fob'), 11, '打平点');
  near(breakEven({ fob: 10, freight: 1, rate: 10 }, { fob: 11, freight: 1, rate: 10 }, 'cif', 0.11), 11, '打平点（CIF + 换厂成本）');
  // 日本 1000 万毛利 15%，丢 10% 单再让价 5%：丢单毛利 15 + 900×5%=45 → 60
  const s = stress({ jp: { rev: 1000, margin: 15 }, us: { rev: 100, margin: 20 } }, [{ id: 'x', market: 'jp', hit: 5, lose: 10 }, { id: 'y', market: 'eu', hit: 50, lose: 0 }]);
  near(s.gp, 170, '原毛利'); near(s.gpNow, 110, '冲击后毛利'); near(s.revNow, 1100 - 100 - 45, '冲击后收入'); near(s.rows[1].loss, 0, '没做的市场不受影响');
  // 同一市场两次冲击要叠在剩下的收入上
  const s2 = stress({ jp: { rev: 100, margin: 50 } }, [{ id: 'a', market: 'jp', hit: 0, lose: 50 }, { id: 'b', market: 'jp', hit: 10, lose: 0 }]);
  near(s2.gpNow, 20, '两次冲击叠加：50→25→20');
  eq([daysTo('2027-01-05', '2026-12-28'), daysTo('2026-12-28', '2026-12-28'), daysTo('2027-07', '2027-06-30')], [8, 0, 1], '倒数天数');
  const P = [{ id: 'p1', market: 'us', status: 'active', impact: { japan: 0, export: 3 }, actions: [1, 2], dates: [{ d: '2026-12-28' }, { d: '2026-12-27' }] },
    { id: 'p2', market: 'jp', status: 'upcoming', impact: { japan: 2, export: 0 }, actions: [1], dates: [{ d: '2027-04-01' }] },
    { id: 'p3', market: 'jp', status: 'ended', impact: { japan: 3, export: 0 }, actions: [1] },
    { id: 'p4', market: 'cn', status: 'active', impact: { japan: 1, export: 2 }, actions: [1] }];
  eq(agenda(P, '2026-12-28').map(x => x.d), ['2026-12-28', '2027-04-01'], '今天的日期还算将来'); eq(agenda(P, '2026-12-28', true).map(x => x.d), ['2026-12-27'], '过去的日期');
  eq(todo(P, ['jp'], {}, '2026-12-28').map(x => x.id), ['p2'], '只做日本时不提醒美国');
  eq(todo(P, ['jp', 'us'], {}, '2026-12-28').map(x => x.id), ['p1', 'p2', 'p4'], '做日美');
  eq(todo(P, ['jp', 'us'], { p1: [0] }, '2026-12-28').length, 3, '只勾一半还在'); eq(todo(P, ['jp', 'us'], { p1: [0, 1], p2: [0] }, '2026-12-28').map(x => x.id), ['p4'], '勾完就消失');
  return bad;
}
