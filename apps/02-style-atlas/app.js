// 02 风格图谱：图谱（筛选 + 详情）/ 滑卡 / 我的风格画像。图片都是本机 Z-Image 出的原创 AI 模特图。
import { mountDeck, profileOf, AXES } from './swipe.js';

const PARTS = ['common1', 'common2', 'ours'];
const L = {
  atlas: { zh: '图谱', en: 'Atlas', ja: '図鑑' }, swipe: { zh: '滑卡', en: 'Swipe', ja: 'スワイプ' }, me: { zh: '我的风格画像', en: 'My style profile', ja: '私のスタイル像' },
  all: { zh: '全部', en: 'All', ja: 'すべて' }, k_common: { zh: '通用风格', en: 'Known styles', ja: '定番スタイル' }, k_ours: { zh: '我们命名的', en: 'Our own', ja: 'オリジナル' },
  ss: { zh: '春夏', en: 'S/S', ja: '春夏' }, aw: { zh: '秋冬', en: 'A/W', ja: '秋冬' },
  women: { zh: '女装', en: 'Women', ja: 'レディース' }, men: { zh: '男装', en: 'Men', ja: 'メンズ' }, unisex: { zh: '中性', en: 'Unisex', ja: 'ユニセックス' },
  find: { zh: '搜风格 / 单品 / 日文…', en: 'Search style, item…', ja: 'スタイル・アイテムで検索…' },
  none: { zh: '没有符合条件的，少选一个试试', en: 'Nothing matches — remove a filter', ja: '該当なし。条件を減らしてください' },
  back: { zh: '← 返回图谱', en: '← Back', ja: '← 図鑑へ戻る' },
  look: { zh: '一眼认出', en: 'How to spot it', ja: '見分けポイント' }, items: { zh: '关键单品', en: 'Key items', ja: 'キーアイテム' },
  fabrics: { zh: '面料', en: 'Fabrics', ja: '素材' }, colors: { zh: '代表色', en: 'Palette', ja: 'カラー' }, sil: { zh: '版型', en: 'Silhouette', ja: 'シルエット' },
  audience: { zh: '卖给谁', en: 'Who buys it', ja: 'ターゲット' }, persona: { zh: '博主人设原型', en: 'Influencer archetype', ja: 'インフルエンサー像' },
  price: { zh: '价位', en: 'Price', ja: '価格帯' }, orders: { zh: '适合接什么单', en: 'Orders it brings', ja: '受けやすい注文' }, factory: { zh: '工厂要准备', en: 'Factory prep', ja: '工場の準備' },
  axes: { zh: '风格坐标', en: 'Style axes', ja: 'スタイル軸' }, talk: { zh: '客户会这样说', en: 'How it comes up', ja: '会話例' }, related: { zh: '相近风格', en: 'Similar styles', ja: '近いスタイル' },
  a_formal: { zh: '正式', en: 'Formal', ja: 'きちんと' }, a_bold: { zh: '张扬', en: 'Bold', ja: '派手' }, a_loose: { zh: '宽松', en: 'Relaxed', ja: 'ゆったり' }, a_func: { zh: '功能', en: 'Function', ja: '機能' },
  p1: { zh: '平价', en: 'Budget', ja: 'プチプラ' }, p2: { zh: '中价', en: 'Mid', ja: 'ミドル' }, p3: { zh: '中高', en: 'Upper-mid', ja: 'やや高め' }, p4: { zh: '高端', en: 'Premium', ja: 'ハイエンド' },
  est: { zh: '价格为估算，按客户实际报价为准', en: 'Prices are estimates', ja: '価格は目安です' },
  aiimg: { zh: 'AI 生成的原创示意图，不是真人、不是任何品牌的商品', en: 'Original AI-generated images — not real people or brand products', ja: 'AI生成のオリジナル画像（実在の人物・ブランドではありません）' },
  who_buyer: { zh: '客户', en: 'Buyer', ja: 'バイヤー' }, who_factory: { zh: '工厂', en: 'Factory', ja: '工場' },
  left: { zh: '还剩 {n} 张', en: '{n} left', ja: '残り {n} 枚' }, done: { zh: '全部滑完了，去看你的风格画像', en: 'All done — see your profile', ja: '全部終わりました。スタイル像を見る' },
  only: { zh: '只滑', en: 'Deck', ja: '対象' }, restart: { zh: '重新滑', en: 'Start over', ja: 'やり直す' }, seeMe: { zh: '看画像 →', en: 'Profile →', ja: 'スタイル像 →' },
  noVotes: { zh: '还没有喜欢的风格。去「滑卡」里右滑几张（★ 是超喜欢），这里就会出你的画像。', en: 'No likes yet. Swipe right on a few styles first.', ja: 'まだ「好き」がありません。先にスワイプしてください。' },
  myAxes: { zh: '你喜欢的风格坐标', en: 'Your axes', ja: 'あなたの軸' }, myFab: { zh: '你喜欢的面料', en: 'Fabrics you like', ja: '好きな素材' }, myCol: { zh: '你喜欢的颜色', en: 'Colors you like', ja: '好きな色' },
  myPrice: { zh: '价位分布', en: 'Price mix', ja: '価格帯の分布' }, myMatch: { zh: '还没滑到、最像你的', en: 'Unseen styles closest to you', ja: 'まだ見ていない近いスタイル' },
  myLiked: { zh: '喜欢的', en: 'Liked', ja: '好き' }, myNo: { zh: '不喜欢的', en: 'Disliked', ja: '好きじゃない' },
  stats: { zh: '滑了 {n} 张：喜欢 {a}，不喜欢 {b}', en: '{n} swiped: {a} liked, {b} disliked', ja: '{n}枚：好き {a}、好きじゃない {b}' },
  export: { zh: '导出 JSON', en: 'Export JSON', ja: 'JSON書き出し' }, import: { zh: '导入 JSON', en: 'Import JSON', ja: 'JSON読み込み' }, clear: { zh: '清空', en: 'Clear', ja: 'クリア' },
  clearOk: { zh: '已清空', en: 'Cleared', ja: 'クリアしました' }, importOk: { zh: '已导入 {n} 条', en: 'Imported {n}', ja: '{n}件読み込みました' }, importBad: { zh: '文件不对', en: 'Bad file', ja: 'ファイルが不正です' },
  forOrders: { zh: '拿去接单：这些风格适合的单', en: 'For sales: orders these styles bring', ja: '営業用：受けやすい注文' },
  loading: { zh: '风格数据加载中…', en: 'Loading…', ja: '読み込み中…' }, empty: { zh: '风格数据还在写，稍后刷新', en: 'Data is still being written', ja: 'データ作成中' },
  atlasHelp: { zh: '50 个风格：30 个通用 + 20 个我们自己命名的。点卡片看面料、版型、价位、适合接什么单。\n图都是本机 AI 出的原创模特图。英日文旁边 🔊 可以听。', en: '50 styles: 30 known + 20 of our own. Tap a card for fabrics, fit, price and the orders it brings.', ja: '定番30＋オリジナル20のスタイル。カードをタップで素材・シルエット・価格帯・受けやすい注文。' },
  swipeHelp: { zh: '右滑 = 喜欢，左滑 = 不喜欢，★ = 超喜欢（算两倍）。电脑上用 ← → ↑。\n结果只存在这台浏览器里，可以在画像页导出。可以把手机递给客户滑。', en: 'Right = like, left = no, ★ = love (counts double). Keys ← → ↑. Stored only in this browser.', ja: '右＝好き、左＝好きじゃない、★＝大好き（2倍）。← → ↑ キーも可。結果はこのブラウザだけに保存。' },
  meHelp: { zh: '按你右滑的风格算：四个坐标是加权平均，面料和颜色按出现次数排，不喜欢的风格里的面料会扣分。', en: 'Weighted average of liked styles; disliked styles lower fabric scores.', ja: '「好き」のスタイルから加重平均。「好きじゃない」の素材は減点。' },
};
const VK = 'as-02-votes';

let DATA = null, FAB = null;
async function load() {
  if (DATA) return DATA;
  const parts = await Promise.all(PARTS.map(p => fetch(`data/02/${p}.json`).then(r => (r.ok ? r.json() : [])).catch(() => [])));
  DATA = parts.flat().filter(x => x && x.id && x.name);
  return DATA;
}
async function loadFab() {
  if (FAB) return FAB;
  const parts = await Promise.all(['plant', 'animal', 'regenerated', 'synthetic', 'structure'].map(p => fetch(`data/01/${p}.json`).then(r => (r.ok ? r.json() : [])).catch(() => [])));
  FAB = Object.fromEntries(parts.flat().map(f => [f.id, f.name]));
  return FAB;
}
function ensureCss() {
  if (document.getElementById('css-02')) return;
  const l = document.createElement('link');
  l.id = 'css-02'; l.rel = 'stylesheet'; l.href = 'apps/02-style-atlas/app.css';
  document.head.appendChild(l);
}
const img = (id, n) => `img/02/${id}-${n}.jpg`;
const getVotes = () => { try { return JSON.parse(localStorage.getItem(VK)) || {}; } catch { return {}; } };
const setVotes = v => localStorage.setItem(VK, JSON.stringify(v));

export default {
  async render(el, ctx) {
    const { t, tm, esc } = ctx;
    ensureCss();
    const T = (k, o) => t(L[k]).replace(/\{(\w+)\}/g, (_, x) => (o || {})[x] ?? '');
    el.innerHTML = `<div class="muted">${esc(T('loading'))}</div>`;
    const [data, fab] = await Promise.all([load(), loadFab()]);
    if (!data.length) { el.innerHTML = `<div class="card" style="padding:20px">${esc(T('empty'))}</div>`; return; }
    const byId = Object.fromEntries(data.map(d => [d.id, d]));
    const sub = ctx.sub || '';
    const mode = sub === 'swipe' ? 'swipe' : sub === 'me' ? 'me' : sub && byId[sub] ? 'detail' : 'atlas';
    const root = document.createElement('div');
    root.className = 's2';
    el.innerHTML = '';
    el.appendChild(root);
    const tabs = `<div class="s2-tabs row">${['atlas', 'swipe', 'me'].map(m => `<a class="chip ${m === mode || (mode === 'detail' && m === 'atlas') ? 'on' : ''}" href="#/02${m === 'atlas' ? '' : '/' + m}">${esc(T(m))}</a>`).join('')}</div>`;
    const priceTag = s => `<span class="s2-price p${s.price?.band}">${'¥'.repeat(s.price?.band || 1)} ${esc(T('p' + (s.price?.band || 1)))}</span>`;
    const fabName = id => (fab[id] ? t(fab[id]) : id);
    const sw = c => `<i class="s2-sw" style="background:${esc(c.hex)}" title="${esc(t(c.name))}"></i>`;
    const imgTag = (s, n, cls = '') => `<img class="${cls}" src="${img(s.id, n)}" alt="${esc(t(s.name))}" loading="lazy" onerror="this.classList.add('noimg');this.removeAttribute('src')">`;

    /* ---------- 图谱 ---------- */
    if (mode === 'atlas') {
      ctx.setHelp(T('atlasHelp'));
      const f = Object.assign({ kind: 'all', season: '', gender: '', band: 0, q: '' }, ctx.store.get('02-filter', {}));
      const draw = () => {
        const q = f.q.trim().toLowerCase();
        const list = data.filter(s => (f.kind === 'all' || s.kind === f.kind) && (!f.season || (s.season || []).includes(f.season)) && (!f.gender || s.gender === f.gender || s.gender === 'unisex')
          && (!f.band || s.price?.band === f.band)
          && (!q || JSON.stringify([s.name, s.aka, s.items, s.kana, s.one]).toLowerCase().includes(q)));
        const votes = getVotes();
        const chips = (key, vals) => vals.map(([v, lab]) => `<button type="button" class="chip ${f[key] === v ? 'on' : ''}" data-f="${key}" data-v="${v}">${esc(lab)}</button>`).join('');
        root.innerHTML = tabs + `
          <div class="s2-tools">
            <input class="s2-q" type="search" placeholder="${esc(T('find'))}" value="${esc(f.q)}">
            <div class="row">${chips('kind', [['all', T('all')], ['common', T('k_common')], ['ours', T('k_ours')]])}<span class="s2-gap"></span>${chips('season', [['', T('all')], ['ss', T('ss')], ['aw', T('aw')]])}</div>
            <div class="row">${chips('gender', [['', T('all')], ['women', T('women')], ['men', T('men')]])}<span class="s2-gap"></span>${chips('band', [[0, T('all')], [1, T('p1')], [2, T('p2')], [3, T('p3')], [4, T('p4')]])}<span class="muted s2-count">${list.length} / ${data.length}</span></div>
          </div>
          ${list.length ? `<div class="s2-grid">${list.map(s => `
            <a class="card s2-card" href="#/02/${s.id}">
              <div class="s2-ph">${imgTag(s, 1)}${s.kind === 'ours' ? `<span class="s2-ours">${esc(T('k_ours'))}</span>` : ''}${votes[s.id] > 0 ? '<span class="s2-heart">♥</span>' : ''}</div>
              <div class="s2-cb"><h3>${tm(s.name, { nosay: true })}</h3><p>${esc(t(s.one))}</p>
              <div class="row s2-meta">${(s.colors || []).slice(0, 5).map(sw).join('')}<span class="s2-flex"></span>${priceTag(s)}</div></div>
            </a>`).join('')}</div>` : `<div class="card" style="padding:18px">${esc(T('none'))}</div>`}
          <p class="muted s2-note">${esc(T('aiimg'))}</p>`;
        const qi = root.querySelector('.s2-q');
        qi.addEventListener('input', () => { f.q = qi.value; ctx.store.set('02-filter', f); const pos = qi.selectionStart; draw(); const n = root.querySelector('.s2-q'); n.focus(); n.setSelectionRange(pos, pos); });
      };
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-f]'); if (!b) return;
        const k = b.dataset.f; f[k] = k === 'band' ? +b.dataset.v : b.dataset.v;
        ctx.store.set('02-filter', f); draw();
      });
      draw();
      return;
    }

    /* ---------- 详情 ---------- */
    if (mode === 'detail') {
      const s = byId[sub];
      ctx.setHelp(T('atlasHelp'));
      const sec = (k, body, cls = '') => `<section class="card s2-sec ${cls}"><h4>${esc(T(k))}</h4>${body}</section>`;
      const bars = AXES.map(k => `<div class="s2-ax"><span>${esc(T('a_' + k))}</span><b><i style="width:${(s.axes?.[k] || 0) * 20}%"></i></b><em>${s.axes?.[k] || 0}</em></div>`).join('');
      const tk = s.talk;
      root.innerHTML = tabs + `<a class="s2-back" href="#/02">${esc(T('back'))}</a>
        <div class="s2-head card">
          <div class="s2-gal">${[1, 2, 3, 4].map(n => `<button type="button" class="s2-gi" data-n="${n}">${imgTag(s, n)}</button>`).join('')}</div>
          <div class="s2-names">
            <div class="row">${s.kind === 'ours' ? `<span class="tag" style="background:var(--warn)">${esc(T('k_ours'))}</span>` : `<span class="tag" style="background:#9aa1b2">${esc(T('k_common'))}</span>`}
              ${(s.season || []).map(x => `<span class="chip">${esc(T(x))}</span>`).join('')}<span class="chip">${esc(T(s.gender))}</span>${priceTag(s)}</div>
            <h2>${esc(s.name.zh)} <small class="muted">${esc(s.name.en)}</small></h2>
            <div class="s2-line"><b>EN</b>${esc(s.name.en)}${ctx.say('en', s.name.en)}</div>
            <div class="s2-line"><b>日</b>${esc(s.name.ja)}${s.kana && s.kana !== s.name.ja ? ` <span class="muted">${esc(s.kana)}</span>` : ''}${ctx.say('ja', s.name.ja)}</div>
            <p class="s2-one">${tm(s.one, { nosay: true })}</p>
            <p class="muted s2-aka">${tm(s.aka, { nosay: true })}</p>
          </div>
        </div>
        <div class="s2-cols">
          ${sec('look', `<ul>${(s.look || []).map(x => `<li>${tm(x, { nosay: true })}</li>`).join('')}</ul>`)}
          ${sec('items', `<div class="row">${(s.items || []).map(x => `<span class="chip">${esc(t(x))}</span>`).join('')}</div>`)}
          ${sec('fabrics', `<div class="row">${(s.fabrics || []).map(id => `<a class="chip" href="#/01/${id}">${esc(fabName(id))} ↗</a>`).join('')}</div><p class="s2-small">${tm(s.fabric_note, { nosay: true })}</p>`)}
          ${sec('colors', `<div class="s2-pal">${(s.colors || []).map(c => `<div><i style="background:${esc(c.hex)}"></i><span>${esc(t(c.name))}</span></div>`).join('')}</div>`)}
          ${sec('sil', `<p>${tm(s.silhouette, { nosay: true })}</p>`)}
          ${sec('axes', bars)}
          ${sec('audience', `<p>${tm(s.audience, { nosay: true })}</p>`)}
          ${sec('persona', `<p>${tm(s.persona, { nosay: true })}</p>`)}
          ${sec('price', `<p>${tm(s.price?.jp, { nosay: true })}</p><p class="warnline">${esc(T('est'))}</p>`)}
          ${sec('orders', `<p>${tm(s.orders, { nosay: true })}</p>`, 's2-star')}
          ${sec('factory', `<p>${tm(s.factory, { nosay: true })}</p>`, 's2-star')}
          ${tk ? sec('talk', `<p class="muted s2-small">${tm(tk.scene, { nosay: true })}</p><div class="s2-say"><span class="tag" style="background:${tk.who === 'buyer' ? 'var(--acc)' : 'var(--ok)'}">${esc(T('who_' + tk.who))}</span>
              <div><div>${esc(tk.ja)}${ctx.say('ja', tk.ja)}</div><div class="muted">${esc(tk.en)}${ctx.say('en', tk.en)}</div><div class="muted">${esc(tk.zh)}</div></div></div>`) : ''}
          ${sec('related', `<div class="row">${(s.related || []).filter(id => byId[id]).map(id => `<a class="chip" href="#/02/${id}">${esc(t(byId[id].name))}</a>`).join('')}</div>`)}
        </div>
        <p class="muted s2-note">${esc(T('aiimg'))}</p>
        <div class="s2-zoom" hidden><img alt=""></div>`;
      const zoom = root.querySelector('.s2-zoom');
      root.addEventListener('click', e => {
        const g = e.target.closest('.s2-gi');
        if (g) { const im = g.querySelector('img'); if (!im || im.classList.contains('noimg')) return; zoom.querySelector('img').src = im.src; zoom.hidden = false; return; }
        if (e.target.closest('.s2-zoom')) zoom.hidden = true;
      });
      document.addEventListener('as-escape', () => (zoom.hidden = true), { once: true });
      return;
    }

    /* ---------- 滑卡 ---------- */
    if (mode === 'swipe') {
      ctx.setHelp(T('swipeHelp'));
      let kinds = ctx.store.get('02-deck', 'all');
      const start = () => {
        const votes = getVotes();
        const pool = data.filter(s => (kinds === 'all' || s.kind === kinds) && !(s.id in votes));
        root.innerHTML = tabs + `<div class="row s2-swtop">
            <span class="muted">${esc(T('only'))}</span>${[['all', T('all')], ['common', T('k_common')], ['ours', T('k_ours')]].map(([v, lab]) => `<button type="button" class="chip ${kinds === v ? 'on' : ''}" data-deck="${v}">${esc(lab)}</button>`).join('')}
            <span class="s2-flex"></span><span class="muted s2-left">${esc(T('left', { n: pool.length }))}</span><a class="chip" href="#/02/me">${esc(T('seeMe'))}</a></div>
          <div class="s2-deck"></div>`;
        const deckEl = root.querySelector('.s2-deck');
        if (!pool.length) { deckEl.innerHTML = `<div class="card s2-done"><p>${esc(T('done'))}</p><div class="row"><a class="chip on" href="#/02/me">${esc(T('seeMe'))}</a><button type="button" class="chip" data-restart="1">${esc(T('restart'))}</button></div></div>`; return; }
        // 洗牌：每次顺序不同，但同一会话里稳定
        const order = pool.map(s => [s, Math.random()]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
        const deck = mountDeck(deckEl, order.map(s => ({ id: s.id, html: `<div class="sw-img">${imgTag(s, 1)}</div><div class="sw-cap"><h3>${esc(t(s.name))}</h3><p>${esc(t(s.one))}</p><div class="row">${(s.colors || []).slice(0, 5).map(sw).join('')}<span class="s2-flex"></span>${priceTag(s)}</div></div>` })),
          { labels: { no: T('myNo'), yes: T('myLiked'), super: '★' },
            onVote: (id, v) => { const vs = getVotes(); vs[id] = v; setVotes(vs); const l = root.querySelector('.s2-left'); if (l) l.textContent = T('left', { n: deck ? deck.left() : 0 }); },
            onEnd: () => start() });
      };
      const kindsSet = v => { kinds = v; ctx.store.set('02-deck', v); start(); };
      root.addEventListener('click', e => {
        const d = e.target.closest('[data-deck]'); if (d) return kindsSet(d.dataset.deck);
        if (e.target.closest('[data-restart]')) {
          const vs = getVotes(); for (const s of data) if (kinds === 'all' || s.kind === kinds) delete vs[s.id];
          setVotes(vs); start();
        }
      });
      start();
      return;
    }

    /* ---------- 我的风格画像 ---------- */
    ctx.setHelp(T('meHelp'));
    const drawMe = msg => {
      const votes = getVotes();
      const p = profileOf(data, votes);
      const liked = Object.keys(votes).filter(id => votes[id] > 0 && byId[id]).sort((a, b) => votes[b] - votes[a]);
      const nope = Object.keys(votes).filter(id => votes[id] < 0 && byId[id]);
      const mini = id => `<a class="s2-mini" href="#/02/${id}">${imgTag(byId[id], 1)}<span>${votes[id] === 2 ? '★ ' : ''}${esc(t(byId[id].name))}</span></a>`;
      const tot = p.price.reduce((a, b) => a + b, 0) || 1;
      root.innerHTML = tabs + `<div class="row s2-swtop"><span class="muted">${esc(T('stats', { n: p.n, a: p.likes, b: p.dislikes }))}</span><span class="s2-flex"></span>
          <button type="button" class="chip" data-act="export">${esc(T('export'))}</button><label class="chip s2-file">${esc(T('import'))}<input type="file" accept="application/json" hidden></label><button type="button" class="chip" data-act="clear">${esc(T('clear'))}</button></div>
        ${msg ? `<p class="s2-msg">${esc(msg)}</p>` : ''}
        ${!p.axes ? `<div class="card" style="padding:18px">${esc(T('noVotes'))} <a href="#/02/swipe">${esc(T('swipe'))} →</a></div>` : `
        <div class="s2-cols">
          <section class="card s2-sec"><h4>${esc(T('myAxes'))}</h4>${AXES.map(k => `<div class="s2-ax"><span>${esc(T('a_' + k))}</span><b><i style="width:${p.axes[k] * 20}%"></i></b><em>${p.axes[k]}</em></div>`).join('')}</section>
          <section class="card s2-sec"><h4>${esc(T('myFab'))}</h4><div class="row">${p.fabrics.map(f => `<a class="chip" href="#/01/${f.id}">${esc(fabName(f.id))} · ${f.score}</a>`).join('')}</div></section>
          <section class="card s2-sec"><h4>${esc(T('myCol'))}</h4><div class="s2-pal">${p.colors.map(c => `<div><i style="background:${esc(c.hex)}"></i><span>${esc(t(c.name))}</span></div>`).join('')}</div></section>
          <section class="card s2-sec"><h4>${esc(T('myPrice'))}</h4>${p.price.map((x, i) => `<div class="s2-ax"><span>${esc(T('p' + (i + 1)))}</span><b><i style="width:${Math.round(x / tot * 100)}%"></i></b><em>${Math.round(x / tot * 100)}%</em></div>`).join('')}</section>
          ${p.match.length ? `<section class="card s2-sec"><h4>${esc(T('myMatch'))}</h4><div class="s2-minis">${p.match.map(m => `<a class="s2-mini" href="#/02/${m.id}">${imgTag(byId[m.id], 1)}<span>${esc(t(byId[m.id].name))}</span></a>`).join('')}</div></section>` : ''}
          <section class="card s2-sec s2-star"><h4>${esc(T('forOrders'))}</h4><ul>${liked.slice(0, 5).map(id => `<li><b>${esc(t(byId[id].name))}</b>：${esc(t(byId[id].orders))}</li>`).join('')}</ul></section>
        </div>`}
        ${liked.length ? `<h4 class="s2-h">${esc(T('myLiked'))} · ${liked.length}</h4><div class="s2-minis">${liked.map(mini).join('')}</div>` : ''}
        ${nope.length ? `<h4 class="s2-h">${esc(T('myNo'))} · ${nope.length}</h4><div class="s2-minis s2-dim">${nope.map(mini).join('')}</div>` : ''}`;
      root.querySelector('.s2-file input').addEventListener('change', async e => {
        const file = e.target.files[0]; if (!file) return;
        try {
          const j = JSON.parse(await file.text()); const v = j.votes || j;
          const ok = Object.fromEntries(Object.entries(v).filter(([id, x]) => byId[id] && [2, 1, -1].includes(x)));
          if (!Object.keys(ok).length) throw 0;
          setVotes(Object.assign(getVotes(), ok)); drawMe(T('importOk', { n: Object.keys(ok).length }));
        } catch { drawMe(T('importBad')); }
      });
    };
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-act]'); if (!b) return;
      if (b.dataset.act === 'export') {
        const blob = new Blob([JSON.stringify({ app: '02-style-atlas', at: new Date().toISOString(), votes: getVotes() }, null, 1)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'style-profile.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }
      if (b.dataset.act === 'clear') { setVotes({}); drawMe(T('clearOk')); }
    });
    drawMe();
  },
};
