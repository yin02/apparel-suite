// 服装外贸工具箱 · 壳：左边栏、路由、三语、朗读。每个 app 是 apps/NN-slug/app.js，导出 default { render(el, ctx) }。
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- 语言 ---------- */
const LANGS = ['zh', 'en', 'ja', 'mix'];
let lang = localStorage.getItem('as-lang');
if (!LANGS.includes(lang)) lang = 'zh';           // 中文为主：没选过就是中文
const LABEL = { zh: '中', en: 'EN', ja: '日' };

// 界面文字：key -> 三语
const UI = {
  brand: { zh: '服装外贸工具箱', en: 'Apparel Trade Toolkit', ja: 'アパレル貿易ツールキット' },
  search: { zh: '搜 app　/', en: 'Search apps　/', ja: 'アプリ検索　/' },
  home: { zh: '全部 app', en: 'All apps', ja: 'すべてのアプリ' },
  ready: { zh: '已上线', en: 'Live', ja: '公開中' },
  planned: { zh: '计划中', en: 'Planned', ja: '予定' },
  dayN: { zh: '{d} 凌晨', en: 'Night of {d}', ja: '{d} 深夜' },
  homeHelp: { zh: '26 个 app 按用途分 7 组。灰色的是还没做的，每晚做一个，卡片上写着排在哪天。\n左下角切换 中 / EN / 日 / 三语对照。', en: '26 apps in 7 groups. Greyed ones are planned — one is built each night.\nSwitch language at bottom-left.', ja: '26個のアプリを7グループに分けています。灰色は未完成で、毎晩1つずつ作ります。\n左下で言語切替。' },
  notyet: { zh: '这个 app 还没做', en: 'Not built yet', ja: 'まだ作っていません' },
  notyetSub: { zh: '排在 {d} 凌晨做（第 {n} 个）。', en: 'Scheduled for the night of {d} (#{n}).', ja: '{d} の深夜に作る予定です（{n}番目）。' },
  loadfail: { zh: '加载失败，刷新再试', en: 'Failed to load — refresh to retry', ja: '読み込み失敗。再読み込みしてください' },
  listen: { zh: '朗读', en: 'Listen', ja: '読み上げ' },
};
const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');

// t(T) → 纯文本（三语对照时用中文）；T 可以是字符串或 {zh,en,ja}
function t(T) {
  if (T == null) return '';
  if (typeof T === 'string') return T;
  const l = lang === 'mix' ? 'zh' : lang;
  return T[l] || T.zh || T.en || T.ja || '';
}
const ui = (k, o) => fmt(t(UI[k]) || k, o || {});

// tm(T) → HTML。三语对照模式：中文一行，下面英文、日文各一行带 🔊；单语模式：只出当前语言，英/日带 🔊
function tm(T, opt = {}) {
  if (T == null) return '';
  if (typeof T === 'string') return esc(T);
  if (lang === 'mix') {
    const alts = ['en', 'ja'].filter(l => T[l] && T[l] !== T.zh)
      .map(l => `<span class="alt"><b>${LABEL[l]}</b>${esc(T[l])}${opt.nosay ? '' : say(l, T[l])}</span>`).join('');
    return `<span class="pri">${esc(T.zh || '')}</span>${alts}`;
  }
  const s = T[lang] || T.zh || '';
  return esc(s) + (lang !== 'zh' && !opt.nosay ? say(lang, s) : '');
}

/* ---------- 朗读：本地大模型预渲染的 mp3，没文件就不出 🔊（不用浏览器机器朗读） ---------- */
function cyrb53(str, seed = 0) { let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909); return 4294967296 * (2097151 & h2) + (h1 >>> 0); }
const plain = s => String(s || '').replace(/\s+/g, ' ').trim();
const audioKey = (lg, s) => cyrb53(lg + '|' + plain(s)).toString(36);
let AUDIO = new Set();
function say(lg, text) {
  if (lg === 'zh' || !text || !AUDIO.has(audioKey(lg, text))) return '';
  return `<button class="say" type="button" aria-label="${esc(ui('listen'))}" data-sl="${lg}" data-st="${esc(plain(text))}">🔊</button>`;
}
const player = new Audio();
document.addEventListener('click', e => {
  const b = e.target.closest('.say');
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  document.querySelectorAll('.say.playing').forEach(x => x.classList.remove('playing'));
  player.src = 'audio/' + audioKey(b.dataset.sl, b.dataset.st) + '.mp3';
  b.classList.add('playing');
  player.onended = player.onerror = () => b.classList.remove('playing');
  player.play().catch(() => b.classList.remove('playing'));
});

/* ---------- 本地存储（之后的 app 要跨设备同步时再接 api/put） ---------- */
const store = {
  get: (k, d) => { try { const v = JSON.parse(localStorage.getItem('as-' + k)); return v ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem('as-' + k, JSON.stringify(v)),
};

/* ---------- 注册表 / 左边栏 ---------- */
let REG = null;
const appByNo = no => REG.apps.find(a => a.no === no);
function plannedDate(a) {
  const d = new Date(REG.start + 'T12:00:00');
  d.setDate(d.getDate() + a.order - 1);
  return `${d.getMonth() + 1}-${String(d.getDate()).padStart(2, '0')}`;
}
function renderNav() {
  const q = $('#navq').value.trim().toLowerCase();
  const cur = (location.hash.match(/^#\/(\d\d)/) || [])[1];
  let html = `<a class="ni ${cur ? '' : 'on'}" href="#/"><span class="no">⌂</span>${esc(ui('home'))}</a>`;
  for (const [g, gname] of Object.entries(REG.groups)) {
    const apps = REG.apps.filter(a => a.group === g).filter(a => !q || [a.no, ...Object.values(a.name), ...Object.values(a.blurb)].join(' ').toLowerCase().includes(q));
    if (!apps.length) continue;
    html += `<div class="ng">${esc(t(gname))}</div>`;
    html += apps.map(a => `<a class="ni ${a.ready ? '' : 'todo'} ${a.no === cur ? 'on' : ''}" href="#/${a.no}" title="${esc(t(a.blurb))}"><span class="no">${a.no}</span>${esc(t(a.name))}${a.ready ? '<span class="dot"></span>' : ''}</a>`).join('');
  }
  $('#nav').innerHTML = html;
}

function renderHome(view) {
  const ready = REG.apps.filter(a => a.ready).length;
  let html = `<div class="homehead"><div class="stat"><div><b>${ready}</b><span class="muted">${esc(ui('ready'))}</span></div><div><b>${26 - ready}</b><span class="muted">${esc(ui('planned'))}</span></div></div></div>`;
  for (const [g, gname] of Object.entries(REG.groups)) {
    html += `<div class="hg">${esc(t(gname))}</div><div class="homegrid">`;
    html += REG.apps.filter(a => a.group === g).map(a => `
      <a class="card happ ${a.ready ? '' : 'todo'}" href="#/${a.no}">
        <div class="hn">${a.no}</div><h3>${tm(a.name, { nosay: true })}</h3><p>${tm(a.blurb, { nosay: true })}</p>
        ${a.ready ? '' : `<div class="when">${esc(ui('dayN', { n: a.order, d: plannedDate(a) }))}</div>`}
      </a>`).join('');
    html += '</div>';
  }
  view.innerHTML = html;
  setTitle(ui('home'), ui('homeHelp'));
}

function setTitle(text, help) {
  $('#title').textContent = text;
  $('#tophelp').innerHTML = help ? `<span class="help" tabindex="0" data-tip="${esc(help)}">?</span>` : '';
  document.title = text + ' · ' + ui('brand');
}

const modCache = {};
let renderToken = 0;
async function route() {
  const view = $('#view');
  document.body.classList.remove('navopen');
  renderNav();
  const m = location.hash.match(/^#\/(\d\d)(?:\/(.*))?$/);
  const my = ++renderToken;
  if (!m) return renderHome(view);
  const a = appByNo(m[1]);
  if (!a) return renderHome(view);
  setTitle(`${a.no} ${t(a.name)}`, t(a.blurb));
  if (!a.ready) {
    view.innerHTML = `<div class="card" style="padding:28px"><h2 style="margin:0 0 6px">${esc(ui('notyet'))}</h2><p class="muted">${esc(ui('notyetSub', { d: plannedDate(a), n: a.order }))}</p><p>${tm(a.blurb)}</p></div>`;
    return;
  }
  try {
    const mod = modCache[a.no] ||= (await import(`../apps/${a.no}-${a.slug}/app.js`)).default;
    if (my !== renderToken) return;
    view.innerHTML = '';
    await mod.render(view, { t, tm, ui, say, esc, lang, store, sub: m[2] || '', setHelp: h => setTitle(`${a.no} ${t(a.name)}`, h), go: p => (location.hash = `#/${a.no}${p ? '/' + p : ''}`) });
  } catch (err) {
    console.error(err);
    view.innerHTML = `<div class="card" style="padding:20px">${esc(ui('loadfail'))}</div>`;
  }
}

function applyLang() {
  document.documentElement.lang = lang === 'mix' ? 'zh' : lang;
  document.querySelectorAll('#langbar button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  document.querySelectorAll('[data-ui]').forEach(el => (el.textContent = ui(el.dataset.ui)));
  $('#navq').placeholder = ui('search');
}

async function boot() {
  const [reg, au] = await Promise.all([
    fetch('data/registry.json').then(r => r.json()),
    fetch('data/audio.json').then(r => (r.ok ? r.json() : [])).catch(() => []),
  ]);
  REG = reg;
  AUDIO = new Set(au.map(f => f.replace(/\.mp3$/, '')));
  applyLang();
  route();
}

$('#langbar').addEventListener('click', e => {
  const b = e.target.closest('button[data-lang]');
  if (!b) return;
  lang = b.dataset.lang;
  localStorage.setItem('as-lang', lang);
  applyLang();
  route();
});
$('#navq').addEventListener('input', renderNav);
$('#menu').addEventListener('click', () => document.body.classList.toggle('navopen'));
$('#scrim').addEventListener('click', () => document.body.classList.remove('navopen'));
document.addEventListener('keydown', e => {
  if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); $('#navq').focus(); }
  if (e.key === 'Escape') document.dispatchEvent(new CustomEvent('as-escape'));
});
window.addEventListener('hashchange', route);
boot();
