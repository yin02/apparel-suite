// ISO 2859-1（= ANSI/ASQ Z1.4、JIS Z 9015-1）一次抽样、正常检验。表 1（样本量字码）+ 表 2-A（正常检验一次抽样方案）。
// 表 2-A 的规律：字码序号 i（A=0…R=15）+ AQL 列序号 j（0.010=0…10=15）= s，s 决定格子里是什么：
//   s<14 ↓ · 14 → 0/1 · 15 ↑ · 16 ↓ · 17 → 1/2 · 18 → 2/3 · 19 → 3/4 · 20 → 5/6 · 21 → 7/8 · 22 → 10/11 · 23 → 14/15 · 24 → 21/22 · ≥25 ↑
// 箭头：沿箭头方向用第一个方案（样本量跟着那一行变）；样本量 ≥ 批量时全检。

export const LETTERS = 'ABCDEFGHJKLMNPQR'.split('');
export const SIZES = [2, 3, 5, 8, 13, 20, 32, 50, 80, 125, 200, 315, 500, 800, 1250, 2000];
export const AQLS = ['0.010', '0.015', '0.025', '0.040', '0.065', '0.10', '0.15', '0.25', '0.40', '0.65', '1.0', '1.5', '2.5', '4.0', '6.5', '10'];
export const AQL_CHOICES = ['0.065', '0.10', '0.15', '0.25', '0.40', '0.65', '1.0', '1.5', '2.5', '4.0', '6.5'];
export const LEVELS = ['S-1', 'S-2', 'S-3', 'S-4', 'I', 'II', 'III'];

// 表 1：批量范围上限 → 七个检验水平的字码
const T1 = [
  [8, 'AAAAAAB'], [15, 'AAAAABC'], [25, 'AABBBCD'], [50, 'ABBCCDE'], [90, 'BBCCCEF'], [150, 'BBCDDFG'],
  [280, 'BCDEEGH'], [500, 'BCDEFHJ'], [1200, 'CCEFGJK'], [3200, 'CDEGHKL'], [10000, 'CDFGJLM'],
  [35000, 'CDFHKMN'], [150000, 'DEGJLNP'], [500000, 'DEGJMPQ'], [Infinity, 'DEHKNQR'],
];
const PLAN = { 14: [0, 1], 17: [1, 2], 18: [2, 3], 19: [3, 4], 20: [5, 6], 21: [7, 8], 22: [10, 11], 23: [14, 15], 24: [21, 22] };

export function codeLetter(lot, level) {
  const col = LEVELS.indexOf(level);
  if (!(lot >= 2) || col < 0) return null;
  return T1.find(([hi]) => lot <= hi)[1][col];
}

// 返回 {letter, n, ac, re, moved, full}；moved = 沿箭头换了字码
export function plan(lot, level, aql) {
  const L0 = codeLetter(lot, level);
  if (!L0) return null;
  const j = AQLS.indexOf(aql);
  if (j < 0) return null;
  let i = LETTERS.indexOf(L0);
  for (let guard = 0; guard < 20; guard++) {
    const s = i + j;
    if (PLAN[s]) break;
    if (s < 14 || s === 16) i++;
    else i--;
    if (i < 0 || i >= LETTERS.length) return null;
  }
  const [ac, re] = PLAN[i + j];
  const n = SIZES[i];
  return { letter0: L0, letter: LETTERS[i], n: Math.min(n, lot), ac, re, moved: LETTERS[i] !== L0, full: n >= lot };
}

// 致命缺陷常见做法：零容忍（抽同样多件，发现 1 件就判退）
export function zeroPlan(lot, level) {
  const L0 = codeLetter(lot, level);
  if (!L0) return null;
  const n = SIZES[LETTERS.indexOf(L0)];
  return { letter0: L0, letter: L0, n: Math.min(n, lot), ac: 0, re: 1, moved: false, full: n >= lot, zero: true };
}

// 自检：几组公开表格里人人都背得出的格子
export function selfTest() {
  const cases = [
    [1000, 'II', '2.5', 'J', 80, 5], [1000, 'II', '4.0', 'J', 80, 7], [3000, 'II', '2.5', 'K', 125, 7],
    [3000, 'II', '4.0', 'K', 125, 10], [5000, 'II', '1.5', 'L', 200, 7], [500, 'II', '2.5', 'H', 50, 3],
    [10, 'II', '2.5', 'C', 5, 0], [100, 'II', '0.65', 'F', 20, 0], [20000, 'II', '2.5', 'M', 315, 14], [3000, 'II', '0.65', 'K', 125, 2],
  ];
  return cases.filter(([lot, lv, a, L, n, ac]) => { const p = plan(lot, lv, a); return !(p && p.n === n && p.ac === ac && (p.letter0 === L || p.moved)); });
}
