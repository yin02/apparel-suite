// 11 外贸三语 · 复习算法：FSRS-4.5（默认参数），纯函数，check.py 用 node 跑 selfTest()
// 卡片状态 { s: 稳定度(天), d: 难度 1–10, due: 毫秒时间戳, last: 上次复习时间戳, reps, lapses }；评分 1 忘了 / 2 难 / 3 记得 / 4 简单
export const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DECAY = -0.5, FACTOR = 19 / 81, RETAIN = 0.9, DAY = 86400000, MIN10 = 600000;
const clampD = d => Math.min(10, Math.max(1, d));

export const retr = (t, s) => Math.pow(1 + FACTOR * t / s, DECAY);              // t 天后还记得的概率
export const ivl = s => Math.max(1, Math.round(s / FACTOR * (Math.pow(RETAIN, 1 / DECAY) - 1)));  // 保持 90% 记得的间隔（天）
const d0 = g => clampD(W[4] - (g - 3) * W[5]);

export function review(card, g, now = Date.now()) {
  const c = { ...(card || {}) };
  if (!c.reps) {                                    // 新卡
    c.s = W[g - 1]; c.d = d0(g);
  } else {
    const t = Math.max(0, (now - (c.last || now)) / DAY);
    const r = retr(t, c.s);
    const dn = c.d - W[6] * (g - 3);
    c.d = clampD(W[7] * d0(3) + (1 - W[7]) * dn);
    if (g === 1) {
      c.s = Math.min(c.s, W[11] * Math.pow(c.d, -W[12]) * (Math.pow(c.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
      c.lapses = (c.lapses || 0) + 1;
    } else {
      c.s = c.s * (Math.exp(W[8]) * (11 - c.d) * Math.pow(c.s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1) + 1);
    }
  }
  c.reps = (c.reps || 0) + 1; c.last = now;
  c.due = g === 1 ? now + MIN10 : now + ivl(c.s) * DAY;   // 忘了：10 分钟后同一轮再来
  return c;
}
// 下一次间隔的预览（按钮上显示「4天」）
export function preview(card, now = Date.now()) {
  return [1, 2, 3, 4].map(g => { const c = review(card, g, now); return g === 1 ? 0 : Math.round((c.due - now) / DAY); });
}
export const isDue = (c, now = Date.now()) => !!c && c.due <= now;

export function selfTest() {
  const bad = [], ok = (n, v) => { if (!v) bad.push(n); };
  const t0 = Date.UTC(2026, 0, 1);
  ok('R(S,S)=0.9', Math.abs(retr(10, 10) - 0.9) < 1e-9);
  ok('间隔=稳定度', ivl(10) === 10 && ivl(0.2) === 1);
  const g = review(null, 3, t0);
  ok('新卡记得→4天', Math.round((g.due - t0) / DAY) === 4 && g.reps === 1);
  ok('新卡忘了→10分钟', review(null, 1, t0).due - t0 === MIN10);
  const [, h, gd, e] = preview(null, t0);
  ok('难<记得<简单', h < gd && gd < e);
  ok('新卡简单→14天', e === 14);
  const g2 = review(g, 3, g.due);
  ok('按时记得→间隔变长', g2.s > g.s && (g2.due - g.due) / DAY > 4);
  const f2 = review(g, 1, g.due);
  ok('按时忘了→稳定度变小', f2.s < g.s && f2.lapses === 1);
  ok('忘了难度上升', f2.d > g.d);
  ok('简单难度下降', review(g, 4, g.due).d < g.d);
  ok('难度在1–10', [1, 2, 3, 4].every(x => { let c = null; for (let i = 0; i < 20; i++) c = review(c, x, t0 + i * DAY * 30); return c.d >= 1 && c.d <= 10; }));
  const early = review(g, 3, g.last + DAY), late = review(g, 3, g.last + 20 * DAY);
  ok('越晚复习记得涨得越多', late.s > early.s);
  return bad;
}
