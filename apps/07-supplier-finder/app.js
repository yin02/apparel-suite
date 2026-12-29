// 07 供应商地图：30 个产区（示意图 + 卡片 + 详情）/ 去哪找（展会倒计时、平台、市场、名录）/ 核资质 12 步 / 我的供应商（真实单价比价、核查打勾、要我处理）/ 询价单（三语，只起草不发）
import { STATUS, WEIGHTS, landed, checkState, rank, actions, nextFair, selfTest as calcTest } from './supplier.js';
export const selfTest = calcTest;

const TYPES = ['fabric', 'yarn', 'trim', 'factory', 'dye'];
const STYPES = ['fabric', 'trim', 'factory'];
const KINDS = ['fair', 'b2b', 'market', 'body', 'data'];
const STAGES = ['desk', 'sample', 'visit', 'order'];
const L = {
  map: { zh: '产区', en: 'Clusters', ja: '産地' }, find: { zh: '去哪找', en: 'Where to look', ja: '探し方' }, check: { zh: '核资质', en: 'Vetting', ja: '審査' }, mine: { zh: '我的供应商', en: 'My suppliers', ja: '自社リスト' }, ask: { zh: '询价单', en: 'Inquiry', ja: '見積依頼' },
  loading: { zh: '加载中…', en: 'Loading…', ja: '読み込み中…' }, empty: { zh: '数据还在写，稍后刷新', en: 'Data is still being written', ja: 'データ作成中' },
  mapHelp: { zh: '面料、辅料、成衣厂的主要产区。先点上面要找的东西，图和卡片一起筛；点圆点或卡片看详情。\n图只按经纬度标位置，是示意图，不画边界。起订量、交期、价格档都是行业经验估算，以对方报价为准。', en: 'Main sourcing clusters. Filter by what you need, then tap a dot or card. The map only plots coordinates. MOQ, lead time and price level are estimates.', ja: '主な産地。探すものを選ぶと図とカードが絞り込まれます。図は緯度経度のみの略図。ロット・納期・価格帯は目安です。' },
  findHelp: { zh: '展会、平台、实体市场、协会名录。展会按「离现在最近」排，日期来自官网，没公布的写「还没公布」。去之前再到官网看一眼。', en: 'Fairs, platforms, markets, directories. Fairs sort by next date; check the official site before travelling.', ja: '展示会・プラットフォーム・市場・名簿。展示会は開催が近い順。出発前に公式サイトで再確認を。' },
  checkHelp: { zh: '按先后顺序核。红色「必过」没过就别下单。\n要给某一家打勾，到「我的供应商」里点开那一家。', en: 'Work through in order. Fail a red “must pass” item and you should not order. Tick items per supplier in My suppliers.', ja: '順番に確認。赤い「必須」が不合格なら発注しない。取引先ごとのチェックは「自社リスト」で。' },
  mineHelp: { zh: '把问到的价格填进来，自动比「真实单价」：\n· 含税价先除 1.13，美元按你填的汇率换\n· 起订量比你要的多，多买的也算进成本\n· 运费、打样费摊到每个单位\n必过项没过的排最后。数据只在这台浏览器，换设备前先导出。', en: 'Compares the real unit cost: VAT removed, USD converted, surplus from MOQ and freight spread over what you need. Suppliers failing a must-pass item go last. Data stays in this browser.', ja: '実質単価で比較：増値税を除き、USDを換算し、ロット余剰と運賃を必要量に配賦。必須項目が不合格なら最下位。データはこのブラウザのみ。' },
  askHelp: { zh: '选要找什么、填几格，自动写好中 / 英 / 日三份询价单，点复制自己发。这里不会替你发出去。', en: 'Pick what you need, fill a few fields and copy the inquiry in Chinese, English or Japanese. Nothing is sent for you.', ja: '項目を入力すると中・英・日の見積依頼文を作成。コピーして自分で送信します。自動送信はしません。' },
  all: { zh: '全部', en: 'All', ja: 'すべて' }, fabric: { zh: '面料', en: 'Fabric', ja: '生地' }, yarn: { zh: '纱线', en: 'Yarn', ja: '糸' }, trim: { zh: '辅料', en: 'Trims', ja: '副資材' }, factory: { zh: '成衣厂', en: 'Garment factories', ja: '縫製工場' }, dye: { zh: '印染', en: 'Dyeing', ja: '染色加工' },
  cn: { zh: '中国', en: 'China', ja: '中国' }, sea: { zh: '海外', en: 'Overseas', ja: '海外' },
  p_delta: { zh: '长三角', en: 'Yangtze Delta', ja: '長江デルタ' }, p_south: { zh: '华南', en: 'South China', ja: '華南' }, p_world: { zh: '全部位置', en: 'All locations', ja: '全体' },
  q: { zh: '搜产品 / 地名', en: 'Search product / place', ja: '製品・地名で検索' }, none: { zh: '没有符合的产区', en: 'No match', ja: '該当なし' },
  jp4: { zh: '只看对日单熟的（4 分以上）', en: 'Japan-ready only (4+)', ja: '日本向けに慣れた産地のみ（4以上）' },
  japan: { zh: '对日单熟悉度', en: 'Japan-order experience', ja: '日本向けの慣れ' }, price: { zh: '价格档', en: 'Price level', ja: '価格帯' }, moq: { zh: '起订量', en: 'MOQ', ja: 'ロット' }, lead: { zh: '交期', en: 'Lead time', ja: '納期' },
  est: { zh: '估算', en: 'Estimate', ja: '目安' }, ver: { zh: '有出处', en: 'Sourced', ja: '出典あり' }, unver: { zh: '未核实', en: 'Unverified', ja: '未確認' },
  back: { zh: '← 返回产区', en: '← Back', ja: '← 産地一覧' }, products: { zh: '主打产品', en: 'Main products', ja: '主な製品' }, fabs: { zh: '相关面料（01）', en: 'Fabrics (app 01)', ja: '関連素材（01）' },
  good: { zh: '什么时候来这里找', en: 'Come here when', ja: 'ここで探すとき' }, notfor: { zh: '什么时候别来', en: 'Skip it when', ja: '向かないとき' }, how: { zh: '到了怎么找', en: 'How to work it', ja: '現地での探し方' }, howc: { zh: '怎么查', en: 'How to check', ja: '確認方法' }, traps: { zh: '常见坑', en: 'Common traps', ja: 'よくある落とし穴' },
  nums: { zh: '硬数字', en: 'Hard numbers', ja: 'データ' }, talk: { zh: '我们会这样说', en: 'What we say', ja: '会話例' }, srcs: { zh: '出处', en: 'Sources', ja: '出典' }, checked: { zh: '核对于 {d}', en: 'Checked {d}', ja: '{d} 確認' }, notyet: { zh: '还没核实：', en: 'Not verified: ', ja: '未確認：' },
  addHere: { zh: '+ 记一家这里的供应商', en: '+ Add a supplier here', ja: '+ この産地の取引先を登録' }, askHere: { zh: '写询价单 →', en: 'Write an inquiry →', ja: '見積依頼を書く →' },
  k_fair: { zh: '展会', en: 'Fairs', ja: '展示会' }, k_b2b: { zh: '线上平台', en: 'Platforms', ja: 'プラットフォーム' }, k_market: { zh: '实体市场', en: 'Markets', ja: '市場' }, k_body: { zh: '协会 / 官方名录', en: 'Associations / directories', ja: '協会・公的名簿' }, k_data: { zh: '数据', en: 'Data', ja: 'データ' },
  inDays: { zh: '还有 {n} 天', en: 'in {n} days', ja: 'あと{n}日' }, now: { zh: '正在开', en: 'On now', ja: '開催中' }, tba: { zh: '下一届日期还没公布 / 没查到', en: 'Next dates not found yet', ja: '次回日程は未確認' },
  finds: { zh: '能找到', en: 'You can find', ja: '見つかるもの' }, cost: { zh: '花费', en: 'Cost', ja: '費用' }, steps: { zh: '怎么用', en: 'How to use it', ja: '使い方' }, must: { zh: '必问', en: 'Always ask', ja: '必ず聞く' }, site: { zh: '打开官网 ↗', en: 'Official site ↗', ja: '公式サイト ↗' },
  s_desk: { zh: '① 坐办公室查', en: '1 Desk check', ja: '① 机上確認' }, s_sample: { zh: '② 看样', en: '2 Samples', ja: '② サンプル確認' }, s_visit: { zh: '③ 看厂', en: '3 Factory visit', ja: '③ 工場訪問' }, s_order: { zh: '④ 下单前', en: '4 Before ordering', ja: '④ 発注前' },
  w3: { zh: '必过', en: 'Must pass', ja: '必須' }, w2: { zh: '重要', en: 'Important', ja: '重要' }, w1: { zh: '加分', en: 'Nice to have', ja: '加点' },
  pass: { zh: '过关标准', en: 'Pass if', ja: '合格基準' }, red: { zh: '危险信号', en: 'Red flags', ja: '危険信号' }, goSite: { zh: '去查 ↗', en: 'Look up ↗', ja: '照会 ↗' },
  needs: { zh: '要我处理', en: 'Needs me', ja: '要対応' }, clear: { zh: '没有要处理的 ✓', en: 'All clear ✓', ja: '対応待ちなし ✓' }, a_due: { zh: '该跟进了（{n}）', en: 'Follow up ({n})', ja: '要フォロー（{n}）' }, a_blocked: { zh: '在合作，但有必过项没过', en: 'Active, but failed a must-pass item', ja: '取引中だが必須項目が不合格' }, a_todo3: { zh: '在合作，还有 {n} 项必过没核', en: 'Active with {n} must-pass items unchecked', ja: '取引中、必須{n}項目が未確認' },
  need: { zh: '我要买 / 要做', en: 'What I need', ja: '必要な内容' }, qty: { zh: '数量', en: 'Quantity', ja: '数量' }, days: { zh: '几天内要到', en: 'Needed within (days)', ja: '希望納期（日）' }, fx: { zh: '1 美元 = ? 人民币', en: 'CNY per USD', ja: '1USD＝何元' },
  weights: { zh: '我更看重', en: 'I care about', ja: '重視する点' }, w_price: { zh: '价格', en: 'Price', ja: '価格' }, w_lead: { zh: '交期', en: 'Lead time', ja: '納期' }, w_quality: { zh: '品质', en: 'Quality', ja: '品質' }, w_check: { zh: '资质', en: 'Vetting', ja: '審査' },
  add: { zh: '+ 加一家', en: '+ Add supplier', ja: '+ 追加' }, name: { zh: '名字', en: 'Name', ja: '名称' }, cluster: { zh: '产区', en: 'Cluster', ja: '産地' }, type: { zh: '类型', en: 'Type', ja: '種類' }, uprice: { zh: '单价', en: 'Unit price', ja: '単価' }, cur: { zh: '币种', en: 'Currency', ja: '通貨' }, tax: { zh: '价格含税（13%）', en: 'Price includes 13% VAT', ja: '増値税13%込み' }, unit: { zh: '单位', en: 'Unit', ja: '単位' }, moqN: { zh: '起订量（同单位）', en: 'MOQ (same unit)', ja: '最小ロット（同単位）' }, leadN: { zh: '交期（天）', en: 'Lead time (days)', ja: '納期（日）' }, freight: { zh: '运费 + 打样费（元，整单）', en: 'Freight + sampling (CNY, total)', ja: '運賃＋サンプル費（元・合計）' }, qual: { zh: '品质（看过样再打）', en: 'Quality (after samples)', ja: '品質（サンプル確認後）' }, status: { zh: '进度', en: 'Status', ja: '状態' }, next: { zh: '下次跟进', en: 'Next follow-up', ja: '次回連絡日' }, note: { zh: '备注', en: 'Notes', ja: 'メモ' },
  st_new: { zh: '刚认识', en: 'New', ja: '新規' }, st_sample: { zh: '在打样', en: 'Sampling', ja: 'サンプル中' }, st_active: { zh: '在合作', en: 'Active', ja: '取引中' }, st_drop: { zh: '淘汰', en: 'Dropped', ja: '見送り' },
  eff: { zh: '真实单价', en: 'Real unit cost', ja: '実質単価' }, score: { zh: '总分', en: 'Score', ja: '総合点' }, best: { zh: '最便宜', en: 'Cheapest', ja: '最安' }, over: { zh: '多买 {n}', en: '{n} surplus', ja: '余剰 {n}' }, fits: { zh: '来得及', en: 'On time', ja: '間に合う' }, late: { zh: '晚 {n} 天', en: '{n}d late', ja: '{n}日遅れ' }, blocked: { zh: '必过项没过', en: 'Failed must-pass', ja: '必須不合格' }, unitBad: { zh: '按 {u} 报的，单位不同没法比', en: 'Quoted per {u} — not comparable', ja: '{u}単位の見積のため比較不可' }, noPrice: { zh: '还没报价', en: 'No quote yet', ja: '見積なし' }, checks: { zh: '核查', en: 'Vetting', ja: '審査' },
  mineEmpty: { zh: '还没有供应商。点「+ 加一家」，或先放三家示例看看怎么比。', en: 'No suppliers yet. Add one, or load three samples.', ja: 'まだ登録がありません。追加するか、サンプル3件で試せます。' }, demo: { zh: '放三家示例', en: 'Load 3 samples', ja: 'サンプル3件' }, typeEmpty: { zh: '这一类还没有供应商', en: 'None of this type yet', ja: 'この種類はまだありません' }, dropped: { zh: '已淘汰 {n} 家', en: '{n} dropped', ja: '見送り {n}件' },
  exp: { zh: '导出 JSON', en: 'Export JSON', ja: 'JSON書き出し' }, imp: { zh: '导入 JSON（覆盖）', en: 'Import JSON (replaces)', ja: 'JSON読み込み（上書き）' }, impOk: { zh: '导入了 {n} 家', en: 'Imported {n}', ja: '{n}件読み込み' }, impBad: { zh: '文件不对，没导入', en: 'Invalid file', ja: 'ファイルが不正' },
  del: { zh: '删除', en: 'Delete', ja: '削除' }, delAsk: { zh: '再点一次确认', en: 'Click again to confirm', ja: 'もう一度で削除' }, okB: { zh: '过', en: 'OK', ja: '可' }, badB: { zh: '不过', en: 'Fail', ja: '否' }, backMine: { zh: '← 返回比价', en: '← Back to comparison', ja: '← 比較へ' }, checkFor: { zh: '核资质（点一次记上，再点取消）', en: 'Vetting (tap to set, tap again to clear)', ja: '審査（もう一度押すと取消）' },
  item: { zh: '品名 / 规格', en: 'Item / spec', ja: '品名・規格' }, use: { zh: '用来做什么', en: 'End use', ja: '用途' }, when: { zh: '希望到货日', en: 'Required date', ja: '希望納期' }, me: { zh: '我们的名字', en: 'Our name', ja: '当社名' }, pickQ: { zh: '要问的（可取消）', en: 'Questions (untick to drop)', ja: '質問項目（外せます）' }, copy: { zh: '复制', en: 'Copy', ja: 'コピー' }, copied: { zh: '已复制 ✓', en: 'Copied ✓', ja: 'コピー済み ✓' }, copyBad: { zh: '复制失败，长按选中', en: 'Copy failed — select manually', ja: 'コピー失敗。手動で選択' },
  to08: { zh: '拿真实单价去 08 算报价 →', en: 'Cost it in app 08 →', ja: '08で原価計算 →' }, to17: { zh: '转产税率在 17 比 →', en: 'Compare duties in 17 →', ja: '関税比較は17 →' }, to12: { zh: '工艺单在 12 写 →', en: 'Tech pack in 12 →', ja: '仕様書は12 →' },
};
const FILES = ['cn', 'sea', 'find', 'check', 'ask'];
let D = null, FAB = null;
async function load() {
  if (D) return;
  const j = u => fetch(u).then(r => (r.ok ? r.json() : [])).catch(() => []);
  const a = await Promise.all(FILES.map(f => j(`data/07/${f}.json`)));
  const fb = await Promise.all(['plant', 'animal', 'regenerated', 'synthetic', 'structure'].map(f => j(`data/01/${f}.json`)));
  FAB = Object.fromEntries(fb.flat().map(x => [x.id, x.name]));
  D = { areas: [...a[0], ...a[1]], find: a[2], check: a[3], ask: a[4] };
}
function ensureCss() {
  if (document.getElementById('css-07')) return;
  const l = document.createElement('link');
  l.id = 'css-07'; l.rel = 'stylesheet'; l.href = 'apps/07-supplier-finder/app.css';
  document.head.appendChild(l);
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* 示意图：按经纬度落点，名字自动避让 */
const PANELS = { delta: [118.8, 122.5, 29.3, 32.5], south: [112.2, 119.4, 21.8, 25.6], world: [24, 142, -10, 42] };
export function layout(list, box, W, H) {
  const [x0, x1, y0, y1] = box, put = [], out = [];
  const pts = list.filter(a => a.lon >= x0 && a.lon <= x1 && a.lat >= y0 && a.lat <= y1).map(a => ({ a, x: (a.lon - x0) / (x1 - x0) * W, y: (y1 - a.lat) / (y1 - y0) * H }));
  for (const p of pts) put.push([p.x - 7, p.y - 7, p.x + 7, p.y + 7]);
  const hit = b => b[0] < 2 || b[2] > W - 2 || b[1] < 2 || b[3] > H - 2 || put.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
  for (const p of pts) {
    const w = [...p.label || p.a.label].reduce((s, c) => s + (c.charCodeAt(0) > 255 ? 12 : 6.8), 0), h = 14;
    const c = [[p.x + 9, p.y - 7], [p.x - 9 - w, p.y - 7], [p.x - w / 2, p.y - 23], [p.x - w / 2, p.y + 9], [p.x + 7, p.y - 20], [p.x + 7, p.y + 7], [p.x - 7 - w, p.y - 20], [p.x - 7 - w, p.y + 7]];
    const s = c.find(([x, y]) => !hit([x, y, x + w, y + h]));
    if (s) { put.push([s[0], s[1], s[0] + w, s[1] + h]); out.push({ ...p, tx: s[0], ty: s[1] + 11 }); } else out.push(p);
  }
  return out;
}

async function render(el, ctx) {
  const { t, tm, esc, store, say } = ctx;
  ensureCss();
  const T = (k, o) => (t(L[k]) || k).replace(/\{(\w+)\}/g, (_, x) => (o || {})[x] ?? '');
  const ns = { nosay: true };
  if (!D) el.innerHTML = `<div class="muted">${esc(T('loading'))}</div>`;
  await load();
  if (!D.areas.length) { el.innerHTML = `<div class="card" style="padding:20px">${esc(T('empty'))}</div>`; return; }
  const areas = Object.fromEntries(D.areas.map(a => [a.id, a]));
  const [s0, s1] = (ctx.sub || '').split('/');
  const mode = ['find', 'check', 'mine', 'ask'].includes(s0) ? s0 : areas[s0] ? 'detail' : 'map';
  const T0 = today();
  const root = document.createElement('div');
  root.className = 's7';
  el.innerHTML = ''; el.appendChild(root);
  const tabs = `<div class="s7-tabs row">${['map', 'find', 'check', 'mine', 'ask'].map(m => `<a class="chip ${m === mode || (m === 'map' && mode === 'detail') ? 'on' : ''}" href="#/07${m === 'map' ? '' : '/' + m}">${esc(T(m))}</a>`).join('')}</div>`;
  const dots = (n, m = 5) => `<span class="s7-q">${'●'.repeat(n)}${'○'.repeat(m - n)}</span>`;
  const ty = x => `<span class="tag s7-${x}">${esc(T(x))}</span>`;
  const ul = a => `<ul>${(a || []).map(x => `<li>${tm(x, ns)}</li>`).join('')}</ul>`;
  const ver = v => `<span class="${v ? 's7-ok' : 's7-unv'}">${esc(T(v ? 'ver' : 'unver'))}</span>`;
  const est = v => (v?.est ? ` <span class="s7-unv">${esc(T('est'))}</span>` : '');
  const nm = x => `<div class="s7-line"><b>EN</b>${esc(x.name.en)}${say('en', x.name.en)}</div><div class="s7-line"><b>日</b>${esc(x.name.ja)}${x.kana && x.kana !== x.name.ja ? ` <span class="muted">${esc(x.kana)}</span>` : ''}${say('ja', x.name.ja)}</div>`;
  const srcs = x => `<div class="s7-src s7-s">${(x.sources || []).map(r => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)} ↗</a>${r.note ? `<span class="muted"> ${esc(t(r.note))}</span>` : ''}`).join('<br>')}
    ${(x.unverified || []).length ? `<div class="warnline">${esc(T('notyet'))}${x.unverified.map(u => esc(t(u))).join('；')}</div>` : ''}<div class="muted">${esc(T('checked', { d: x.checked }))}</div></div>`;

  /* ---------- 产区 ---------- */
  if (mode === 'map') {
    ctx.setHelp(T('mapHelp'));
    const F = Object.assign({ type: '', where: '', jp: false, panel: 'delta' }, store.get('07-filter', {}));
    root.innerHTML = tabs + `<div class="s7-bar row"></div><div class="s7-map card"></div><div class="s7-grid"></div>`;
    let q = '';
    const inp = document.createElement('input');
    inp.className = 's7-in'; inp.placeholder = T('q'); inp.dataset.q = '';
    const draw = () => {
      const hit = a => (!F.type || a.types.includes(F.type)) && (!F.where || (a.country === 'cn') === (F.where === 'cn')) && (!F.jp || a.japan >= 4)
        && (!q || JSON.stringify([a.name, a.kana, a.place, a.one, a.products, (a.fabrics || []).map(f => FAB[f])]).toLowerCase().includes(q));
      const list = D.areas.filter(hit).sort((a, b) => (a.country !== 'cn') - (b.country !== 'cn') || b.japan - a.japan);
      const bar = root.querySelector('.s7-bar');
      const chip = (k, v, lab, on) => `<button type="button" class="chip ${on ? 'on' : ''}" data-${k}="${v}">${esc(lab)}</button>`;
      const focus = document.activeElement === inp;
      bar.innerHTML = chip('type', '', T('all'), !F.type) + TYPES.map(x => chip('type', x, T(x), F.type === x)).join('') + '<i class="s7-sep"></i>' + ['cn', 'sea'].map(x => chip('where', x, T(x), F.where === x)).join('') + chip('jp', '1', T('jp4'), F.jp);
      bar.appendChild(inp); if (focus) inp.focus();
      const [W, H] = innerWidth < 760 ? [350, 300] : [640, 330];
      const lab = list.map(a => ({ ...a, label: t(a.name).replace(/[（(].*/, '').trim() }));
      const pts = layout(lab, PANELS[F.panel], W, H);
      const [x0, x1, y0, y1] = PANELS[F.panel], step = F.panel === 'world' ? 20 : 1;
      let grid = '';
      for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) { const X = (x - x0) / (x1 - x0) * W; grid += `<line x1="${X}" x2="${X}" y1="0" y2="${H}"/><text x="${X + 3}" y="${H - 4}">${x}°E</text>`; }
      for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) { const Y = (y1 - y) / (y1 - y0) * H; grid += `<line x1="0" x2="${W}" y1="${Y}" y2="${Y}"/><text x="3" y="${Y - 3}">${Math.abs(y)}°${y < 0 ? 'S' : 'N'}</text>`; }
      root.querySelector('.s7-map').innerHTML = `<div class="row">${Object.keys(PANELS).map(p => chip('panel', p, `${T('p_' + p)} ${lab.filter(a => { const b = PANELS[p]; return a.lon >= b[0] && a.lon <= b[1] && a.lat >= b[2] && a.lat <= b[3]; }).length}`, F.panel === p)).join('')}<span class="s7-flex"></span>${TYPES.map(x => `<span class="s7-key"><i class="s7-${x}"></i>${esc(T(x))}</span>`).join('')}</div>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(T('map'))}"><g class="s7-gr">${grid}</g>${pts.map(p => `<a href="#/07/${p.a.id}"><title>${esc(t(p.a.name))} · ${esc(t(p.a.one))}</title><circle class="hit" cx="${p.x}" cy="${p.y}" r="12"/><circle class="s7-${p.a.types[0]}" cx="${p.x}" cy="${p.y}" r="6"/>${p.tx != null ? `<text x="${p.tx}" y="${p.ty}">${esc(p.a.label)}</text>` : ''}</a>`).join('')}</svg>`;
      root.querySelector('.s7-grid').innerHTML = list.map(a => `<a class="card s7-card" href="#/07/${a.id}">
        <div class="row"><h3>${esc(t(a.name))}</h3><span class="s7-flex"></span>${a.types.map(ty).join('')}</div>
        <div class="muted s7-s">${esc(t(a.place))}</div><p>${tm(a.one, ns)}</p>
        <div class="row s7-pr">${a.products.slice(0, 4).map(p => `<span class="s7-pill">${esc(t(p))}</span>`).join('')}</div>
        <div class="row s7-s s7-foot"><span class="muted">${esc(T('japan'))}</span>${dots(a.japan)}<span class="s7-flex"></span><span class="muted">${esc(T('price'))}</span><b>${'¥'.repeat(a.price)}</b></div></a>`).join('') || `<p class="muted">${esc(T('none'))}</p>`;
    };
    inp.addEventListener('input', () => { q = inp.value.trim().toLowerCase(); draw(); });
    root.addEventListener('click', e => {
      const b = e.target.closest('button[data-type],button[data-where],button[data-jp],button[data-panel]');
      if (!b) return;
      if ('type' in b.dataset) F.type = b.dataset.type;
      if ('where' in b.dataset) { F.where = F.where === b.dataset.where ? '' : b.dataset.where; if (F.where === 'sea') F.panel = 'world'; }
      if ('jp' in b.dataset) F.jp = !F.jp;
      if ('panel' in b.dataset) F.panel = b.dataset.panel;
      store.set('07-filter', F); draw();
    });
    draw();
    return;
  }

  /* ---------- 产区详情 ---------- */
  if (mode === 'detail') {
    ctx.setHelp(T('mapHelp'));
    const a = areas[s0];
    const sec = (k, b, c = '') => `<section class="card s7-sec ${c}"><h4>${esc(T(k))}</h4>${b}</section>`;
    const st = a.types.find(x => STYPES.includes(x)) || 'fabric';
    root.innerHTML = tabs + `<a class="s7-back" href="#/07">${esc(T('back'))}</a>
      <div class="card s7-head"><div class="row"><h2>${esc(ctx.lang === 'mix' ? a.name.zh : t(a.name))}</h2>${a.types.map(ty).join('')}${ver(a.verified)}</div>
        <div class="muted s7-s">${esc(t(a.place))}</div>${nm(a)}<p>${tm(a.one, ns)}</p>
        <div class="s7-kv"><div><span>${esc(T('moq'))}${est(a.moq)}</span><b>${esc(t(a.moq.v))}</b></div><div><span>${esc(T('lead'))}${est(a.lead)}</span><b>${esc(t(a.lead.v))}</b></div><div><span>${esc(T('price'))} <span class="s7-unv">${esc(T('est'))}</span></span><b>${'¥'.repeat(a.price)}<span class="muted">${'¥'.repeat(3 - a.price)}</span></b></div><div><span>${esc(T('japan'))} <span class="s7-unv">${esc(T('est'))}</span></span>${dots(a.japan)}</div></div>
        <div class="row"><button class="chip on" data-add>${esc(T('addHere'))}</button><a class="chip" href="#/07/ask/${st}">${esc(T('askHere'))}</a></div></div>
      <div class="s7-cols">
        ${sec('good', `<p>${tm(a.good_for, ns)}</p>`, 's7-star')}${sec('notfor', `<p>${tm(a.not_for, ns)}</p>`, 's7-bad')}
        ${sec('products', `<div class="row">${a.products.map(p => `<span class="s7-pill">${tm(p, ns)}</span>`).join('')}</div>${(a.fabrics || []).length ? `<h4>${esc(T('fabs'))}</h4><div class="row">${a.fabrics.map(f => `<a class="chip" href="#/01/${f}">${esc(t(FAB[f]) || f)}</a>`).join('')}</div>` : ''}`)}
        ${sec('how', ul(a.how))}${sec('traps', ul(a.traps), 's7-bad')}
        ${(a.numbers || []).length ? sec('nums', a.numbers.map(n => `<div class="s7-num"><b>${esc(t(n.v))}</b> <span class="muted">${esc(t(n.k))} · ${esc(n.year)}</span> <a class="s7-s" href="${esc(a.sources[n.src].url)}" target="_blank" rel="noopener">↗</a></div>`).join('')) : ''}
        ${sec('talk', `<p class="muted s7-s">${tm(a.talk.scene, ns)}</p><div>${esc(a.talk.zh)}</div><div class="s7-line"><b>EN</b><span>${esc(a.talk.en)}${say('en', a.talk.en)}</span></div><div class="s7-line"><b>日</b><span>${esc(a.talk.ja)}${say('ja', a.talk.ja)}</span></div>`)}
        ${sec('srcs', srcs(a) + (a.country === 'cn' ? '' : `<p><a class="chip" href="#/17/move">${esc(T('to17'))}</a></p>`))}
      </div>`;
    root.querySelector('[data-add]').onclick = () => {
      const S = store.get('07-suppliers', []), id = uid();
      S.unshift({ id, name: '', type: st, cluster: a.id, cur: a.country === 'cn' ? 'CNY' : 'USD', unit: st === 'fabric' ? 'm' : 'pcs', status: 'new', checks: {} });
      store.set('07-suppliers', S); ctx.go('mine/' + id);
    };
    return;
  }

  /* ---------- 去哪找 ---------- */
  if (mode === 'find') {
    ctx.setHelp(T('findHelp'));
    let f = '';
    const draw = () => {
      const open = new Set([...root.querySelectorAll('details[open]')].map(d => d.dataset.id));
      const list = D.find.filter(x => !f || x.finds.includes(f)).map(x => ({ x, n: x.kind === 'fair' ? nextFair(x, T0) : null }));
      root.innerHTML = tabs + `<div class="row s7-bar">${['', ...TYPES].map(x => `<button class="chip ${f === x ? 'on' : ''}" data-f="${x}">${esc(T(x || 'all'))}</button>`).join('')}</div>` + KINDS.map(k => {
        const g = list.filter(r => r.x.kind === k).sort((a, b) => (a.n?.days ?? 1e6) - (b.n?.days ?? 1e6));
        return g.length ? `<h4 class="s7-h">${esc(T('k_' + k))}</h4>` + g.map(({ x, n }) => `<details class="card s7-d" data-id="${x.id}" ${open.has(x.id) ? 'open' : ''}><summary>
          <span class="s7-dn"><b>${esc(t(x.name))}</b><span class="muted s7-s">${esc(t(x.one))}</span></span>
          ${k === 'fair' ? (n ? `<span class="s7-when ${n.days <= 60 ? 'soon' : ''}"><b>${esc(n.days ? T('inDays', { n: n.days }) : T('now'))}</b><small>${n.start} → ${n.end.slice(5)}</small></span>` : `<span class="s7-when"><small>${esc(T('tba'))}</small></span>`) : `<span class="row">${x.finds.slice(0, 3).map(ty).join('')}</span>`}</summary>
          <div class="s7-body">${nm(x)}<div class="row">${x.finds.map(ty).join('')}${ver(x.verified)}${x.url ? `<a class="chip" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(T('site'))}</a>` : ''}</div>
          ${n ? `<p>📍 ${tm(n.where, ns)}${n.verified ? '' : ` <span class="s7-unv">${esc(T('unver'))}</span>`}</p>` : ''}
          <div class="s7-cols"><div><h4>${esc(T('steps'))}</h4><ol>${x.steps.map(s => `<li>${tm(s, ns)}</li>`).join('')}</ol></div><div><h4>${esc(T('must'))}</h4>${ul(x.ask)}</div><div><h4>${esc(T('traps'))}</h4>${ul(x.traps)}</div><div><h4>${esc(T('cost'))}</h4><p>${tm(x.cost, ns)}</p>${srcs(x)}</div></div></div></details>`).join('') : '';
      }).join('');
    };
    root.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { f = b.dataset.f; draw(); } });
    draw();
    return;
  }

  const wt = w => `<span class="s7-w w${w}">${esc(T('w' + w))}</span>`;
  /* ---------- 核资质 ---------- */
  if (mode === 'check') {
    ctx.setHelp(T('checkHelp'));
    root.innerHTML = tabs + STAGES.map(st => {
      const g = D.check.filter(c => c.stage === st);
      return g.length ? `<h4 class="s7-h">${esc(T('s_' + st))}</h4>` + g.map(c => `<details class="card s7-d" id="ck-${c.id}" ${c.id === s1 ? 'open' : ''}><summary><span class="s7-dn"><b>${tm(c.name, ns)}</b><span class="muted s7-s">${esc(t(c.why))}</span></span>${wt(c.weight)}</summary>
        <div class="s7-body"><div class="row">${c.applies.map(ty).join('')}${c.url ? `<a class="chip" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(t(c.site) || '')} ${esc(T('goSite'))}</a>` : ''}</div>
        <div class="s7-cols"><div><h4>${esc(T('howc'))}</h4><ol>${c.how.map(s => `<li>${tm(s, ns)}</li>`).join('')}</ol></div><div><h4>${esc(T('pass'))}</h4><p>${tm(c.pass, ns)}</p><h4 class="bad">${esc(T('red'))}</h4>${ul(c.red)}</div></div>${srcs(c)}</div></details>`).join('') : '';
    }).join('') + `<p><a class="chip on" href="#/07/mine">${esc(T('mine'))} →</a></p>`;
    if (s1) document.getElementById('ck-' + s1)?.scrollIntoView({ block: 'center' });
    return;
  }

  /* ---------- 我的供应商 ---------- */
  if (mode === 'mine') {
    ctx.setHelp(T('mineHelp'));
    const S = store.get('07-suppliers', []);
    const save = () => store.set('07-suppliers', S);
    const again = () => render(el, ctx);
    const nf = (n, d = 2) => Number(n).toLocaleString('en-US', { maximumFractionDigits: d });
    const nameOf = s => s.name || '—';
    const area = s => (areas[s.cluster] ? t(areas[s.cluster].name) : '');

    const cur = s1 && S.find(s => s.id === s1);
    if (cur) {
      const f = (k, l, type = 'text', x = '') => `<label>${esc(T(l))}<input class="s7-in" data-k="${k}" type="${type}" ${type === 'number' ? 'min="0" step="any" inputmode="decimal"' : ''} value="${esc(cur[k] ?? '')}" ${x}></label>`;
      const sel = (k, l, o) => `<label>${esc(T(l))}<select class="s7-in" data-k="${k}">${o.map(([v, n]) => `<option value="${esc(v)}" ${String(cur[k] ?? '') === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
      const cs = D.check.filter(c => c.applies.includes(cur.type)), c = checkState(cur, D.check);
      root.innerHTML = tabs + `<a class="s7-back" href="#/07/mine">${esc(T('backMine'))}</a><section class="card s7-form">
        ${f('name', 'name')}${sel('type', 'type', STYPES.map(x => [x, T(x)]))}${sel('cluster', 'cluster', [['', '—'], ...D.areas.map(a => [a.id, t(a.name)])])}${sel('status', 'status', STATUS.map(x => [x, T('st_' + x)]))}
        ${f('price', 'uprice', 'number')}${sel('cur', 'cur', [['CNY', 'CNY ¥'], ['USD', 'USD $']])}${sel('unit', 'unit', [['m', 'm'], ['kg', 'kg'], ['pcs', 'pcs']])}<label class="s7-ck"><input type="checkbox" data-k="tax" ${cur.tax ? 'checked' : ''} ${cur.cur === 'USD' ? 'disabled' : ''}> ${esc(T('tax'))}</label>
        ${f('moq', 'moqN', 'number')}${f('lead', 'leadN', 'number')}${f('freight', 'freight', 'number')}${sel('q', 'qual', [['', '—'], ...[1, 2, 3, 4, 5].map(n => [String(n), '★'.repeat(n)])])}
        ${f('next', 'next', 'date')}<label class="wide">${esc(T('note'))}<textarea class="s7-in" data-k="note" rows="2">${esc(cur.note || '')}</textarea></label></section>
        <section class="card s7-sec"><h4>${esc(T('checkFor'))} · ${c.ok}/${c.n}${c.blocked ? ` <span class="s7-w w3">${esc(T('blocked'))}</span>` : ''}</h4>
        ${cs.map(x => { const v = (cur.checks || {})[x.id]; return `<div class="s7-crow"><a href="#/07/check/${x.id}">${esc(t(x.name))}</a>${wt(x.weight)}<span class="s7-flex"></span><button class="chip ${v === 'ok' ? 'ok' : ''}" data-c="${x.id}|ok">${esc(T('okB'))}</button><button class="chip ${v === 'bad' ? 'no' : ''}" data-c="${x.id}|bad">${esc(T('badB'))}</button></div>`; }).join('')}</section>
        <button class="chip" data-del>${esc(T('del'))}</button>`;
      root.addEventListener('change', e => {
        const k = e.target.dataset.k; if (!k) return;
        cur[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'number' ? (e.target.value === '' ? '' : Math.max(0, +e.target.value)) : e.target.value;
        save(); if (k === 'type' || k === 'cur') again();
      });
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-c],[data-del]'); if (!b) return;
        if (b.dataset.c) { const [id, v] = b.dataset.c.split('|'); cur.checks ||= {}; if (cur.checks[id] === v) delete cur.checks[id]; else cur.checks[id] = v; save(); const y = scrollY; again().then(() => scrollTo(0, y)); }
        else if (b.dataset.armed) { S.splice(S.indexOf(cur), 1); save(); ctx.go('mine'); }
        else { b.dataset.armed = 1; b.textContent = T('delAsk'); }
      });
      return;
    }

    const N = Object.assign({ type: 'fabric', qty: 1000, days: 30, fx: 7, unit: 'm' }, store.get('07-need', {}));
    const Wt = Object.assign({}, WEIGHTS, store.get('07-weights', {}));
    const res = () => {
      const rows = rank(S, N, D.check, Wt), drop = S.filter(s => s.status === 'drop');
      const acts = actions(S, D.check, T0);
      root.querySelector('.s7-acts').innerHTML = `<h4>${esc(T('needs'))} <span class="muted">${acts.length || ''}</span></h4>${acts.map(x => `<a class="s7-act ${x.k}" href="#/07/mine/${x.s.id}"><b>${esc(nameOf(x.s))}</b><span>${esc(T('a_' + x.k, { n: x.n }))}</span></a>`).join('') || `<p class="ok">${esc(T('clear'))}</p>`}`;
      root.querySelector('.s7-res').innerHTML = (rows.map((r, i) => { const s = r.s; return `<a class="card s7-row ${r.c.blocked ? 'blk' : ''}" href="#/07/mine/${s.id}">
        <span class="s7-rk">${r.c.blocked ? '✕' : i + 1}</span><span class="s7-rn"><b>${esc(nameOf(s))}</b><small class="muted">${esc([area(s), T('st_' + s.status)].filter(Boolean).join(' · '))}</small></span>
        <span class="s7-c"><small>${esc(T('eff'))}</small>${r.priced ? `<b>¥${nf(r.l.eff)}</b><small>${s.unit ? '/' + esc(s.unit) : ''} ${r.best ? `<i class="s7-ok">${esc(T('best'))}</i>` : ''}${r.l.left ? `<i class="s7-unv">${esc(T('over', { n: nf(r.l.left, 0) }))}</i>` : ''}</small>` : `<span class="muted">${esc(r.unitBad ? T('unitBad', { u: s.unit }) : T('noPrice'))}</span>`}</span>
        <span class="s7-c"><small>${esc(T('lead'))}</small>${r.late == null ? '<b>—</b>' : `<b>${nf(s.lead, 0)}d</b><small class="${r.late ? 'bad' : 'ok'}">${esc(r.late ? T('late', { n: r.late }) : T('fits'))}</small>`}</span>
        <span class="s7-c"><small>${esc(T('checks'))}</small><b>${r.c.ok}/${r.c.n}</b>${r.c.blocked ? `<small class="bad">${esc(T('blocked'))}</small>` : ''}</span>
        <span class="s7-sc"><b>${r.score}</b><small>${esc(T('score'))}</small></span></a>`; }).join('') || `<p class="muted">${esc(T('typeEmpty'))}</p>`)
        + (drop.length ? `<details class="s7-s"><summary class="muted">${esc(T('dropped', { n: drop.length }))}</summary>${drop.map(s => `<a class="s7-act" href="#/07/mine/${s.id}">${esc(nameOf(s))}</a>`).join('')}</details>` : '');
    };
    const io = `<div class="row s7-io"><button class="chip" data-exp>${esc(T('exp'))}</button><label class="chip s7-imp">${esc(T('imp'))}<input type="file" accept=".json,application/json" hidden></label><a class="chip" href="#/08">${esc(T('to08'))}</a><span class="muted s7-msg"></span></div>`;
    if (!S.length) root.innerHTML = tabs + `<section class="card s7-empty"><p>${esc(T('mineEmpty'))}</p><div class="row"><button class="chip on" data-new>${esc(T('add'))}</button><button class="chip" data-demo>${esc(T('demo'))}</button></div></section>${io}`;
    else {
      const n = (k, l) => `<label>${esc(T(l))}<input class="s7-in" type="number" min="0" step="any" inputmode="decimal" data-n="${k}" value="${esc(N[k])}"></label>`;
      root.innerHTML = tabs + `<section class="card s7-acts"></section><section class="card s7-need"><div class="row"><b>${esc(T('need'))}</b>${STYPES.map(x => `<button class="chip ${N.type === x ? 'on' : ''}" data-t="${x}">${esc(T(x))} ${S.filter(s => s.type === x && s.status !== 'drop').length}</button>`).join('')}<span class="s7-flex"></span><button class="chip on" data-new>${esc(T('add'))}</button></div>
        <div class="s7-nf">${n('qty', 'qty')}<label>${esc(T('unit'))}<select class="s7-in" data-u>${['m', 'kg', 'pcs'].map(u => `<option ${N.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label>${n('days', 'days')}${n('fx', 'fx')}</div>
        <details><summary class="muted s7-s">${esc(T('weights'))}</summary><div class="s7-nf">${Object.keys(WEIGHTS).map(k => `<label>${esc(T('w_' + k))} <b>${Wt[k]}</b><input type="range" min="0" max="5" step="1" data-w="${k}" value="${Wt[k]}"></label>`).join('')}</div></details></section><div class="s7-res"></div>${io}`;
      res();
    }
    root.addEventListener('input', e => {
      const { n, w } = e.target.dataset;
      if (n) { N[n] = Math.max(0, +e.target.value || 0); store.set('07-need', N); res(); }
      if (w) { Wt[w] = +e.target.value; e.target.previousElementSibling.textContent = Wt[w]; store.set('07-weights', Wt); res(); }
    });
    root.addEventListener('change', async e => {
      if ('u' in e.target.dataset) { N.unit = e.target.value; store.set('07-need', N); res(); return; }
      if (e.target.type !== 'file') return;
      try {
        const j = JSON.parse(await e.target.files[0].text()), arr = j.suppliers;
        if (j.app !== 'apparel-07' || !Array.isArray(arr) || arr.some(s => !s || !/^[\w-]+$/.test(s.id) || !STYPES.includes(s.type) || !STATUS.includes(s.status))) throw 0;
        store.set('07-suppliers', arr); if (j.need) store.set('07-need', j.need);
        await again(); el.querySelector('.s7-msg').textContent = T('impOk', { n: arr.length });
      } catch { root.querySelector('.s7-msg').textContent = T('impBad'); }
    });
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-new],[data-demo],[data-t],[data-exp]'); if (!b) return;
      if ('new' in b.dataset) { const id = uid(); S.unshift({ id, name: '', type: N.type, cluster: '', cur: 'CNY', unit: N.unit, status: 'new', checks: {} }); save(); ctx.go('mine/' + id); }
      if ('t' in b.dataset) { N.type = b.dataset.t; N.unit = N.type === 'fabric' ? 'm' : 'pcs'; store.set('07-need', N); again(); }
      if ('demo' in b.dataset) {
        const ok = (...a) => Object.fromEntries(a.map(x => [x, 'ok'])), ids = D.check.filter(c => c.applies.includes('fabric')).map(c => c.id), hard = D.check.find(c => c.weight === 3 && c.applies.includes('fabric'))?.id;
        S.push({ id: uid(), name: '示例 A · 单价低但起订量大', type: 'fabric', cluster: 'keqiao', price: 18, cur: 'CNY', tax: true, unit: 'm', moq: 3000, lead: 25, freight: 600, q: '3', status: 'sample', checks: ok(...ids.slice(0, 4)) },
          { id: uid(), name: '示例 B · 现货小批量', type: 'fabric', cluster: 'keqiao', price: 24, cur: 'CNY', tax: true, unit: 'm', moq: 100, lead: 5, freight: 300, q: '4', status: 'active', next: T0, checks: ok(...ids) },
          { id: uid(), name: '示例 C · 最便宜，但必过项没过', type: 'fabric', cluster: 'shengze', price: 13, cur: 'CNY', tax: false, unit: 'm', moq: 500, lead: 15, freight: 400, q: '3', status: 'new', checks: hard ? { [hard]: 'bad' } : {} });
        save(); again();
      }
      if ('exp' in b.dataset) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'apparel-07', v: 1, need: N, suppliers: S }, null, 1)], { type: 'application/json' })); a.download = `suppliers-${T0}.json`; a.click(); }
    });
    return;
  }

  /* ---------- 询价单 ---------- */
  ctx.setHelp(T('askHelp'));
  const A = Object.assign({ type: 'fabric', item: '', qty: '', use: '', when: '', me: '', off: {} }, store.get('07-ask', {}));
  if (STYPES.includes(s1)) A.type = s1;
  const qs = () => D.ask[A.type] || [];
  const text = lg => {
    const U = { fabric: { zh: '面料', en: 'fabric', ja: '生地' }, trim: { zh: '辅料', en: 'trims', ja: '副資材' }, factory: { zh: '成衣加工', en: 'garment production', ja: '縫製加工' } }[A.type][lg];
    const g = (v, z) => v || z, list = qs().filter(q => !A.off[q.id]).map((q, i) => `${i + 1}. ${q.q[lg]}`).join('\n');
    if (lg === 'zh') return `您好，我们是${g(A.me, '【公司名】')}，做日本客户的服装订单，想询价${U}：\n\n· 品名规格：${g(A.item, '【填】')}\n· 数量：${g(A.qty, '【填】')}\n· 用途：${g(A.use, '【填】')}\n· 希望到货：${g(A.when, '【填】')}\n\n麻烦回复下面几点：\n${list}\n\n方便的话先寄样，谢谢！`;
    if (lg === 'en') return `Hello,\n\nThis is ${g(A.me, '[company]')}. We produce garments for Japanese clients and would like a quotation for ${U}:\n\n- Item / spec: ${g(A.item, '[fill in]')}\n- Quantity: ${g(A.qty, '[fill in]')}\n- End use: ${g(A.use, '[fill in]')}\n- Required date: ${g(A.when, '[fill in]')}\n\nCould you please advise:\n${list}\n\nSamples would be appreciated. Thank you.`;
    return `お世話になっております。${g(A.me, '【会社名】')}と申します。日本のお客様向けにアパレル生産を行っております。下記の${U}につきまして、お見積りをお願いいたします。\n\n・品名／規格：${g(A.item, '【記入】')}\n・数量：${g(A.qty, '【記入】')}\n・用途：${g(A.use, '【記入】')}\n・希望納期：${g(A.when, '【記入】')}\n\nあわせて、以下の点をご教示ください。\n${list}\n\nサンプルもお送りいただけますと幸いです。何卒よろしくお願いいたします。`;
  };
  const f = (k, type = 'text') => `<label>${esc(T(k))}<input class="s7-in" type="${type}" data-a="${k}" value="${esc(A[k])}"></label>`;
  const langs = ctx.lang === 'mix' ? ['zh', 'en', 'ja'] : [ctx.lang, ...['zh', 'en', 'ja'].filter(x => x !== ctx.lang)];
  const out = () => { root.querySelector('.s7-out').innerHTML = langs.map(l => `<section class="card s7-msgc"><div class="row"><b>${{ zh: '中文', en: 'English', ja: '日本語' }[l]}</b><span class="s7-flex"></span><button class="chip on" data-copy="${l}">${esc(T('copy'))}</button></div><pre>${esc(text(l))}</pre></section>`).join(''); };
  root.innerHTML = tabs + `<div class="row s7-bar">${STYPES.map(x => `<a class="chip ${A.type === x ? 'on' : ''}" href="#/07/ask/${x}">${esc(T(x))}</a>`).join('')}${A.type === 'factory' ? `<a class="chip" href="#/12">${esc(T('to12'))}</a>` : ''}</div>
    <div class="s7-askw"><section class="card s7-askf">${f('item')}${f('qty')}${f('use')}${f('when', 'date')}${f('me')}<h4>${esc(T('pickQ'))}</h4>${qs().map(q => `<label class="s7-ck"><input type="checkbox" data-qid="${esc(q.id)}" ${A.off[q.id] ? '' : 'checked'}><span>${tm(q.q, ns)}</span></label>`).join('')}</section><div class="s7-out"></div></div>`;
  out();
  root.addEventListener('input', e => {
    const { a, qid } = e.target.dataset;
    if (a) A[a] = e.target.value;
    if (qid) { if (e.target.checked) delete A.off[qid]; else A.off[qid] = 1; }
    store.set('07-ask', A); out();
  });
  root.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    try { await navigator.clipboard.writeText(text(b.dataset.copy)); b.textContent = T('copied'); } catch { b.textContent = T('copyBad'); }
    setTimeout(() => { b.textContent = T('copy'); }, 1600);
  });
}
export default { render };
