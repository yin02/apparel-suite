// 12 打样与工艺单 · 纯计算（浏览器和 node 都能跑；check.py 用 node 跑 selfTest）
// 尺寸都是 cm、平铺量（半围）。模板数字是「示例起点」，以客户仕様書为准。

export const CATS = {
  tee: { zh: '针织 T 恤', en: 'Knit tee', ja: 'カットソー（Tシャツ）', fig: 'top' },
  shirt: { zh: '梭织衬衫', en: 'Woven shirt', ja: '布帛シャツ', fig: 'top' },
  pants: { zh: '裤子', en: 'Pants', ja: 'パンツ', fig: 'pants' },
  skirt: { zh: '半裙', en: 'Skirt', ja: 'スカート', fig: 'skirt' },
};

// 部位库：name 三语 + how 怎么量 + 示意图上画哪条线（line: [x1,y1,x2,y2]，坐标在 figure() 的 200x220 画布里）
export const POM = {
  'body-length': { zh: '衣长', en: 'Body length', ja: '着丈', how: { zh: '肩颈点（HPS）垂直量到下摆', en: 'HPS straight down to hem', ja: '肩頸点（HPS）から裾まで垂直に' }, line: [82, 30, 82, 200] },
  'chest-width': { zh: '胸宽（半胸围）', en: 'Chest width (1/2)', ja: '身幅', how: { zh: '袖窿底下 2.5cm，左量到右', en: '2.5 cm below armhole, side to side', ja: '袖ぐり下2.5cmで脇から脇' }, line: [55, 82, 145, 82] },
  'shoulder': { zh: '肩宽', en: 'Shoulder width', ja: '肩幅', how: { zh: '左肩点量到右肩点（过后领中）', en: 'Shoulder point to shoulder point across back neck', ja: '肩先から肩先（後ろ衿中心経由）' }, line: [52, 40, 148, 40] },
  'sleeve-length': { zh: '袖长', en: 'Sleeve length', ja: '袖丈', how: { zh: '肩点量到袖口', en: 'Shoulder point to cuff edge', ja: '肩先から袖口まで' }, line: [148, 40, 186, 96] },
  'sleeve-opening': { zh: '袖口宽（半）', en: 'Sleeve opening (1/2)', ja: '袖口幅', how: { zh: '袖口平铺，边到边', en: 'Cuff laid flat, edge to edge', ja: '袖口を平置きで端から端' }, line: [172, 104, 196, 88] },
  'neck-width': { zh: '领宽', en: 'Neck width', ja: '衿ぐり幅', how: { zh: '两边肩颈点之间的直线距离', en: 'Straight between the two HPS points', ja: '左右の肩頸点の間' }, line: [84, 28, 116, 28] },
  'front-neck-drop': { zh: '前领深', en: 'Front neck drop', ja: '前下がり', how: { zh: '肩颈点连线垂直量到前领口最低点', en: 'From the HPS line down to front neck seam', ja: '肩頸点を結ぶ線から前衿ぐり最下点まで' }, line: [100, 28, 100, 44] },
  'hem-width': { zh: '下摆宽（半）', en: 'Hem width (1/2)', ja: '裾幅', how: { zh: '下摆平铺，边到边', en: 'Hem laid flat, edge to edge', ja: '裾を平置きで端から端' }, line: [56, 198, 144, 198] },
  'collar': { zh: '领围', en: 'Collar length', ja: '衿回り', how: { zh: '领子摊平，扣中心量到扣眼中心', en: 'Collar flat, button center to buttonhole center', ja: '衿を開き、ボタン中心からボタンホール中心' }, line: [84, 26, 116, 26] },
  'waist': { zh: '腰宽（半）', en: 'Waist (1/2)', ja: 'ウエスト', how: { zh: '腰头放松平铺，边到边（松紧腰另量拉开）', en: 'Waistband relaxed flat, edge to edge (stretch measured separately)', ja: 'ウエストを平置きで端から端（ゴムは伸長も別に）' }, line: [55, 20, 145, 20] },
  'hip': { zh: '臀宽（半）', en: 'Hip (1/2)', ja: 'ヒップ', how: { zh: '腰头下 18cm（或裆上 7.5cm）平量', en: '18 cm below waist (or 7.5 cm above crotch), flat', ja: 'ウエストから18cm下（股上7.5cm上）を平置き' }, line: [50, 60, 150, 60] },
  'front-rise': { zh: '前裆', en: 'Front rise', ja: '股上（前）', how: { zh: '裆底十字缝量到前腰头上口', en: 'Crotch seam to top of front waistband', ja: '股の十字から前ウエスト上端まで' }, line: [100, 20, 100, 84] },
  'back-rise': { zh: '后裆', en: 'Back rise', ja: '股上（後ろ）', how: { zh: '裆底十字缝量到后腰头上口', en: 'Crotch seam to top of back waistband', ja: '股の十字から後ろウエスト上端まで' }, line: [104, 20, 104, 84] },
  'inseam': { zh: '内长（下裆）', en: 'Inseam', ja: '股下', how: { zh: '裆底沿内侧缝量到脚口', en: 'Crotch along inner leg seam to hem', ja: '股から内股縫い目に沿って裾まで' }, line: [96, 86, 78, 208] },
  'thigh': { zh: '横裆（半）', en: 'Thigh (1/2)', ja: 'ワタリ幅', how: { zh: '裆底下 2.5cm，垂直于裤中线量', en: '2.5 cm below crotch, perpendicular to leg', ja: '股下2.5cmで脚に直角に' }, line: [50, 92, 98, 92] },
  'knee': { zh: '膝宽（半）', en: 'Knee (1/2)', ja: 'ひざ幅', how: { zh: '裆底下 33cm 左右处平量', en: 'About 33 cm below crotch', ja: '股下約33cmの位置' }, line: [56, 150, 94, 150] },
  'leg-opening': { zh: '脚口宽（半）', en: 'Leg opening (1/2)', ja: '裾口幅', how: { zh: '脚口平铺，边到边', en: 'Hem laid flat, edge to edge', ja: '裾口を平置きで端から端' }, line: [60, 208, 94, 208] },
  'skirt-length': { zh: '裙长', en: 'Skirt length', ja: 'スカート丈', how: { zh: '后中腰头上口量到下摆', en: 'CB top of waistband to hem', ja: '後ろ中心ウエスト上端から裾まで' }, line: [100, 20, 100, 200] },
};

// 模板：[部位, 基码值, 每跳一码加多少, 公差 ±]
export const TEMPLATES = {
  tee: [['body-length', 68, 2, 1], ['chest-width', 52, 2, 1], ['shoulder', 46, 1.5, 1], ['sleeve-length', 20, 1, 0.5], ['sleeve-opening', 17, 0.5, 0.5], ['neck-width', 18, 0.5, 0.5], ['front-neck-drop', 9, 0.3, 0.5], ['hem-width', 51, 2, 1]],
  shirt: [['body-length', 74, 2, 1], ['chest-width', 56, 2.5, 1], ['shoulder', 47, 1.2, 1], ['sleeve-length', 62, 1, 1], ['sleeve-opening', 11.5, 0.5, 0.5], ['collar', 40, 1, 0.5], ['hem-width', 55, 2.5, 1]],
  pants: [['waist', 39, 2, 1], ['hip', 51, 2, 1], ['front-rise', 27, 0.6, 0.5], ['back-rise', 37, 0.8, 0.5], ['inseam', 76, 0, 1], ['thigh', 31, 1.2, 0.5], ['knee', 22, 0.6, 0.5], ['leg-opening', 19, 0.5, 0.5]],
  skirt: [['waist', 36, 2, 1], ['hip', 49, 2, 1], ['skirt-length', 60, 1, 1], ['hem-width', 55, 2, 1]],
};
export const DEFAULT_SIZES = ['S', 'M', 'L', 'XL'];

const r1 = x => Math.round(x * 10) / 10;

// 放码：基码在 sizes[base]，其它码 = 基码 ± 跳码 × 码差；over[i] 有值就用手改的
export function grade(row, sizes, base) {
  return sizes.map((_, i) => {
    const o = row.over && row.over[i];
    if (o !== undefined && o !== null && o !== '') return +o;
    return r1(+row.base + (i - base) * +row.step);
  });
}

// 量样衣：实测 vs 目标，|差| ≤ 公差 算合格（正好等于公差算合格）
export function judge(target, actual, tol) {
  if (actual === '' || actual === null || actual === undefined || isNaN(+actual)) return { diff: null, ok: null };
  const diff = r1(+actual - +target);
  return { diff, ok: Math.abs(diff) <= +tol + 1e-9 };
}

// BOM：每件用量 × (1 + 损耗%) × 单价
export function bomLine(b) {
  const q = (+b.use || 0) * (1 + (+b.waste || 0) / 100);
  return { qty: Math.round(q * 1000) / 1000, cost: Math.round(q * (+b.price || 0) * 100) / 100 };
}
export const bomTotal = list => Math.round(list.reduce((s, b) => s + bomLine(b).cost, 0) * 100) / 100;

// 中国号型：170/88A
const DROP = { m: { Y: '17–22', A: '12–16', B: '7–11', C: '2–6' }, f: { Y: '19–24', A: '14–18', B: '9–13', C: '4–8' } };
export function parseCN(s) {
  const m = String(s || '').trim().toUpperCase().match(/^(\d{3})\s*\/\s*(\d{2,3})\s*([YABC])?$/);
  if (!m) return null;
  return { height: +m[1], girth: +m[2], body: m[3] || '', dropM: m[3] ? DROP.m[m[3]] : '', dropF: m[3] ? DROP.f[m[3]] : '' };
}
// JIS 女装：9AR / 11AP / 13ABT …
const JH = { PP: { zh: '更矮', en: 'extra petite', ja: 'PP（より低い）' }, P: { zh: '偏矮', en: 'petite', ja: 'P（低い）' }, R: { zh: '普通身高', en: 'regular', ja: 'R（普通）' }, T: { zh: '偏高', en: 'tall', ja: 'T（高い）' } };
export function parseJIS(s) {
  const m = String(s || '').trim().toUpperCase().match(/^(\d{1,2})\s*(Y|A|AB|B)\s*(PP|P|R|T)$/);
  if (!m || +m[1] % 2 === 0) return null;
  return { no: +m[1], body: m[2], height: m[3], heightName: JH[m[3]] };
}
export const inch = cm => Math.round(cm / 2.54 * 10) / 10;

// 打样轮次是否逾期：有 due、没收到客户意见、today > due
export function overdue(r, today) {
  return !!(r.due && !r.reply && r.status !== 'approved' && today > r.due);
}

export function selfTest() {
  const bad = [];
  const eq = (name, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push({ name, got: a, want: b }); };
  const sz = ['S', 'M', 'L', 'XL'];
  eq('grade 基码 M', grade({ base: 52, step: 2 }, sz, 1), [50, 52, 54, 56]);
  eq('grade 小数', grade({ base: 9, step: 0.3 }, sz, 1), [8.7, 9, 9.3, 9.6]);
  eq('grade 手改', grade({ base: 52, step: 2, over: [null, null, 55, ''] }, sz, 1), [50, 52, 55, 56]);
  eq('grade 基码 S', grade({ base: 76, step: 0 }, sz, 0), [76, 76, 76, 76]);
  eq('judge 等于公差算合格', judge(68, 69, 1), { diff: 1, ok: true });
  eq('judge 超 0.1 不合格', judge(68, 69.1, 1), { diff: 1.1, ok: false });
  eq('judge 负向', judge(52, 50.9, 1), { diff: -1.1, ok: false });
  eq('judge 空', judge(52, '', 1), { diff: null, ok: null });
  eq('bom 损耗', bomLine({ use: 1.2, waste: 5, price: 30 }), { qty: 1.26, cost: 37.8 });
  eq('bom 合计', bomTotal([{ use: 1.2, waste: 5, price: 30 }, { use: 6, waste: 0, price: 0.15 }]), 38.7);
  eq('号型', parseCN('170/88A'), { height: 170, girth: 88, body: 'A', dropM: '12–16', dropF: '14–18' });
  eq('号型 错', parseCN('17/88A'), null);
  eq('JIS', parseJIS('9ar')?.height, 'R');
  eq('JIS 偶数不行', parseJIS('10AR'), null);
  eq('英寸', inch(76.2), 30);
  eq('逾期 第二天', overdue({ due: '2026-12-22' }, '2026-12-23'), true);
  eq('逾期 当天不算', overdue({ due: '2026-12-23' }, '2026-12-23'), false);
  eq('逾期 已回复', overdue({ due: '2026-12-01', reply: 'ok' }, '2026-12-23'), false);
  for (const [k, rows] of Object.entries(TEMPLATES)) for (const [p] of rows) if (!POM[p]) bad.push({ name: 'template ' + k, missing: p });
  return bad;
}
