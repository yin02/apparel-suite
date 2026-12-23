// 14 验货质检：AQL 抽样计算 / 疵点图鉴 / 日本检针检品 / 验货报告（中日双语，打印存 PDF）
import { plan, zeroPlan, codeLetter, LEVELS, AQL_CHOICES, selfTest } from './aql.js';

const CATS = [
  ['fabric', { zh: '面料', en: 'Fabric', ja: '生地' }], ['sewing', { zh: '缝制', en: 'Sewing', ja: '縫製' }],
  ['measure', { zh: '尺寸', en: 'Measurement', ja: '寸法' }], ['finish', { zh: '整烫后整', en: 'Finishing', ja: '仕上げ' }],
  ['trim', { zh: '辅料', en: 'Trims', ja: '付属' }], ['label', { zh: '标签包装', en: 'Labels & packing', ja: '表示・梱包' }],
  ['safety', { zh: '安全', en: 'Safety', ja: '安全' }],
];
const CLS = ['critical', 'major', 'minor'];
const LV = { critical: { zh: '致命', en: 'Critical', ja: '致命' }, major: { zh: '主要', en: 'Major', ja: '重欠点' }, minor: { zh: '次要', en: 'Minor', ja: '軽欠点' } };
const LV_JA = { critical: '致命欠点', major: '重欠点', minor: '軽欠点' };
const L = {
  calc: { zh: '抽样计算', en: 'AQL calculator', ja: 'AQL計算' }, defects: { zh: '疵点图鉴', en: 'Defect library', ja: '欠点図鑑' },
  japan: { zh: '日本检针检品', en: 'Japan: needle & inspection', ja: '日本向け検針・検品' }, report: { zh: '验货报告', en: 'Inspection report', ja: '検品レポート' },
  calcHelp: { zh: '按 ISO 2859-1 正常检验一次抽样：填批量、选检验水平和三类缺陷的 AQL，得出抽几件、几件以内算合格。\n再填实际抽到的疵点数，直接出判定。设置会记住，「开验货报告」会带过去。', en: 'ISO 2859-1 single sampling, normal inspection. Enter lot size, level and AQLs to get sample size and accept/reject numbers.', ja: 'ISO 2859-1（JIS Z 9015-1）なみ検査・1回抜取。ロット数・検査水準・AQLから抜取数と合否判定数を出します。' },
  defHelp: { zh: '按类别、严重度筛，或直接搜中英日叫法。点卡片看怎么查、什么原因、怎么返修、出在流水线哪一步。', en: 'Filter by category or severity, or search in any language.', ja: 'カテゴリ・重さで絞り込み、または中英日で検索。' },
  jpHelp: { zh: '对日 OEM 最要命的一章：检针机灵敏度、断针管理、检针证明、全数检品和日本客户的包装习惯。', en: 'Needle detection, broken-needle control and inspection habits of Japanese buyers.', ja: '検針機の感度、折れ針管理、検針証明、全数検品、梱包の慣習。' },
  repHelp: { zh: '边验边填：抽样方案从「抽样计算」带过来，疵点从图鉴里选。存在这台设备上；「打印 / 存 PDF」出中日双语报告。', en: 'Fill as you inspect; print a Chinese–Japanese report.', ja: '検品しながら入力。中日二言語レポートを印刷/PDF保存。' },
  lot: { zh: '批量（件）', en: 'Lot size (pcs)', ja: 'ロット数（枚）' }, level: { zh: '检验水平', en: 'Inspection level', ja: '検査水準' },
  aqlOf: { zh: '{c} 的 AQL', en: 'AQL for {c}', ja: '{c}のAQL' }, zero: { zh: '0（零容忍）', en: '0 (zero tolerance)', ja: '0（ゼロ許容）' },
  letter: { zh: '样本量字码', en: 'Code letter', ja: 'サンプル文字' }, sample: { zh: '抽检数', en: 'Sample size', ja: '抜取数' },
  ac: { zh: '≤ 这个数合格', en: 'Accept ≤', ja: '合格判定数' }, re: { zh: '≥ 这个数判退', en: 'Reject ≥', ja: '不合格判定数' },
  found: { zh: '实际发现', en: 'Found', ja: '発見数' }, pass: { zh: '合格', en: 'PASS', ja: '合格' }, fail: { zh: '不合格', en: 'FAIL', ja: '不合格' },
  verdict: { zh: '判定', en: 'Result', ja: '判定' }, full: { zh: '样本量 ≥ 批量 → 全检', en: 'Sample ≥ lot → 100% inspection', ja: '抜取数 ≥ ロット → 全数検査' },
  moved: { zh: '表里这格是箭头，按规则改用字码 {a} 的方案（抽 {n} 件）', en: 'Arrow in table → use plan of letter {a} (n={n})', ja: '表が矢印のため文字 {a} の方式（{n}枚）を使用' },
  zeroNote: { zh: '致命缺陷（断针、童装抽绳等）常见做法是零容忍：抽到 1 件就整批判退，且要查明原因', en: 'Critical defects are usually zero-tolerance', ja: '致命欠点は通常ゼロ許容（1点でロット不合格）' },
  common: { zh: '常见设定', en: 'Common presets', ja: 'よくある設定' }, toReport: { zh: '用这个开验货报告 →', en: 'Start a report with this →', ja: 'この設定でレポート作成 →' },
  levelTip: { zh: '一般验货用 II；要求严用 III；破坏性测试或贵重小批量用特殊水平 S-1~S-4', en: 'II is standard; III stricter; S-levels for destructive tests', ja: '通常はII、厳しくはIII、破壊試験等は特別水準S-1〜S-4' },
  table: { zh: '对照表：这个批量在各 AQL 下', en: 'At this lot size, by AQL', ja: 'このロット数でのAQL別' },
  aqlTerm: { zh: 'AQL 是允许的最差平均不良水平（每百件不良数），不是「允许 2.5% 次品」的保证', en: 'AQL = worst tolerable process average, not a guarantee', ja: 'AQLは合格品質限界（工程平均の許容上限）で、不良率の保証ではない' },
  search: { zh: '搜疵点：跳针 / skip / 目飛び', en: 'Search: skipped stitch…', ja: '検索：目飛び…' }, all: { zh: '全部', en: 'All', ja: 'すべて' },
  look: { zh: '长什么样', en: 'Looks like', ja: '見た目' }, check: { zh: '怎么查', en: 'How to check', ja: '検査方法' },
  cause: { zh: '原因', en: 'Cause', ja: '原因' }, fix: { zh: '返修 / 处理', en: 'Repair / handling', ja: '修正・処置' },
  jpview: { zh: '日本客户怎么看', en: 'Japanese buyers', ja: '日本の顧客の見方' }, node: { zh: '出在哪一步', en: 'Where it starts', ja: '発生工程' },
  talk: { zh: '会这样说到它', en: 'How it comes up', ja: '会話例' }, sources: { zh: '出处', en: 'Sources', ja: '出典' },
  checked: { zh: '核对日期', en: 'Checked', ja: '確認日' }, unverified: { zh: '还没核实到可靠出处：', en: 'Not yet verified: ', ja: '未確認：' },
  back: { zh: '← 返回图鉴', en: '← Back', ja: '← 戻る' }, levelNote: { zh: '升降级', en: 'When it changes class', ja: '格付けの変動' },
  nItems: { zh: '{n} 种', en: '{n}', ja: '{n}種' }, empty: { zh: '数据还在写，稍后刷新', en: 'Data is still being written', ja: 'データ作成中' },
  terms: { zh: '术语', en: 'Terms', ja: '用語' }, where: { zh: '用在哪', en: 'Where', ja: '使う場面' }, when: { zh: '什么时候', en: 'When', ja: 'タイミング' },
  who_buyer: { zh: '客户', en: 'Buyer', ja: 'バイヤー' }, who_factory: { zh: '工厂', en: 'Factory', ja: '工場' }, who_inspector: { zh: '验货员', en: 'Inspector', ja: '検品員' },
  r_basic: { zh: '订单信息', en: 'Order', ja: '注文情報' }, r_plan: { zh: '抽样方案', en: 'Sampling plan', ja: '抜取方式' }, r_def: { zh: '发现的疵点', en: 'Defects found', ja: '発見欠点' },
  r_checks: { zh: '必查项', en: 'Checklist', ja: '必須確認' }, r_notes: { zh: '备注', en: 'Notes', ja: '備考' },
  addDef: { zh: '+ 从图鉴加疵点', en: '+ Add defect', ja: '+ 欠点を追加' }, print: { zh: '打印 / 存 PDF（中日双语）', en: 'Print / PDF (zh + ja)', ja: '印刷・PDF（中日）' },
  newRep: { zh: '新报告（清空）', en: 'New (clear)', ja: '新規（クリア）' }, sure: { zh: '再点一次确认清空', en: 'Click again to clear', ja: 'もう一度押すとクリア' },
  pick: { zh: '选一个疵点…', en: 'Pick a defect…', ja: '欠点を選択…' }, cnt: { zh: '件数', en: 'Qty', ja: '数' },
  noDef: { zh: '还没加疵点。没发现就空着，判定会是合格。', en: 'No defects added.', ja: '欠点なし' },
  selftest: { zh: '计算器自检没通过，先别用：', en: 'Self-test failed: ', ja: '自己テスト失敗：' },
  needDate: { zh: '日期', en: 'Date', ja: '日付' },
};
const UV = { talk: { zh: '对话里的数字（举例）', en: 'numbers in dialogue (examples)', ja: '会話中の数値（例）' }, 'name.ja': { zh: '日文叫法', en: 'Japanese name', ja: '日本語名' }, level: { zh: '严重度分级', en: 'severity class', ja: '欠点区分' }, level_note: { zh: '升降级', en: 'class changes', ja: '格付けの変動' }, japan: { zh: '日本客户怎么看', en: 'Japan view', ja: '日本の見方' }, fix: { zh: '返修', en: 'repair', ja: '修正' }, cause: { zh: '原因', en: 'cause', ja: '原因' }, check: { zh: '怎么查', en: 'how to check', ja: '検査方法' }, look: { zh: '长什么样', en: 'look', ja: '見た目' }, name: { zh: '叫法', en: 'names', ja: '名称' }, node: { zh: '出在哪一步', en: 'origin step', ja: '発生工程' } };
const RF = [ // 报告字段：[key, 中, 日]
  ['buyer', '客户', '得意先'], ['po', '订单号', '発注番号'], ['style', '款号', '品番'], ['item', '品名', '品名'],
  ['factory', '工厂', '工場'], ['inspector', '验货员', '検品担当'], ['date', '验货日期', '検品日'], ['colors', '颜色 / 尺码', 'カラー・サイズ'],
];
const RC = [ // 必查项：[key, 中, 日]
  ['needle', '检针全数通过（检针机校验记录齐）', '検針全数合格（感度チェック記録あり）'],
  ['broken', '断针记录完整、无缺失碎片', '折れ針台帳記入済・破片欠落なし'],
  ['measure', '尺寸抽量在公差内', '寸法抜取測定が許容差内'],
  ['label', '洗标 / 品质表示 / 产地标正确', '洗濯表示・品質表示・原産国表示が正しい'],
  ['color', '对色（与确认样 / 色卡一致）', '色合わせ（承認サンプル・色見本と一致）'],
  ['qty', '数量与配比（色码）对得上', '数量・アソートが一致'],
  ['carton', '纸箱唛头、箱数、毛净重正确', 'ケースマーク・箱数・重量が正しい'],
  ['pack', '个装袋、折法、吊牌位置符合要求', '個装袋・たたみ方・下げ札位置が指示通り'],
];

const PICS = {
  base: '<rect x="4" y="4" width="112" height="72" rx="6" fill="#f4efe6" stroke="#d9cfbd"/><path d="M4 22h112M4 40h112M4 58h112" stroke="#e7dccb" stroke-width="1"/>',
  hole: '<ellipse cx="60" cy="40" rx="11" ry="8" fill="#1d2330"/><path d="M47 34l-5-3M73 46l6 3M58 30l-1-6M64 50l1 6" stroke="#8a6d3b" stroke-width="1.5"/>',
  stain: '<path d="M44 34c6-10 22-8 26 0s10 14 0 18-24 6-28-2 0-12 2-16z" fill="#b08a52" opacity=".55"/><circle cx="78" cy="30" r="3" fill="#b08a52" opacity=".5"/>',
  shade: '<rect x="4" y="4" width="56" height="72" rx="6" fill="#7aa0d6"/><rect x="60" y="4" width="56" height="72" fill="#5f88c4"/><path d="M60 4v72" stroke="#fff" stroke-dasharray="4 3"/>',
  yarn: '<path d="M4 40h112" stroke="#d9cfbd" stroke-width="2"/><path d="M40 40h34" stroke="#8a6d3b" stroke-width="6" stroke-linecap="round"/>',
  streak: '<rect x="4" y="34" width="112" height="9" fill="#c9b796"/>',
  'seam-skip': '<path d="M14 40h14M34 40h14M74 40h14M94 40h14" stroke="#2f6fed" stroke-width="3"/><path d="M52 34l18 12M70 34l-18 12" stroke="#d64545" stroke-width="2"/>',
  'seam-open': '<path d="M14 40h30M76 40h30" stroke="#2f6fed" stroke-width="3" stroke-dasharray="6 4"/><path d="M44 40q16-16 32 0q-16 16-32 0z" fill="#fff" stroke="#8a6d3b"/>',
  'seam-pucker': '<path d="M10 40q6-8 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0 12 0" fill="none" stroke="#2f6fed" stroke-width="3"/><path d="M16 26l4 6M40 26l4 6M64 26l4 6M88 26l4 6" stroke="#8a6d3b"/>',
  'seam-wavy': '<path d="M10 30q25 4 50 14t50 6" fill="none" stroke="#2f6fed" stroke-width="3" stroke-dasharray="6 4"/><path d="M10 40h100" stroke="#9aa1b2" stroke-dasharray="2 3"/>',
  thread: '<path d="M10 40h100" stroke="#2f6fed" stroke-width="3" stroke-dasharray="6 4"/><path d="M60 40q6 14-4 22t4 10" fill="none" stroke="#1d2330" stroke-width="1.5"/>',
  stripe: '<g stroke="#2f6fed" stroke-width="4"><path d="M8 14h50M8 30h50M8 46h50M8 62h50"/><path d="M62 20h50M62 36h50M62 52h50M62 68h50"/></g><path d="M60 4v72" stroke="#1d2330" stroke-width="2"/>',
  measure: '<rect x="20" y="30" width="80" height="20" fill="#f2c94c" stroke="#b08a00"/><path d="M28 30v8M36 30v5M44 30v8M52 30v5M60 30v8M68 30v5M76 30v8M84 30v5M92 30v8" stroke="#6b5600"/><text x="60" y="66" font-size="11" text-anchor="middle" fill="#d64545">±?</text>',
  press: '<path d="M30 20l60 40" stroke="#e8e1d2" stroke-width="10"/><path d="M38 52h40l8-14H46z" fill="#8a8f9c"/><path d="M46 38c-4-8 4-14 10-12" stroke="#d64545" fill="none"/>',
  button: '<circle cx="60" cy="40" r="17" fill="#e9e4da" stroke="#8a6d3b" stroke-width="2"/><circle cx="54" cy="34" r="2.5" fill="#8a6d3b"/><circle cx="66" cy="34" r="2.5" fill="#8a6d3b"/><circle cx="54" cy="46" r="2.5" fill="#8a6d3b"/><path d="M66 46l12 14" stroke="#d64545" stroke-width="2"/>',
  zipper: '<rect x="54" y="6" width="12" height="68" fill="#9aa1b2"/><path d="M54 12h12M54 18h12M54 24h12M54 30h12M54 36h12M54 42h12" stroke="#5c6272" stroke-width="2"/><rect x="50" y="44" width="20" height="14" rx="3" fill="#5c6272"/>',
  metal: '<path d="M30 52l60-24" stroke="#5c6272" stroke-width="3" stroke-linecap="round"/><circle cx="92" cy="27" r="3" fill="none" stroke="#5c6272" stroke-width="2"/><path d="M60 14v10M60 56v10M40 40h-10M90 52h10" stroke="#d64545" stroke-width="2"/>',
  label: '<rect x="36" y="14" width="48" height="52" rx="3" fill="#fff" stroke="#9aa1b2"/><path d="M44 26h32M44 34h24M44 42h28M44 50h18" stroke="#9aa1b2" stroke-width="2"/><path d="M70 46l12 12M82 46l-12 12" stroke="#d64545" stroke-width="2.5"/>',
  print: '<path d="M36 22h48l-6 36H42z" fill="#d6577a" opacity=".85"/><path d="M42 30l40 8M44 44l12-8" stroke="#fff" stroke-width="3"/>',
  pack: '<path d="M24 30l36-14 36 14v32l-36 14-36-14z" fill="#d9b98a" stroke="#8a6d3b"/><path d="M24 30l36 14 36-14M60 44v32" stroke="#8a6d3b"/><text x="40" y="58" font-size="9" fill="#5c4524">MARK</text>',
  odor: '<path d="M44 58c-6-10 6-14 0-24M60 58c-6-10 6-14 0-24M76 58c-6-10 6-14 0-24" fill="none" stroke="#6b8f3a" stroke-width="2.5"/><circle cx="40" cy="26" r="3" fill="#6b8f3a" opacity=".5"/><circle cx="82" cy="22" r="4" fill="#6b8f3a" opacity=".4"/>',
  child: '<path d="M40 22q20-14 40 0l10 14-8 6v28H38V42l-8-6z" fill="#7aa0d6"/><path d="M52 30q-4 22-2 38M68 30q4 22 2 38" stroke="#d64545" stroke-width="2" fill="none"/>',
};
const pic = (k, cls = '') => `<svg class="q-pic ${cls}" viewBox="0 0 120 80" aria-hidden="true">${PICS.base}${PICS[k] || ''}</svg>`;

let DATA = null;
async function load() {
  if (DATA) return DATA;
  const get = f => fetch(`data/14/${f}`).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const [a, b, j] = await Promise.all([get('defects-a.json'), get('defects-b.json'), get('japan.json')]);
  DATA = { defects: [...(a || []), ...(b || [])].filter(d => d && d.id), japan: j || { sections: [], terms: [] } };
  return DATA;
}
function ensureCss() {
  if (document.getElementById('css-14')) return;
  const l = document.createElement('link');
  l.id = 'css-14'; l.rel = 'stylesheet'; l.href = 'apps/14-qc-aql/app.css';
  document.head.appendChild(l);
}
const NODE_NAMES = {}; // 03 节点名，懒加载
async function nodeNames() {
  if (Object.keys(NODE_NAMES).length) return NODE_NAMES;
  for (const p of ['part1', 'part2']) {
    const arr = await fetch(`data/03/${p}.json`).then(r => (r.ok ? r.json() : [])).catch(() => []);
    for (const d of arr) NODE_NAMES[d.id] = d.name;
  }
  return NODE_NAMES;
}

const DEF_CALC = { lot: 3000, level: 'II', aql: { critical: '0', major: '2.5', minor: '4.0' }, found: { critical: 0, major: 0, minor: 0 } };
const PRESETS = [
  [{ zh: '对日常见', en: 'Japan typical', ja: '日本向け一般' }, { critical: '0', major: '1.5', minor: '4.0' }],
  [{ zh: '欧美常见', en: 'EU/US typical', ja: '欧米一般' }, { critical: '0', major: '2.5', minor: '4.0' }],
  [{ zh: '高端严格', en: 'Premium strict', ja: '高級・厳しめ' }, { critical: '0', major: '1.0', minor: '2.5' }],
];
const planFor = (c, cls) => (c.aql[cls] === '0' ? zeroPlan(c.lot, c.level) : plan(c.lot, c.level, c.aql[cls]));

export default {
  async render(el, ctx) {
    const { t, tm, say, esc, store } = ctx;
    ensureCss();
    const T = (k, o) => { let s = t(L[k]) || k; for (const [a, b] of Object.entries(o || {})) s = s.replace('{' + a + '}', b); return s; };
    const data = await load();
    const sub = ctx.sub || '';
    const mode = sub.startsWith('d/') ? 'detail' : ['defects', 'japan', 'report'].includes(sub) ? sub : 'calc';
    const tabMode = mode === 'detail' ? 'defects' : mode;
    const tabs = `<div class="q-tabs">${['calc', 'defects', 'japan', 'report'].map(m => `<a class="chip ${tabMode === m ? 'on' : ''}" href="#/14${m === 'calc' ? '' : '/' + m}">${esc(T(m))}</a>`).join('')}</div>`;
    const lvTag = l => `<span class="q-lv q-${l}">${esc(t(LV[l]))}</span>`;
    const byId = Object.fromEntries(data.defects.map(d => [d.id, d]));
    const calc = Object.assign({}, DEF_CALC, store.get('14-calc', {}));
    calc.aql = Object.assign({}, DEF_CALC.aql, calc.aql); calc.found = Object.assign({}, DEF_CALC.found, calc.found);

    /* ---------- 抽样计算 ---------- */
    if (mode === 'calc') {
      ctx.setHelp(T('calcHelp'));
      const bad = selfTest();
      const opt = (v, cur, label) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${esc(label ?? v)}</option>`;
      el.innerHTML = `${tabs}
        ${bad.length ? `<p class="warnline">${esc(T('selftest'))}${esc(JSON.stringify(bad))}</p>` : ''}
        <div class="q-calc">
          <section class="card q-in">
            <label>${esc(T('lot'))}<input type="number" min="2" step="1" inputmode="numeric" data-k="lot" value="${calc.lot}"></label>
            <label>${esc(T('level'))} <span class="help" tabindex="0" data-tip="${esc(T('levelTip'))}">?</span>
              <select data-k="level">${LEVELS.map(v => opt(v, calc.level)).join('')}</select></label>
            ${CLS.map(c => `<label>${esc(T('aqlOf', { c: t(LV[c]) }))}
              <select data-aql="${c}">${(c === 'critical' ? [opt('0', calc.aql[c], T('zero'))] : []).concat(AQL_CHOICES.map(v => opt(v, calc.aql[c]))).join('')}</select></label>`).join('')}
            <div class="q-presets"><span class="muted">${esc(T('common'))}</span>${PRESETS.map(([n, a], i) => `<button class="chip" data-preset="${i}">${esc(t(n))} <small>${a.major}/${a.minor}</small></button>`).join('')}</div>
            <p class="muted q-note">${esc(T('aqlTerm'))}</p>
          </section>
          <section class="q-out"></section>
        </div>
        <section class="card q-tbl"></section>`;
      const draw = () => {
        store.set('14-calc', calc);
        const out = el.querySelector('.q-out');
        const L0 = codeLetter(calc.lot, calc.level);
        if (!L0) { out.innerHTML = ''; el.querySelector('.q-tbl').innerHTML = ''; return; }
        let allPass = true;
        out.innerHTML = `<div class="card q-head"><span class="muted">${esc(T('letter'))}</span><b class="q-big">${L0}</b></div>` + CLS.map(c => {
          const p = planFor(calc, c);
          if (!p) return '';
          const f = +calc.found[c] || 0, ok = f <= p.ac;
          allPass = allPass && ok;
          return `<div class="card q-res q-r-${c}">
            <div class="row">${lvTag(c)}<span class="muted">AQL ${calc.aql[c] === '0' ? '0' : calc.aql[c]}</span></div>
            <div class="q-nums"><div><small>${esc(T('sample'))}</small><b>${p.n}</b></div><div><small>${esc(T('ac'))}</small><b class="ok">${p.ac}</b></div><div><small>${esc(T('re'))}</small><b class="bad">${p.re}</b></div>
              <div><small>${esc(T('found'))}</small><input type="number" min="0" inputmode="numeric" data-found="${c}" value="${f}"></div></div>
            <div class="q-v ${ok ? 'pass' : 'fail'}">${esc(T('verdict'))}：${esc(T(ok ? 'pass' : 'fail'))}</div>
            ${p.full ? `<p class="muted q-note">${esc(T('full'))}</p>` : p.moved ? `<p class="muted q-note">${esc(T('moved', { a: p.letter, n: p.n }))}</p>` : ''}
            ${p.zero ? `<p class="muted q-note">${esc(T('zeroNote'))}</p>` : ''}</div>`;
        }).join('') + `<div class="q-final ${allPass ? 'pass' : 'fail'}">${esc(T(allPass ? 'pass' : 'fail'))}</div>
          <a class="chip on q-go" href="#/14/report">${esc(T('toReport'))}</a>`;
        const aqls = ['0.65', '1.0', '1.5', '2.5', '4.0', '6.5'];
        el.querySelector('.q-tbl').innerHTML = `<h4>${esc(T('table'))}（${calc.lot} · ${calc.level}）</h4><div class="q-scroll"><table><thead><tr><th>AQL</th>${aqls.map(a => `<th>${a}</th>`).join('')}</tr></thead><tbody>
          <tr><th>${esc(T('sample'))}</th>${aqls.map(a => `<td>${plan(calc.lot, calc.level, a).n}</td>`).join('')}</tr>
          <tr><th>Ac / Re</th>${aqls.map(a => { const p = plan(calc.lot, calc.level, a); return `<td>${p.ac} / ${p.re}</td>`; }).join('')}</tr></tbody></table></div>
          <p class="muted q-note">ISO 2859-1:1999 / ANSI/ASQ Z1.4 / JIS Z 9015-1 · ${esc(T('checked'))} 2026-12-22 · <a href="https://www.iso.org/standard/1141.html" target="_blank" rel="noopener">iso.org</a></p>`;
        out.querySelectorAll('[data-found]').forEach(inp => inp.addEventListener('change', () => { calc.found[inp.dataset.found] = Math.max(0, +inp.value || 0); draw(); }));
      };
      el.querySelector('[data-k="lot"]').addEventListener('input', e => { const v = Math.floor(+e.target.value); if (v >= 2) { calc.lot = v; draw(); } });
      el.querySelector('[data-k="level"]').addEventListener('change', e => { calc.level = e.target.value; draw(); });
      el.querySelectorAll('[data-aql]').forEach(s => s.addEventListener('change', () => { calc.aql[s.dataset.aql] = s.value; draw(); }));
      el.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
        Object.assign(calc.aql, PRESETS[+b.dataset.preset][1]);
        el.querySelectorAll('[data-aql]').forEach(s => (s.value = calc.aql[s.dataset.aql]));
        draw();
      }));
      draw();
      return;
    }

    /* ---------- 疵点图鉴 ---------- */
    if (mode === 'defects') {
      ctx.setHelp(T('defHelp'));
      if (!data.defects.length) { el.innerHTML = `${tabs}<div class="card" style="padding:20px">${esc(T('empty'))}</div>`; return; }
      const f = store.get('14-filter', { cat: '', lv: '', q: '' });
      el.innerHTML = `${tabs}<input class="q-q" type="search" placeholder="${esc(T('search'))}" value="${esc(f.q)}">
        <div class="row q-chips" data-g="cat"><button class="chip" data-v="">${esc(T('all'))} ${data.defects.length}</button>${CATS.map(([k, n]) => { const c = data.defects.filter(d => d.cat === k).length; return c ? `<button class="chip" data-v="${k}">${esc(t(n))} ${c}</button>` : ''; }).join('')}</div>
        <div class="row q-chips" data-g="lv"><button class="chip" data-v="">${esc(T('all'))}</button>${CLS.map(l => `<button class="chip" data-v="${l}">${esc(t(LV[l]))}</button>`).join('')}</div>
        <div class="q-grid"></div>`;
      const draw = () => {
        store.set('14-filter', f);
        el.querySelectorAll('.q-chips').forEach(g => g.querySelectorAll('.chip').forEach(b => b.classList.toggle('on', b.dataset.v === f[g.dataset.g])));
        const ws = f.q.toLowerCase().split(/\s+/).filter(Boolean);
        const rows = data.defects.filter(d => (!f.cat || d.cat === f.cat) && (!f.lv || d.level === f.lv) &&
          ws.every(w => [...Object.values(d.name || {}), d.read?.ja || '', ...(d.keys || [])].join(' ').toLowerCase().includes(w)));
        el.querySelector('.q-grid').innerHTML = rows.map(d => `<a class="card q-dc" href="#/14/d/${esc(d.id)}">${pic(d.pic)}
          <div class="q-dt"><div class="row">${lvTag(d.level)}<b>${esc(t(d.name))}</b></div>
          <div class="muted q-sub">${esc(d.name.ja)} · ${esc(d.name.en)}</div></div></a>`).join('') || `<p class="muted">—</p>`;
      };
      el.querySelector('.q-q').addEventListener('input', e => { f.q = e.target.value; draw(); });
      el.querySelectorAll('.q-chips').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; f[g.dataset.g] = b.dataset.v; draw(); }));
      draw();
      return;
    }

    /* ---------- 疵点详情 ---------- */
    if (mode === 'detail') {
      ctx.setHelp(T('defHelp'));
      const d = byId[sub.slice(2)];
      if (!d) { location.hash = '#/14/defects'; return; }
      const nn = await nodeNames();
      const sec = (k, body, cls = '') => (body ? `<section class="card q-sec ${cls}"><h4>${esc(T(k))}</h4>${body}</section>` : '');
      const talk = (d.talk || []).map(x => `<div class="q-talk"><div class="muted q-scene">${esc(t(x.scene))} · ${esc(T('who_' + (x.who || 'buyer')))}</div>
        <div class="q-line"><b>EN</b>${esc(x.en || '')}${say('en', x.en)}</div><div class="q-line"><b>日</b>${esc(x.ja || '')}${say('ja', x.ja)}</div><div class="q-line muted"><b>中</b>${esc(x.zh || '')}</div></div>`).join('');
      const catName = (CATS.find(c => c[0] === d.cat) || [, {}])[1];
      el.innerHTML = `${tabs}<a class="q-back" href="#/14/defects">${esc(T('back'))}</a>
        <div class="card q-dhead">${pic(d.pic, 'big')}<div>
          <div class="row">${lvTag(d.level)}<span class="muted">${esc(t(catName))}</span></div>
          <h2>${esc(d.name.zh)}</h2>
          <div class="q-line"><b>EN</b>${esc(d.name.en)}${say('en', d.name.en)}</div>
          <div class="q-line"><b>日</b>${esc(d.name.ja)} <span class="muted">${esc(d.read?.ja || '')}</span>${say('ja', d.name.ja)}</div>
          <p>${tm(d.look)}</p></div></div>
        <div class="q-cols">
          ${sec('check', `<p>${tm(d.check)}</p>`, 'q-star')}
          ${sec('cause', `<p>${tm(d.cause)}</p>`)}
          ${sec('fix', `<p>${tm(d.fix)}</p>`)}
          ${d.level_note ? sec('levelNote', `<p>${tm(d.level_note)}</p>`) : ''}
          ${d.japan ? sec('jpview', `<p>${tm(d.japan)}</p>`, 'q-jp') : ''}
          ${sec('node', d.node ? `<a href="#/03/${esc(d.node)}">03 · ${esc(t(nn[d.node] || { zh: d.node }))} →</a>` : '')}
          ${sec('talk', talk)}
          ${sec('sources', `<ul class="q-src">${(d.sources || []).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a></li>`).join('')}</ul>` +
            (d.unverified?.length ? `<p class="warnline">${esc(T('unverified'))}${d.unverified.map(k => esc(UV[k] ? t(UV[k]) : k)).join('、')}</p>` : '') + `<p class="muted">${esc(T('checked'))} ${esc(d.checked || '')}</p>`)}
        </div>`;
      window.scrollTo(0, 0);
      return;
    }

    /* ---------- 日本检针检品 ---------- */
    if (mode === 'japan') {
      ctx.setHelp(T('jpHelp'));
      const J = data.japan;
      if (!J.sections?.length) { el.innerHTML = `${tabs}<div class="card" style="padding:20px">${esc(T('empty'))}</div>`; return; }
      el.innerHTML = `${tabs}<div class="row q-toc">${J.sections.map((s, i) => `<a class="chip" href="#14-${esc(s.id)}" data-jump="${esc(s.id)}">${i + 1}. ${esc(t(s.title))}</a>`).join('')}</div>
        ${J.sections.map((s, i) => `<section class="card q-jsec" id="q14-${esc(s.id)}">
          <h3><span class="q-n">${i + 1}</span>${tm(s.title)}</h3><p class="q-one">${tm(s.one)}</p>
          <ol>${(s.points || []).map((p, k) => `<li class="${(s.unverified || []).includes(`points[${k}]`) ? 'q-unv' : ''}">${tm(p)}</li>`).join('')}</ol>
          <div class="muted q-srcl">${(s.sources || []).map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title || x.url)}</a>`).join(' · ')}${s.unverified?.length ? ` · <span class="warnline">${esc(T('unverified'))}${s.unverified.length}</span>` : ''} · ${esc(T('checked'))} ${esc(s.checked || '')}</div>
        </section>`).join('')}
        ${J.terms?.length ? `<section class="card q-jsec"><h3>${esc(T('terms'))}</h3><div class="q-terms">${J.terms.map(x => `<div class="q-term">
          <div class="q-tn"><b>${esc(x.zh)}</b><span>${esc(x.ja)}${say('ja', x.ja)} <small class="muted">${esc(x.kana || '')}</small></span><span>${esc(x.en)}${say('en', x.en)}</span></div>
          <div class="muted q-tw"><b>${esc(T('where'))}</b> ${tm(x.where, { nosay: true })}　<b>${esc(T('when'))}</b> ${tm(x.when, { nosay: true })}</div>
          ${x.talk ? `<div class="q-talk"><div class="muted q-scene">${esc(t(x.talk.scene))} · ${esc(T('who_' + (x.talk.who || 'buyer')))}</div>
            <div class="q-line"><b>EN</b>${esc(x.talk.en)}${say('en', x.talk.en)}</div><div class="q-line"><b>日</b>${esc(x.talk.ja)}${say('ja', x.talk.ja)}</div><div class="q-line muted"><b>中</b>${esc(x.talk.zh)}</div></div>` : ''}
        </div>`).join('')}</div></section>` : ''}`;
      el.querySelector('.q-toc').addEventListener('click', e => { const a = e.target.closest('[data-jump]'); if (!a) return; e.preventDefault(); document.getElementById('q14-' + a.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      return;
    }

    /* ---------- 验货报告 ---------- */
    ctx.setHelp(T('repHelp'));
    const _d = new Date(), today = `${_d.getFullYear()}-${String(_d.getMonth() + 1).padStart(2, '0')}-${String(_d.getDate()).padStart(2, '0')}`;
    const R = Object.assign({ f: { date: today }, items: [], checks: {}, notes: '' }, store.get('14-report', {}));
    const save = () => store.set('14-report', R);
    const dname = id => byId[id] || { name: { zh: id, en: id, ja: id }, level: 'minor' };
    const counts = () => { const c = { critical: 0, major: 0, minor: 0 }; for (const it of R.items) c[it.cls] += +it.n || 0; return c; };
    const verdict = () => { const c = counts(); const res = {}; let ok = true; for (const k of CLS) { const p = planFor(calc, k); res[k] = { p, n: c[k], ok: c[k] <= p.ac }; ok = ok && res[k].ok; } return { res, ok }; };
    el.innerHTML = `${tabs}<div class="q-rep">
      <section class="card q-sec"><h4>${esc(T('r_basic'))}</h4><div class="q-form">${RF.map(([k, zh, ja]) => `<label>${esc(t({ zh, en: zh, ja }))}<input data-f="${k}" ${k === 'date' ? 'type="date"' : ''} value="${esc(R.f[k] || '')}"></label>`).join('')}</div></section>
      <section class="card q-sec"><h4>${esc(T('r_plan'))} <a class="q-edit" href="#/14">${esc(T('calc'))} ✎</a></h4><div class="q-planbox"></div></section>
      <section class="card q-sec"><h4>${esc(T('r_def'))}</h4><div class="q-items"></div>
        <div class="row q-add"><select class="q-pick"><option value="">${esc(T('pick'))}</option>${CATS.map(([k, n]) => `<optgroup label="${esc(t(n))}">${data.defects.filter(d => d.cat === k).map(d => `<option value="${esc(d.id)}">${esc(t(d.name))} · ${esc(d.name.ja)}</option>`).join('')}</optgroup>`).join('')}</select></div></section>
      <section class="card q-sec"><h4>${esc(T('r_checks'))}</h4>${RC.map(([k, zh, ja]) => `<label class="q-chk"><input type="checkbox" data-c="${k}" ${R.checks[k] ? 'checked' : ''}><span>${esc(zh)}<br><small class="muted">${esc(ja)}</small></span></label>`).join('')}</section>
      <section class="card q-sec"><h4>${esc(T('r_notes'))}</h4><textarea class="q-notes" rows="3">${esc(R.notes)}</textarea></section>
      <div class="row q-acts"><button class="chip on" data-print>${esc(T('print'))}</button><span style="flex:1"></span><button class="chip" data-new>${esc(T('newRep'))}</button></div>
    </div><div class="q-print"></div>`;
    const drawPlan = () => {
      const v = verdict();
      el.querySelector('.q-planbox').innerHTML = `<div class="muted">${esc(T('lot'))} <b>${calc.lot}</b> · ${esc(T('level'))} <b>${calc.level}</b> · ${esc(T('letter'))} <b>${codeLetter(calc.lot, calc.level)}</b></div>
        <table class="q-pt"><thead><tr><th></th><th>AQL</th><th>${esc(T('sample'))}</th><th>Ac/Re</th><th>${esc(T('found'))}</th><th>${esc(T('verdict'))}</th></tr></thead><tbody>
        ${CLS.map(k => { const r = v.res[k]; return `<tr><td>${lvTag(k)}</td><td>${calc.aql[k]}</td><td>${r.p.n}</td><td>${r.p.ac}/${r.p.re}</td><td><b>${r.n}</b></td><td class="${r.ok ? 'ok' : 'bad'}">${esc(T(r.ok ? 'pass' : 'fail'))}</td></tr>`; }).join('')}
        </tbody></table><div class="q-final ${v.ok ? 'pass' : 'fail'}">${esc(T(v.ok ? 'pass' : 'fail'))}</div>`;
    };
    const drawItems = () => {
      el.querySelector('.q-items').innerHTML = R.items.length ? R.items.map((it, i) => { const d = dname(it.id); return `<div class="q-item">
        <span class="q-iname">${esc(t(d.name))}<small class="muted"> ${esc(d.name.ja)}</small></span>
        <select data-i="${i}" data-w="cls">${CLS.map(c => `<option value="${c}" ${it.cls === c ? 'selected' : ''}>${esc(t(LV[c]))}</option>`).join('')}</select>
        <input type="number" min="0" inputmode="numeric" data-i="${i}" data-w="n" value="${it.n}" aria-label="${esc(T('cnt'))}">
        <button class="q-x" data-del="${i}" aria-label="delete">✕</button></div>`; }).join('') : `<p class="muted">${esc(T('noDef'))}</p>`;
      drawPlan();
    };
    el.querySelectorAll('[data-f]').forEach(inp => inp.addEventListener('input', () => { R.f[inp.dataset.f] = inp.value; save(); }));
    el.querySelectorAll('[data-c]').forEach(cb => cb.addEventListener('change', () => { R.checks[cb.dataset.c] = cb.checked; save(); }));
    el.querySelector('.q-notes').addEventListener('input', e => { R.notes = e.target.value; save(); });
    el.querySelector('.q-pick').addEventListener('change', e => {
      const id = e.target.value; if (!id) return;
      const ex = R.items.find(x => x.id === id);
      if (ex) ex.n = (+ex.n || 0) + 1; else R.items.push({ id, cls: dname(id).level || 'minor', n: 1 });
      e.target.value = ''; save(); drawItems();
    });
    el.querySelector('.q-items').addEventListener('change', e => {
      const x = e.target.closest('[data-i]'); if (!x) return;
      const it = R.items[+x.dataset.i]; it[x.dataset.w] = x.dataset.w === 'n' ? Math.max(0, +x.value || 0) : x.value; save(); drawPlan();
    });
    el.querySelector('.q-items').addEventListener('click', e => { const b = e.target.closest('[data-del]'); if (!b) return; R.items.splice(+b.dataset.del, 1); save(); drawItems(); });
    const nb = el.querySelector('[data-new]');
    nb.addEventListener('click', () => {
      if (!nb.dataset.arm) { nb.dataset.arm = 1; nb.textContent = T('sure'); setTimeout(() => { delete nb.dataset.arm; nb.textContent = T('newRep'); }, 3000); return; }
      store.set('14-report', { f: { date: today }, items: [], checks: {}, notes: '' }); ctx.go('report'); location.reload();
    });
    el.querySelector('[data-print]').addEventListener('click', () => {
      const v = verdict();
      const zj = (zh, ja) => `${esc(zh)}<span class="ja">${esc(ja)}</span>`;
      el.querySelector('.q-print').innerHTML = `<h1>${zj('验货报告', '検品レポート')}</h1>
        <table class="pt"><tbody>${RF.map(([k, zh, ja]) => `<tr><th>${zj(zh, ja)}</th><td>${esc(R.f[k] || '')}</td></tr>`).join('')}</tbody></table>
        <h2>${zj('抽样方案', '抜取方式')}　<small>ISO 2859-1 / JIS Z 9015-1</small></h2>
        <p>${zj('批量', 'ロット数')} ${calc.lot} · ${zj('检验水平', '検査水準')} ${calc.level} · ${zj('字码', 'サンプル文字')} ${codeLetter(calc.lot, calc.level)}</p>
        <table class="pt"><thead><tr><th></th><th>AQL</th><th>${zj('抽检数', '抜取数')}</th><th>Ac/Re</th><th>${zj('发现', '発見数')}</th><th>${zj('判定', '判定')}</th></tr></thead><tbody>
        ${CLS.map(k => { const r = v.res[k]; return `<tr><td>${zj(LV[k].zh, LV_JA[k])}</td><td>${calc.aql[k]}</td><td>${r.p.n}</td><td>${r.p.ac}/${r.p.re}</td><td>${r.n}</td><td>${r.ok ? zj('合格', '合格') : zj('不合格', '不合格')}</td></tr>`; }).join('')}</tbody></table>
        <h2>${zj('发现的疵点', '発見欠点')}</h2>
        ${R.items.length ? `<table class="pt"><thead><tr><th>${zj('疵点', '欠点')}</th><th>${zj('分类', '区分')}</th><th>${zj('件数', '数')}</th></tr></thead><tbody>${R.items.map(it => { const d = dname(it.id); return `<tr><td>${zj(d.name.zh, d.name.ja)}</td><td>${zj(LV[it.cls].zh, LV_JA[it.cls])}</td><td>${it.n}</td></tr>`; }).join('')}</tbody></table>` : `<p>${zj('无', 'なし')}</p>`}
        <h2>${zj('必查项', '必須確認')}</h2><ul class="pc">${RC.map(([k, zh, ja]) => `<li>${R.checks[k] ? '☑' : '☐'} ${zj(zh, ja)}</li>`).join('')}</ul>
        ${R.notes ? `<h2>${zj('备注', '備考')}</h2><p>${esc(R.notes).replace(/\n/g, '<br>')}</p>` : ''}
        <div class="pf ${v.ok ? 'pass' : 'fail'}">${zj('总判定', '総合判定')}：${v.ok ? zj('合格', '合格') : zj('不合格', '不合格')}</div>
        <div class="sig"><span>${zj('验货员签字', '検品担当サイン')}</span><span>${zj('工厂确认', '工場確認')}</span></div>`;
      document.body.classList.add('q-printing');
      const done = () => { document.body.classList.remove('q-printing'); window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      window.print();
    });
    drawItems();
  },
};
