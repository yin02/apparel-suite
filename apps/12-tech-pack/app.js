// 12 打样与工艺单：我的工艺单（尺寸表放码 / 工艺说明 / BOM / 面辅料卡 / 打样轮次）· 读懂仕様書 · 尺码换算 · 打样轮次
import { CATS, POM, TEMPLATES, DEFAULT_SIZES, grade, judge, bomLine, bomTotal, parseCN, parseJIS, inch, overdue, selfTest } from './techpack.js';

const L = {
  packs: { zh: '我的工艺单', en: 'My tech packs', ja: '仕様書一覧' }, read: { zh: '读懂仕様書', en: 'Read a 仕様書', ja: '仕様書の読み方' },
  sizes: { zh: '尺码换算', en: 'Size conversion', ja: 'サイズ換算' }, samples: { zh: '打样轮次', en: 'Sample rounds', ja: 'サンプル工程' },
  packsHelp: { zh: '每个款一张工艺单：尺寸表（填基码 + 跳码自动放码）、工艺说明、BOM、面辅料卡、打样轮次和样衣实测。\n只存在这台设备的浏览器里，换设备用「导出 / 导入」。打印出中日双语工艺单。', en: 'One tech pack per style: graded size spec, construction, BOM, swatch card, sample rounds. Stored in this browser only — export/import to move. Prints in Chinese + Japanese.', ja: '品番ごとの仕様書：寸法表（自動グレーディング）・縫製仕様・資材表・素材カード・サンプル記録。このブラウザにのみ保存。中日で印刷。' },
  readHelp: { zh: '日本客户发来的仕様書一般分 6 块。点左边示意图上的编号，看那一块里常见的词：三语、在哪一栏、什么时候用、会怎么说到它。', en: 'A Japanese spec sheet has about 6 blocks. Tap a number to see the words used there.', ja: '仕様書はおよそ6ブロック。番号を押すとその欄の用語を表示。' },
  sizesHelp: { zh: '上面输入尺码代号（170/88A、9AR）直接拆开讲；下面是各国体系和常用对照表。对照表是行业惯例，接单一律以客户尺寸表为准。', en: 'Decode a size code, then see systems and rough conversion charts. Always follow the client spec.', ja: 'サイズ表記を分解。換算表は目安で、受注時は取引先の寸法表に従う。' },
  samplesHelp: { zh: '上面是所有工艺单里「要我处理」的打样轮次（客户还没回复且过了期限的排最前）；下面是每种样衣什么时候做、看什么、怎么说。', en: 'Rounds needing action across all tech packs, then what each sample type is for.', ja: '対応が必要なサンプル工程と、各サンプルの目的・確認点。' },
  newPack: { zh: '+ 新建工艺单', en: '+ New tech pack', ja: '+ 仕様書を新規作成' }, empty: { zh: '还没有工艺单。选个品类新建一张，尺寸表会带一套示例数字，改成客户的就行。', en: 'No tech packs yet. Pick a category — it starts with example numbers to overwrite.', ja: 'まだありません。品種を選ぶと例の寸法が入ります。' },
  demo: { zh: '载入一张示例', en: 'Load an example', ja: 'サンプルを読み込む' }, exp: { zh: '导出 JSON', en: 'Export JSON', ja: 'JSON書き出し' }, imp: { zh: '导入 JSON', en: 'Import JSON', ja: 'JSON読み込み' },
  impOk: { zh: '导入了 {n} 张', en: 'Imported {n}', ja: '{n}件読み込み' }, impBad: { zh: '文件不对，没有导入', en: 'Not a valid file', ja: 'ファイルが不正です' },
  back: { zh: '← 全部工艺单', en: '← All tech packs', ja: '← 一覧へ' }, del: { zh: '删除这张', en: 'Delete', ja: '削除' }, delSure: { zh: '再点一次确认删除', en: 'Tap again to delete', ja: 'もう一度押すと削除' },
  print: { zh: '打印 / 存 PDF（中日）', en: 'Print / PDF (zh + ja)', ja: '印刷・PDF（中日）' },
  s_info: { zh: '基本信息', en: 'Header', ja: '基本情報' }, s_spec: { zh: '尺寸表', en: 'Size spec', ja: '寸法表' }, s_notes: { zh: '工艺说明', en: 'Construction', ja: '縫製仕様' },
  s_bom: { zh: 'BOM 物料清单', en: 'BOM', ja: '資材表（BOM）' }, s_card: { zh: '面辅料卡', en: 'Swatch card', ja: '素材カード' }, s_rounds: { zh: '打样轮次', en: 'Sample rounds', ja: 'サンプル記録' },
  f_no: { zh: '款号', en: 'Style no.', ja: '品番' }, f_name: { zh: '品名', en: 'Item', ja: '品名' }, f_client: { zh: '客户', en: 'Client', ja: '取引先' }, f_season: { zh: '季度', en: 'Season', ja: 'シーズン' }, f_cat: { zh: '品类', en: 'Category', ja: '品種' }, f_rev: { zh: '版本', en: 'Revision', ja: '版' },
  f_sizes: { zh: '尺码（逗号隔开）', en: 'Sizes (comma separated)', ja: 'サイズ（カンマ区切り）' }, f_base: { zh: '基码', en: 'Base size', ja: '基準サイズ' },
  pom: { zh: '部位', en: 'Point of measure', ja: '寸法箇所' }, step: { zh: '跳码', en: 'Grade', ja: 'ピッチ' }, tol: { zh: '公差 ±', en: 'Tol ±', ja: '許容差 ±' },
  addPom: { zh: '+ 加部位', en: '+ Add POM', ja: '+ 箇所を追加' }, specNote: { zh: '单位 cm，平铺量（半围）。只改基码那一列和跳码，其它码自动算；某个码要特殊值就直接改那一格（变黄）。模板数字是示例，以客户仕様書为准。', en: 'cm, measured flat. Edit the base column and grade; other sizes compute. Override any cell (turns yellow). Template numbers are examples only.', ja: 'cm・平置き。基準サイズとピッチを入れると他サイズは自動計算。個別に直したセルは黄色。テンプレート数値は例。' },
  how: { zh: '怎么量', en: 'How to measure', ja: '測り方' }, addNote: { zh: '+ 加一条', en: '+ Add line', ja: '+ 行を追加' },
  notesTip: { zh: '一行一条，写成车间能照做的话：部位 + 缝法 + 针距 + 尺寸。例「肩缝：四线拷边，后片加 0.6cm 肩条」。下面的常用说法点一下就加进来。', en: 'One instruction per line: part + stitch + density + size. Tap a phrase below to add it.', ja: '1行1指示：部位＋縫い方＋運針＋寸法。下の定型句を押すと追加。' },
  b_type: { zh: '类别', en: 'Type', ja: '区分' }, b_item: { zh: '物料', en: 'Item', ja: '品目' }, b_spec: { zh: '规格 / 颜色', en: 'Spec / color', ja: '規格・色' }, b_sup: { zh: '供应商', en: 'Supplier', ja: '仕入先' },
  b_use: { zh: '单件用量', en: 'Use / pc', ja: '用尺' }, b_unit: { zh: '单位', en: 'Unit', ja: '単位' }, b_waste: { zh: '损耗%', en: 'Waste %', ja: 'ロス%' }, b_price: { zh: '单价', en: 'Price', ja: '単価' }, b_cost: { zh: '单件成本', en: 'Cost / pc', ja: '1着原価' },
  addBom: { zh: '+ 加物料', en: '+ Add item', ja: '+ 品目を追加' }, bomTotal: { zh: '物料合计 / 件', en: 'Materials per piece', ja: '資材合計／着' }, to08: { zh: '算报价去 08 成本利润计算器 →', en: 'Price it in app 08 →', ja: '見積は 08 原価計算へ →' },
  t_fabric: { zh: '面料', en: 'Fabric', ja: '生地' }, t_trim: { zh: '辅料', en: 'Trim', ja: '付属' }, t_label: { zh: '标签', en: 'Label', ja: 'ネーム・札' }, t_pack: { zh: '包装', en: 'Packing', ja: '梱包資材' },
  c_fabric: { zh: '面料名 / 编号', en: 'Fabric / code', ja: '生地名・品番' }, c_comp: { zh: '成分', en: 'Composition', ja: '組成' }, c_weight: { zh: '克重 g/m²', en: 'Weight g/m²', ja: '目付 g/m²' }, c_width: { zh: '幅宽 cm', en: 'Width cm', ja: '巾 cm' },
  c_color: { zh: '颜色 / 色号', en: 'Color / code', ja: '色・色番' }, c_finish: { zh: '后整理', en: 'Finish', ja: '加工' }, c_mill: { zh: '面料厂', en: 'Mill', ja: '生地メーカー' }, swatch: { zh: '小样贴这里', en: 'Attach swatch here', ja: '生地見本貼付欄' },
  cardTip: { zh: '打印出来，把面料、色样、辅料小样贴在格子里，跟样衣一起寄。成分写法去 15 洗标生成器。', en: 'Print, staple swatches in the boxes, ship with the sample. Label wording in app 15.', ja: '印刷して見本を貼り、サンプルと同封。表示文言は 15 へ。' },
  addRound: { zh: '+ 记一轮打样', en: '+ Log a round', ja: '+ サンプル記録を追加' }, r_type: { zh: '样衣', en: 'Sample', ja: '種類' }, r_sent: { zh: '寄出日', en: 'Sent', ja: '発送日' }, r_due: { zh: '要客户几号前回复', en: 'Reply due', ja: '回答期限' },
  r_status: { zh: '状态', en: 'Status', ja: '状況' }, r_reply: { zh: '客户意见（コメント）', en: 'Client comments', ja: 'コメント' }, r_track: { zh: '快递单号', en: 'Tracking', ja: '追跡番号' },
  st_making: { zh: '在做', en: 'Making', ja: '作成中' }, st_sent: { zh: '已寄出', en: 'Sent', ja: '発送済' }, st_comment: { zh: '有意见要改', en: 'Comments', ja: '修正あり' }, st_approved: { zh: '通过', en: 'Approved', ja: '承認' },
  meas: { zh: '样衣实测（基码）', en: 'Measured (base size)', ja: '実寸（基準サイズ）' }, target: { zh: '要求', en: 'Spec', ja: '指示' }, actual: { zh: '实测', en: 'Actual', ja: '実寸' }, diff: { zh: '差', en: 'Diff', ja: '差' },
  pass: { zh: '合格', en: 'OK', ja: 'OK' }, fail: { zh: '超公差', en: 'Out', ja: '公差外' }, outN: { zh: '{n} 处超公差', en: '{n} out of tolerance', ja: '公差外 {n} 箇所' },
  late: { zh: '已过期 · 催客户', en: 'Overdue — chase client', ja: '期限超過・催促' }, soon: { zh: '3 天内到期', en: 'Due within 3 days', ja: '3日以内に期限' }, todo: { zh: '要我处理', en: 'Needs action', ja: '要対応' },
  noTodo: { zh: '现在没有要处理的打样 ✓', en: 'Nothing pending ✓', ja: '対応待ちなし ✓' }, allRounds: { zh: '全部轮次', en: 'All rounds', ja: '全記録' },
  g_color: { zh: '颜色 / 印绣确认', en: 'Color & print approval', ja: '色・柄の承認' }, g_dev: { zh: '开发阶段', en: 'Development', ja: '開発段階' }, g_bulk: { zh: '大货阶段', en: 'Bulk production', ja: '量産段階' },
  when: { zh: '什么时候做', en: 'When', ja: 'いつ' }, check: { zh: '看什么', en: 'What to check', ja: '確認点' }, lead: { zh: '多久', en: 'Lead time', ja: '日数' }, tips: { zh: '经验', en: 'Tips', ja: 'コツ' },
  where: { zh: '在哪一栏', en: 'Where on the sheet', ja: '記載欄' }, whenT: { zh: '什么时候用', en: 'When it comes up', ja: '使う場面' }, talk: { zh: '会这样说到它', en: 'How it comes up', ja: '会話例' },
  who_buyer: { zh: '客户', en: 'Client', ja: '取引先' }, who_factory: { zh: '工厂', en: 'Factory', ja: '工場' }, unverified: { zh: '还没核实：', en: 'Not verified: ', ja: '未確認：' },
  sources: { zh: '出处', en: 'Sources', ja: '出典' }, checked: { zh: '核对', en: 'Checked', ja: '確認日' }, allG: { zh: '全部', en: 'All', ja: 'すべて' },
  decode: { zh: '拆尺码代号', en: 'Decode a size', ja: 'サイズ表記を分解' }, decodePh: { zh: '输入 170/88A 或 9AR', en: 'Type 170/88A or 9AR', ja: '170/88A や 9AR を入力' },
  cnOut: { zh: '身高 {h}cm · 净{g}围 {c}cm（约 {ci} 英寸）· 体型 {b}：胸腰差 男 {m}cm / 女 {f}cm', en: 'Height {h} cm · body {g} {c} cm (≈{ci}") · type {b}: chest–waist drop men {m} / women {f} cm', ja: '身長{h}cm・ヌード{g}{c}cm（約{ci}インチ）・体型{b}：胸囲−ウエスト差 男{m}／女{f}cm' },
  jisOut: { zh: 'JIS 女装：胸围号 {n} · 体型 {b} · 身高 {h}', en: 'JIS women: bust no. {n} · type {b} · height {h}', ja: 'JIS婦人：バスト号数{n}・体型{b}・身長{h}' },
  noParse: { zh: '认不出来。中国号型写成 170/88A，日本女装写成 9AR（奇数号 + Y/A/AB/B + PP/P/R/T）。', en: 'Not recognized. Try 170/88A or 9AR.', ja: '認識できません。170/88A や 9AR の形式で。' },
  chest: { zh: '胸', en: 'chest', ja: '胸' }, waistW: { zh: '腰', en: 'waist', ja: 'ウエスト' }, body: { zh: '净体参考 cm', en: 'Body ref. cm', ja: 'ヌード目安 cm' },
  c_intl: { zh: '国际', en: 'Intl', ja: '国際' }, c_cn: { zh: '中国', en: 'China', ja: '中国' }, c_jp: { zh: '日本', en: 'Japan', ja: '日本' }, c_us: { zh: '美国', en: 'US', ja: '米国' }, c_eu: { zh: '欧洲', en: 'EU', ja: '欧州' },
  std: { zh: '标准', en: 'Standard', ja: '規格' }, selftest: { zh: '自检没通过：', en: 'Self-test failed: ', ja: '自己テスト失敗：' }, pickTerm: { zh: '点编号看那一栏的词', en: 'Tap a number', ja: '番号を押す' },
  link03: { zh: '打样在 03 流水线里的位置 →', en: 'Sampling in app 03 →', ja: '03 のサンプル工程 →' }, link14: { zh: '大货验货去 14 →', en: 'Bulk inspection in app 14 →', ja: '量産検品は 14 へ →' },
};
const GROUPS = ['header', 'measure', 'spec', 'sewing', 'material', 'finish'];
const GNAME = {
  header: { zh: '① 表头 · 版本', en: '① Header & revision', ja: '① ヘッダー・版' }, measure: { zh: '② 尺寸部位', en: '② Measure points', ja: '② 寸法箇所' },
  spec: { zh: '③ 寸法表 · 公差 · 放码', en: '③ Spec, tolerance, grading', ja: '③ 寸法表・公差・ピッチ' }, sewing: { zh: '④ 缝制仕様', en: '④ Sewing spec', ja: '④ 縫製仕様' },
  material: { zh: '⑤ 素材 · 付属 · BOM', en: '⑤ Materials & trims', ja: '⑤ 素材・付属' }, finish: { zh: '⑥ 加工 · 表示 · 包装', en: '⑥ Finish, labels, packing', ja: '⑥ 加工・表示・梱包' },
};
// 术语 id → 部位库 id（画示意图用）
const TERM_POM = { 'shoulder-width': 'shoulder', 'cuff-width': 'sleeve-opening', 'neck-width-drop': 'neck-width', 'thigh-width': 'thigh', waist: 'waist', hip: 'hip', 'body-length': 'body-length', 'chest-width': 'chest-width', 'sleeve-length': 'sleeve-length', 'hem-width': 'hem-width', 'front-rise': 'front-rise', inseam: 'inseam', 'leg-opening': 'leg-opening' };
const PHRASES = [
  { zh: '肩缝：四线拷边，后片加肩条', ja: '肩：4本ロック、後ろ身頃に伸び止めテープ' },
  { zh: '领口：1×1 罗纹，双针绷缝 0.6cm', ja: '衿ぐり：1×1リブ、二本針 0.6cm' },
  { zh: '下摆 / 袖口：双针绷缝，折边 2.5cm', ja: '裾・袖口：二本針、三つ折り 2.5cm' },
  { zh: '侧缝：四线拷边，洗标夹在左侧缝下摆上 8cm', ja: '脇：4本ロック、洗濯ネームは左脇裾から8cm上' },
  { zh: '主唛：后领中，四角车缝', ja: 'ブランドネーム：後ろ衿中心、四方縫い' },
  { zh: '针距：平车 13–15 针 / 3cm', ja: '運針：本縫い 3cm間13〜15針' },
  { zh: '门襟：压 0.1cm 边线，加粘合衬', ja: '前立て：コバステッチ0.1cm、接着芯' },
  { zh: '袋口两端打枣（套结）', ja: 'ポケット口両端に閂止め' },
  { zh: '成衣洗水后再量尺寸', ja: '製品洗い後に採寸' },
  { zh: '全数检针后装袋', ja: '全数検針後に袋入れ' },
];
const STAT = ['making', 'sent', 'comment', 'approved'];

let DATA = null;
async function load() {
  if (DATA) return DATA;
  const get = f => fetch(`data/12/${f}`).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const [a, b, samples, sizes] = await Promise.all([get('terms-a.json'), get('terms-b.json'), get('samples.json'), get('sizes.json')]);
  DATA = { terms: [...(a || []), ...(b || [])], samples: samples || { types: [] }, sizes: sizes || { systems: [], charts: [] } };
  return DATA;
}
function ensureCss() {
  if (document.getElementById('css-12')) return;
  const l = document.createElement('link');
  l.id = 'css-12'; l.rel = 'stylesheet'; l.href = 'apps/12-tech-pack/app.css';
  document.head.appendChild(l);
}
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const uid = () => Math.random().toString(36).slice(2, 9);

function figure(fig, hi) {
  const shape = {
    top: 'M84,28 Q100,46 116,28 L148,40 L196,88 L172,104 L145,82 L144,200 L56,200 L55,82 L28,104 L4,88 L52,40 Z',
    pants: 'M55,20 L145,20 L150,60 L148,208 L106,208 L100,86 L94,208 L52,208 L50,60 Z',
    skirt: 'M55,20 L145,20 L150,60 L160,200 L40,200 L50,60 Z',
  }[fig] || '';
  const ln = hi && POM[hi] ? POM[hi].line : null;
  return `<svg class="tp-fig" viewBox="0 0 200 220" aria-hidden="true"><path d="${shape}" fill="#eef1f6" stroke="#8a93a6" stroke-width="2"/>${fig !== 'top' ? '<path d="M55,30 L145,30" stroke="#b5bccb" stroke-dasharray="3 3"/>' : ''}
    ${ln ? `<line x1="${ln[0]}" y1="${ln[1]}" x2="${ln[2]}" y2="${ln[3]}" stroke="#d6336c" stroke-width="3.5" marker-start="url(#tpa)" marker-end="url(#tpa)"/>` : ''}
    <defs><marker id="tpa" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4"><circle cx="3" cy="3" r="2.5" fill="#d6336c"/></marker></defs></svg>`;
}

function blankPack(cat) {
  return { id: uid(), no: '', name: '', client: '', season: '', rev: '1', cat, sizes: [...DEFAULT_SIZES], base: 1,
    rows: TEMPLATES[cat].map(([p, base, step, tol]) => ({ p, base, step, tol, over: [] })), notes: [], bom: [], card: {}, rounds: [], updated: today() };
}
function demoPack() {
  const p = blankPack('tee');
  Object.assign(p, { no: 'DEMO-24SS-001', name: '天竺圆领短袖 T 恤 / 天竺クルーネックTシャツ', client: '（示例）', season: '27SS',
    notes: [PHRASES[1].zh + ' / ' + PHRASES[1].ja, PHRASES[0].zh + ' / ' + PHRASES[0].ja, PHRASES[2].zh + ' / ' + PHRASES[2].ja, PHRASES[9].zh + ' / ' + PHRASES[9].ja],
    bom: [{ type: 'fabric', item: '40/1 精梳棉天竺', spec: '白 / 160g/m²', sup: '', use: 0.45, unit: 'kg', waste: 8, price: 42 },
      { type: 'fabric', item: '1×1 罗纹', spec: '白', sup: '', use: 0.02, unit: 'kg', waste: 10, price: 48 },
      { type: 'label', item: '主唛 + 洗标', spec: '', sup: '', use: 1, unit: '套', waste: 2, price: 0.35 },
      { type: 'pack', item: 'OPP 胶袋 + 检针贴', spec: '30×40cm', sup: '', use: 1, unit: '个', waste: 1, price: 0.12 }],
    card: { fabric: '40/1 天竺', comp: '綿100%', weight: '160', width: '180', color: 'OFF WHITE', finish: '酵素洗', mill: '' },
    rounds: [{ id: uid(), type: 'proto', sent: addDays(today(), -9), due: addDays(today(), -2), status: 'sent', reply: '', track: '', meas: { 'body-length': 69.5, 'chest-width': 52.5 } }] });
  p.demo = true;
  return p;
}

async function render(el, ctx) {
  const { t, tm, esc, store, say } = ctx;
  ensureCss();
  const T = (k, o) => { let s = t(L[k]) || k; for (const [a, b] of Object.entries(o || {})) s = s.split('{' + a + '}').join(b); return s; };
  const data = await load();
  const sub = ctx.sub || '';
  const [mode, arg] = sub.split('/');
  const view = ['read', 'sizes', 'samples', 'p'].includes(mode) ? mode : 'packs';
  const packs = store.get('12-packs', []);
  const savePacks = () => store.set('12-packs', packs);
  const tabs = `<div class="tp-tabs">${['packs', 'read', 'sizes', 'samples'].map(m => `<a class="chip ${(view === m || (view === 'p' && m === 'packs')) ? 'on' : ''}" href="#/12${m === 'packs' ? '' : '/' + m}">${esc(T(m))}</a>`).join('')}</div>`;
  const rerender = () => render(el, ctx);
  const talkHtml = x => x ? `<div class="tp-talk"><div class="muted tp-scene">${esc(t(x.scene))} · ${esc(T('who_' + (x.who || 'buyer')))}</div>
      <div class="tp-line"><b>EN</b>${esc(x.en)}${say('en', x.en)}</div><div class="tp-line"><b>日</b>${esc(x.ja)}${say('ja', x.ja)}</div><div class="tp-line"><b>中</b>${esc(x.zh)}</div></div>` : '';
  const srcs = d => (d.sources || []).length || (d.unverified || []).length ? `<div class="tp-src">${(d.sources || []).length ? `<b>${esc(T('sources'))}</b> ${(d.sources || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a>`).join(' · ')}` : ''}
      ${(d.unverified || []).length ? `<p class="warnline">${esc(T('unverified'))}${esc(d.unverified.join('；'))}</p>` : ''}</div>` : '';
  const nameLine = x => `<span class="tp-n">${esc(x.zh)}</span> <span class="tp-en">${esc(x.en)}${say('en', x.en)}</span> <span class="tp-ja">${esc(x.ja)}${say('ja', x.ja)}</span>${x.kana ? ` <span class="muted tp-kana">${esc(x.kana)}</span>` : ''}`;

  /* ---------- 读懂仕様書 ---------- */
  if (view === 'read') {
    ctx.setHelp(T('readHelp'));
    const g = GROUPS.includes(arg) ? arg : 'measure';
    const list = data.terms.filter(x => x.group === g);
    el.innerHTML = `<div class="tp-app">${tabs}<div class="tp-read">
      <section class="card tp-sheet" aria-label="仕様書">
        <div class="tp-sh-h"><button class="tp-call ${g === 'header' ? 'on' : ''}" data-g="header">1</button><span>品番 DEMO-001</span><span>品名 Tシャツ</span><span>27SS</span><span>改訂 2</span></div>
        <div class="tp-sh-b">
          <div class="tp-sh-d"><button class="tp-call ${g === 'measure' ? 'on' : ''}" data-g="measure">2</button>${figure('top', 'chest-width')}</div>
          <div class="tp-sh-t"><button class="tp-call ${g === 'spec' ? 'on' : ''}" data-g="spec">3</button><table><tr><th></th><th>S</th><th>M</th><th>L</th><th>±</th></tr><tr><td>着丈</td><td>66</td><td>68</td><td>70</td><td>1</td></tr><tr><td>身幅</td><td>50</td><td>52</td><td>54</td><td>1</td></tr><tr><td>肩幅</td><td>44.5</td><td>46</td><td>47.5</td><td>1</td></tr></table></div>
        </div>
        <div class="tp-sh-f"><div><button class="tp-call ${g === 'sewing' ? 'on' : ''}" data-g="sewing">4</button>縫製仕様：衿ぐり 二本針…</div><div><button class="tp-call ${g === 'material' ? 'on' : ''}" data-g="material">5</button>素材・付属：綿100%…</div><div><button class="tp-call ${g === 'finish' ? 'on' : ''}" data-g="finish">6</button>加工・表示・梱包…</div></div>
      </section>
      <section class="tp-terms"><h3>${tm(GNAME[g], { nosay: true })} <span class="muted">· ${list.length}</span></h3>
        ${list.map(x => `<details class="card tp-term"><summary>${nameLine(x)}</summary><div class="tp-tbody">
          ${TERM_POM[x.id] ? `<div class="tp-tfig">${figure(['waist', 'hip', 'front-rise', 'inseam', 'thigh', 'leg-opening'].includes(TERM_POM[x.id]) ? 'pants' : 'top', TERM_POM[x.id])}<p class="muted">${esc(t(POM[TERM_POM[x.id]].how))}</p></div>` : ''}
          <h4>${esc(T('where'))}</h4><p>${tm(x.where, { nosay: true })}</p><h4>${esc(T('whenT'))}</h4><p>${tm(x.when, { nosay: true })}</p>
          <h4>${esc(T('talk'))}</h4>${talkHtml(x.talk)}${srcs(x)}</div></details>`).join('')}
      </section></div></div>`;
    el.querySelector('.tp-app').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) ctx.go('read/' + b.dataset.g); });
    return;
  }

  /* ---------- 尺码换算 ---------- */
  if (view === 'sizes') {
    ctx.setHelp(T('sizesHelp'));
    const S = data.sizes;
    const q = store.get('12-q', '170/88A');
    el.innerHTML = `<div class="tp-app">${tabs}
      <section class="card tp-dec"><h3>${esc(T('decode'))}</h3><input class="tp-in" data-q value="${esc(q)}" placeholder="${esc(T('decodePh'))}" autocapitalize="characters"><p class="tp-decout"></p></section>
      ${S.charts.map(c => `<section class="card tp-chart"><h3>${tm(c.name, { nosay: true })}</h3><div class="tp-scroll"><table><tr>${c.cols.map(k => `<th>${esc(T('c_' + k))}</th>`).join('')}<th>${esc(T('body'))}</th></tr>
        ${c.rows.map(r => `<tr>${c.cols.map(k => `<td>${esc(r[k])}</td>`).join('')}<td class="muted">${esc(r.bust)}</td></tr>`).join('')}</table></div></section>`).join('')}
      <p class="warnline">${esc(t(S.chartNote))}</p>
      <div class="tp-sys">${S.systems.map(s => `<section class="card"><h3>${tm(s.name, { nosay: true })}</h3><p class="muted">${esc(T('std'))}：${esc(s.std)}</p><p>${tm(s.how, { nosay: true })}</p>
        ${(s.facts || []).length ? `<ul>${s.facts.map(f => `<li>${tm(f, { nosay: true })}</li>`).join('')}</ul>` : ''}${srcs(s)}<p class="muted tp-small">${esc(T('checked'))} ${esc(S.checked)}</p></section>`).join('')}</div></div>`;
    const inp = el.querySelector('[data-q]'), out = el.querySelector('.tp-decout');
    const dec = () => {
      const v = inp.value; store.set('12-q', v);
      const c = parseCN(v), j = parseJIS(v);
      if (c) out.textContent = T('cnOut', { h: c.height, g: c.girth >= 80 ? T('chest') : T('waistW'), c: c.girth, ci: inch(c.girth), b: c.body || '—', m: c.dropM || '—', f: c.dropF || '—' });
      else if (j) out.textContent = T('jisOut', { n: j.no, b: j.body, h: t(j.heightName) });
      else out.textContent = v.trim() ? T('noParse') : '';
    };
    inp.addEventListener('input', dec); dec();
    return;
  }

  /* ---------- 打样轮次（总览 + 样衣种类） ---------- */
  if (view === 'samples') {
    ctx.setHelp(T('samplesHelp'));
    const td = today(), soonD = addDays(td, 3);
    const all = packs.flatMap(p => (p.rounds || []).map(r => ({ p, r })));
    const typeName = id => (data.samples.types.find(x => x.id === id) || { name: { zh: id } }).name;
    const need = all.filter(({ r }) => r.status !== 'approved' && (overdue(r, td) || (r.due && !r.reply && r.due <= soonD) || r.status === 'comment'))
      .sort((a, b) => (a.r.due || '9') < (b.r.due || '9') ? -1 : 1);
    const stages = ['color', 'dev', 'bulk'];
    el.innerHTML = `<div class="tp-app">${tabs}
      <section class="card tp-need"><h4>${esc(T('todo'))} · ${need.length}</h4>${need.length ? need.map(({ p, r }) => {
        const late = overdue(r, td);
        return `<a class="tp-act ${late ? 'tp-late' : 'tp-soon'}" href="#/12/p/${p.id}"><b>${esc(p.no || p.name || '—')}</b><span>${esc(t(typeName(r.type)))}</span><span>${esc(r.status === 'comment' ? T('st_comment') : late ? T('late') + ' ' + r.due : T('soon') + ' ' + r.due)}</span></a>`;
      }).join('') : `<p class="muted">${esc(T('noTodo'))}</p>`}
      ${all.length ? `<details><summary class="muted">${esc(T('allRounds'))} · ${all.length}</summary>${all.map(({ p, r }) => `<a class="tp-act" href="#/12/p/${p.id}"><b>${esc(p.no || '—')}</b><span>${esc(t(typeName(r.type)))}</span><span>${esc(T('st_' + r.status))} ${esc(r.sent || '')}</span></a>`).join('')}</details>` : ''}</section>
      ${stages.map(sg => `<h3 class="tp-sg">${esc(T('g_' + sg))}</h3><div class="tp-types">${data.samples.types.filter(x => x.stage === sg).map(x => `<details class="card tp-type"><summary>${nameLine({ ...x.name, kana: x.kana })}</summary><div class="tp-tbody">
        <h4>${esc(T('when'))}</h4><p>${tm(x.when, { nosay: true })}</p><h4>${esc(T('check'))}</h4><p>${tm(x.check, { nosay: true })}</p>
        <h4>${esc(T('lead'))}</h4><p>${tm(x.lead, { nosay: true })}</p><h4>${esc(T('tips'))}</h4><ul>${(x.tips || []).map(s => `<li>${tm(s, { nosay: true })}</li>`).join('')}</ul>
        <h4>${esc(T('talk'))}</h4>${talkHtml(x.talk)}</div></details>`).join('')}</div>`).join('')}
      <p class="muted tp-small">${esc(t(data.samples.note))} · ${esc(T('checked'))} ${esc(data.samples.checked)} · <a href="#/03/sampling">${esc(T('link03'))}</a> · <a href="#/14">${esc(T('link14'))}</a></p></div>`;
    return;
  }

  /* ---------- 单张工艺单 ---------- */
  if (view === 'p') {
    const P = packs.find(x => x.id === arg);
    if (!P) { ctx.go(''); return; }
    ctx.setHelp(T('packsHelp'));
    const bad = selfTest();
    const save = () => { P.updated = today(); savePacks(); };
    const fig = CATS[P.cat]?.fig || 'top';
    const sizes = P.sizes;
    const pomName = r => POM[r.p] ? t(POM[r.p]) : (r.name || r.p);
    const pomOpts = cur => Object.keys(POM).map(k => `<option value="${k}" ${k === cur ? 'selected' : ''}>${esc(t(POM[k]))} · ${esc(POM[k].ja)}</option>`).join('');
    const typeOpts = cur => data.samples.types.map(x => `<option value="${x.id}" ${x.id === cur ? 'selected' : ''}>${esc(t(x.name))}</option>`).join('');
    const baseRows = P.rows.map(r => grade(r, sizes, P.base)[P.base]);
    const roundHtml = (r, i) => {
      const fails = P.rows.filter((row, k) => judge(baseRows[k], (r.meas || {})[row.p], row.tol).ok === false).length;
      const late = overdue(r, today());
      return `<details class="card tp-round ${late ? 'tp-late' : ''}" ${i === P.rounds.length - 1 ? 'open' : ''}><summary><b>${esc(t((data.samples.types.find(x => x.id === r.type) || { name: { zh: r.type } }).name))}</b>
        <span class="tp-pill tp-st-${r.status}">${esc(T('st_' + r.status))}</span>${late ? `<span class="tp-pill tp-st-late">${esc(T('late'))}</span>` : ''}${fails ? `<span class="tp-pill tp-st-late">${esc(T('outN', { n: fails }))}</span>` : ''}<span class="muted">${esc(r.sent || '')}</span></summary>
        <div class="tp-rgrid">
          <label>${esc(T('r_type'))}<select data-rf="${i}.type">${typeOpts(r.type)}</select></label>
          <label>${esc(T('r_status'))}<select data-rf="${i}.status">${STAT.map(s => `<option value="${s}" ${s === r.status ? 'selected' : ''}>${esc(T('st_' + s))}</option>`).join('')}</select></label>
          <label>${esc(T('r_sent'))}<input type="date" data-rf="${i}.sent" value="${esc(r.sent || '')}"></label>
          <label>${esc(T('r_due'))}<input type="date" data-rf="${i}.due" value="${esc(r.due || '')}"></label>
          <label>${esc(T('r_track'))}<input data-rf="${i}.track" value="${esc(r.track || '')}"></label>
        </div>
        <label class="tp-full">${esc(T('r_reply'))}<textarea rows="3" data-rf="${i}.reply">${esc(r.reply || '')}</textarea></label>
        <h4>${esc(T('meas'))} · ${esc(sizes[P.base] || '')}</h4>
        <div class="tp-scroll"><table class="tp-meas"><tr><th>${esc(T('pom'))}</th><th>${esc(T('target'))}</th><th>${esc(T('actual'))}</th><th>${esc(T('diff'))}</th><th></th></tr>
        ${P.rows.map((row, k) => { const a = (r.meas || {})[row.p]; const j = judge(baseRows[k], a, row.tol);
          return `<tr><td>${esc(pomName(row))}</td><td>${baseRows[k]} ±${row.tol}</td><td><input type="number" step="0.1" inputmode="decimal" data-ms="${i}.${row.p}" value="${a ?? ''}"></td><td class="tp-d">${j.diff === null ? '' : (j.diff > 0 ? '+' : '') + j.diff}</td><td class="tp-j">${j.ok === null ? '' : `<span class="${j.ok ? 'ok' : 'bad'}">${esc(T(j.ok ? 'pass' : 'fail'))}</span>`}</td></tr>`; }).join('')}</table></div>
        <button class="chip" data-rdel="${i}">✕</button></details>`;
    };
    const bomTypes = ['fabric', 'trim', 'label', 'pack'];
    el.innerHTML = `<div class="tp-app">${tabs}
      ${bad.length ? `<p class="warnline">${esc(T('selftest'))}${esc(JSON.stringify(bad))}</p>` : ''}
      <div class="row tp-acts"><a class="chip" href="#/12">${esc(T('back'))}</a><span style="flex:1"></span><button class="chip on" data-print>${esc(T('print'))}</button><button class="chip" data-del>${esc(T('del'))}</button></div>
      <section class="card tp-sec"><h3>${esc(T('s_info'))}</h3><div class="tp-info">
        ${['no', 'name', 'client', 'season', 'rev'].map(k => `<label>${esc(T('f_' + k))}<input data-f="${k}" value="${esc(P[k] || '')}"></label>`).join('')}
        <label>${esc(T('f_cat'))}<input value="${esc(t(CATS[P.cat]))}" disabled></label></div></section>
      <section class="card tp-sec"><h3>${esc(T('s_spec'))}</h3>
        <div class="tp-info"><label>${esc(T('f_sizes'))}<input data-sizes value="${esc(sizes.join(', '))}"></label>
          <label>${esc(T('f_base'))}<select data-basesel>${sizes.map((s, i) => `<option value="${i}" ${i === P.base ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label></div>
        <div class="tp-specwrap"><div class="tp-figbox">${figure(fig, P.rows[store.get('12-hi', 0)]?.p)}<p class="muted tp-how"></p></div>
        <div class="tp-scroll"><table class="tp-spec"><tr><th>${esc(T('pom'))}</th>${sizes.map((s, i) => `<th class="${i === P.base ? 'tp-base' : ''}">${esc(s)}</th>`).join('')}<th>${esc(T('step'))}</th><th>${esc(T('tol'))}</th><th></th></tr>
          ${P.rows.map((r, k) => { const g = grade(r, sizes, P.base); return `<tr data-hi="${k}"><td><select data-rp="${k}">${pomOpts(r.p)}</select></td>
            ${g.map((v, i) => `<td class="${i === P.base ? 'tp-base' : ''} ${i !== P.base && r.over && r.over[i] !== undefined && r.over[i] !== null && r.over[i] !== '' ? 'tp-over' : ''}"><input type="number" step="0.1" inputmode="decimal" data-cell="${k}.${i}" value="${v}"></td>`).join('')}
            <td><input type="number" step="0.1" inputmode="decimal" data-rs="${k}.step" value="${r.step}"></td><td><input type="number" step="0.1" inputmode="decimal" data-rs="${k}.tol" value="${r.tol}"></td><td><button class="chip" data-rowdel="${k}">✕</button></td></tr>`; }).join('')}
        </table></div></div>
        <div class="row"><button class="chip" data-addpom>${esc(T('addPom'))}</button></div><p class="muted tp-small">${esc(T('specNote'))}</p></section>
      <section class="card tp-sec"><h3>${esc(T('s_notes'))}</h3><p class="muted tp-small">${esc(T('notesTip'))}</p>
        ${P.notes.map((n, i) => `<div class="tp-note"><span>${i + 1}.</span><input data-note="${i}" value="${esc(n)}"><button class="chip" data-notedel="${i}">✕</button></div>`).join('')}
        <div class="row"><button class="chip" data-addnote>${esc(T('addNote'))}</button></div>
        <div class="tp-phr">${PHRASES.map((p, i) => `<button class="chip" data-phr="${i}">${esc(p.zh)}</button>`).join('')}</div></section>
      <section class="card tp-sec"><h3>${esc(T('s_bom'))}</h3><div class="tp-scroll"><table class="tp-bom"><tr>${['b_type', 'b_item', 'b_spec', 'b_sup', 'b_use', 'b_unit', 'b_waste', 'b_price', 'b_cost'].map(k => `<th>${esc(T(k))}</th>`).join('')}<th></th></tr>
        ${P.bom.map((b, i) => `<tr><td><select data-b="${i}.type">${bomTypes.map(x => `<option value="${x}" ${x === b.type ? 'selected' : ''}>${esc(T('t_' + x))}</option>`).join('')}</select></td>
          ${['item', 'spec', 'sup'].map(k => `<td><input data-b="${i}.${k}" value="${esc(b[k] || '')}"></td>`).join('')}
          <td><input type="number" step="0.001" inputmode="decimal" data-b="${i}.use" value="${b.use ?? ''}"></td><td><input class="tp-unit" data-b="${i}.unit" value="${esc(b.unit || '')}"></td>
          <td><input type="number" step="0.1" inputmode="decimal" data-b="${i}.waste" value="${b.waste ?? ''}"></td><td><input type="number" step="0.01" inputmode="decimal" data-b="${i}.price" value="${b.price ?? ''}"></td>
          <td class="tp-bc">${bomLine(b).cost.toFixed(2)}</td><td><button class="chip" data-bdel="${i}">✕</button></td></tr>`).join('')}</table></div>
        <div class="row"><button class="chip" data-addbom>${esc(T('addBom'))}</button><span style="flex:1"></span><b>${esc(T('bomTotal'))}：<span class="tp-bt">${bomTotal(P.bom).toFixed(2)}</span></b></div>
        <p class="tp-small"><a href="#/08">${esc(T('to08'))}</a></p></section>
      <section class="card tp-sec"><h3>${esc(T('s_card'))}</h3><div class="tp-info">${['fabric', 'comp', 'weight', 'width', 'color', 'finish', 'mill'].map(k => `<label>${esc(T('c_' + k))}<input data-c="${k}" value="${esc(P.card[k] || '')}"></label>`).join('')}</div>
        <p class="muted tp-small">${esc(T('cardTip'))} <a href="#/15/maker">→ 15</a></p></section>
      <section class="tp-sec"><h3>${esc(T('s_rounds'))}</h3>${P.rounds.map(roundHtml).join('')}<div class="row"><button class="chip" data-addround>${esc(T('addRound'))}</button></div></section>
      <div class="tp-print"></div></div>`;
    const root = el.querySelector('.tp-app');
    const showHi = k => {
      const r = P.rows[k]; if (!r) return;
      store.set('12-hi', k);
      root.querySelector('.tp-figbox').innerHTML = figure(fig, r.p) + `<p class="muted tp-how"><b>${esc(pomName(r))}</b> · ${esc(POM[r.p]?.ja || '')}${say('ja', POM[r.p]?.ja || '')}<br>${esc(POM[r.p] ? t(POM[r.p].how) : '')}</p>`;
    };
    showHi(store.get('12-hi', 0));
    root.addEventListener('focusin', e => { const tr = e.target.closest('[data-hi]'); if (tr) showHi(+tr.dataset.hi); });
    root.addEventListener('change', e => {
      const d = e.target.dataset, v = e.target.value;
      if (d.f) { P[d.f] = v; save(); return; }
      if (d.sizes !== undefined) {
        const s = v.split(/[,，、\s]+/).map(x => x.trim()).filter(Boolean);
        if (s.length) { P.sizes = s; P.base = Math.min(P.base, s.length - 1); P.rows.forEach(r => (r.over = [])); }
        save(); return rerender();
      }
      if (d.basesel !== undefined) { const nb = +v; P.rows.forEach(r => { r.base = grade(r, P.sizes, P.base)[nb]; r.over = []; }); P.base = nb; save(); return rerender(); }
      if (d.rp) { P.rows[+d.rp].p = v; save(); return rerender(); }
      if (d.cell) {
        const [k, i] = d.cell.split('.').map(Number); const r = P.rows[k];
        if (i === P.base) r.base = +v; else { r.over = r.over || []; r.over[i] = v === '' ? null : +v; }
        save(); return rerender();
      }
      if (d.rs) { const [k, f] = d.rs.split('.'); P.rows[+k][f] = +v; save(); return rerender(); }
      if (d.note) { P.notes[+d.note] = v; save(); return; }
      if (d.b) { const [i, f] = d.b.split('.'); P.bom[+i][f] = ['use', 'waste', 'price'].includes(f) ? (v === '' ? '' : +v) : v; save(); return rerender(); }
      if (d.c) { P.card[d.c] = v; save(); return; }
      if (d.rf) { const [i, f] = d.rf.split('.'); P.rounds[+i][f] = v; save(); return rerender(); }
      if (d.ms) { const [i, p] = d.ms.split('.'); const r = P.rounds[+i]; r.meas = r.meas || {}; r.meas[p] = v === '' ? '' : +v; save(); return rerender(); }
    });
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.addpom !== undefined) { P.rows.push({ p: 'body-length', base: 0, step: 0, tol: 1, over: [] }); }
      else if (d.rowdel) P.rows.splice(+d.rowdel, 1);
      else if (d.addnote !== undefined) P.notes.push('');
      else if (d.notedel) P.notes.splice(+d.notedel, 1);
      else if (d.phr) P.notes.push(PHRASES[+d.phr].zh + ' / ' + PHRASES[+d.phr].ja);
      else if (d.addbom !== undefined) P.bom.push({ type: 'trim', item: '', spec: '', sup: '', use: 1, unit: '', waste: 0, price: 0 });
      else if (d.bdel) P.bom.splice(+d.bdel, 1);
      else if (d.addround !== undefined) { const last = P.rounds[P.rounds.length - 1]; const order = data.samples.types.map(x => x.id); const nx = last ? order[Math.min(order.indexOf(last.type) + 1, order.length - 1)] : 'proto'; P.rounds.push({ id: uid(), type: nx, sent: '', due: '', status: 'making', reply: '', track: '', meas: {} }); }
      else if (d.rdel) P.rounds.splice(+d.rdel, 1);
      else if (d.del !== undefined) {
        if (!b.classList.contains('tp-sure')) { b.classList.add('tp-sure'); b.textContent = T('delSure'); return; }
        packs.splice(packs.indexOf(P), 1); savePacks(); return ctx.go('');
      } else if (d.print !== undefined) return doPrint();
      else return;
      save(); rerender();
    });
    function doPrint() {
      const zj = (a, b) => `${esc(a)}<span class="ja">${esc(b)}</span>`;
      const g = P.rows.map(r => grade(r, sizes, P.base));
      root.querySelector('.tp-print').innerHTML = `<h1>${zj('工艺单', '仕様書')}</h1>
        <table class="pt"><tr><th>${zj('款号', '品番')}</th><td>${esc(P.no)}</td><th>${zj('品名', '品名')}</th><td>${esc(P.name)}</td></tr>
        <tr><th>${zj('客户', '取引先')}</th><td>${esc(P.client)}</td><th>${zj('季度 / 版本', 'シーズン・版')}</th><td>${esc(P.season)} · ${esc(P.rev)}</td></tr></table>
        <h2>${zj('尺寸表（cm，平铺）', '寸法表（cm・平置き）')}</h2><table class="pt"><tr><th></th>${sizes.map(s => `<th>${esc(s)}</th>`).join('')}<th>±</th></tr>
        ${P.rows.map((r, k) => `<tr><td>${zj(POM[r.p]?.zh || r.p, POM[r.p]?.ja || '')}</td>${g[k].map(v => `<td>${v}</td>`).join('')}<td>${r.tol}</td></tr>`).join('')}</table>
        <h2>${zj('工艺说明', '縫製仕様')}</h2><ol>${P.notes.filter(Boolean).map(n => `<li>${esc(n)}</li>`).join('')}</ol>
        <h2>${zj('物料清单', '資材表')}</h2><table class="pt"><tr><th>${zj('物料', '品目')}</th><th>${zj('规格', '規格')}</th><th>${zj('用量', '用尺')}</th><th>${zj('单位', '単位')}</th></tr>
        ${P.bom.map(b => `<tr><td>${esc(b.item)}</td><td>${esc(b.spec)}</td><td>${esc(b.use)}</td><td>${esc(b.unit)}</td></tr>`).join('')}</table>
        <h2>${zj('面辅料卡', '素材カード')}</h2><table class="pt">${['fabric', 'comp', 'weight', 'width', 'color', 'finish'].map(k => `<tr><th>${zj(L['c_' + k].zh, L['c_' + k].ja)}</th><td>${esc(P.card[k] || '')}</td></tr>`).join('')}</table>
        <div class="swatch">${zj('小样贴这里', '生地見本貼付欄')}</div>`;
      document.body.classList.add('tp-printing');
      const done = () => { document.body.classList.remove('tp-printing'); window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      window.print();
    }
    return;
  }

  /* ---------- 工艺单列表 ---------- */
  ctx.setHelp(T('packsHelp'));
  const td = today();
  el.innerHTML = `<div class="tp-app">${tabs}
    <div class="row tp-acts">${Object.keys(CATS).map(c => `<button class="chip" data-new="${c}">${esc(T('newPack'))} · ${esc(t(CATS[c]))}</button>`).join('')}</div>
    ${packs.length ? `<div class="tp-list">${packs.map(p => {
      const last = (p.rounds || [])[p.rounds.length - 1];
      const late = (p.rounds || []).some(r => overdue(r, td));
      return `<a class="card tp-pack ${late ? 'tp-late' : ''}" href="#/12/p/${p.id}"><b>${esc(p.no || '—')}</b><span>${esc(p.name || '')}</span>
        <span class="muted">${esc(t(CATS[p.cat]))} · ${p.rows.length} ${esc(T('pom'))} · ${esc(p.client || '')}</span>
        <span class="muted">${last ? esc(t((data.samples.types.find(x => x.id === last.type) || { name: { zh: '' } }).name)) + ' · ' + esc(T('st_' + last.status)) : ''}${late ? ' · ' + esc(T('late')) : ''}</span></a>`;
    }).join('')}</div>` : `<section class="card tp-empty"><p>${esc(T('empty'))}</p><button class="chip on" data-demo>${esc(T('demo'))}</button></section>`}
    <div class="row tp-acts"><button class="chip" data-exp>${esc(T('exp'))}</button><label class="chip tp-imp">${esc(T('imp'))}<input type="file" accept="application/json" hidden data-imp></label><span class="muted tp-impmsg"></span></div></div>`;
  const root = el.querySelector('.tp-app');
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.new) { const p = blankPack(b.dataset.new); packs.unshift(p); savePacks(); ctx.go('p/' + p.id); }
    else if (b.dataset.demo !== undefined) { const p = demoPack(); packs.unshift(p); savePacks(); ctx.go('p/' + p.id); }
    else if (b.dataset.exp !== undefined) {
      const url = URL.createObjectURL(new Blob([JSON.stringify({ app: '12-tech-pack', packs }, null, 1)], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = `tech-packs-${td}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });
  root.querySelector('[data-imp]').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    const msg = root.querySelector('.tp-impmsg');
    try {
      const j = JSON.parse(await f.text());
      const arr = (j.packs || []).filter(p => p && p.id && Array.isArray(p.rows) && Array.isArray(p.sizes));
      if (!arr.length) throw 0;
      for (const p of arr) { const i = packs.findIndex(x => x.id === p.id); p.notes ||= []; p.bom ||= []; p.card ||= {}; p.rounds ||= []; if (i >= 0) packs[i] = p; else packs.push(p); }
      savePacks(); rerender(); setTimeout(() => { const m = el.querySelector('.tp-impmsg'); if (m) m.textContent = T('impOk', { n: arr.length }); });
    } catch { msg.textContent = T('impBad'); }
  });
}
export default { render };
