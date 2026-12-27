// 16 市场情报：12 个目标国一览（进口额 / 人均 / 中国份额，UN Comtrade + World Bank 真数字）/ 国家详情（市场规模、价位、谁下单、偏好、门槛）/ 来源国份额对比 / 「先打哪个市场」打分卡（权重可调，存浏览器）
const FACTORS = ['size', 'growth', 'access', 'fit', 'distance', 'lang', 'payrisk', 'policy'];
const TIERS = ['value', 'mid', 'premium'];
const ISO2 = { jp: 'JP', us: 'US', ca: 'CA', de: 'DE', fr: 'FR', it: 'IT', es: 'ES', nl: 'NL', uk: 'GB', kr: 'KR', au: 'AU', ae: 'AE' };
const PCOL = ['#d64545', '#e08a2e', '#1f9d6b', '#2f6fed', '#7a5cd6', '#c2569b', '#8a8f9c'];
const PRESETS = {
  even: { size: 3, growth: 3, access: 3, fit: 3, distance: 3, lang: 3, payrisk: 3, policy: 3 },
  safe: { size: 3, growth: 1, access: 3, fit: 5, distance: 4, lang: 3, payrisk: 5, policy: 4 },
  grow: { size: 4, growth: 5, access: 3, fit: 2, distance: 1, lang: 2, payrisk: 3, policy: 2 },
  tariff: { size: 3, growth: 2, access: 5, fit: 3, distance: 2, lang: 2, payrisk: 3, policy: 5 },
};
const L = {
  list: { zh: '一览', en: 'Overview', ja: '一覧' }, sources: { zh: '来源国份额', en: 'Supplier shares', ja: '輸入元シェア' }, score: { zh: '先打哪个市场', en: 'Which market first', ja: 'どの市場から' },
  loading: { zh: '市场数据加载中…', en: 'Loading…', ja: '読み込み中…' }, empty: { zh: '市场数据还在写，稍后刷新', en: 'Data is still being written', ja: 'データ作成中' },
  back: { zh: '← 返回一览', en: '← Back', ja: '← 一覧へ' },
  sortBy: { zh: '排序', en: 'Sort', ja: '並び替え' },
  o_score: { zh: '我的打分', en: 'My score', ja: '自分の評価' }, o_imp: { zh: '服装进口额', en: 'Apparel imports', ja: '衣料品輸入額' }, o_pc: { zh: '人均进口', en: 'Imports per person', ja: '一人当たり輸入' },
  o_cn: { zh: '中国份额', en: 'China share', ja: '中国シェア' }, o_gdp: { zh: '人均 GDP', en: 'GDP per person', ja: '一人当たりGDP' },
  imp: { zh: '服装进口（HS 61+62）', en: 'Apparel imports (HS 61+62)', ja: '衣料品輸入（HS 61+62）' },
  pc: { zh: '人均', en: 'per person', ja: '一人当たり' }, pop: { zh: '人口', en: 'Population', ja: '人口' }, gdppc: { zh: '人均 GDP', en: 'GDP per person', ja: '一人当たりGDP' },
  knit: { zh: '针织 61 章', en: 'Knit (ch. 61)', ja: 'ニット（61類）' }, woven: { zh: '梭织 62 章', en: 'Woven (ch. 62)', ja: '布帛（62類）' },
  cnShare: { zh: '中国份额 {a} → {b}', en: 'China share {a} → {b}', ja: '中国シェア {a} → {b}' },
  top: { zh: '前几大来源国', en: 'Top supplier countries', ja: '主な輸入元' }, other: { zh: '其他', en: 'Others', ja: 'その他' },
  yrNote: { zh: '{y} 年，{r} 申报的进口额（美元）。欧盟国家含欧盟内部互相进口（转口多的荷兰、德国会偏高）。', en: '{y}, imports reported by {r} (USD). EU figures include intra-EU trade (re-export hubs like NL look larger).', ja: '{y}年、{r}が申告した輸入額（米ドル）。EU諸国はEU域内取引を含む（オランダなど中継国は大きめ）。' },
  statSrc: { zh: '数字来源：UN Comtrade（HS 61/62 进口）、World Bank（人口、人均 GDP），核对于 {d}', en: 'Data: UN Comtrade (HS 61/62 imports), World Bank (population, GDP per capita), checked {d}', ja: '出典：UN Comtrade（HS 61/62輸入）、世界銀行（人口・一人当たりGDP）、{d} 確認' },
  market: { zh: '服装市场规模', en: 'Apparel market size', ja: 'アパレル市場規模' }, growth: { zh: '走势', en: 'Trend', ja: '動向' },
  g_up: { zh: '增长', en: 'Growing', ja: '拡大' }, g_flat: { zh: '持平', en: 'Flat', ja: '横ばい' }, g_down: { zh: '萎缩', en: 'Shrinking', ja: '縮小' },
  price: { zh: '价位带（零售）', en: 'Retail price bands', ja: '小売価格帯' }, t_value: { zh: '平价', en: 'Value', ja: '低価格' }, t_mid: { zh: '中档', en: 'Mid', ja: '中価格' }, t_premium: { zh: '高档', en: 'Premium', ja: '高価格' },
  est: { zh: '估算', en: 'Estimate', ja: '推定' }, ver: { zh: '有出处', en: 'Sourced', ja: '出典あり' }, unver: { zh: '未核实', en: 'Unverified', ja: '未確認' },
  buyers: { zh: '谁会给工厂下单', en: 'Who places factory orders', ja: '工場に発注する相手' }, moq: { zh: '起订量', en: 'MOQ', ja: 'ロット' },
  channels: { zh: '去哪找他们', en: 'Where to find them', ja: 'どこで出会うか' }, prefs: { zh: '消费者喜欢什么', en: 'What consumers like', ja: '消費者の好み' },
  sizes: { zh: '尺码', en: 'Sizing', ja: 'サイズ' }, quality: { zh: '品质要求', en: 'Quality bar', ja: '品質要求' }, lead: { zh: '交期与季节', en: 'Lead time & season', ja: '納期とシーズン' },
  pay: { zh: '付款习惯', en: 'Payment habits', ja: '支払い慣行' }, entry: { zh: '进入门槛', en: 'Entry requirements', ja: '参入要件' }, cfit: { zh: '中国工厂在这里的处境', en: 'Where a Chinese factory stands', ja: '中国工場の立ち位置' },
  myScore: { zh: '打分（可在「先打哪个市场」里改）', en: 'Scores (adjust in “Which market first”)', ja: '評価（「どの市場から」で調整可）' },
  talk: { zh: '买家会这样说', en: 'How buyers talk', ja: '会話例' }, srcs: { zh: '出处', en: 'Sources', ja: '出典' },
  checked: { zh: '核对于 {d}', en: 'Checked {d}', ja: '{d} 確認' },
  more: { zh: '接着看', en: 'Related tools', ja: '関連ツール' },
  l04: { zh: '04 进出口路线图：税率、单证', en: '04 Import/export: duties & documents', ja: '04 輸出入：関税・書類' }, l15: { zh: '15 合规与洗标：标签法', en: '15 Compliance & labels', ja: '15 品質表示' },
  l08: { zh: '08 成本计算：按这个市场报价', en: '08 Cost engine: quote for this market', ja: '08 原価計算' }, l06: { zh: '06 趋势雷达', en: '06 Trend radar', ja: '06 トレンドレーダー' },
  l11: { zh: '11 外贸三语：跟这里的客户说话', en: '11 Trade language', ja: '11 貿易語学' },
  f_size: { zh: '市场体量', en: 'Market size', ja: '市場規模' }, f_growth: { zh: '增长', en: 'Growth', ja: '成長性' }, f_access: { zh: '中国产地准入', en: 'Access for China origin', ja: '中国産の参入しやすさ' },
  f_fit: { zh: '和我们能力匹配', en: 'Fit with our strengths', ja: '自社の強みとの適合' }, f_distance: { zh: '距离/交期', en: 'Distance / lead time', ja: '距離・納期' }, f_lang: { zh: '沟通容易', en: 'Easy to communicate', ja: 'コミュニケーション' },
  f_payrisk: { zh: '付款安全', en: 'Payment safety', ja: '支払いの安全性' }, f_policy: { zh: '政策稳定', en: 'Policy stability', ja: '政策の安定性' },
  weights: { zh: '我更看重什么（权重 0–5）', en: 'What matters to me (weight 0–5)', ja: '重視する点（重み 0–5）' },
  p_even: { zh: '平均', en: 'Even', ja: '均等' }, p_safe: { zh: '稳妥：先把日本做深', en: 'Safe: go deep in Japan', ja: '堅実：日本を深掘り' }, p_grow: { zh: '找增量', en: 'Chase growth', ja: '成長狙い' }, p_tariff: { zh: '躲关税风险', en: 'Avoid tariff risk', ja: '関税リスク回避' },
  rank: { zh: '排名', en: 'Ranking', ja: 'ランキング' }, total: { zh: '总分', en: 'Score', ja: '合計' },
  why: { zh: '为什么', en: 'Why', ja: '理由' },
  overHelp: { zh: '点国家展开，每项分数可以按你自己的判断改（改过的变黄，存在这台浏览器）。', en: 'Open a country to override any score with your own judgment (stored in this browser).', ja: '国を開くと各評価を自分の判断で変更できます（このブラウザに保存）。' },
  reset: { zh: '恢复默认分', en: 'Reset scores', ja: '既定に戻す' }, mine: { zh: '我改过', en: 'Edited', ja: '変更済み' },
  export: { zh: '导出 JSON', en: 'Export JSON', ja: 'JSON書き出し' }, import: { zh: '导入 JSON', en: 'Import JSON', ja: 'JSON読み込み' },
  importOk: { zh: '已导入', en: 'Imported', ja: '読み込みました' }, importBad: { zh: '文件不对', en: 'Bad file', ja: 'ファイルが不正です' },
  yr2019: { zh: '2019 年', en: '2019', ja: '2019年' }, yrLatest: { zh: '最新年份', en: 'Latest year', ja: '最新年' },
  cnLost: { zh: '中国份额掉得最多', en: 'Where China lost most share', ja: '中国シェアの減少が大きい国' },
  srcHelp: { zh: '每个国家的服装（HS 61 针织 + 62 梭织）从哪些国家进口、各占多少。\n对比 2019 和最新年份：中国份额被谁拿走了（越南、孟加拉、柬埔寨…），就是那边的买家已经在找替代产地——也是你要讲清「为什么还选中国工厂」的地方。', en: 'Where each country buys its apparel (HS 61 knit + 62 woven), 2019 vs latest year. Where China lost share, buyers are diversifying.', ja: '各国の衣料品（HS 61+62）の輸入元とシェア。2019年と最新年を比較。中国シェアが落ちた国はバイヤーが調達先を分散中。' },
  listHelp: { zh: '12 个目标国：服装进口额、人均、中国份额都是 UN Comtrade / World Bank 的真数字；市场规模、价位、谁下单、偏好是查资料写的，没出处的标「估算 / 未核实」。\n点卡片看详情；右上「先打哪个市场」按你看重的东西给国家排名。', en: '12 target countries. Import values and China share are real UN Comtrade / World Bank data; market size, prices and buyer types are researched and marked when unverified.', ja: '12の対象国。輸入額・中国シェアはUN Comtrade／世界銀行の実データ。市場規模・価格帯などは調査ベースで、未確認は明示。' },
  scoreHelp: { zh: '8 个因素，每个国家 1–5 分（越高越有利），乘上你给的权重算总分，满分 100。\n先选一个预设，再拖滑块；分数不同意就展开国家改。权重和改分只存在这台浏览器，可以导出/导入 JSON。', en: '8 factors scored 1–5 per country, multiplied by your weights, normalized to 100. Pick a preset, drag sliders, override scores. Stored in this browser.', ja: '8項目を国ごとに1〜5で評価し、重みを掛けて100点満点に換算。プリセット→スライダー→評価の上書き。このブラウザに保存。' },
  noStat: { zh: '这个国家的进口统计还没取到', en: 'No import statistics yet', ja: '輸入統計なし' },
  bn: { zh: '{n} 亿美元', en: 'US${n}B', ja: '{n}億ドル' },
};
const WK = '16-weights', OK_ = '16-over', SORTK = '16-sort';

let DATA = null, STAT = null;
async function getJ(u, d = []) { try { const r = await fetch(u); return r.ok ? r.json() : d; } catch { return d; } }
async function load() {
  if (DATA) return;
  const [a, b, c, s] = await Promise.all([getJ('data/16/a.json'), getJ('data/16/b.json'), getJ('data/16/c.json'), getJ('data/16/stats.json', {})]);
  DATA = [...a, ...b, ...c].filter(x => x && x.id && x.name && ISO2[x.id]);
  STAT = s && s.markets ? s : { markets: {}, partners: {} };
}
function ensureCss() {
  if (document.getElementById('css-16')) return;
  const l = document.createElement('link');
  l.id = 'css-16'; l.rel = 'stylesheet'; l.href = 'apps/16-market-intel/app.css';
  document.head.appendChild(l);
}
const flag = id => String.fromCodePoint(...[...(ISO2[id] || '')].map(c => 0x1f1a5 + c.charCodeAt(0)));
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

// 打分：Σ(分 × 权重) / Σ(5 × 权重) × 100，四舍五入到整数；权重全 0 → 全 0。over = {国家: {因素: 分}} 覆盖默认分。导出给自检用。
export function scoreOf(m, w, over = {}) {
  let num = 0, den = 0;
  for (const f of FACTORS) {
    const wt = Math.max(0, Math.min(5, Number(w[f]) || 0));
    let s = (over[m.id] && over[m.id][f] != null) ? over[m.id][f] : (m.scores || {})[f];
    s = Math.max(1, Math.min(5, Number(s) || 1));
    num += s * wt; den += 5 * wt;
  }
  return den ? Math.round(num * 100 / den) : 0;
}
export function rankAll(list, w, over = {}) {
  return list.map(m => ({ id: m.id, score: scoreOf(m, w, over) })).sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
}
// 份额：partners = [[code, value], ...]（不含 World），total = World 值 → 前 n 个 + 其他，百分比保留 1 位
export function shares(partners, total, n = 5) {
  if (!total) return [];
  const top = [...partners].sort((a, b) => b[1] - a[1]).slice(0, n);
  const rest = total - top.reduce((s, x) => s + x[1], 0);
  const out = top.map(([c, v]) => [c, Math.round(v / total * 1000) / 10]);
  if (rest > 0) out.push(['other', Math.round(rest / total * 1000) / 10]);
  return out;
}
export function selfTest() {
  const bad = [];
  const m = { id: 'jp', scores: { size: 5, growth: 1, access: 3, fit: 5, distance: 5, lang: 3, payrisk: 5, policy: 4 } };
  const even = PRESETS.even;
  const s1 = scoreOf(m, even);                                   // (5+1+3+5+5+3+5+4)=31 / 40 = 77.5 → 78
  if (s1 !== 78) bad.push('平均权重应为 78，得到 ' + s1);
  const w1 = { size: 0, growth: 0, access: 0, fit: 0, distance: 0, lang: 0, payrisk: 0, policy: 0 };
  if (scoreOf(m, w1) !== 0) bad.push('权重全 0 应为 0');
  if (scoreOf(m, { ...w1, growth: 5 }) !== 20) bad.push('只看增长(1 分)应为 20');
  if (scoreOf(m, { ...w1, growth: 5 }, { jp: { growth: 4 } }) !== 80) bad.push('改分覆盖没生效');
  if (scoreOf(m, { ...w1, size: 9 }) !== 100) bad.push('权重超 5 应截到 5，单项满分应为 100');
  if (scoreOf({ id: 'x', scores: { size: 9 } }, { ...w1, size: 1 }) !== 100) bad.push('分数超 5 应截到 5');
  const r = rankAll([m, { id: 'us', scores: { ...m.scores, growth: 3 } }], even);
  if (r[0].id !== 'us' || r[0].score !== 83) bad.push('排名不对 ' + JSON.stringify(r));
  const sh = shares([[156, 50], [704, 20], [50, 10]], 100, 2);
  if (JSON.stringify(sh) !== JSON.stringify([[156, 50], [704, 20], ['other', 30]])) bad.push('份额不对 ' + JSON.stringify(sh));
  if (shares([], 0).length) bad.push('总额 0 应返回空');
  return bad;
}

export default {
  async render(el, ctx) {
    const { t, tm, esc } = ctx;
    ensureCss();
    const T = (k, o) => t(L[k]).replace(/\{(\w+)\}/g, (_, x) => (o || {})[x] ?? '');
    el.innerHTML = `<div class="muted">${esc(T('loading'))}</div>`;
    await load();
    if (!DATA.length) { el.innerHTML = `<div class="card" style="padding:20px">${esc(T('empty'))}</div>`; return; }
    const byId = Object.fromEntries(DATA.map(d => [d.id, d]));
    const sub = ctx.sub || '';
    const mode = sub === 'sources' ? 'sources' : sub === 'score' ? 'score' : byId[sub] ? 'detail' : 'list';
    const root = document.createElement('div');
    root.className = 's16';
    el.innerHTML = '';
    el.appendChild(root);
    const tabs = `<div class="s16-tabs row">${['list', 'sources', 'score'].map(m => `<a class="chip ${m === mode || (mode === 'detail' && m === 'list') ? 'on' : ''}" href="#/16${m === 'list' ? '' : '/' + m}">${esc(T(m))}</a>`).join('')}</div>`;
    const getW = () => Object.assign({}, PRESETS.safe, ctx.store.get(WK, {}));
    const getO = () => ctx.store.get(OK_, {});
    const st = id => STAT.markets[id] || null;
    const pname = c => (c === 'other' ? T('other') : STAT.partners[c] ? t(STAT.partners[c]) : '#' + c);
    const lg = ctx.lang === 'mix' ? 'zh' : ctx.lang;
    const nf = (n, d = 0) => (n == null ? '—' : Number(n).toLocaleString(lg === 'zh' ? 'zh-CN' : lg === 'ja' ? 'ja-JP' : 'en-US', { maximumFractionDigits: d }));
    const bn = v => (v == null ? '—' : lg === 'en' ? `US$${nf(v / 1e9, 1)}B` : T('bn', { n: nf(v / 1e8, 0) }));
    const popS = v => (v == null ? '—' : lg === 'en' ? `${nf(v / 1e6, 1)}M` : lg === 'ja' ? `${nf(v / 1e4, 0)}万人` : `${nf(v / 1e4, 0)} 万`);
    const pct = v => (v == null ? '—' : v.toFixed(1) + '%');
    const verTag = (v, est) => (v ? `<span class="s16-ok">${esc(T('ver'))}</span>` : `<span class="s16-unv">${esc(T(est ? 'est' : 'unver'))}</span>`);
    const bar = (sh) => `<div class="s16-bar">${sh.map(([c, p], i) => `<i style="width:${p}%;background:${c === 'other' ? PCOL[6] : c == 156 ? PCOL[0] : PCOL[1 + (i % 5)]}" title="${esc(pname(c))} ${p}%"></i>`).join('')}</div>`;
    const cnArrow = s => { if (!s || s.cn0 == null || s.cn1 == null) return ''; const d = s.cn1 - s.cn0; return `<span class="${d < -0.5 ? 's16-dn' : d > 0.5 ? 's16-upc' : 'muted'}">${d < -0.5 ? '▼' : d > 0.5 ? '▲' : '■'} ${d > 0 ? '+' : ''}${d.toFixed(1)}</span>`; };

    /* ---------- 一览 ---------- */
    if (mode === 'list') {
      ctx.setHelp(T('listHelp'));
      const draw = () => {
        const sort = ctx.store.get(SORTK, 'score');
        const w = getW(), o = getO();
        const sc = Object.fromEntries(rankAll(DATA, w, o).map(r => [r.id, r.score]));
        const key = { score: m => sc[m.id], imp: m => st(m.id)?.total ?? -1, pc: m => st(m.id)?.pc ?? -1, cn: m => st(m.id)?.cn1 ?? -1, gdp: m => st(m.id)?.gdppc ?? -1 }[sort] || (m => sc[m.id]);
        const list = [...DATA].sort((a, b) => key(b) - key(a));
        const maxImp = Math.max(...DATA.map(m => st(m.id)?.total || 0)) || 1;
        root.innerHTML = tabs + `<div class="row s16-sort"><span class="muted s16-small">${esc(T('sortBy'))}</span>${['score', 'imp', 'pc', 'cn', 'gdp'].map(k => `<button type="button" class="chip ${sort === k ? 'on' : ''}" data-sort="${k}">${esc(T('o_' + k))}</button>`).join('')}</div>
          <div class="s16-grid">${list.map(m => { const s = st(m.id); const sh = s ? shares(s.partners, s.total, 4) : [];
            return `<a class="card s16-card" href="#/16/${m.id}">
              <div class="row s16-ch"><span class="s16-flag">${flag(m.id)}</span><h3>${esc(t(m.name))}</h3><span class="s16-flex"></span><span class="s16-score" title="${esc(T('o_score'))}">${sc[m.id]}</span></div>
              ${s ? `<div class="s16-kv"><div><b>${esc(bn(s.total))}</b><span class="muted">${esc(T('imp'))} · ${s.year}</span></div><div><b>$${nf(s.pc)}</b><span class="muted">${esc(T('pc'))}</span></div><div><b>${pct(s.cn1)}</b><span class="muted">${esc(T('o_cn'))} ${cnArrow(s)}</span></div></div>
                <div class="s16-impbar"><i style="width:${(s.total / maxImp * 100).toFixed(1)}%"></i></div>${bar(sh)}
                <div class="s16-leg s16-small">${sh.filter(x => x[0] !== 'other').map(([c, p]) => `<span>${esc(pname(c))} ${p}%</span>`).join('')}</div>` : `<p class="muted s16-small">${esc(T('noStat'))}</p>`}
              <p class="s16-small s16-pref">${esc(t((m.prefs || [])[0]))}</p>
              <div class="row s16-small"><span class="muted">${esc(T('quality'))}</span><span class="s16-q">${'●'.repeat(m.quality?.level || 0)}${'○'.repeat(5 - (m.quality?.level || 0))}</span><span class="s16-flex"></span>${m.growth ? `<span class="g-${m.growth.dir}">${esc(T('g_' + m.growth.dir))}</span>` : ''}</div>
            </a>`; }).join('')}</div>
          <p class="muted s16-small">${esc(T('statSrc', { d: STAT.checked || '' }))}</p>`;
      };
      root.addEventListener('click', e => { const b = e.target.closest('[data-sort]'); if (b) { ctx.store.set(SORTK, b.dataset.sort); draw(); } });
      draw();
      return;
    }

    /* ---------- 详情 ---------- */
    if (mode === 'detail') {
      const m = byId[sub], s = st(m.id);
      ctx.setHelp(T('listHelp'));
      const sec = (k, body, cls = '') => `<section class="card s16-sec ${cls}"><h4>${esc(T(k))}</h4>${body}</section>`;
      const o = getO(), w = getW();
      const sh = s ? shares(s.partners, s.total, 6) : [];
      const tk = m.talk;
      const link = (h, k) => `<a class="chip" href="${h}">${esc(T(k))} ↗</a>`;
      root.innerHTML = tabs + `<a class="s16-back" href="#/16">${esc(T('back'))}</a>
        <div class="card s16-head">
          <div class="row"><span class="s16-flag big">${flag(m.id)}</span><h2>${esc(m.name.zh)} <small class="muted">${esc(m.name.en)}</small></h2><span class="s16-flex"></span><span class="s16-score big">${scoreOf(m, w, o)}</span></div>
          <div class="s16-line"><b>EN</b>${esc(m.name.en)}${ctx.say('en', m.name.en)}</div>
          <div class="s16-line"><b>日</b>${esc(m.name.ja)}${m.kana && m.kana !== m.name.ja ? ` <span class="muted">${esc(m.kana)}</span>` : ''}${ctx.say('ja', m.name.ja)}</div>
          ${s ? `<div class="s16-nums">
            <div><span class="muted">${esc(T('imp'))} · ${s.year}</span><b>${esc(bn(s.total))}</b></div>
            <div><span class="muted">${esc(T('pc'))}</span><b>$${nf(s.pc)}</b></div>
            <div><span class="muted">${esc(T('knit'))} / ${esc(T('woven'))}</span><b>${esc(bn(s.knit))} / ${esc(bn(s.woven))}</b></div>
            <div><span class="muted">${esc(T('pop'))}</span><b>${esc(popS(s.pop))}</b></div>
            <div><span class="muted">${esc(T('gdppc'))}</span><b>$${nf(s.gdppc)}</b></div>
            <div><span class="muted">${esc(T('cnShare', { a: s.y0 || 2019, b: s.year }))}</span><b>${pct(s.cn0)} → ${pct(s.cn1)} ${cnArrow(s)}</b></div></div>` : `<p class="muted">${esc(T('noStat'))}</p>`}
        </div>
        <div class="s16-cols">
          ${s ? sec('top', `${bar(sh)}<table class="s16-tbl">${sh.map(([c, p]) => `<tr><td>${esc(pname(c))}</td><td>${p}%</td><td class="muted">${c !== 'other' && s.p0 && s.p0[c] != null ? `${s.y0}: ${s.p0[c]}%` : ''}</td></tr>`).join('')}</table><p class="muted s16-small">${esc(T('yrNote', { y: s.year, r: t(m.name) }))}</p>`, 'wide') : ''}
          ${m.market ? sec('market', `<p><b>${tm(m.market.value, { nosay: true })}</b> ${verTag(m.market.verified)}</p>${m.market.src && m.market.src.url ? `<p class="s16-small"><a href="${esc(m.market.src.url)}" target="_blank" rel="noopener">${esc(m.market.src.title || m.market.src.url)} ↗</a></p>` : ''}`) : ''}
          ${m.growth ? sec('growth', `<p><b class="g-${m.growth.dir}">${esc(T('g_' + m.growth.dir))}</b> ${verTag(m.growth.verified)}</p><p>${tm(m.growth.note, { nosay: true })}</p>`) : ''}
          ${sec('price', `<table class="s16-tbl">${(m.price_bands || []).map(p => `<tr><td><span class="chip sm">${esc(T('t_' + p.tier))}</span></td><td>${esc(t(p.item))}<div class="muted s16-small">${esc(p.examples || '')}</div></td><td><b>${esc(t(p.range))}</b>${p.est ? ` <span class="s16-unv">${esc(T('est'))}</span>` : ''}</td></tr>`).join('')}</table>`, 'wide')}
          ${sec('buyers', (m.buyers || []).map(b => `<div class="s16-buyer"><b>${esc(t(b.type))}</b><div class="s16-small">${tm(b.desc, { nosay: true })}</div>${b.moq ? `<div class="s16-small muted">${esc(T('moq'))}：${esc(t(b.moq))}</div>` : ''}</div>`).join(''), 's16-star wide')}
          ${sec('channels', `<ul class="s16-ul">${(m.channels || []).map(c => `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(t(c.name))} ↗</a><div class="s16-small muted">${esc(t(c.note))}</div></li>`).join('')}</ul>`)}
          ${sec('prefs', `<ul class="s16-ul">${(m.prefs || []).map(p => `<li>${tm(p, { nosay: true })}</li>`).join('')}</ul>`)}
          ${sec('quality', `<p><span class="s16-q">${'●'.repeat(m.quality?.level || 0)}${'○'.repeat(5 - (m.quality?.level || 0))}</span></p><p>${tm(m.quality?.note, { nosay: true })}</p>`)}
          ${sec('sizes', `<p>${tm(m.sizes, { nosay: true })}</p>`)}
          ${sec('lead', `<p>${tm(m.lead, { nosay: true })}</p>`)}
          ${sec('pay', `<p>${tm(m.pay, { nosay: true })}</p>`)}
          ${sec('entry', `<p>${tm(m.entry, { nosay: true })}</p><div class="row">${link('#/15', 'l15')}${link('#/04', 'l04')}</div>`)}
          ${sec('cfit', `<p>${tm(m.china_fit, { nosay: true })}</p>`, 's16-star')}
          ${sec('myScore', `<table class="s16-tbl">${FACTORS.map(f => { const v = o[m.id]?.[f] ?? m.scores?.[f]; return `<tr><td>${esc(T('f_' + f))}</td><td><span class="s16-q ${o[m.id]?.[f] != null ? 'mine' : ''}">${'●'.repeat(v || 0)}${'○'.repeat(5 - (v || 0))}</span></td><td class="s16-small">${esc(t(m.score_note?.[f]))}</td></tr>`; }).join('')}</table><p><a class="chip" href="#/16/score">${esc(T('score'))} →</a></p>`, 'wide')}
          ${tk ? sec('talk', `<p class="muted s16-small">${tm(tk.scene, { nosay: true })}</p><div class="s16-say"><div>${esc(tk.ja)}${ctx.say('ja', tk.ja)}</div><div class="muted">${esc(tk.en)}${ctx.say('en', tk.en)}</div><div class="muted">${esc(tk.zh)}</div></div>`) : ''}
          ${sec('srcs', `<ul class="s16-ul">${(m.sources || []).map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title || x.url)} ↗</a>${x.note ? `<div class="s16-small muted">${esc(t(x.note))}</div>` : ''}</li>`).join('')}${s ? `<li class="s16-small">${(s.links || []).map(u => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//, '').slice(0, 60))} ↗</a>`).join('<br>')}</li>` : ''}</ul><p class="muted s16-small">${esc(T('checked', { d: m.checked || '' }))}</p>`)}
          ${sec('more', `<div class="row">${link('#/08', 'l08')}${link('#/06', 'l06')}${link('#/11', 'l11')}</div>`)}
        </div>`;
      return;
    }

    /* ---------- 来源国份额 ---------- */
    if (mode === 'sources') {
      ctx.setHelp(T('srcHelp'));
      const draw = () => {
        const yr = ctx.store.get('16-yr', 'latest');
        const rows = DATA.filter(m => st(m.id)).map(m => {
          const s = st(m.id);
          const sh = yr === '2019' && s.p0 ? Object.entries(s.p0).map(([c, p]) => [c, p]).sort((a, b) => b[1] - a[1]) : shares(s.partners, s.total, 5);
          let full = sh;
          if (yr === '2019' && s.p0) { const top = sh.slice(0, 5); const rest = Math.max(0, 100 - top.reduce((a, x) => a + x[1], 0)); full = [...top, ['other', Math.round(rest * 10) / 10]]; }
          return { m, s, sh: full };
        });
        const lost = rows.filter(r => r.s.cn0 != null && r.s.cn1 != null).map(r => ({ id: r.m.id, d: r.s.cn1 - r.s.cn0 })).sort((a, b) => a.d - b.d).slice(0, 5);
        root.innerHTML = tabs + `<div class="row s16-sort">${[['latest', 'yrLatest'], ['2019', 'yr2019']].map(([v, k]) => `<button type="button" class="chip ${yr === v ? 'on' : ''}" data-yr="${v}">${esc(T(k))}</button>`).join('')}</div>
          <div class="card s16-sec"><h4>${esc(T('cnLost'))}</h4><div class="row">${lost.map(x => `<a class="chip" href="#/16/${x.id}">${flag(x.id)} ${esc(t(byId[x.id].name))} <b class="s16-dn">${x.d.toFixed(1)}</b></a>`).join('')}</div></div>
          <div class="card s16-srcs">${rows.map(({ m, s, sh }) => `<a class="s16-srow" href="#/16/${m.id}"><span class="s16-sname">${flag(m.id)} ${esc(t(m.name))}<span class="muted s16-small"> ${yr === '2019' ? s.y0 : s.year}</span></span>${bar(sh)}<span class="s16-leg s16-small">${sh.filter(x => x[0] !== 'other').slice(0, 4).map(([c, p]) => `<span>${esc(pname(c))} ${p}%</span>`).join('')}</span></a>`).join('')}</div>
          <p class="muted s16-small">${esc(T('statSrc', { d: STAT.checked || '' }))}</p>`;
      };
      root.addEventListener('click', e => { const b = e.target.closest('[data-yr]'); if (b) { ctx.store.set('16-yr', b.dataset.yr); draw(); } });
      draw();
      return;
    }

    /* ---------- 打分卡 ---------- */
    ctx.setHelp(T('scoreHelp'));
    let open = '', msg = '';
    const draw = () => {
      const w = getW(), o = getO();
      const rk = rankAll(DATA, w, o);
      const preset = Object.keys(PRESETS).find(p => FACTORS.every(f => PRESETS[p][f] === w[f])) || '';
      root.innerHTML = tabs + `<div class="s16-scorewrap">
        <section class="card s16-sec s16-wts"><h4>${esc(T('weights'))}</h4>
          <div class="row">${Object.keys(PRESETS).map(p => `<button type="button" class="chip ${preset === p ? 'on' : ''}" data-preset="${p}">${esc(T('p_' + p))}</button>`).join('')}</div>
          ${FACTORS.map(f => `<label class="s16-wt"><span>${esc(T('f_' + f))}</span><input type="range" min="0" max="5" step="1" value="${w[f]}" data-w="${f}"><b>${w[f]}</b></label>`).join('')}
          <div class="row"><button type="button" class="chip" data-act="export">${esc(T('export'))}</button><label class="chip s16-imp">${esc(T('import'))}<input type="file" accept="application/json" hidden></label><span class="s16-small">${esc(msg)}</span></div>
        </section>
        <section class="s16-rank"><h4>${esc(T('rank'))}</h4><p class="muted s16-small">${esc(T('overHelp'))}</p>
          ${rk.map((r, i) => { const m = byId[r.id]; const mine = o[m.id] && Object.keys(o[m.id]).length;
            return `<div class="card s16-rrow ${open === m.id ? 'open' : ''}">
              <button type="button" class="s16-rhead" data-open="${m.id}"><span class="s16-rn">${i + 1}</span><span class="s16-flag">${flag(m.id)}</span><b>${esc(t(m.name))}</b>${mine ? `<span class="s16-mine">${esc(T('mine'))}</span>` : ''}<span class="s16-flex"></span><span class="s16-rbar"><i style="width:${r.score}%"></i></span><span class="s16-score">${r.score}</span></button>
              ${open === m.id ? `<div class="s16-rbody">${FACTORS.map(f => { const v = o[m.id]?.[f] ?? m.scores?.[f]; const ed = o[m.id]?.[f] != null;
                return `<div class="s16-frow"><span>${esc(T('f_' + f))}</span><span class="s16-pick">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${n <= v ? 'on' : ''} ${ed ? 'mine' : ''}" data-set="${m.id}|${f}|${n}" aria-label="${n}">${n}</button>`).join('')}</span><span class="s16-small muted">${esc(t(m.score_note?.[f]))}</span></div>`; }).join('')}
                <div class="row"><a class="chip" href="#/16/${m.id}">${esc(t(m.name))} →</a>${mine ? `<button type="button" class="chip" data-reset="${m.id}">${esc(T('reset'))}</button>` : ''}</div></div>` : ''}
            </div>`; }).join('')}
        </section></div>`;
      msg = '';
    };
    root.addEventListener('input', e => {
      const r = e.target.closest('[data-w]'); if (!r) return;
      const w = getW(); w[r.dataset.w] = Number(r.value); ctx.store.set(WK, w); draw();
    });
    root.addEventListener('click', e => {
      const p = e.target.closest('[data-preset]'); if (p) { ctx.store.set(WK, { ...PRESETS[p.dataset.preset] }); draw(); return; }
      const op = e.target.closest('[data-open]'); if (op) { open = open === op.dataset.open ? '' : op.dataset.open; draw(); return; }
      const se = e.target.closest('[data-set]');
      if (se) { const [id, f, n] = se.dataset.set.split('|'); const o = getO(); o[id] = o[id] || {}; if (Number(n) === byId[id].scores?.[f]) delete o[id][f]; else o[id][f] = Number(n); if (!Object.keys(o[id]).length) delete o[id]; ctx.store.set(OK_, o); draw(); return; }
      const rs = e.target.closest('[data-reset]'); if (rs) { const o = getO(); delete o[rs.dataset.reset]; ctx.store.set(OK_, o); draw(); return; }
      if (e.target.closest('[data-act="export"]')) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: '16', weights: getW(), over: getO() }, null, 1)], { type: 'application/json' }));
        a.download = `market-score-${today()}.json`; a.click();
      }
    });
    root.addEventListener('change', async e => {
      if (!e.target.matches('.s16-imp input')) return;
      try {
        const j = JSON.parse(await e.target.files[0].text());
        if (j.app !== '16' || typeof j.weights !== 'object') throw 0;
        const w = {}; for (const f of FACTORS) w[f] = Math.max(0, Math.min(5, Number(j.weights[f]) || 0));
        ctx.store.set(WK, w);
        if (j.over && typeof j.over === 'object') ctx.store.set(OK_, j.over);
        msg = T('importOk');
      } catch { msg = T('importBad'); }
      draw();
    });
    draw();
  },
};
