// 15 合规认证与洗标：洗涤符号（ISO 3758 / JIS L 0001 / GINETEX，美国 ASTM D5489 画法基本相同）+ 洗标生成的纯逻辑。
// 符号自己画成 SVG，不用别人的图。

// 五类符号，每类按「从宽到严」排，rank 越大越严格。多种纤维混在一起时每类取最严的。
export const CARE = {
  wash: [
    { id: 'w60', rank: 0, zh: '最高 60℃ 机洗', en: 'Machine wash, max 60°C', ja: '液温60℃を限度に洗濯機で洗える', us: 'Machine wash hot' },
    { id: 'w40', rank: 1, zh: '最高 40℃ 机洗', en: 'Machine wash, max 40°C', ja: '液温40℃を限度に洗濯機で洗える', us: 'Machine wash warm' },
    { id: 'w40g', rank: 2, zh: '最高 40℃ 机洗，弱水流', en: 'Machine wash 40°C, gentle', ja: '液温40℃を限度に洗濯機で弱い洗濯', us: 'Machine wash warm, gentle cycle' },
    { id: 'w30g', rank: 3, zh: '最高 30℃ 机洗，弱水流', en: 'Machine wash 30°C, gentle', ja: '液温30℃を限度に洗濯機で弱い洗濯', us: 'Machine wash cold, gentle cycle' },
    { id: 'hand', rank: 4, zh: '手洗，最高 40℃', en: 'Hand wash, max 40°C', ja: '液温40℃を限度に手洗いできる', us: 'Hand wash cold' },
    { id: 'nowash', rank: 5, zh: '不可水洗', en: 'Do not wash', ja: '家庭での洗濯禁止', us: 'Do not wash' },
  ],
  bleach: [
    { id: 'b_any', rank: 0, zh: '可用任何漂白剂', en: 'Any bleach allowed', ja: '塩素系・酸素系漂白剤を使用できる', us: 'Bleach when needed' },
    { id: 'b_oxy', rank: 1, zh: '只能用氧系漂白剂（不可含氯）', en: 'Oxygen/non-chlorine bleach only', ja: '酸素系漂白剤は使用できるが、塩素系は使用禁止', us: 'Only non-chlorine bleach when needed' },
    { id: 'b_no', rank: 2, zh: '不可漂白', en: 'Do not bleach', ja: '漂白剤の使用禁止', us: 'Do not bleach' },
  ],
  dry: [
    { id: 'td_norm', rank: 0, zh: '可滚筒烘干（常温）', en: 'Tumble dry, normal', ja: 'タンブル乾燥できる（排気温度上限80℃）', us: 'Tumble dry medium' },
    { id: 'td_low', rank: 1, zh: '可滚筒烘干（低温）', en: 'Tumble dry, low', ja: '低い温度でのタンブル乾燥ができる（排気温度上限60℃）', us: 'Tumble dry low' },
    { id: 'line', rank: 2, zh: '不可滚筒烘干，挂干', en: 'Do not tumble dry; line dry', ja: 'タンブル乾燥禁止・つり干し', us: 'Do not tumble dry. Line dry' },
    { id: 'shade', rank: 3, zh: '不可滚筒烘干，阴处挂干', en: 'Do not tumble dry; line dry in shade', ja: 'タンブル乾燥禁止・日陰のつり干し', us: 'Do not tumble dry. Line dry in shade' },
    { id: 'flat', rank: 4, zh: '不可滚筒烘干，平铺晾干', en: 'Do not tumble dry; dry flat', ja: 'タンブル乾燥禁止・平干し', us: 'Do not tumble dry. Dry flat' },
  ],
  iron: [
    { id: 'i3', rank: 0, zh: '熨斗最高 200℃', en: 'Iron, max 200°C', ja: '底面温度200℃を限度にアイロン', us: 'Hot iron' },
    { id: 'i2', rank: 1, zh: '熨斗最高 150℃', en: 'Iron, max 150°C', ja: '底面温度150℃を限度にアイロン', us: 'Warm iron' },
    { id: 'i1', rank: 2, zh: '熨斗最高 110℃，不要蒸汽', en: 'Iron, max 110°C, no steam', ja: '底面温度110℃を限度にスチームなしでアイロン', us: 'Cool iron' },
    { id: 'i_no', rank: 3, zh: '不可熨烫', en: 'Do not iron', ja: 'アイロン仕上げ禁止', us: 'Do not iron' },
  ],
  pro: [
    { id: 'p_w', rank: 0, zh: '可干洗（P）和专业湿洗（W）', en: 'Dry clean (P) and professional wet clean (W)', ja: 'ドライクリーニング（P）とウエットクリーニング（W）ができる', us: 'Dry clean' },
    { id: 'p', rank: 1, zh: '可干洗（四氯乙烯 / 石油溶剂，P）', en: 'Dry clean (P)', ja: 'パークロロエチレン及び石油系溶剤でドライクリーニングできる', us: 'Dry clean' },
    { id: 'f', rank: 2, zh: '只能用石油溶剂干洗（F）', en: 'Dry clean, petroleum solvent only (F)', ja: '石油系溶剤でドライクリーニングできる', us: 'Dry clean, petroleum solvent only' },
    { id: 'p_no', rank: 3, zh: '不可干洗', en: 'Do not dry clean', ja: 'ドライクリーニング禁止', us: 'Do not dry clean' },
  ],
};
export const CATS = ['wash', 'bleach', 'dry', 'iron', 'pro'];
export const CAT_NAME = {
  wash: { zh: '水洗', en: 'Washing', ja: '洗濯' }, bleach: { zh: '漂白', en: 'Bleaching', ja: '漂白' },
  dry: { zh: '干燥', en: 'Drying', ja: '乾燥' }, iron: { zh: '熨烫', en: 'Ironing', ja: 'アイロン' }, pro: { zh: '专业清洗', en: 'Professional care', ja: '商業クリーニング' },
};

// 每类纤维的「建议起点」。只是常见做法，最终以洗涤 / 缩率 / 色牢度测试结果为准（页面上写明）。
export const FAMILY = {
  cotton: { wash: 'w40', bleach: 'b_oxy', dry: 'td_low', iron: 'i2', pro: 'p_w' },
  linen: { wash: 'w40', bleach: 'b_oxy', dry: 'line', iron: 'i3', pro: 'p' },
  wool: { wash: 'hand', bleach: 'b_no', dry: 'flat', iron: 'i2', pro: 'p' },
  silk: { wash: 'hand', bleach: 'b_no', dry: 'shade', iron: 'i1', pro: 'p' },
  viscose: { wash: 'w30g', bleach: 'b_no', dry: 'line', iron: 'i2', pro: 'p' },
  synthetic: { wash: 'w40g', bleach: 'b_oxy', dry: 'td_low', iron: 'i1', pro: 'p' },
};
const byId = {};
for (const c of CATS) for (const s of CARE[c]) byId[s.id] = Object.assign({ cat: c }, s);
export const sym = id => byId[id];

// 组合多种纤维：只算占比 ≥ 5% 的（太少的不改变护理方式），每类取最严；含氨纶 ≥ 2% 时不烘干、低温熨
export function suggestCare(rows, fibers) {
  const fb = Object.fromEntries(fibers.map(f => [f.id, f]));
  const pick = {};
  for (const r of rows) {
    const f = fb[r.id];
    if (!f || +r.pct < 5) continue;
    const fam = FAMILY[f.care];
    for (const c of CATS) if (!pick[c] || byId[fam[c]].rank > byId[pick[c]].rank) pick[c] = fam[c];
  }
  if (rows.some(r => r.id === 'spandex' && +r.pct >= 2)) {
    if (byId[pick.dry]?.rank < 2) pick.dry = 'line';
    if (byId[pick.iron]?.rank < 2) pick.iron = 'i1';
  }
  for (const c of CATS) pick[c] ||= FAMILY.cotton[c];
  return pick;
}

// 各市场的组成写法。美国：<5% 且不是氨纶 → 归入「other fiber(s)」；日本、欧盟、英国照写。
export function composition(rows, fibers, market) {
  const fb = Object.fromEntries(fibers.map(f => [f.id, f]));
  const list = rows.filter(r => fb[r.id] && +r.pct > 0).map(r => ({ f: fb[r.id], pct: +r.pct })).sort((a, b) => b.pct - a.pct);
  if (market === 'us') {
    const keep = list.filter(x => x.pct >= 5 || x.f.id === 'spandex');
    const other = list.filter(x => !(x.pct >= 5 || x.f.id === 'spandex')).reduce((s, x) => s + x.pct, 0);
    const out = keep.map(x => `${fmtPct(x.pct)}% ${x.f.us}`);
    if (other > 0) out.push(`${fmtPct(other)}% Other fiber${list.length - keep.length > 1 ? 's' : ''}`);
    return out;
  }
  if (market === 'japan') {
    // 同一个指定用语（比如亚麻、苎麻都叫「麻」）要合并
    const m = new Map();
    for (const x of list) m.set(x.f.ja, (m.get(x.f.ja) || 0) + x.pct);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([n, p]) => `${n}　${fmtPct(p)}%`);
  }
  return list.map(x => `${fmtPct(x.pct)}% ${x.f.eu}`);
}
const fmtPct = p => (Math.round(p * 10) / 10).toString();

export function careText(pick, market) {
  if (market === 'japan') return CATS.map(c => byId[pick[c]].ja);
  return CATS.map(c => byId[pick[c]].us);
}

/* ---------- 画符号 ---------- */
const S = (inner, w = 40) => `<svg viewBox="0 0 ${w} 40" width="${w}" height="40" class="care-svg" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const X = '<path d="M5 5L35 35M35 5L5 35"/>';
const tub = '<path d="M4 12l4 20h24l4-20"/><path d="M4 12c4 3 8 3 12 0s8-3 12 0 8 3 8 0"/>';
const under = n => (n >= 1 ? '<path d="M8 36h24"/>' : '') + (n >= 2 ? '<path d="M8 39h24"/>' : '');
export function svg(id) {
  switch (id) {
    case 'w60': return S(tub + '<text x="20" y="28" font-size="11" text-anchor="middle" fill="currentColor" stroke="none">60</text>');
    case 'w40': return S(tub + '<text x="20" y="28" font-size="11" text-anchor="middle" fill="currentColor" stroke="none">40</text>');
    case 'w40g': return S(tub + '<text x="20" y="27" font-size="11" text-anchor="middle" fill="currentColor" stroke="none">40</text>' + under(1));
    case 'w30g': return S(tub + '<text x="20" y="27" font-size="11" text-anchor="middle" fill="currentColor" stroke="none">30</text>' + under(1));
    case 'hand': return S(tub + '<path d="M14 26v-6m3 6v-8m3 8v-8m3 8v-6m3 4c0-2-3-3-3-1"/><path d="M14 26c0 3 3 4 6 4s6-1 6-4"/>');
    case 'nowash': return S(tub + X);
    case 'b_any': return S('<path d="M20 5L36 34H4z"/>');
    case 'b_oxy': return S('<path d="M20 5L36 34H4z"/><path d="M15 30l9-16M20 30l7-12"/>');
    case 'b_no': return S('<path d="M20 5L36 34H4z"/>' + X);
    case 'td_norm': return S('<rect x="4" y="4" width="32" height="32" rx="2"/><circle cx="20" cy="20" r="11"/><circle cx="16" cy="20" r="1.6" fill="currentColor"/><circle cx="24" cy="20" r="1.6" fill="currentColor"/>');
    case 'td_low': return S('<rect x="4" y="4" width="32" height="32" rx="2"/><circle cx="20" cy="20" r="11"/><circle cx="20" cy="20" r="1.6" fill="currentColor"/>');
    case 'line': return S('<rect x="4" y="4" width="32" height="32" rx="2"/><path d="M20 9v22"/>') + S('<rect x="4" y="4" width="32" height="32" rx="2"/><circle cx="20" cy="20" r="11"/>' + X);
    case 'shade': return S('<rect x="4" y="4" width="32" height="32" rx="2"/><path d="M20 12v20M4 12L12 4"/>') + S('<rect x="4" y="4" width="32" height="32" rx="2"/><circle cx="20" cy="20" r="11"/>' + X);
    case 'flat': return S('<rect x="4" y="4" width="32" height="32" rx="2"/><path d="M10 20h20"/>') + S('<rect x="4" y="4" width="32" height="32" rx="2"/><circle cx="20" cy="20" r="11"/>' + X);
    case 'i3': case 'i2': case 'i1': {
      const n = +id[1], dots = [...Array(n)].map((_, k) => `<circle cx="${20 + (k - (n - 1) / 2) * 6}" cy="25" r="1.6" fill="currentColor"/>`).join('');
      return S('<path d="M6 32h30l-2-12c-1-5-5-8-10-8H14"/><path d="M6 32c0-6 4-12 10-12h20"/>' + dots);
    }
    case 'i_no': return S('<path d="M6 32h30l-2-12c-1-5-5-8-10-8H14"/><path d="M6 32c0-6 4-12 10-12h20"/>' + X);
    case 'p_w': return S('<circle cx="20" cy="20" r="14"/><text x="20" y="25" font-size="14" text-anchor="middle" fill="currentColor" stroke="none">P</text>') + S('<circle cx="20" cy="20" r="14"/><text x="20" y="25" font-size="14" text-anchor="middle" fill="currentColor" stroke="none">W</text>');
    case 'p': return S('<circle cx="20" cy="20" r="14"/><text x="20" y="25" font-size="14" text-anchor="middle" fill="currentColor" stroke="none">P</text>');
    case 'f': return S('<circle cx="20" cy="20" r="14"/><text x="20" y="25" font-size="14" text-anchor="middle" fill="currentColor" stroke="none">F</text>');
    case 'p_no': return S('<circle cx="20" cy="20" r="14"/>' + X);
    default: return '';
  }
}

// 自检：几组手算过的组合
export function selfTest(fibers) {
  const bad = [];
  const eq = (a, b, w) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push([w, a, b]); };
  eq(composition([{ id: 'cotton', pct: 96 }, { id: 'spandex', pct: 4 }], fibers, 'us'), ['96% Cotton', '4% Spandex'], 'us spandex kept');
  eq(composition([{ id: 'cotton', pct: 97 }, { id: 'nylon', pct: 3 }], fibers, 'us'), ['97% Cotton', '3% Other fiber'], 'us other');
  eq(composition([{ id: 'linen', pct: 55 }, { id: 'ramie', pct: 45 }], fibers, 'japan'), ['麻　100%'], 'jp merge 麻');
  eq(composition([{ id: 'polyester', pct: 30 }, { id: 'nylon', pct: 70 }], fibers, 'eu'), ['70% Polyamide', '30% Polyester'], 'eu order/names');
  eq(suggestCare([{ id: 'cotton', pct: 95 }, { id: 'spandex', pct: 5 }], fibers), { wash: 'w40g', bleach: 'b_oxy', dry: 'line', iron: 'i1', pro: 'p' }, 'cotton+spandex');
  eq(suggestCare([{ id: 'wool', pct: 70 }, { id: 'polyester', pct: 30 }], fibers).wash, 'hand', 'wool strictest');
  eq(suggestCare([{ id: 'cotton', pct: 97 }, { id: 'silk', pct: 3 }], fibers), FAMILY.cotton, 'ignore <5%');
  return bad;
}
