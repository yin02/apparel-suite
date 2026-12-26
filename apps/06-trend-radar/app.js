// 06 趋势雷达：雷达图 + 升温/稳定/降温看板 / 趋势详情（证据 + 落到工厂）/ 接单清单（面料该多备还是少囤）/ 信号本（自己记客户和展会的信号，只存浏览器）
const REGIONS = ['jp', 'us', 'eu', 'sea'];
const CATS = ['color', 'fabric', 'silhouette', 'keyword'];
const DIRS = ['up', 'flat', 'down'];
const SEASONS = ['SS27', 'AW26', 'AW27'];
const RCOL = { jp: '#d64545', us: '#2f6fed', eu: '#7a5cd6', sea: '#1f9d6b' };
const GEO = { jp: 'JP', us: 'US', eu: '', sea: '' };
const L = {
  radar: { zh: '雷达', en: 'Radar', ja: 'レーダー' }, orders: { zh: '接单清单', en: 'Orders & stock', ja: '受注と在庫' }, signals: { zh: '信号本', en: 'Signal log', ja: 'シグナル帳' },
  all: { zh: '全部', en: 'All', ja: 'すべて' },
  r_jp: { zh: '日本', en: 'Japan', ja: '日本' }, r_us: { zh: '美国', en: 'US', ja: '米国' }, r_eu: { zh: '欧洲', en: 'Europe', ja: '欧州' }, r_sea: { zh: '东南亚', en: 'SE Asia', ja: '東南アジア' },
  c_color: { zh: '颜色', en: 'Color', ja: 'カラー' }, c_fabric: { zh: '面料', en: 'Fabric', ja: '素材' }, c_silhouette: { zh: '廓形', en: 'Silhouette', ja: 'シルエット' }, c_keyword: { zh: '关键词', en: 'Keyword', ja: 'キーワード' },
  d_up: { zh: '升温', en: 'Rising', ja: '上昇' }, d_flat: { zh: '稳定', en: 'Steady', ja: '横ばい' }, d_down: { zh: '降温', en: 'Cooling', ja: '下降' },
  s1: { zh: '苗头', en: 'Early', ja: '兆し' }, s2: { zh: '明显', en: 'Clear', ja: '明確' }, s3: { zh: '大势', en: 'Major', ja: '大きな流れ' },
  verOnly: { zh: '只看已核实', en: 'Verified only', ja: '確認済みのみ' },
  unver: { zh: '未核实', en: 'Unverified', ja: '未確認' }, ver: { zh: '有出处', en: 'Sourced', ja: '出典あり' },
  find: { zh: '搜趋势 / 面料 / 日文…', en: 'Search trends…', ja: 'トレンド検索…' },
  none: { zh: '没有符合条件的，少选一个试试', en: 'Nothing matches — remove a filter', ja: '該当なし。条件を減らしてください' },
  loading: { zh: '趋势数据加载中…', en: 'Loading…', ja: '読み込み中…' }, empty: { zh: '趋势数据还在写，稍后刷新', en: 'Data is still being written', ja: 'データ作成中' },
  back: { zh: '← 返回雷达', en: '← Back', ja: '← レーダーへ' },
  ring: { zh: '内圈升温 · 中圈稳定 · 外圈降温；点越大越强', en: 'Inner ring rising · middle steady · outer cooling; bigger dot = stronger', ja: '内側＝上昇・中間＝横ばい・外側＝下降。点が大きいほど強い' },
  why: { zh: '为什么这么判', en: 'Why this direction', ja: '判断の根拠' }, fabrics: { zh: '用什么面料', en: 'Fabrics', ja: '素材' }, styles: { zh: '相关风格', en: 'Related styles', ja: '関連スタイル' },
  ord: { zh: '能接什么单', en: 'Orders it brings', ja: '受けられる注文' }, fac: { zh: '工厂要准备', en: 'Factory prep', ja: '工場の準備' }, risk: { zh: '别踩的坑', en: 'Watch out', ja: '注意点' },
  talk: { zh: '客户会这样说', en: 'How it comes up', ja: '会話例' }, ev: { zh: '证据', en: 'Evidence', ja: '根拠' }, colors: { zh: '颜色', en: 'Colors', ja: 'カラー' },
  who_buyer: { zh: '客户', en: 'Buyer', ja: 'バイヤー' }, who_factory: { zh: '工厂', en: 'Factory', ja: '工場' },
  t_runway: { zh: '时装周', en: 'Runway', ja: 'コレクション' }, t_report: { zh: '行业报道', en: 'Report', ja: '業界記事' }, t_retail: { zh: '电商零售', en: 'Retail', ja: '小売・EC' },
  t_search: { zh: '搜索热度', en: 'Search', ja: '検索' }, t_fair: { zh: '面料展', en: 'Fabric fair', ja: '素材展' }, t_official: { zh: '官方统计', en: 'Official', ja: '公的' },
  gt: { zh: '自己看搜索热度（Google Trends）↗', en: 'Check search interest (Google Trends) ↗', ja: '検索ボリュームを見る（Google Trends）↗' },
  hexNote: { zh: '色值是按报道图片取的近似色，打色样以客户色卡/潘通号为准', en: 'Hex values are approximations; match to the client swatch or Pantone code', ja: '色値は近似です。色出しは顧客の色見本・パントーン番号に合わせてください' },
  checked: { zh: '核对于 {d}', en: 'Checked {d}', ja: '{d} 確認' },
  unverNote: { zh: '这条没从打开的来源里确认，是行业常识或推断，接单前自己再核。', en: 'Not confirmed from an opened source — treat as an educated guess.', ja: '開いた出典で確認できていません。推測として扱ってください。' },
  mySig: { zh: '我记的信号（{n}）', en: 'My signals ({n})', ja: '自分のシグナル（{n}）' }, addSig: { zh: '记一条信号', en: 'Log a signal', ja: 'シグナルを記録' },
  prep: { zh: '准备好了', en: 'Ready', ja: '準備済み' },
  stockUp: { zh: '该多备 / 早开发的面料', en: 'Fabrics to stock up on', ja: '多めに準備したい素材' }, stockDown: { zh: '该少囤的面料', en: 'Fabrics to stock less', ja: '在庫を減らしたい素材' },
  stockHelp: { zh: '升温趋势里出现一次 +强度，降温趋势里出现一次 −强度，按当前地区筛选算。', en: 'Rising trends add their strength, cooling ones subtract (current region filter).', ja: '上昇トレンドは強さを加点、下降は減点（地域フィルター適用）。' },
  upList: { zh: '升温趋势 → 能接的单', en: 'Rising trends → orders', ja: '上昇トレンド → 注文' }, downList: { zh: '降温：别再加大投入', en: 'Cooling: do not over-invest', ja: '下降：投資を控える' },
  prepCount: { zh: '准备好 {a} / {b}', en: '{a} / {b} ready', ja: '準備済み {a} / {b}' },
  sDate: { zh: '日期', en: 'Date', ja: '日付' }, sRegion: { zh: '地区', en: 'Region', ja: '地域' }, sCat: { zh: '类别', en: 'Category', ja: '分類' }, sDir: { zh: '方向', en: 'Direction', ja: '方向' },
  sSrc: { zh: '从哪看到', en: 'Source', ja: '出どころ' }, sText: { zh: '看到了什么（例：东京客户第 3 次要 シアー 样衣）', en: 'What you saw', ja: '何を見たか' }, sTrend: { zh: '对应趋势（可不选）', en: 'Linked trend (optional)', ja: '関連トレンド（任意）' },
  src_client: { zh: '客户询价/样衣', en: 'Client inquiry/sample', ja: '顧客の問い合わせ・サンプル' }, src_fair: { zh: '展会', en: 'Trade fair', ja: '展示会' }, src_shop: { zh: '店铺/电商', en: 'Store/e-commerce', ja: '店頭・EC' }, src_sns: { zh: '社交媒体', en: 'Social media', ja: 'SNS' }, src_other: { zh: '其他', en: 'Other', ja: 'その他' },
  save: { zh: '记下', en: 'Save', ja: '記録' }, del: { zh: '删', en: 'Delete', ja: '削除' }, noSig: { zh: '还没记信号。客户问了什么颜色、展会上什么面料多、店里什么卖断货，都记这里。', en: 'No signals yet. Log what clients ask for, what fairs show, what sells out.', ja: 'まだ記録がありません。顧客の要望・展示会・売れ筋をここに記録。' },
  sigCount: { zh: '共 {n} 条，最近 30 天 {m} 条', en: '{n} total, {m} in last 30 days', ja: '計 {n} 件、直近30日 {m} 件' },
  needText: { zh: '先写看到了什么', en: 'Write what you saw first', ja: '内容を入力してください' },
  export: { zh: '导出 JSON', en: 'Export JSON', ja: 'JSON書き出し' }, import: { zh: '导入 JSON', en: 'Import JSON', ja: 'JSON読み込み' },
  importOk: { zh: '已导入 {n} 条', en: 'Imported {n}', ja: '{n}件読み込みました' }, importBad: { zh: '文件不对', en: 'Bad file', ja: 'ファイルが不正です' },
  hot: { zh: '我的信号里最常出现', en: 'Most logged in my signals', ja: '自分のシグナルで多いもの' },
  stats: { zh: '{n} 条趋势 · 升温 {u} · 降温 {d} · 已核实 {v}', en: '{n} trends · {u} rising · {d} cooling · {v} verified', ja: '{n}件・上昇 {u}・下降 {d}・確認済み {v}' },
  radarHelp: { zh: '日本 / 美国 / 欧洲 / 东南亚 四个地区的颜色、面料、廓形、关键词趋势，季节以 SS27（2027 春夏，工厂现在在打样的季）为主。\n每条都有证据链接和核对日期，没从来源确认的标黄「未核实」。点点或卡片看「能接什么单、工厂要准备什么」。英日文旁 🔊 可以听。', en: 'Color, fabric, silhouette and keyword trends for Japan, US, Europe and SE Asia, mainly SS27. Each has evidence links; unconfirmed ones are marked.', ja: '日本・米国・欧州・東南アジアのカラー・素材・シルエット・キーワード。主にSS27。根拠リンク付き、未確認は黄色表示。' },
  ordersHelp: { zh: '把升温趋势翻成工厂的活：能接什么单、要准备什么，准备好了打勾（存在这台浏览器）。\n上面的面料榜：升温趋势里用到加分、降温趋势里用到减分，帮你决定坯布和纱线备多少。', en: 'Rising trends turned into factory work. Tick when ready (stored in this browser). Fabric list: rising adds, cooling subtracts.', ja: '上昇トレンドを工場の仕事に。準備済みはチェック（このブラウザに保存）。素材ランキング：上昇で加点、下降で減点。' },
  signalsHelp: { zh: '趋势报告一年几次，你自己的一手信号每天都有：客户问了什么、展会上看到什么、什么卖断货。记在这里，攒多了就知道哪个趋势是真的。\n只存在这台浏览器，换设备用导出/导入 JSON。', en: 'Log first-hand signals from clients, fairs and stores. Stored only in this browser; export/import JSON to move.', ja: '顧客・展示会・店頭の一次シグナルを記録。このブラウザのみに保存、JSONで移行。' },
};
const SK = '06-signals', PK = '06-prep';

let DATA = null, FAB = null, STY = null;
async function getJ(u) { try { const r = await fetch(u); return r.ok ? r.json() : []; } catch { return []; } }
async function load() {
  if (DATA) return DATA;
  const parts = await Promise.all(REGIONS.map(r => getJ(`data/06/${r}.json`)));
  DATA = parts.flat().filter(x => x && x.id && x.name && REGIONS.includes(x.region));
  return DATA;
}
async function loadRefs() {
  if (FAB) return;
  const [f, s] = await Promise.all([
    Promise.all(['plant', 'animal', 'regenerated', 'synthetic', 'structure'].map(p => getJ(`data/01/${p}.json`))),
    Promise.all(['common1', 'common2', 'ours'].map(p => getJ(`data/02/${p}.json`))),
  ]);
  FAB = Object.fromEntries(f.flat().map(x => [x.id, x.name]));
  STY = Object.fromEntries(s.flat().map(x => [x.id, x.name]));
}
function ensureCss() {
  if (document.getElementById('css-06')) return;
  const l = document.createElement('link');
  l.id = 'css-06'; l.rel = 'stylesheet'; l.href = 'apps/06-trend-radar/app.css';
  document.head.appendChild(l);
}
const HEX = /^#[0-9a-fA-F]{6}$/;
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

// 雷达上的位置：象限 = 类别，圈 = 方向；同一格里按 id 哈希错开。导出给自检用。
export function place(tr, size = 360) {
  const c = size / 2, qi = CATS.indexOf(tr.cat), ri = DIRS.indexOf(tr.dir);
  if (qi < 0 || ri < 0) return null;
  const R = c - 14, band = R / 3;
  const a0 = -Math.PI + qi * Math.PI / 2;               // color 左上、fabric 右上、silhouette 右下、keyword 左下
  const a = a0 + (0.12 + 0.76 * hash(tr.id)) * Math.PI / 2;
  const r = band * ri + band * (0.2 + 0.6 * hash(tr.id + '#'));
  return { x: +(c + r * Math.cos(a)).toFixed(1), y: +(c + r * Math.sin(a)).toFixed(1) };
}
// 面料榜：升温 +strength，降温 −strength
export function fabricScore(list) {
  const sc = {};
  for (const tr of list) {
    const w = tr.dir === 'up' ? (tr.strength || 1) : tr.dir === 'down' ? -(tr.strength || 1) : 0;
    if (!w) continue;
    for (const f of tr.fabrics || []) sc[f] = (sc[f] || 0) + w;
  }
  return Object.entries(sc).sort((a, b) => b[1] - a[1]);
}
export function selfTest() {
  const bad = [];
  const mk = (id, cat, dir, s = 1, fabrics = []) => ({ id, cat, dir, strength: s, fabrics });
  for (const cat of CATS) for (const dir of DIRS) {
    const p = place(mk('t-' + cat + dir, cat, dir));
    const dx = p.x - 180, dy = p.y - 180, r = Math.hypot(dx, dy), band = (180 - 14) / 3, ri = DIRS.indexOf(dir);
    if (r < band * ri || r > band * (ri + 1)) bad.push(`圈不对 ${cat}/${dir} r=${r.toFixed(1)}`);
    const q = dx < 0 && dy < 0 ? 'color' : dx >= 0 && dy < 0 ? 'fabric' : dx >= 0 && dy >= 0 ? 'silhouette' : 'keyword';
    if (q !== cat) bad.push(`象限不对 ${cat}/${dir} → ${q}`);
  }
  if (place(mk('x', 'nope', 'up')) !== null) bad.push('未知类别应返回 null');
  const s = Object.fromEntries(fabricScore([mk('a', 'fabric', 'up', 3, ['linen', 'cupro']), mk('b', 'color', 'down', 2, ['linen', 'acrylic']), mk('c', 'keyword', 'flat', 3, ['acrylic'])]));
  if (s.linen !== 1 || s.cupro !== 3 || s.acrylic !== -2) bad.push('面料榜算错 ' + JSON.stringify(s));
  return bad;
}

export default {
  async render(el, ctx) {
    const { t, tm, esc } = ctx;
    ensureCss();
    const T = (k, o) => t(L[k]).replace(/\{(\w+)\}/g, (_, x) => (o || {})[x] ?? '');
    el.innerHTML = `<div class="muted">${esc(T('loading'))}</div>`;
    const [data] = await Promise.all([load(), loadRefs()]);
    if (!data.length) { el.innerHTML = `<div class="card" style="padding:20px">${esc(T('empty'))}</div>`; return; }
    const byId = Object.fromEntries(data.map(d => [d.id, d]));
    const sub = ctx.sub || '';
    const mode = sub === 'orders' ? 'orders' : sub === 'signals' ? 'signals' : sub && byId[sub] ? 'detail' : 'radar';
    const root = document.createElement('div');
    root.className = 's6';
    el.innerHTML = '';
    el.appendChild(root);
    const tabs = `<div class="s6-tabs row">${['radar', 'orders', 'signals'].map(m => `<a class="chip ${m === mode || (mode === 'detail' && m === 'radar') ? 'on' : ''}" href="#/06${m === 'radar' ? '' : '/' + m}">${esc(T(m))}</a>`).join('')}</div>`;
    const f = Object.assign({ region: '', season: '', cat: '', ver: false, q: '', dcol: 'up' }, ctx.store.get('06-filter', {}));
    const saveF = () => ctx.store.set('06-filter', f);
    const chips = (key, vals) => vals.map(([v, lab]) => `<button type="button" class="chip ${f[key] === v ? 'on' : ''}" data-f="${key}" data-v="${v}">${esc(lab)}</button>`).join('');
    const rTag = r => `<span class="s6-rt" style="background:${RCOL[r]}">${esc(T('r_' + r))}</span>`;
    const dTag = d => `<span class="s6-dir d-${d}">${d === 'up' ? '▲' : d === 'down' ? '▼' : '■'} ${esc(T('d_' + d))}</span>`;
    const sw = h => (HEX.test(h) ? `<i class="s6-sw" style="background:${h}"></i>` : '');
    const strength = n => `<span class="s6-str" title="${esc(T('s' + (n || 1)))}">${'●'.repeat(n || 1)}${'○'.repeat(3 - (n || 1))}</span>`;
    const verTag = tr => (tr.verified ? `<span class="s6-ok">${esc(T('ver'))}</span>` : `<span class="s6-unv">${esc(T('unver'))}</span>`);
    const filtered = (opt = {}) => {
      const q = f.q.trim().toLowerCase();
      return data.filter(tr => (!f.region || tr.region === f.region) && (!f.season || tr.season === f.season) && (opt.noCat || !f.cat || tr.cat === f.cat)
        && (!f.ver || tr.verified) && (!q || JSON.stringify([tr.name, tr.kana, tr.one, tr.fabrics, tr.gtrends]).toLowerCase().includes(q)));
    };
    const getSig = () => ctx.store.get(SK, []);
    const setSig = v => ctx.store.set(SK, v);
    const toolbar = (withCat = true) => `<div class="s6-tools">
        <div class="row">${chips('region', [['', T('all')], ...REGIONS.map(r => [r, T('r_' + r)])])}<span class="s6-gap"></span>${chips('season', [['', T('all')], ...SEASONS.map(s => [s, s])])}</div>
        ${withCat ? `<div class="row">${chips('cat', [['', T('all')], ...CATS.map(c => [c, T('c_' + c)])])}<span class="s6-gap"></span>
          <label class="s6-chk"><input type="checkbox" data-ver ${f.ver ? 'checked' : ''}> ${esc(T('verOnly'))}</label>
          <input class="s6-q" type="search" placeholder="${esc(T('find'))}" value="${esc(f.q)}"></div>` : ''}
      </div>`;
    const bindTools = draw => {
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-f]'); if (!b) return;
        f[b.dataset.f] = b.dataset.v; saveF(); draw();
      });
      root.addEventListener('change', e => { if (e.target.matches('[data-ver]')) { f.ver = e.target.checked; saveF(); draw(); } });
      root.addEventListener('input', e => {
        if (!e.target.matches('.s6-q')) return;
        f.q = e.target.value; saveF(); const pos = e.target.selectionStart; draw();
        const n = root.querySelector('.s6-q'); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
      });
    };

    /* ---------- 雷达 + 看板 ---------- */
    if (mode === 'radar') {
      ctx.setHelp(T('radarHelp'));
      const draw = () => {
        const list = filtered();
        const S = 360, c = S / 2, band = (c - 14) / 3;
        const qLab = [['color', 18, 22, 'start'], ['fabric', S - 18, 22, 'end'], ['silhouette', S - 18, S - 10, 'end'], ['keyword', 18, S - 10, 'start']];
        const svg = `<svg class="s6-svg" viewBox="0 0 ${S} ${S}" role="img" aria-label="${esc(T('radar'))}">
          ${[3, 2, 1].map(i => `<circle cx="${c}" cy="${c}" r="${band * i}" class="ring r${i}"/>`).join('')}
          <line x1="${c}" y1="6" x2="${c}" y2="${S - 6}" class="axis"/><line x1="6" y1="${c}" x2="${S - 6}" y2="${c}" class="axis"/>
          ${qLab.map(([k, x, y, an]) => `<text x="${x}" y="${y}" text-anchor="${an}" class="ql ${f.cat === k ? 'on' : ''}">${esc(T('c_' + k))}</text>`).join('')}
          ${DIRS.map((d, i) => `<text x="${c + 3}" y="${c - band * i - band + 12}" class="rl">${esc(T('d_' + d))}</text>`).join('')}
          ${[...list].sort((a, b) => (b.strength || 0) - (a.strength || 0)).map(tr => { const p = place(tr, S); if (!p) return ''; return `<a href="#/06/${esc(tr.id)}" class="dot"><circle cx="${p.x}" cy="${p.y}" r="${3 + (tr.strength || 1) * 1.6}" fill="${RCOL[tr.region]}" ${tr.verified ? '' : 'stroke-dasharray="2 2" fill-opacity=".55"'}><title>${esc(t(tr.name))} · ${esc(T('r_' + tr.region))} · ${esc(T('d_' + tr.dir))}</title></circle></a>`; }).join('')}
        </svg>`;
        const legend = `<div class="s6-legend">${REGIONS.map(r => `<span><i style="background:${RCOL[r]}"></i>${esc(T('r_' + r))}</span>`).join('')}</div><p class="muted s6-small">${esc(T('ring'))}</p>`;
        const card = tr => `<a class="card s6-card" href="#/06/${esc(tr.id)}">
            <div class="row s6-ch">${rTag(tr.region)}<span class="chip sm">${esc(T('c_' + tr.cat))}</span><span class="muted s6-small">${esc(tr.season)}</span><span class="s6-flex"></span>${strength(tr.strength)}</div>
            <h3>${(tr.hex || []).map(sw).join('')}${tm(tr.name, { nosay: true })}</h3>
            <p>${esc(t(tr.one))}</p>
            <div class="row s6-cf">${verTag(tr)}<span class="muted s6-small">${(tr.evidence || []).length} ${esc(T('ev'))}</span></div>
          </a>`;
        const up = list.filter(x => x.dir === 'up').length, dn = list.filter(x => x.dir === 'down').length, v = list.filter(x => x.verified).length;
        root.innerHTML = tabs + toolbar() + `
          <div class="s6-top"><div class="card s6-radar">${svg}${legend}</div>
          <div class="s6-stat card"><b>${esc(T('stats', { n: list.length, u: up, d: dn, v }))}</b>
            <div class="s6-mini">${REGIONS.map(r => { const rl = list.filter(x => x.region === r); return `<div><span>${rTag(r)}</span>${DIRS.map(d => `<em class="d-${d}">${rl.filter(x => x.dir === d).length}</em>`).join('')}</div>`; }).join('')}</div>
            <div class="s6-minih muted s6-small">${DIRS.map(d => dTag(d)).join(' ')}</div></div></div>
          ${list.length ? `<div class="row s6-dseg">${chips('dcol', DIRS.map(d => [d, T('d_' + d) + ' ' + list.filter(x => x.dir === d).length]))}</div><div class="s6-board" data-show="${f.dcol}">${DIRS.map(d => { const col = list.filter(x => x.dir === d).sort((a, b) => (b.strength || 0) - (a.strength || 0)); return `<section class="s6-col c-${d}"><h4>${dTag(d)} <span class="muted">${col.length}</span></h4>${col.map(card).join('')}</section>`; }).join('')}</div>`
            : `<div class="card" style="padding:18px">${esc(T('none'))}</div>`}`;
      };
      bindTools(draw);
      draw();
      return;
    }

    /* ---------- 详情 ---------- */
    if (mode === 'detail') {
      const tr = byId[sub];
      ctx.setHelp(T('radarHelp'));
      const sec = (k, body, cls = '') => `<section class="card s6-sec ${cls}"><h4>${esc(T(k))}</h4>${body}</section>`;
      const tk = tr.talk;
      const sigs = getSig().filter(s => s.trend === tr.id);
      const gq = tr.gtrends ? `https://trends.google.com/trends/explore?date=today%205-y&q=${encodeURIComponent(tr.gtrends)}${GEO[tr.region] ? '&geo=' + GEO[tr.region] : ''}` : '';
      root.innerHTML = tabs + `<a class="s6-back" href="#/06">${esc(T('back'))}</a>
        <div class="card s6-head">
          <div class="row">${rTag(tr.region)}<span class="chip">${esc(T('c_' + tr.cat))}</span><span class="chip">${esc(tr.season)}</span>${dTag(tr.dir)}${strength(tr.strength)} ${esc(T('s' + (tr.strength || 1)))}<span class="s6-flex"></span>${verTag(tr)}</div>
          <h2>${esc(tr.name.zh)} <small class="muted">${esc(tr.name.en)}</small></h2>
          <div class="s6-line"><b>EN</b>${esc(tr.name.en)}${ctx.say('en', tr.name.en)}</div>
          <div class="s6-line"><b>日</b>${esc(tr.name.ja)}${tr.kana && tr.kana !== tr.name.ja ? ` <span class="muted">${esc(tr.kana)}</span>` : ''}${ctx.say('ja', tr.name.ja)}</div>
          ${(tr.hex || []).length ? `<div class="s6-pal">${tr.hex.filter(h => HEX.test(h)).map(h => `<div><i style="background:${h}"></i><code>${h}</code></div>`).join('')}</div><p class="muted s6-small">${esc(T('hexNote'))}</p>` : ''}
          <p class="s6-one">${tm(tr.one, { nosay: true })}</p>
          ${tr.verified ? '' : `<p class="warnline">${esc(T('unverNote'))}</p>`}
        </div>
        <div class="s6-cols">
          ${sec('why', `<p>${tm(tr.dir_note, { nosay: true })}</p>`)}
          ${sec('ord', `<p>${tm(tr.orders, { nosay: true })}</p>`, 's6-star')}
          ${sec('fac', `<p>${tm(tr.factory, { nosay: true })}</p>`, 's6-star')}
          ${sec('fabrics', `<div class="row">${(tr.fabrics || []).map(id => `<a class="chip" href="#/01/${esc(id)}">${esc(FAB[id] ? t(FAB[id]) : id)} ↗</a>`).join('')}</div>`)}
          ${(tr.styles || []).length ? sec('styles', `<div class="row">${tr.styles.map(id => `<a class="chip" href="#/02/${esc(id)}">${esc(STY[id] ? t(STY[id]) : id)} ↗</a>`).join('')}</div>`) : ''}
          ${tr.risk ? sec('risk', `<p>${tm(tr.risk, { nosay: true })}</p>`) : ''}
          ${tk ? sec('talk', `<p class="muted s6-small">${tm(tk.scene, { nosay: true })}</p><div class="s6-say"><span class="tag" style="background:${tk.who === 'buyer' ? 'var(--acc)' : 'var(--ok)'}">${esc(T('who_' + (tk.who === 'factory' ? 'factory' : 'buyer')))}</span>
              <div><div>${esc(tk.ja)}${ctx.say('ja', tk.ja)}</div><div class="muted">${esc(tk.en)}${ctx.say('en', tk.en)}</div><div class="muted">${esc(tk.zh)}</div></div></div>`) : ''}
          ${sec('ev', `<ul class="s6-ev">${(tr.evidence || []).map(e => `<li><span class="chip sm">${esc(T('t_' + e.type) || e.type)}</span> <a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.title || e.url)} ↗</a>${e.date ? ` <span class="muted s6-small">${esc(e.date)}</span>` : ''}${e.note ? `<div class="s6-small">${tm(e.note, { nosay: true })}</div>` : ''}</li>`).join('')}</ul>
              ${gq ? `<p><a href="${esc(gq)}" target="_blank" rel="noopener">${esc(T('gt'))}</a> <code class="s6-small">${esc(tr.gtrends)}</code></p>` : ''}
              <p class="muted s6-small">${esc(T('checked', { d: tr.checked || '' }))}</p>`)}
          ${sec('signals', `<p class="muted s6-small">${esc(T('mySig', { n: sigs.length }))}</p>${sigs.slice(0, 5).map(s => `<div class="s6-small">${esc(s.date)} · ${esc(s.text)}</div>`).join('')}<p><a class="chip" href="#/06/signals" data-pre="${esc(tr.id)}">+ ${esc(T('addSig'))}</a></p>`)}
        </div>`;
      root.addEventListener('click', e => { const a = e.target.closest('[data-pre]'); if (a) ctx.store.set('06-pre', a.dataset.pre); });
      return;
    }

    /* ---------- 接单清单 ---------- */
    if (mode === 'orders') {
      ctx.setHelp(T('ordersHelp'));
      const draw = () => {
        const list = filtered({ noCat: true });
        const prep = ctx.store.get(PK, {});
        const sc = fabricScore(list);
        const fabChip = ([id, v]) => `<a class="chip" href="#/01/${esc(id)}">${esc(FAB[id] ? t(FAB[id]) : id)} <b class="${v > 0 ? 'pos' : 'neg'}">${v > 0 ? '+' : ''}${v}</b></a>`;
        const up = list.filter(x => x.dir === 'up').sort((a, b) => (b.strength || 0) - (a.strength || 0));
        const down = list.filter(x => x.dir === 'down');
        const done = up.filter(x => prep[x.id]).length;
        root.innerHTML = tabs + toolbar(false) + `
          <div class="s6-stock">
            <section class="card s6-sec"><h4>▲ ${esc(T('stockUp'))}</h4><div class="row">${sc.filter(x => x[1] > 0).slice(0, 12).map(fabChip).join('') || '—'}</div></section>
            <section class="card s6-sec"><h4>▼ ${esc(T('stockDown'))}</h4><div class="row">${sc.filter(x => x[1] < 0).reverse().slice(0, 8).map(fabChip).join('') || '—'}</div></section>
          </div>
          <p class="muted s6-small">${esc(T('stockHelp'))}</p>
          <h3 class="s6-h">${esc(T('upList'))} <span class="muted s6-small">${esc(T('prepCount', { a: done, b: up.length }))}</span></h3>
          <div class="s6-olist">${up.map(tr => `<div class="card s6-orow ${prep[tr.id] ? 'is-done' : ''}">
              <label class="s6-chk"><input type="checkbox" data-prep="${esc(tr.id)}" ${prep[tr.id] ? 'checked' : ''}> ${esc(T('prep'))}</label>
              <div class="s6-ob"><div class="row">${rTag(tr.region)}<span class="chip sm">${esc(T('c_' + tr.cat))}</span>${strength(tr.strength)}${tr.verified ? '' : verTag(tr)}</div>
                <a href="#/06/${esc(tr.id)}"><b>${(tr.hex || []).map(sw).join('')}${esc(t(tr.name))}</b></a>
                <div class="s6-small"><b>${esc(T('ord'))}：</b>${esc(t(tr.orders))}</div>
                <div class="s6-small"><b>${esc(T('fac'))}：</b>${esc(t(tr.factory))}</div></div></div>`).join('') || `<div class="card" style="padding:14px">${esc(T('none'))}</div>`}</div>
          <h3 class="s6-h">${esc(T('downList'))}</h3>
          <div class="s6-olist">${down.map(tr => `<div class="card s6-orow s6-down"><div class="s6-ob"><div class="row">${rTag(tr.region)}<span class="chip sm">${esc(T('c_' + tr.cat))}</span></div>
              <a href="#/06/${esc(tr.id)}"><b>${esc(t(tr.name))}</b></a>${tr.risk ? `<div class="s6-small">${esc(t(tr.risk))}</div>` : ''}</div></div>`).join('') || '—'}</div>`;
      };
      root.addEventListener('change', e => {
        const c = e.target.closest('[data-prep]'); if (!c) return;
        const p = ctx.store.get(PK, {}); if (c.checked) p[c.dataset.prep] = today(); else delete p[c.dataset.prep];
        ctx.store.set(PK, p); draw();
      });
      bindTools(draw);
      draw();
      return;
    }

    /* ---------- 信号本 ---------- */
    ctx.setHelp(T('signalsHelp'));
    const SRC = ['client', 'fair', 'shop', 'sns', 'other'];
    let msg = '';
    const draw = () => {
      const sig = getSig().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      const pre = ctx.store.get('06-pre', '');
      const pt = byId[pre];
      const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
      const cnt = {};
      for (const s of sig) if (s.trend && byId[s.trend]) cnt[s.trend] = (cnt[s.trend] || 0) + 1;
      const hot = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const opt = (arr, lab, sel) => arr.map(v => `<option value="${v}" ${v === sel ? 'selected' : ''}>${esc(lab(v))}</option>`).join('');
      root.innerHTML = tabs + `
        <form class="card s6-form">
          <label>${esc(T('sDate'))}<input type="date" name="date" value="${today()}"></label>
          <label>${esc(T('sRegion'))}<select name="region">${opt(REGIONS, r => T('r_' + r), pt?.region || 'jp')}</select></label>
          <label>${esc(T('sCat'))}<select name="cat">${opt(CATS, c => T('c_' + c), pt?.cat || 'color')}</select></label>
          <label>${esc(T('sDir'))}<select name="dir">${opt(DIRS, d => T('d_' + d), pt?.dir || 'up')}</select></label>
          <label>${esc(T('sSrc'))}<select name="src">${opt(SRC, s => T('src_' + s), 'client')}</select></label>
          <label class="wide">${esc(T('sTrend'))}<select name="trend"><option value="">—</option>${data.map(tr => `<option value="${esc(tr.id)}" ${tr.id === pre ? 'selected' : ''}>${esc(T('r_' + tr.region))} · ${esc(t(tr.name))}</option>`).join('')}</select></label>
          <label class="wide">${esc(T('sText'))}<textarea name="text" rows="2"></textarea></label>
          <div class="row wide"><button class="btn" type="submit">${esc(T('save'))}</button><span class="s6-msg">${esc(msg)}</span><span class="s6-flex"></span>
            <button type="button" class="chip" data-act="export">${esc(T('export'))}</button><label class="chip s6-imp">${esc(T('import'))}<input type="file" accept="application/json" hidden></label></div>
        </form>
        <p class="muted s6-small">${esc(T('sigCount', { n: sig.length, m: sig.filter(s => (s.date || '') >= since).length }))}</p>
        ${hot.length ? `<div class="card s6-sec"><h4>${esc(T('hot'))}</h4><div class="row">${hot.map(([id, n]) => `<a class="chip" href="#/06/${esc(id)}">${esc(t(byId[id].name))} × ${n}</a>`).join('')}</div></div>` : ''}
        ${sig.length ? `<div class="s6-slist">${sig.map(s => `<div class="card s6-srow">
            <div class="row">${REGIONS.includes(s.region) ? rTag(s.region) : ''}<span class="chip sm">${esc(T('c_' + s.cat) || s.cat)}</span>${DIRS.includes(s.dir) ? dTag(s.dir) : ''}<span class="muted s6-small">${esc(s.date)} · ${esc(T('src_' + s.src) || '')}</span><span class="s6-flex"></span><button type="button" class="chip sm" data-del="${esc(s.id)}">${esc(T('del'))}</button></div>
            <div>${esc(s.text)}</div>${s.trend && byId[s.trend] ? `<a class="s6-small" href="#/06/${esc(s.trend)}">→ ${esc(t(byId[s.trend].name))}</a>` : ''}</div>`).join('')}</div>`
          : `<div class="card" style="padding:16px">${esc(T('noSig'))}</div>`}`;
      msg = '';
    };
    root.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const text = String(fd.get('text') || '').trim();
      if (!text) { msg = T('needText'); draw(); return; }
      const s = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: fd.get('date') || today(), region: fd.get('region'), cat: fd.get('cat'), dir: fd.get('dir'), src: fd.get('src'), trend: fd.get('trend') || '', text };
      setSig([s, ...getSig()]);
      ctx.store.set('06-pre', '');
      draw();
    });
    root.addEventListener('click', e => {
      const d = e.target.closest('[data-del]');
      if (d) { setSig(getSig().filter(s => s.id !== d.dataset.del)); draw(); return; }
      if (e.target.closest('[data-act="export"]')) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: '06', signals: getSig(), prep: ctx.store.get(PK, {}) }, null, 1)], { type: 'application/json' }));
        a.download = `trend-signals-${today()}.json`; a.click();
      }
    });
    root.addEventListener('change', async e => {
      if (!e.target.matches('.s6-imp input')) return;
      try {
        const j = JSON.parse(await e.target.files[0].text());
        const arr = Array.isArray(j) ? j : j.signals;
        if (!Array.isArray(arr)) throw 0;
        const have = new Set(getSig().map(s => s.id));
        const add = arr.filter(s => s && s.id && s.text && !have.has(s.id));
        setSig([...add, ...getSig()]);
        if (j.prep && typeof j.prep === 'object') ctx.store.set(PK, Object.assign(ctx.store.get(PK, {}), j.prep));
        msg = T('importOk', { n: add.length });
      } catch { msg = T('importBad'); }
      draw();
    });
    draw();
  },
};
