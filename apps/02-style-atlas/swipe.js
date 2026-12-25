// 02 风格图谱 · 滑卡 + 风格画像（纯逻辑 + 卡片组件）。22 号喜好调研会复用：import { mountDeck, profileOf } from '../02-style-atlas/swipe.js'
// votes: { styleId: 2 超喜欢 | 1 喜欢 | -1 不喜欢 }

export const AXES = ['formal', 'bold', 'loose', 'func'];

// 风格画像：喜欢的加权平均 + 面料/颜色/价位/单品统计 + 最像你的风格
export function profileOf(styles, votes) {
  const by = Object.fromEntries(styles.map(s => [s.id, s]));
  const liked = Object.entries(votes).filter(([id, v]) => v > 0 && by[id]).map(([id, v]) => [by[id], v]);
  const disliked = Object.entries(votes).filter(([id, v]) => v < 0 && by[id]).map(([id]) => by[id]);
  const W = liked.reduce((a, [, v]) => a + v, 0);
  const p = { n: Object.keys(votes).length, likes: liked.length, dislikes: disliked.length, axes: null, fabrics: [], colors: [], price: [0, 0, 0, 0], kinds: { common: 0, ours: 0 }, match: [] };
  if (!W) return p;
  p.axes = {};
  for (const k of AXES) p.axes[k] = Math.round(liked.reduce((a, [s, v]) => a + (s.axes?.[k] || 0) * v, 0) / W * 10) / 10;
  const fab = {};
  for (const [s, v] of liked) for (const f of s.fabrics || []) fab[f] = (fab[f] || 0) + v;
  for (const s of disliked) for (const f of s.fabrics || []) fab[f] = (fab[f] || 0) - 0.5;
  p.fabrics = Object.entries(fab).filter(([, x]) => x > 0).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 6).map(([id, score]) => ({ id, score }));
  const col = {};
  for (const [s, v] of liked) for (const c of s.colors || []) { const k = c.hex.toLowerCase(); (col[k] ||= { hex: k, name: c.name, score: 0 }).score += v; }
  p.colors = Object.values(col).sort((a, b) => b.score - a.score || (a.hex < b.hex ? -1 : 1)).slice(0, 8);
  for (const [s, v] of liked) { const b = (s.price?.band || 0) - 1; if (b >= 0 && b < 4) p.price[b] += v; p.kinds[s.kind] = (p.kinds[s.kind] || 0) + v; }
  // 最像你的：没投过票的风格里，四个轴离画像最近、面料重合多的
  const top = new Set(p.fabrics.map(f => f.id));
  p.match = styles.filter(s => !(s.id in votes)).map(s => {
    const d = Math.sqrt(AXES.reduce((a, k) => a + ((s.axes?.[k] || 0) - p.axes[k]) ** 2, 0));
    const ov = (s.fabrics || []).filter(f => top.has(f)).length;
    return { id: s.id, score: Math.round((10 - d * 2 + ov) * 10) / 10 };
  }).sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1)).slice(0, 3);
  return p;
}

// 卡片组：拖动 / 按钮 / 方向键。cards = [{id, html}]；onVote(id, v)；onEnd()
export function mountDeck(el, cards, { onVote, onEnd, labels = {} } = {}) {
  let i = 0;
  el.innerHTML = `<div class="sw-stack"></div><div class="sw-btns">
    <button class="sw-b sw-no" type="button" data-v="-1" aria-label="${labels.no || 'No'}">✕</button>
    <button class="sw-b sw-super" type="button" data-v="2" aria-label="${labels.super || 'Love'}">★</button>
    <button class="sw-b sw-yes" type="button" data-v="1" aria-label="${labels.yes || 'Yes'}">♥</button></div>`;
  const stack = el.querySelector('.sw-stack');
  const draw = () => {
    if (i >= cards.length) { stack.innerHTML = ''; onEnd && onEnd(); return; }
    stack.innerHTML = cards.slice(i, i + 2).reverse().map((c, k, arr) => `<div class="sw-card ${k === arr.length - 1 ? 'top' : 'next'}" data-id="${c.id}">${c.html}<div class="sw-stamp yes">LIKE</div><div class="sw-stamp no">NOPE</div></div>`).join('');
    bind(stack.querySelector('.sw-card.top'));
  };
  const vote = (v, card) => {
    const c = cards[i]; if (!c) return;
    card = card || stack.querySelector('.sw-card.top');
    if (card) { card.style.transition = 'transform .25s ease, opacity .25s'; card.style.transform = `translate(${v < 0 ? -140 : v > 1 ? 0 : 140}%, ${v > 1 ? -120 : 0}%) rotate(${v < 0 ? -18 : v > 1 ? 0 : 18}deg)`; card.style.opacity = '0'; }
    i++;
    onVote && onVote(c.id, v);
    setTimeout(draw, card ? 220 : 0);
  };
  function bind(card) {
    if (!card) return;
    let x0 = null, y0 = 0, dx = 0, dy = 0;
    card.addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; x0 = e.clientX; y0 = e.clientY; dx = dy = 0; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
    card.addEventListener('pointermove', e => {
      if (x0 == null) return;
      dx = e.clientX - x0; dy = e.clientY - y0;
      card.style.transform = `translate(${dx}px, ${dy * 0.3}px) rotate(${dx / 18}deg)`;
      card.classList.toggle('to-yes', dx > 40); card.classList.toggle('to-no', dx < -40);
    });
    const up = () => {
      if (x0 == null) return; x0 = null;
      if (Math.abs(dx) > 90) vote(dx > 0 ? 1 : -1, card);
      else { card.style.transition = 'transform .2s'; card.style.transform = ''; card.classList.remove('to-yes', 'to-no'); }
    };
    card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
  }
  el.querySelector('.sw-btns').addEventListener('click', e => { const b = e.target.closest('.sw-b'); if (b) vote(+b.dataset.v); });
  const key = e => {
    if (!el.isConnected) return document.removeEventListener('keydown', key);
    if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowLeft') vote(-1); else if (e.key === 'ArrowRight') vote(1); else if (e.key === 'ArrowUp') vote(2);
  };
  document.addEventListener('keydown', key);
  draw();
  return { left: () => cards.length - i };
}

// 自检：check.py 用 node 跑，返回出错列表
export function selfTest() {
  const bad = [];
  const S = [
    { id: 'a', kind: 'common', axes: { formal: 5, bold: 1, loose: 1, func: 1 }, fabrics: ['wool', 'cashmere'], colors: [{ hex: '#111111', name: {} }], price: { band: 4 } },
    { id: 'b', kind: 'ours', axes: { formal: 1, bold: 5, loose: 5, func: 3 }, fabrics: ['cotton', 'polyester'], colors: [{ hex: '#ff0000', name: {} }], price: { band: 1 } },
    { id: 'c', kind: 'common', axes: { formal: 4, bold: 1, loose: 2, func: 1 }, fabrics: ['wool'], colors: [{ hex: '#222222', name: {} }], price: { band: 3 } },
    { id: 'd', kind: 'common', axes: { formal: 1, bold: 4, loose: 5, func: 4 }, fabrics: ['polyester'], colors: [], price: { band: 1 } },
  ];
  const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(`${m}: 得到 ${JSON.stringify(a)} 应为 ${JSON.stringify(b)}`); };
  const p0 = profileOf(S, {});
  eq(p0.axes, null, '没投票时没有画像');
  const p1 = profileOf(S, { a: 2, b: 1 });
  eq(p1.axes, { formal: 3.7, bold: 2.3, loose: 2.3, func: 1.7 }, '超喜欢算 2 倍权重');
  eq(p1.fabrics.map(f => f.id), ['cashmere', 'wool', 'cotton', 'polyester'], '面料按权重排');
  eq(p1.price, [1, 0, 0, 2], '价位分布');
  eq(p1.match.map(m => m.id), ['c', 'd'], '最像你的：正式的 c 排在休闲的 d 前');
  const p2 = profileOf(S, { a: 1, b: -1 });
  eq(p2.fabrics.map(f => f.id), ['cashmere', 'wool'], '不喜欢的面料扣分、不进画像');
  eq(p2.dislikes, 1, '不喜欢计数');
  const p3 = profileOf(S, { b: -1, d: -1 });
  eq(p3.axes, null, '只有不喜欢时不出画像');
  eq(profileOf(S, { zzz: 1 }).likes, 0, '不认识的 id 忽略');
  return bad;
}
