// 11 外贸三语：词汇（本 app + 03/04/12/14 的术语）· 邮件 / LINE 模板 · 工厂口语 · AI 陪练（自己填 OpenRouter key）· FSRS 复习
import { review, preview, isDue, selfTest } from './fsrs.js';

const L = {
  words: { zh: '词汇', en: 'Vocabulary', ja: '語彙' }, mail: { zh: '邮件 / LINE', en: 'Email / LINE', ja: 'メール・LINE' },
  talk: { zh: '口语', en: 'Speaking', ja: '会話' }, ai: { zh: 'AI 陪练', en: 'AI role-play', ja: 'AIロールプレイ' }, rev: { zh: '复习', en: 'Review', ja: '復習' },
  wordsHelp: { zh: '谈价格、交期、付款、索赔、礼仪的词，加上面料/工序/单证/仕様書/验货几个 app 里的术语，一个地方搜。点 + 复习 放进复习本。', en: 'Business words plus the terms from apps 03/04/12/14, searchable in one place. Tap + Review to add to your deck.', ja: '商談用語と 03/04/12/14 の専門用語をまとめて検索。「+ 復習」で復習帳へ。' },
  mailHelp: { zh: '询价、报价、打样、延误、催款、客诉的邮件和 LINE 范文。上面填款号、数量、日期，三语正文一起换好，点复制。有 AI key 的话可以用中文说事情让 AI 起草（只起草，不会发出去）。', en: 'Email and LINE templates. Fill the blanks once, all three languages update; copy. With an AI key you can describe the case in Chinese and get a draft (never sent).', ja: '問い合わせ・見積・遅延・督促・クレーム対応の文例。空欄を埋めてコピー。AIキーがあれば下書きも作成（送信はしません）。' },
  talkHelp: { zh: '8 个场合的口语，按真实顺序排。右边蓝色是我方说的。打开「遮住练」只显示中文，自己先说一遍再点开对答案。', en: 'Phrases for 8 situations in real order; blue = us. Turn on cover mode to say it first, then reveal.', ja: '8場面の会話。青が自分側。「隠して練習」で中国語だけ表示。' },
  aiHelp: { zh: '6 个场景：电话说延误、被压价、色差客诉、催尾款、欧美询价、视频确认样衣。没填 key 也能用示范对话一句一句练；填了 OpenRouter key（只存在这台浏览器）就能跟 AI 真对话，结束后按要点打分。', en: '6 scenarios. Without a key, practise with the model dialogue; with your OpenRouter key (stored only in this browser) talk with AI and get scored.', ja: '6場面。キーなしでも模範会話で練習。OpenRouterキー（このブラウザのみ保存）でAIと会話・採点。' },
  revHelp: { zh: 'FSRS 间隔复习：看中文，先在心里说日文（或英文），再翻开听一遍，按记得程度点。忘了的 10 分钟后再来，记得的间隔越拉越长。复习本只存这台浏览器，可导出导入。', en: 'FSRS spaced repetition. See Chinese, say it, reveal, rate. Deck stored in this browser; export/import to move.', ja: 'FSRS 間隔反復。中国語を見て言ってから答えを確認・評価。このブラウザに保存。' },
  search: { zh: '搜：单价、納期、claim…', en: 'Search: price, 納期, claim…', ja: '検索：単価・納期…' }, all: { zh: '全部', en: 'All', ja: 'すべて' },
  g_price: { zh: '价格', en: 'Price', ja: '価格' }, g_order: { zh: '订单', en: 'Orders', ja: '受発注' }, g_delivery: { zh: '交期', en: 'Delivery', ja: '納期' },
  g_payment: { zh: '付款', en: 'Payment', ja: '支払' }, g_quality: { zh: '品质 / 索赔', en: 'Quality & claims', ja: '品質・クレーム' }, g_relation: { zh: '关系 / 礼仪', en: 'Relations & manners', ja: '関係・マナー' },
  s03: { zh: '03 工序', en: '03 Production', ja: '03 工程' }, s04: { zh: '04 进出口', en: '04 Trade', ja: '04 輸出入' }, s12: { zh: '12 仕様書', en: '12 Spec sheet', ja: '12 仕様書' }, s14: { zh: '14 验货', en: '14 QC', ja: '14 検品' },
  where: { zh: '用在哪', en: 'Where', ja: '使う所' }, when: { zh: '什么时候', en: 'When', ja: 'いつ' }, open: { zh: '去原 app 看 →', en: 'Open in its app →', ja: '元のアプリで見る →' },
  add: { zh: '+ 复习', en: '+ Review', ja: '+ 復習' }, added: { zh: '✓ 在复习本', en: '✓ In deck', ja: '✓ 復習帳' }, n: { zh: '{n} 条', en: '{n} items', ja: '{n} 件' },
  who_buyer: { zh: '客户', en: 'Client', ja: '取引先' }, who_factory: { zh: '工厂', en: 'Factory', ja: '工場' }, who_forwarder: { zh: '货代', en: 'Forwarder', ja: 'フォワーダー' }, who_inspector: { zh: '验货员', en: 'Inspector', ja: '検品員' },
  c_inquiry: { zh: '询价', en: 'Inquiry', ja: '引合い' }, c_quote: { zh: '报价', en: 'Quotation', ja: '見積' }, c_sample: { zh: '打样', en: 'Samples', ja: 'サンプル' }, c_order: { zh: '下单', en: 'Orders', ja: '受注' },
  c_production: { zh: '生产进度', en: 'Production', ja: '生産進捗' }, c_delay: { zh: '延误', en: 'Delays', ja: '遅延' }, c_shipping: { zh: '出货', en: 'Shipping', ja: '出荷' },
  c_payment: { zh: '收款', en: 'Payment', ja: '入金' }, c_complaint: { zh: '客诉', en: 'Complaints', ja: 'クレーム' }, c_relation: { zh: '寒暄 / 开发', en: 'Relations', ja: '挨拶・開拓' },
  ch_email: { zh: '邮件', en: 'Email', ja: 'メール' }, ch_line: { zh: 'LINE', en: 'LINE', ja: 'LINE' }, d_in: { zh: '客户发来 · 读懂', en: 'Incoming · read', ja: '受信・読解' }, d_out: { zh: '我们发出', en: 'Outgoing', ja: '送信' },
  back: { zh: '← 全部', en: '← All', ja: '← 一覧' }, fill: { zh: '填空（三语一起换）', en: 'Fill in (all languages)', ja: '空欄（3言語同時）' },
  subject: { zh: '主题', en: 'Subject', ja: '件名' }, copy: { zh: '复制', en: 'Copy', ja: 'コピー' }, copied: { zh: '已复制 ✓', en: 'Copied ✓', ja: 'コピー済 ✓' },
  key: { zh: '最该背的句子', en: 'Key phrases', ja: '覚えたいフレーズ' }, tips: { zh: '对日要注意', en: 'Watch out', ja: '注意点' }, addAll: { zh: '这几句全加入复习', en: 'Add all to review', ja: '全部復習へ' },
  aiDraft: { zh: 'AI 起草（用中文说要写什么）', en: 'AI draft (describe it in Chinese)', ja: 'AI下書き（中国語で内容を入力）' },
  aiDraftPh: { zh: '例：KN105 面料晚到，交期要从 3/10 推到 3/15，先出 60%，剩下的空运我们出运费', en: 'e.g. fabric for KN105 is late, ship 3/15 instead of 3/10, 60% first, rest by air at our cost', ja: '例：KN105 生地遅れ、納期 3/10→3/15、6割先行、残りは弊社負担で航空便' },
  draftIn: { zh: '写成', en: 'Write in', ja: '言語' }, go: { zh: '起草', en: 'Draft', ja: '作成' }, aiMark: { zh: 'AI 起草 · 待核：发之前自己读一遍、改数字', en: 'AI draft — check before sending', ja: 'AI下書き・要確認' },
  needKey: { zh: '要先在「AI 陪练」页填 OpenRouter key', en: 'Add your OpenRouter key on the AI role-play tab first', ja: '先に「AIロールプレイ」でキーを設定' },
  cover: { zh: '遮住练', en: 'Cover mode', ja: '隠して練習' }, tap: { zh: '先说一遍，再点开', en: 'Say it, then tap', ja: '言ってからタップ' }, me: { zh: '我方', en: 'Us', ja: '自分' }, them: { zh: '对方', en: 'Them', ja: '相手' },
  keyT: { zh: 'AI 设置', en: 'AI settings', ja: 'AI設定' }, keyPh: { zh: 'sk-or-…（只存在这台浏览器）', en: 'sk-or-… (stored only in this browser)', ja: 'sk-or-…（このブラウザのみ）' },
  save: { zh: '保存', en: 'Save', ja: '保存' }, clear: { zh: '清除', en: 'Clear', ja: '削除' }, keyOk: { zh: '已填 key ✓', en: 'Key set ✓', ja: 'キー設定済 ✓' }, keyNo: { zh: '没填 key：可以练示范对话', en: 'No key: model dialogue only', ja: 'キーなし：模範会話のみ' },
  keyNote: { zh: 'key 只存在这台浏览器的 localStorage，直接发给 openrouter.ai，不经过任何服务器。', en: 'Stored in this browser only and sent straight to openrouter.ai.', ja: 'このブラウザにのみ保存し、openrouter.ai へ直接送信。' },
  setup: { zh: '背景', en: 'Setup', ja: '状況' }, goal: { zh: '我要做到', en: 'My goal', ja: '目標' }, role: { zh: '对方', en: 'Other side', ja: '相手役' }, rubric: { zh: '打分要点', en: 'Scored on', ja: '評価ポイント' },
  modelT: { zh: '示范对话 · 一句一句练', en: 'Model dialogue, step by step', ja: '模範会話・一文ずつ' }, next: { zh: '下一句', en: 'Next', ja: '次へ' }, restart: { zh: '从头', en: 'Restart', ja: '最初から' },
  myTurn: { zh: '轮到你：先自己说，再点开看示范', en: 'Your turn: say it, then reveal', ja: 'あなたの番：言ってから確認' }, reveal: { zh: '看示范', en: 'Reveal', ja: '答えを見る' },
  chatT: { zh: '跟 AI 真对话', en: 'Live chat with AI', ja: 'AIと会話' }, send: { zh: '发送', en: 'Send', ja: '送信' }, typePh: { zh: '用 {l} 回答（打字或用输入法语音）', en: 'Reply in {l}', ja: '{l}で返答' },
  finish: { zh: '结束并打分', en: 'Finish & score', ja: '終了して採点' }, thinking: { zh: '…对方在想', en: '…thinking', ja: '…考え中' }, aiFail: { zh: 'AI 没回：{e}', en: 'AI failed: {e}', ja: 'AI応答なし：{e}' },
  score: { zh: '得分', en: 'Score', ja: '点数' }, better: { zh: '可以这样说', en: 'Better phrasing', ja: 'より良い言い方' }, startChat: { zh: '开始对话', en: 'Start', ja: '開始' },
  due: { zh: '今天要复习', en: 'Due now', ja: '今日の復習' }, newC: { zh: '新卡', en: 'New', ja: '新規' }, total: { zh: '复习本共', en: 'In deck', ja: '合計' },
  dir: { zh: '答哪种', en: 'Answer in', ja: '解答言語' }, show: { zh: '翻开', en: 'Show', ja: '答え' },
  r1: { zh: '忘了', en: 'Again', ja: 'もう一度' }, r2: { zh: '难', en: 'Hard', ja: '難しい' }, r3: { zh: '记得', en: 'Good', ja: '正解' }, r4: { zh: '简单', en: 'Easy', ja: '簡単' },
  min10: { zh: '10 分钟', en: '10 min', ja: '10分' }, days: { zh: '{n} 天', en: '{n} d', ja: '{n}日' },
  doneToday: { zh: '今天的复习做完了 ✓', en: 'All done for now ✓', ja: '本日の復習完了 ✓' }, emptyDeck: { zh: '复习本是空的。一键加一批：', en: 'Your deck is empty. Add a set:', ja: '復習帳は空です。まとめて追加：' },
  addKeys: { zh: '+ 邮件关键句（{n}）', en: '+ Email key phrases ({n})', ja: '+ メール定型句（{n}）' }, addVocab: { zh: '+ 外贸词汇（{n}）', en: '+ Trade words ({n})', ja: '+ 貿易語彙（{n}）' }, addTalk: { zh: '+ 口语里我方的句子（{n}）', en: '+ Our spoken lines ({n})', ja: '+ 会話の自分側（{n}）' },
  addMore: { zh: '再加一批', en: 'Add more', ja: 'さらに追加' }, exp: { zh: '导出复习本', en: 'Export deck', ja: '書き出し' }, imp: { zh: '导入', en: 'Import', ja: '読み込み' },
  impOk: { zh: '导入了 {n} 张', en: 'Imported {n}', ja: '{n}枚読み込み' }, impBad: { zh: '文件不对', en: 'Invalid file', ja: '不正なファイル' }, newLimit: { zh: '每天新卡最多 20 张', en: 'Max 20 new cards a day', ja: '新規は1日20枚まで' },
  selftest: { zh: '复习算法自检没通过：', en: 'Self-test failed: ', ja: '自己テスト失敗：' }, lj: { zh: '日文', en: 'Japanese', ja: '日本語' }, le: { zh: '英文', en: 'English', ja: '英語' }, lz: { zh: '中文', en: 'Chinese', ja: '中国語' },
  three: { zh: '三语', en: 'All 3', ja: '3言語' }, gone: { zh: '这张卡的原句找不到了（数据改过），已跳过', en: 'Source line missing; skipped', ja: '元の文が見つからずスキップ' },
};
const VG = ['price', 'order', 'delivery', 'payment', 'quality', 'relation'];
const CATS = ['inquiry', 'quote', 'sample', 'order', 'production', 'delay', 'shipping', 'payment', 'complaint', 'relation'];
const MODELS = ['deepseek/deepseek-v4.1-flash', 'google/gemini-3.1-flash-lite'];
const NEW_PER_DAY = 20;
const SRC_HASH = { s03: '#/03/', s04: '#/04', s12: '#/12/read', s14: '#/14' };

let DATA = null;
async function load() {
  if (DATA) return DATA;
  const get = f => fetch(`data/${f}`).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const [vocab, templates, phrases, roleplay, p1, p2, flow, ta, tb, jp] = await Promise.all([
    get('11/vocab.json'), get('11/templates.json'), get('11/phrases.json'), get('11/roleplay.json'),
    get('03/part1.json'), get('03/part2.json'), get('04/flow.json'), get('12/terms-a.json'), get('12/terms-b.json'), get('14/japan.json')]);
  const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const ext = [];
  for (const n of [...(p1 || []), ...(p2 || [])]) for (const x of n.terms || []) ext.push({ ...x, id: 'x03-' + n.id + '-' + slug(x.en), src: 's03', node: n.id });
  for (const x of (flow || {}).terms || []) ext.push({ ...x, id: 'x04-' + slug(x.en), src: 's04' });
  for (const x of [...(ta || []), ...(tb || [])]) ext.push({ ...x, id: 'x12-' + x.id, src: 's12' });
  for (const x of (jp || {}).terms || []) ext.push({ ...x, id: 'x14-' + slug(x.en), src: 's14' });
  const seen = new Set();
  DATA = { vocab: (vocab || []).map(x => ({ ...x, src: 'own' })), ext: ext.filter(x => x.zh && x.ja && !seen.has(x.id) && seen.add(x.id)),
    templates: templates || [], phrases: phrases || [], roleplay: roleplay || [] };
  // 所有能做复习卡的句子：id → {zh,en,ja,kana}
  const C = new Map();
  for (const x of [...DATA.vocab, ...DATA.ext]) C.set('w:' + x.id, { zh: x.zh, en: x.en, ja: x.ja, kana: x.kana });
  for (const m of DATA.templates) (m.keyphrases || []).forEach((k, i) => C.set(`k:${m.id}:${i}`, k));
  for (const p of DATA.phrases) (p.lines || []).forEach((k, i) => C.set(`p:${p.id}:${i}`, k));
  DATA.cards = C;
  return DATA;
}
function ensureCss() {
  if (document.getElementById('css-11')) return;
  const l = document.createElement('link');
  l.id = 'css-11'; l.rel = 'stylesheet'; l.href = 'apps/11-trade-language/app.css';
  document.head.appendChild(l);
}
const fill = (s, vars) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null && vars[k] !== '' ? vars[k] : m));
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

/* ---------- OpenRouter（他自己的 key，只存本机浏览器） ---------- */
const getKey = () => localStorage.getItem('as-or-key') || '';
async function ask(messages, opt = {}) {
  const key = getKey();
  if (!key) throw new Error('no key');
  let last;
  for (const model of MODELS) {
    try {
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', 'HTTP-Referer': location.origin + location.pathname, 'X-Title': 'Apparel Trade Toolkit' },
        body: JSON.stringify({ model, messages, temperature: opt.temp ?? 0.6, max_tokens: opt.max || 700 }),
      });
      const j = await r.json().catch(() => ({}));
      const txt = j.choices?.[0]?.message?.content;
      if (r.ok && txt) return txt.trim();
      last = new Error(j.error?.message || 'HTTP ' + r.status);
      if (r.status === 401) break;
    } catch (e) { last = e; }
  }
  throw last;
}

async function render(el, ctx) {
  const { t, esc, store, say } = ctx;
  ensureCss();
  const T = (k, o) => { let s = t(L[k]) || k; for (const [a, b] of Object.entries(o || {})) s = s.split('{' + a + '}').join(b); return s; };
  const D = await load();
  const [mode, arg] = (ctx.sub || '').split('/');
  const view = ['mail', 'talk', 'ai', 'rev'].includes(mode) ? mode : 'words';
  const deck = store.get('11-deck', {});
  const saveDeck = () => store.set('11-deck', deck);
  const now = Date.now();
  const dueN = Object.entries(deck).filter(([id, c]) => D.cards.has(id) && c.reps && isDue(c, now)).length;
  const newN = Object.entries(deck).filter(([id, c]) => D.cards.has(id) && !c.reps).length;
  ctx.setHelp(T(view + 'Help'));
  const tabs = `<div class="tl-tabs">${['words', 'mail', 'talk', 'ai', 'rev'].map(m => `<a class="chip ${view === m ? 'on' : ''}" href="#/11${m === 'words' ? '' : '/' + m}">${esc(T(m))}${m === 'rev' && dueN + newN ? ` <span class="tl-badge">${dueN + Math.min(newN, NEW_PER_DAY)}</span>` : ''}</a>`).join('')}</div>`;
  const rerender = () => render(el, ctx);
  const addBtn = id => D.cards.has(id) ? `<button class="chip tl-add ${deck[id] ? 'on' : ''}" data-add="${esc(id)}">${esc(T(deck[id] ? 'added' : 'add'))}</button>` : '';
  const nameLine = x => `<span class="tl-n">${esc(x.zh)}</span> <span class="tl-en">${esc(x.en)}${say('en', x.en)}</span> <span class="tl-ja">${esc(x.ja)}${say('ja', x.ja)}</span>${x.kana ? ` <span class="muted tl-kana">${esc(x.kana)}</span>` : ''}`;
  const talkHtml = x => x ? `<div class="tl-talk"><div class="muted tl-scene">${esc(t(x.scene))}${x.who ? ' · ' + esc(T('who_' + x.who)) : ''}</div>
      <div class="tl-line"><b>EN</b><span>${esc(x.en)}${say('en', x.en)}</span></div><div class="tl-line"><b>日</b><span>${esc(x.ja)}${say('ja', x.ja)}</span></div><div class="tl-line"><b>中</b><span>${esc(x.zh)}</span></div></div>` : '';
  // 「+ 复习」按钮：所有页面共用，挂在 app 根上
  const wire = root => root.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    const id = b.dataset.add;
    if (deck[id]) delete deck[id]; else deck[id] = { reps: 0, added: Date.now() };
    saveDeck();
    b.classList.toggle('on', !!deck[id]); b.textContent = T(deck[id] ? 'added' : 'add');
  });

  /* ---------- 词汇 ---------- */
  if (view === 'words') {
    const q = (store.get('11-q', '') || '').toLowerCase();
    const g = arg || 'all';
    const all = [...D.vocab, ...D.ext];
    const pick = all.filter(x => g === 'all' || x.group === g || x.src === g)
      .filter(x => !q || [x.zh, x.en, x.ja, x.kana].join(' ').toLowerCase().includes(q));
    const cnt = k => all.filter(x => x.group === k || x.src === k).length;
    el.innerHTML = `<div class="tl-app">${tabs}
      <div class="row tl-bar"><input class="tl-q" type="search" value="${esc(q)}" placeholder="${esc(T('search'))}"></div>
      <div class="tl-chips"><a class="chip ${g === 'all' ? 'on' : ''}" href="#/11">${esc(T('all'))} ${all.length}</a>
        ${VG.map(k => `<a class="chip ${g === k ? 'on' : ''}" href="#/11/words/${k}">${esc(T('g_' + k))} ${cnt(k)}</a>`).join('')}
        <span class="tl-sep"></span>${['s03', 's04', 's12', 's14'].map(k => `<a class="chip ghost ${g === k ? 'on' : ''}" href="#/11/words/${k}">${esc(T(k))} ${cnt(k)}</a>`).join('')}</div>
      <p class="muted tl-small">${esc(T('n', { n: pick.length }))}</p>
      <div class="tl-terms">${pick.map(x => `<details class="card tl-term"><summary>${nameLine(x)}<span class="tl-tag">${esc(x.src === 'own' ? T('g_' + x.group) : T(x.src))}</span></summary>
        <div class="tl-tbody">${x.where ? `<h4>${esc(T('where'))}</h4><p>${esc(t(x.where))}</p>` : ''}${x.when ? `<h4>${esc(T('when'))}</h4><p>${esc(t(x.when))}</p>` : ''}
        ${talkHtml(x.talk)}<div class="row tl-acts">${addBtn('w:' + x.id)}${x.src !== 'own' ? `<a class="tl-small" href="${SRC_HASH[x.src]}${x.node || ''}">${esc(T('open'))}</a>` : ''}</div></div></details>`).join('')}</div></div>`;
    const root = el.querySelector('.tl-app'); wire(root);
    const inp = root.querySelector('.tl-q');
    inp.addEventListener('input', () => { store.set('11-q', inp.value); clearTimeout(inp._t); inp._t = setTimeout(() => { rerender().then(() => { const i = el.querySelector('.tl-q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }); }, 250); });
    return;
  }

  /* ---------- 邮件 / LINE ---------- */
  if (view === 'mail') {
    const m = arg && D.templates.find(x => x.id === arg);
    if (!m) {
      el.innerHTML = `<div class="tl-app">${tabs}${CATS.filter(c => D.templates.some(x => x.cat === c)).map(c => `<h3 class="tl-h">${esc(T('c_' + c))}</h3>
        <div class="tl-grid">${D.templates.filter(x => x.cat === c).map(x => `<a class="card tl-tpl" href="#/11/mail/${x.id}"><b>${esc(t(x.title))}</b>
          <span class="muted">${esc(t(x.when))}</span><span><span class="tl-pill tl-${x.channel}">${esc(T('ch_' + x.channel))}</span> <span class="tl-pill">${esc(T('d_' + (x.dir || 'out')))}</span></span></a>`).join('')}</div>`).join('')}</div>`;
      return;
    }
    const vars = store.get('11-vars', {});
    for (const v of m.vars || []) if (vars[v.key] == null) vars[v.key] = v.ex || '';
    const ml = store.get('11-mlang', 'ja');
    const langs = ml === 'all' ? ['ja', 'en', 'zh'] : [ml];
    const block = lg => `<section class="card tl-mbox"><div class="row tl-mhead"><b>${esc(T('l' + lg[0]))}</b><button class="chip" data-copy="${lg}">${esc(T('copy'))}</button></div>
      ${m.subject ? `<div class="tl-subj"><span class="muted">${esc(T('subject'))}：</span>${esc(fill(m.subject[lg], vars))}</div>` : ''}
      <pre class="tl-body" lang="${lg}">${esc(fill(m.body[lg], vars))}</pre></section>`;
    el.innerHTML = `<div class="tl-app">${tabs}<div class="row tl-acts"><a class="chip" href="#/11/mail">${esc(T('back'))}</a>
      <span class="tl-pill tl-${m.channel}">${esc(T('ch_' + m.channel))}</span><span class="tl-pill">${esc(T('d_' + (m.dir || 'out')))}</span></div>
      <h2 class="tl-title">${esc(t(m.title))}</h2><p class="muted">${esc(t(m.when))}</p>
      ${(m.vars || []).length ? `<section class="card tl-sec"><h3>${esc(T('fill'))}</h3><div class="tl-vars">${m.vars.map(v => `<label>${esc(t(v.label))}<input data-var="${esc(v.key)}" value="${esc(vars[v.key])}"></label>`).join('')}</div></section>` : ''}
      <div class="tl-chips">${['ja', 'en', 'zh', 'all'].map(lg => `<button class="chip ${ml === lg ? 'on' : ''}" data-ml="${lg}">${esc(lg === 'all' ? T('three') : T('l' + lg[0]))}</button>`).join('')}</div>
      <div class="tl-mails ${ml === 'all' ? 'tl-three' : ''}">${langs.map(block).join('')}</div>
      <section class="card tl-sec"><h3>${esc(T('key'))}</h3>${(m.keyphrases || []).map((k, i) => `<div class="tl-kp"><div><div class="tl-line"><b>日</b><span>${esc(k.ja)}${say('ja', k.ja)}</span></div>${k.kana ? `<div class="muted tl-kana tl-ind">${esc(k.kana)}</div>` : ''}
        <div class="tl-line"><b>EN</b><span>${esc(k.en)}${say('en', k.en)}</span></div><div class="tl-line"><b>中</b><span>${esc(k.zh)}</span></div></div>${addBtn(`k:${m.id}:${i}`)}</div>`).join('')}
        <button class="chip" data-addall>${esc(T('addAll'))}</button></section>
      ${m.tips ? `<section class="card tl-sec tl-tip"><h3>${esc(T('tips'))}</h3><p>${esc(t(m.tips))}</p></section>` : ''}
      ${(m.dir || 'out') === 'out' ? `<section class="card tl-sec"><h3>${esc(T('aiDraft'))}</h3><textarea class="tl-ta" rows="3" placeholder="${esc(T('aiDraftPh'))}"></textarea>
        <div class="row tl-acts"><span class="muted">${esc(T('draftIn'))}</span><select class="tl-dl"><option value="ja">${esc(T('lj'))}</option><option value="en">${esc(T('le'))}</option></select><button class="chip on" data-draft>${esc(T('go'))}</button></div>
        <div class="tl-draft"></div></section>` : ''}</div>`;
    const root = el.querySelector('.tl-app'); wire(root);
    root.addEventListener('input', e => {
      const i = e.target.closest('[data-var]'); if (!i) return;
      vars[i.dataset.var] = i.value; store.set('11-vars', vars);
      root.querySelectorAll('.tl-mbox').forEach((b, j) => { const lg = langs[j]; const s = b.querySelector('.tl-subj'); if (s && m.subject) s.lastChild.textContent = fill(m.subject[lg], vars); b.querySelector('.tl-body').textContent = fill(m.body[lg], vars); });
    });
    root.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ml) { store.set('11-mlang', b.dataset.ml); rerender(); }
      else if (b.dataset.copy) {
        const lg = b.dataset.copy;
        const txt = (m.subject ? fill(m.subject[lg], vars) + '\n\n' : '') + fill(m.body[lg], vars);
        try { await navigator.clipboard.writeText(txt); } catch { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
        b.textContent = T('copied'); setTimeout(() => (b.textContent = T('copy')), 1500);
      } else if (b.dataset.addall !== undefined) {
        (m.keyphrases || []).forEach((k, i) => { const id = `k:${m.id}:${i}`; if (!deck[id]) deck[id] = { reps: 0, added: Date.now() }; });
        saveDeck(); root.querySelectorAll('.tl-kp [data-add]').forEach(x => { x.classList.add('on'); x.textContent = T('added'); });
      } else if (b.dataset.draft !== undefined) {
        const out = root.querySelector('.tl-draft');
        const want = root.querySelector('.tl-ta').value.trim();
        if (!getKey()) { out.innerHTML = `<p class="warnline">${esc(T('needKey'))} <a href="#/11/ai">→</a></p>`; return; }
        if (!want) return;
        const lg = root.querySelector('.tl-dl').value;
        b.disabled = true; out.innerHTML = `<p class="muted">${esc(T('thinking'))}</p>`;
        try {
          const sys = `You draft ${m.channel === 'line' ? 'short LINE messages' : 'business emails'} for a Chinese garment factory (OEM for Japanese brands and trading companies). Write in ${lg === 'ja' ? 'natural Japanese business keigo as used between a factory and a Japanese 商社' : 'clear professional English'}. Follow the structure and tone of this reference template, but use only the facts the user gives; if a fact is missing, leave a 【　】 blank instead of inventing it. ${m.channel === 'email' ? 'First line: subject. Then a blank line, then the body.' : 'No subject.'} Output only the message.\n\nReference template:\n${m.subject ? m.subject[lg] + '\n\n' : ''}${m.body[lg]}`;
          const txt = await ask([{ role: 'system', content: sys }, { role: 'user', content: want }]);
          out.innerHTML = `<p class="warnline">${esc(T('aiMark'))}</p><pre class="tl-body">${esc(txt)}</pre><button class="chip" data-copyd>${esc(T('copy'))}</button>`;
          out.querySelector('[data-copyd]').onclick = ev => { navigator.clipboard.writeText(txt).catch(() => {}); ev.target.textContent = T('copied'); };
        } catch (er) { out.innerHTML = `<p class="warnline">${esc(T('aiFail', { e: er.message }))}</p>`; }
        b.disabled = false;
      }
    });
    return;
  }

  /* ---------- 口语 ---------- */
  if (view === 'talk') {
    const p = D.phrases.find(x => x.id === arg) || D.phrases[0];
    const cover = store.get('11-cover', false);
    const tl = store.get('11-tlang', 'ja');
    el.innerHTML = `<div class="tl-app">${tabs}<div class="tl-chips">${D.phrases.map(x => `<a class="chip ${p && x.id === p.id ? 'on' : ''}" href="#/11/talk/${x.id}">${esc(t(x.title))}</a>`).join('')}</div>
      ${p ? `<div class="row tl-acts"><span class="muted">${esc(t(p.who))}</span><span class="tl-sep"></span>
        <button class="chip ${tl === 'ja' ? 'on' : ''}" data-tl="ja">${esc(T('lj'))}</button><button class="chip ${tl === 'en' ? 'on' : ''}" data-tl="en">${esc(T('le'))}</button>
        <label class="chip tl-cv"><input type="checkbox" ${cover ? 'checked' : ''} data-cover> ${esc(T('cover'))}</label></div>
      <div class="tl-chat">${(p.lines || []).map((x, i) => `<div class="tl-b ${x.me ? 'me' : 'them'}"><div class="tl-who muted">${esc(T(x.me ? 'me' : 'them'))}</div>
        <div class="tl-zh">${esc(x.zh)}</div>
        <div class="tl-tg ${cover ? 'hid' : ''}" data-rev><div>${esc(x[tl])}${say(tl, x[tl])}</div>${tl === 'ja' && x.kana ? `<div class="muted tl-kana">${esc(x.kana)}</div>` : ''}<div class="muted tl-other">${esc(x[tl === 'ja' ? 'en' : 'ja'])}</div></div>
        ${cover ? `<button class="chip tl-tapr" data-show>${esc(T('tap'))}</button>` : ''}${addBtn(`p:${p.id}:${i}`)}</div>`).join('')}</div>` : ''}</div>`;
    const root = el.querySelector('.tl-app'); wire(root);
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.tl) { store.set('11-tlang', b.dataset.tl); rerender(); }
      else if (b.dataset.show !== undefined) { b.parentElement.querySelector('[data-rev]').classList.remove('hid'); b.remove(); }
    });
    root.querySelector('[data-cover]')?.addEventListener('change', e => { store.set('11-cover', e.target.checked); rerender(); });
    return;
  }

  /* ---------- AI 陪练 ---------- */
  if (view === 'ai') {
    const keyBox = `<details class="card tl-sec tl-key" ${getKey() ? '' : 'open'}><summary><b>${esc(T('keyT'))}</b> <span class="muted">${esc(T(getKey() ? 'keyOk' : 'keyNo'))}</span></summary>
      <div class="row tl-acts"><input class="tl-kin" type="password" autocomplete="off" placeholder="${esc(T('keyPh'))}" value="${getKey() ? '••••••••' : ''}"><button class="chip on" data-ksave>${esc(T('save'))}</button><button class="chip" data-kclear>${esc(T('clear'))}</button></div>
      <p class="muted tl-small">${esc(T('keyNote'))}</p></details>`;
    const sc = arg && D.roleplay.find(x => x.id === arg);
    const keyWire = root => root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ksave !== undefined) { const v = root.querySelector('.tl-kin').value.trim(); if (v && !v.startsWith('•')) localStorage.setItem('as-or-key', v); rerender(); }
      if (b.dataset.kclear !== undefined) { localStorage.removeItem('as-or-key'); rerender(); }
    });
    if (!sc) {
      el.innerHTML = `<div class="tl-app">${tabs}${keyBox}<div class="tl-grid">${D.roleplay.map(x => `<a class="card tl-tpl" href="#/11/ai/${x.id}"><b>${esc(t(x.title))}</b>
        <span class="muted">${esc(t(x.goal))}</span><span><span class="tl-pill">${esc(T(x.lang === 'ja' ? 'lj' : 'le'))}</span></span></a>`).join('')}</div></div>`;
      keyWire(el.querySelector('.tl-app'));
      return;
    }
    const lg = sc.lang === 'en' ? 'en' : 'ja';
    const step = store.get('11-step-' + sc.id, 0);
    const shown = sc.model.slice(0, step + 1);
    const cur = sc.model[step];
    const showLine = (x, hide) => `<div class="tl-b ${x.who === 'me' ? 'me' : 'them'}"><div class="tl-who muted">${esc(x.who === 'me' ? T('me') : t(sc.ai_role).split(/[，,。(（]/)[0])}</div>
      ${hide ? `<div class="tl-zh">${esc(x.zh)}</div><div class="muted">${esc(T('myTurn'))}</div><button class="chip" data-reveal>${esc(T('reveal'))}</button>` : `<div>${esc(x.text)}${say(lg, x.text)}</div><div class="muted tl-other">${esc(x.zh)}</div>`}</div>`;
    const chat = store.get('11-chat-' + sc.id, []);
    el.innerHTML = `<div class="tl-app">${tabs}<div class="row tl-acts"><a class="chip" href="#/11/ai">${esc(T('back'))}</a><span class="tl-pill">${esc(T(lg === 'ja' ? 'lj' : 'le'))}</span></div>
      <h2 class="tl-title">${esc(t(sc.title))}</h2>
      <section class="card tl-sec tl-brief"><p><b>${esc(T('role'))}</b> ${esc(t(sc.ai_role))}</p><p><b>${esc(T('setup'))}</b> ${esc(t(sc.setup))}</p><p><b>${esc(T('goal'))}</b> ${esc(t(sc.goal))}</p>
        <p><b>${esc(T('rubric'))}</b></p><ol class="tl-rub">${(sc.rubric || []).map(r => `<li>${esc(t(r))}</li>`).join('')}</ol></section>
      <div class="tl-two">
      <section class="card tl-sec"><h3>${esc(T('modelT'))}</h3><div class="tl-chat">${shown.map((x, i) => showLine(x, i === step && x.who === 'me' && !store.get('11-rv-' + sc.id + '-' + i, false))).join('')}</div>
        <div class="row tl-acts">${step < sc.model.length - 1 ? `<button class="chip on" data-next>${esc(T('next'))}</button>` : ''}<button class="chip" data-restart>${esc(T('restart'))}</button><span class="muted">${step + 1} / ${sc.model.length}</span></div></section>
      <section class="card tl-sec"><h3>${esc(T('chatT'))}</h3>${getKey() ? `<div class="tl-chat tl-live">${chat.map(c => `<div class="tl-b ${c.role === 'user' ? 'me' : 'them'}"><div>${esc(c.text)}${c.role === 'user' ? '' : say(lg, c.text)}</div>${c.zh ? `<div class="muted tl-other">${esc(c.zh)}</div>` : ''}</div>`).join('')}</div>
        ${chat.length ? `<div class="row tl-acts"><textarea class="tl-ta tl-in" rows="2" placeholder="${esc(T('typePh', { l: T(lg === 'ja' ? 'lj' : 'le') }))}"></textarea></div>
        <div class="row tl-acts"><button class="chip on" data-send>${esc(T('send'))}</button><button class="chip" data-finish>${esc(T('finish'))}</button><button class="chip" data-creset>${esc(T('restart'))}</button></div>` : `<button class="chip on" data-start>${esc(T('startChat'))}</button>`}
        <div class="tl-score">${store.get('11-score-' + sc.id, '')}</div>` : `<p class="muted">${esc(T('needKey'))}</p>`}</section></div>
      ${keyBox}</div>`;
    const root = el.querySelector('.tl-app'); keyWire(root);
    const saveChat = () => store.set('11-chat-' + sc.id, chat);
    const sys = `Role-play for language practice. You are: ${sc.ai_role.en}. Scenario: ${sc.setup.en}. The trainee (a Chinese garment factory staff member) is trying to: ${sc.goal.en}. Stay in character, speak only ${lg === 'ja' ? 'natural Japanese business speech (as on a phone call / meeting)' : 'natural business English'}, 1–3 short sentences per turn, push back realistically, do not coach. After your line, add a new line starting with "〔中〕" giving a Chinese translation of what you said.`;
    const split = s => { const i = s.indexOf('〔中〕'); return i < 0 ? { text: s.trim(), zh: '' } : { text: s.slice(0, i).trim(), zh: s.slice(i + 3).trim() }; };
    const turn = async () => {
      const box = root.querySelector('.tl-live'); box.insertAdjacentHTML('beforeend', `<div class="tl-b them muted">${esc(T('thinking'))}</div>`);
      try {
        const msgs = [{ role: 'system', content: sys }, ...chat.map(c => ({ role: c.role, content: c.role === 'user' ? c.text : c.text + (c.zh ? '\n〔中〕' + c.zh : '') }))];
        if (!chat.length) msgs.push({ role: 'user', content: '(start the call with your first line)' });
        chat.push({ role: 'assistant', ...split(await ask(msgs, { max: 300 })) });
        saveChat();
      } catch (er) { box.lastElementChild.textContent = T('aiFail', { e: er.message }); return; }
      rerender();
    };
    root.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.next !== undefined) { store.set('11-step-' + sc.id, step + 1); rerender(); }
      else if (b.dataset.restart !== undefined) { store.set('11-step-' + sc.id, 0); sc.model.forEach((_, i) => localStorage.removeItem('as-11-rv-' + sc.id + '-' + i)); rerender(); }
      else if (b.dataset.reveal !== undefined) { store.set('11-rv-' + sc.id + '-' + step, true); rerender(); }
      else if (b.dataset.start !== undefined) { b.disabled = true; await turn(); }
      else if (b.dataset.creset !== undefined) { store.set('11-chat-' + sc.id, []); store.set('11-score-' + sc.id, ''); rerender(); }
      else if (b.dataset.send !== undefined) {
        const v = root.querySelector('.tl-in').value.trim(); if (!v) return;
        chat.push({ role: 'user', text: v }); saveChat(); b.disabled = true; await turn();
      } else if (b.dataset.finish !== undefined) {
        b.disabled = true; const out = root.querySelector('.tl-score'); out.innerHTML = `<p class="muted">${esc(T('thinking'))}</p>`;
        try {
          const tr = chat.map(c => (c.role === 'user' ? 'TRAINEE: ' : 'OTHER: ') + c.text).join('\n');
          const raw = await ask([{ role: 'system', content: 'You are a strict but kind business-communication coach for a Chinese garment factory dealing with Japanese and Western clients. Reply with JSON only.' },
            { role: 'user', content: `Scenario goal: ${sc.goal.en}\nRubric:\n${sc.rubric.map((r, i) => `${i + 1}. ${r.en}`).join('\n')}\n\nTranscript:\n${tr}\n\nReturn JSON: {"score":0-100,"items":[{"point":"rubric point in Chinese","ok":true|false,"note":"one short Chinese sentence"}],"better":[{"mine":"a trainee line","better":"improved ${lg === 'ja' ? 'Japanese' : 'English'} line","zh":"Chinese meaning"}]} (max 3 "better").` }], { temp: 0.2, max: 900 });
          const j = JSON.parse(raw.replace(/^```(json)?|```$/g, '').trim().replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
          const html = `<p class="warnline">${esc(T('aiMark'))}</p><p class="tl-big">${esc(T('score'))} ${esc(j.score)}</p><ul class="tl-rub">${(j.items || []).map(i => `<li>${i.ok ? '✅' : '❌'} ${esc(i.point)} — <span class="muted">${esc(i.note)}</span></li>`).join('')}</ul>
            ${(j.better || []).length ? `<h4>${esc(T('better'))}</h4>${j.better.map(x => `<div class="tl-bt"><div class="muted"><s>${esc(x.mine)}</s></div><div>${esc(x.better)}</div><div class="muted">${esc(x.zh)}</div></div>`).join('')}` : ''}`;
          store.set('11-score-' + sc.id, html); out.innerHTML = html;
        } catch (er) { out.innerHTML = `<p class="warnline">${esc(T('aiFail', { e: er.message }))}</p>`; }
        b.disabled = false;
      }
    });
    root.querySelector('.tl-in')?.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) root.querySelector('[data-send]').click(); });
    return;
  }

  /* ---------- 复习 ---------- */
  const bad = selfTest();
  const dir = store.get('11-dir', 'ja');
  const td = today();
  const newDone = store.get('11-newday', {});
  const newLeft = Math.max(0, NEW_PER_DAY - (newDone[td] || 0));
  const ids = Object.keys(deck).filter(id => D.cards.has(id));
  const dueIds = ids.filter(id => deck[id].reps && isDue(deck[id], now)).sort((a, b) => deck[a].due - deck[b].due);
  const newIds = ids.filter(id => !deck[id].reps).sort((a, b) => deck[a].added - deck[b].added).slice(0, newLeft);
  const queue = [...dueIds, ...newIds];
  const pools = {
    keys: [...D.cards.keys()].filter(k => k.startsWith('k:')),
    vocab: D.vocab.map(x => 'w:' + x.id),
    talk: D.phrases.flatMap(p => (p.lines || []).map((x, i) => (x.me ? `p:${p.id}:${i}` : null)).filter(Boolean)),
  };
  const notIn = a => a.filter(k => !deck[k]);
  const adders = `<div class="row tl-acts">${[['keys', 'addKeys'], ['vocab', 'addVocab'], ['talk', 'addTalk']].map(([p, k]) => notIn(pools[p]).length ? `<button class="chip" data-pool="${p}">${esc(T(k, { n: notIn(pools[p]).length }))}</button>` : '').join('')}</div>`;
  const id = queue[0];
  const c = id && D.cards.get(id);
  const pv = id ? preview(deck[id].reps ? deck[id] : null, now) : [];
  el.innerHTML = `<div class="tl-app">${tabs}${bad.length ? `<p class="warnline">${esc(T('selftest'))}${esc(bad.join('；'))}</p>` : ''}
    <div class="row tl-stat"><div><b>${dueIds.length}</b><span class="muted">${esc(T('due'))}</span></div><div><b>${newIds.length}</b><span class="muted">${esc(T('newC'))}</span></div><div><b>${ids.length}</b><span class="muted">${esc(T('total'))}</span></div>
      <span class="tl-dirg"><span class="muted">${esc(T('dir'))}</span><button class="chip ${dir === 'ja' ? 'on' : ''}" data-dir="ja">${esc(T('lj'))}</button><button class="chip ${dir === 'en' ? 'on' : ''}" data-dir="en">${esc(T('le'))}</button></span></div>
    ${!ids.length ? `<section class="card tl-sec"><p>${esc(T('emptyDeck'))}</p>${adders}<p class="muted tl-small">${esc(T('newLimit'))}</p></section>`
      : c ? `<section class="card tl-card"><div class="tl-front">${esc(c.zh)}</div>
        <div class="tl-back hid"><div class="tl-ans">${esc(c[dir])}${say(dir, c[dir])}</div>${dir === 'ja' && c.kana ? `<div class="muted tl-kana">${esc(c.kana)}</div>` : ''}<div class="muted tl-other">${esc(c[dir === 'ja' ? 'en' : 'ja'])}</div></div>
        <button class="chip on tl-showb" data-flip>${esc(T('show'))}</button>
        <div class="tl-rate hid">${[1, 2, 3, 4].map(g => `<button class="chip tl-r${g}" data-g="${g}">${esc(T('r' + g))}<small>${esc(g === 1 ? T('min10') : T('days', { n: pv[g - 1] }))}</small></button>`).join('')}</div></section>`
      : `<section class="card tl-sec"><p>${esc(T('doneToday'))}</p><p class="muted">${esc(T('addMore'))}</p>${adders}</section>`}
    <div class="row tl-acts"><button class="chip" data-exp>${esc(T('exp'))}</button><label class="chip tl-imp">${esc(T('imp'))}<input type="file" accept="application/json" hidden data-imp></label><span class="muted tl-impmsg"></span></div></div>`;
  const root = el.querySelector('.tl-app');
  const flip = () => { root.querySelector('.tl-back')?.classList.remove('hid'); root.querySelector('.tl-rate')?.classList.remove('hid'); root.querySelector('.tl-showb')?.remove(); const s = root.querySelector('.tl-ans .say'); if (s) s.click(); };
  const rate = g => {
    const wasNew = !deck[id].reps;
    deck[id] = { ...review(wasNew ? null : deck[id], g, Date.now()), added: deck[id].added };
    if (wasNew) { newDone[td] = (newDone[td] || 0) + 1; for (const k of Object.keys(newDone)) if (k !== td) delete newDone[k]; store.set('11-newday', newDone); }
    saveDeck(); rerender();
  };
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.flip !== undefined) flip();
    else if (b.dataset.g) rate(+b.dataset.g);
    else if (b.dataset.dir) { store.set('11-dir', b.dataset.dir); rerender(); }
    else if (b.dataset.pool) { const t0 = Date.now(); notIn(pools[b.dataset.pool]).forEach((k, i) => (deck[k] = { reps: 0, added: t0 + i })); saveDeck(); rerender(); }
    else if (b.dataset.exp !== undefined) {
      const url = URL.createObjectURL(new Blob([JSON.stringify({ app: '11-trade-language', deck }, null, 1)], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = `trade-language-deck-${td}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  });
  if (c) {
    const onKey = e => {
      if (!document.body.contains(root)) return document.removeEventListener('keydown', onKey);
      if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      if (e.key === ' ' && root.querySelector('[data-flip]')) { e.preventDefault(); flip(); }
      else if (/^[1-4]$/.test(e.key) && !root.querySelector('.tl-rate.hid')) { document.removeEventListener('keydown', onKey); rate(+e.key); }
    };
    document.addEventListener('keydown', onKey);
  }
  root.querySelector('[data-imp]').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      const ent = Object.entries(j.deck || {}).filter(([k, v]) => D.cards.has(k) && v && typeof v === 'object');
      if (!ent.length) throw 0;
      for (const [k, v] of ent) deck[k] = v;
      saveDeck(); await rerender(); el.querySelector('.tl-impmsg').textContent = T('impOk', { n: ent.length });
    } catch { root.querySelector('.tl-impmsg').textContent = T('impBad'); }
  });
}
export default { render };
