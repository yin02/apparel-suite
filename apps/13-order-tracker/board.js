// 13 跟单看板：纯逻辑（阶段、到期判断、「要我处理」），页面和 check.py 自检共用。
export const STAGES = [
  { id: 'inquiry', nodes: ['inquiry'], zh: '询价', en: 'Inquiry', ja: '引き合い' },
  { id: 'sample', nodes: ['sampling'], zh: '打样', en: 'Sampling', ja: 'サンプル' },
  { id: 'confirm', nodes: [], zh: '确认下单', en: 'Confirmed', ja: '受注確定' },
  { id: 'material', nodes: ['material-sourcing', 'fabric-inspection', 'preshrink'], zh: '备料', en: 'Materials', ja: '生地・付属手配' },
  { id: 'produce', nodes: ['cutting', 'embellishment', 'sewing', 'buttonhole', 'finishing'], zh: '生产', en: 'Production', ja: '生産' },
  { id: 'qc', nodes: ['needle-detection', 'inline-final-qc'], zh: '检针质检', en: 'QC', ja: '検針・検品' },
  { id: 'ship', nodes: ['packing', 'carton-marking', 'inspection-shipping'], zh: '出货', en: 'Shipping', ja: '出荷' },
  { id: 'paid', nodes: ['payment-aftersales'], zh: '回款', en: 'Payment', ja: '入金' },
];
export const stageIdx = id => STAGES.findIndex(s => s.id === id);

// 日期都用 'YYYY-MM-DD'，按本地日期比，不管时区小时
export const dayNum = d => { if (!d) return NaN; const [y, m, dd] = d.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, dd) / 864e5); };
export const daysLeft = (d, today) => dayNum(d) - dayNum(today);

// 一张单的状态：done（已回款并勾了「结案」）/ late（下一步截止已过）/ soon（3 天内到期）/ ok
export function status(o, today) {
  if (o.closed) return 'done';
  const n = daysLeft(o.nextDue, today);
  if (Number.isFinite(n) && n < 0) return 'late';
  if (Number.isFinite(n) && n <= 3) return 'soon';
  // 交期快到了但还没进质检：也算要处理
  const s = daysLeft(o.etd, today);
  if (Number.isFinite(s) && s <= 7 && stageIdx(o.stage) < stageIdx('qc')) return 'soon';
  return 'ok';
}

// 「要我处理」：所有 late / soon 的单，最急的在前。处理完（改日期、推进阶段、结案）自己就消失。
export function actionList(orders, today) {
  const rank = { late: 0, soon: 1 };
  return orders.map(o => ({ o, st: status(o, today), why: reasons(o, today) }))
    .filter(x => x.st === 'late' || x.st === 'soon')
    .sort((a, b) => rank[a.st] - rank[b.st] || (dayNum(a.o.nextDue || a.o.etd) - dayNum(b.o.nextDue || b.o.etd)));
}
export function reasons(o, today) {
  const out = [];
  const n = daysLeft(o.nextDue, today);
  if (Number.isFinite(n) && n < 0) out.push({ k: 'overdue', n: -n });
  else if (Number.isFinite(n) && n <= 3) out.push({ k: 'dueIn', n });
  const s = daysLeft(o.etd, today);
  if (!o.closed && Number.isFinite(s) && s <= 7 && stageIdx(o.stage) < stageIdx('qc')) out.push({ k: 'etdRisk', n: s });
  return out;
}

// 当前阶段的清单完成度（清单来自 03 流水线的节点 todo）
export function progress(o, nodesById) {
  const st = STAGES[stageIdx(o.stage)];
  let total = 0, done = 0;
  for (const nid of st?.nodes || []) {
    const n = nodesById[nid];
    (n?.todo || []).forEach((_, k) => { total++; if (o.checks?.[`${nid}:${k}`]) done++; });
  }
  return { total, done };
}

export function summary(orders, today) {
  const open = orders.filter(o => !o.closed);
  return {
    open: open.length,
    late: open.filter(o => status(o, today) === 'late').length,
    pcs: open.reduce((s, o) => s + (+o.qty || 0), 0),
    usd: open.reduce((s, o) => s + (+o.qty || 0) * (+o.price || 0), 0),
  };
}

export function selfTest() {
  const bad = [];
  const eq = (a, b, w) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push([w, a, b]); };
  const T = '2026-12-22';
  eq(daysLeft('2026-12-25', T), 3, 'daysLeft');
  eq(daysLeft('2027-01-01', T), 10, 'year wrap');
  eq(status({ stage: 'produce', nextDue: '2026-12-20', etd: '2027-02-01' }, T), 'late', 'late');
  eq(status({ stage: 'produce', nextDue: '2026-12-24', etd: '2027-02-01' }, T), 'soon', 'soon nextDue');
  eq(status({ stage: 'produce', nextDue: '2026-12-21', etd: '2027-02-01' }, T), 'late', 'late by 1 day');
  eq(status({ stage: 'produce', nextDue: '2026-12-22', etd: '2027-02-01' }, T), 'soon', 'due today');
  eq(status({ stage: 'produce', nextDue: '2026-12-25', etd: '2027-02-01' }, T), 'soon', 'due in 3');
  eq(status({ stage: 'produce', nextDue: '2026-12-26', etd: '2027-02-01' }, T), 'ok', 'due in 4');
  eq(status({ stage: 'material', etd: '2026-12-30' }, T), 'ok', 'etd 8 days');
  eq(status({ stage: 'material', etd: '2026-12-29' }, T), 'soon', 'etd 7 days');
  eq(status({ stage: 'material', nextDue: '2027-01-20', etd: '2026-12-28' }, T), 'soon', 'etd risk');
  eq(status({ stage: 'qc', nextDue: '2027-01-20', etd: '2026-12-28' }, T), 'ok', 'etd ok after qc');
  eq(status({ stage: 'paid', closed: true, nextDue: '2026-12-01' }, T), 'done', 'closed never late');
  const L = actionList([{ id: 'a', stage: 'sample', nextDue: '2026-12-24' }, { id: 'b', stage: 'sample', nextDue: '2026-12-10' }, { id: 'c', stage: 'sample', nextDue: '2027-03-01' }], T);
  eq(L.map(x => x.o.id), ['b', 'a'], 'action order');
  const nodes = { sampling: { todo: [1, 2, 3] } };
  eq(progress({ stage: 'sample', checks: { 'sampling:0': 1, 'sampling:2': 1 } }, nodes), { total: 3, done: 2 }, 'progress');
  eq(summary([{ qty: 100, price: 5 }, { qty: 50, price: 2, closed: true }], T), { open: 1, late: 0, pcs: 100, usd: 500 }, 'summary');
  return bad;
}
