// 04 进出口路线图：贸易术语谁出钱 / 一票货怎么走 / 五个市场 / 收款方式 / 合法省钱 / 单证与术语
import { SEGS, RULES, SOURCE } from './incoterms.js';

const L = {
  route: { zh: '贸易术语', en: 'Incoterms', ja: '貿易条件' }, flow: { zh: '一票货怎么走', en: 'Shipment flow', ja: '出荷の流れ' },
  markets: { zh: '市场', en: 'Markets', ja: '市場' }, money: { zh: '收款', en: 'Payment', ja: '決済' },
  save: { zh: '合法省钱', en: 'Legal savings', ja: '合法的な節約' }, docs: { zh: '单证与术语', en: 'Docs & terms', ja: '書類・用語' },
  routeHelp: { zh: '选一个贸易术语，看从工厂到买方仓库每一段谁出钱、风险在哪一刻转给买方。\n绿色 = 卖方（我们）出，蓝色 = 买方出，灰色 = 看合同和指定地点。', en: 'Pick a rule to see who pays each leg and where risk passes.', ja: '条件を選ぶと、各区間の費用負担と危険移転点が分かります。' },
  flowHelp: { zh: '一票货从签合同到收汇退税的顺序，每一步谁办、要什么单证、常踩的坑。', en: 'Step-by-step from contract to payment and VAT refund.', ja: '契約から入金・輸出還付までの手順。' },
  mktHelp: { zh: '中国产服装进日本、美国、欧盟、英国、韩国：关税、进口税、小额免税、单证、合规、能不能用自贸协定。\n税率会变，每条写了核对日期和官方查询入口。', en: 'Duties, taxes, de minimis, documents and FTAs by market. Rates change — check the official links.', ja: '関税・輸入税・少額免税・書類・FTA。税率は変わるので公式サイトで確認を。' },
  moneyHelp: { zh: '常见收款方式按「我们（卖方）的风险」排：越靠左越安全。点开看怎么走、多少成本、要防的坑。', en: 'Payment methods sorted by seller risk.', ja: '売主リスク順の決済方法。' },
  saveHelp: { zh: '只收合法办法：原产地证、退税、选对术语、拼柜、正确归类……每条写了能省多少、怎么办、前提、做错的后果。', en: 'Legal ways to save, with steps, conditions and risks.', ja: '合法的な節約方法のみ。手順・条件・リスク付き。' },
  docsHelp: { zh: '一票货会碰到的单证（上面写什么、要注意什么）和报关货代常说的术语。', en: 'Documents and freight/customs terms.', ja: '書類と通関・フォワーダー用語。' },
  seller: { zh: '卖方', en: 'Seller', ja: '売主' }, buyer: { zh: '买方', en: 'Buyer', ja: '買主' }, depends: { zh: '看合同', en: 'Depends', ja: '契約次第' },
  riskAt: { zh: '风险转移', en: 'Risk passes', ja: '危険移転' }, anyMode: { zh: '任何运输方式', en: 'Any mode', ja: '全輸送手段' }, seaOnly: { zh: '仅海运 / 内河', en: 'Sea & inland waterway', ja: '海上・内陸水路のみ' },
  compare: { zh: '11 个术语一张表', en: 'All 11 rules', ja: '11規則一覧' }, sellerPays: { zh: '我们出 {n} / 9 段', en: 'Seller pays {n}/9 legs', ja: '売主負担 {n}/9区間' },
  icc: { zh: '依据 ICC Incoterms® 2020；「常见用法」是行业惯例。', en: 'Based on ICC Incoterms® 2020; usage notes are trade practice.', ja: 'ICCインコタームズ2020に基づく。用法メモは実務慣行。' },
  who: { zh: '谁办', en: 'Who', ja: '担当' }, time: { zh: '一般多久', en: 'Typical time', ja: '目安' }, pitfall: { zh: '常见坑', en: 'Pitfalls', ja: 'よくある落とし穴' },
  docsOf: { zh: '单证', en: 'Documents', ja: '書類' }, duty: { zh: '关税', en: 'Import duty', ja: '関税' }, tax: { zh: '进口环节税', en: 'Import VAT / tax', ja: '輸入時の税' },
  deminimis: { zh: '小额免税', en: 'De minimis', ja: '少額免税' }, rules: { zh: '合规要点', en: 'Compliance', ja: '規制・コンプライアンス' },
  fta: { zh: '自贸协定', en: 'FTA', ja: 'FTA・EPA' }, whoImp: { zh: '那头谁办进口', en: 'Who imports', ja: '輸入手続きの担い手' },
  hs: { zh: '税号', en: 'HS', ja: 'HS' }, item: { zh: '品名', en: 'Item', ja: '品目' }, rate: { zh: '税率', en: 'Rate', ja: '税率' }, basis: { zh: '依据', en: 'Basis', ja: '根拠' },
  lookup: { zh: '官方查最新税率 ↗', en: 'Official tariff lookup ↗', ja: '公式税率検索 ↗' }, back: { zh: '← 全部市场', en: '← All markets', ja: '← 市場一覧' },
  talk: { zh: '会这样说到它', en: 'How it comes up', ja: '会話例' }, sources: { zh: '出处', en: 'Sources', ja: '出典' },
  checked: { zh: '核对日期', en: 'Checked', ja: '確認日' }, unverified: { zh: '还没核实到可靠出处：', en: 'Not yet verified: ', ja: '未確認：' },
  rs: { zh: '我们的风险', en: 'Our risk', ja: '売主リスク' }, rb: { zh: '买方风险', en: 'Buyer risk', ja: '買主リスク' }, cost: { zh: '成本', en: 'Cost', ja: 'コスト' },
  how: { zh: '怎么走', en: 'How it works', ja: '流れ' }, when: { zh: '什么时候用', en: 'When to use', ja: '使う場面' }, watch: { zh: '要防的坑', en: 'Watch out', ja: '注意点' },
  saveAmt: { zh: '能省什么', en: 'What you save', ja: '節約できるもの' }, steps: { zh: '怎么办', en: 'Steps', ja: '手順' }, need: { zh: '前提', en: 'Requirements', ja: '前提条件' },
  risk: { zh: '做错的后果', en: 'If done wrong', ja: '誤った場合' }, all: { zh: '全部', en: 'All', ja: 'すべて' },
  terms: { zh: '术语', en: 'Terms', ja: '用語' }, where: { zh: '用在哪', en: 'Where', ja: '使う場面' },
  what: { zh: '上面写什么', en: 'What’s on it', ja: '記載内容' }, issuer: { zh: '谁出', en: 'Issued by', ja: '発行者' },
  empty: { zh: '这部分数据还在写，稍后刷新', en: 'Still being written', ja: 'データ作成中' },
  who_buyer: { zh: '客户', en: 'Buyer', ja: 'バイヤー' }, who_factory: { zh: '工厂', en: 'Factory', ja: '工場' }, who_forwarder: { zh: '货代', en: 'Forwarder', ja: 'フォワーダー' },
  who_broker: { zh: '报关行', en: 'Customs broker', ja: '通関業者' }, who_bank: { zh: '银行', en: 'Bank', ja: '銀行' },
};
const SEG = {
  origin: { zh: '工厂内', en: 'At factory', ja: '工場内' }, export: { zh: '出口手续', en: 'Export side', ja: '輸出手続き' }, main: { zh: '主运输', en: 'Main carriage', ja: '主輸送' },
  import: { zh: '进口手续', en: 'Import side', ja: '輸入手続き' }, delivery: { zh: '末端派送', en: 'Delivery', ja: '配送' }, after: { zh: '收汇退税', en: 'Payment & refund', ja: '入金・還付' },
};
const MK = [['all', { zh: '通用', en: 'All', ja: '共通' }], ['japan', { zh: '日本', en: 'Japan', ja: '日本' }], ['us', { zh: '美国', en: 'US', ja: '米国' }], ['eu', { zh: '欧盟', en: 'EU', ja: 'EU' }], ['uk', { zh: '英国', en: 'UK', ja: '英国' }], ['korea', { zh: '韩国', en: 'Korea', ja: '韓国' }]];

let DATA = null;
async function load() {
  if (DATA) return DATA;
  const get = f => fetch(`data/04/${f}`).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const [markets, money, flow] = await Promise.all([get('markets.json'), get('money.json'), get('flow.json')]);
  DATA = { markets: markets || [], money: money || { payments: [], savings: [] }, flow: flow || { steps: [], documents: [], terms: [] } };
  return DATA;
}
function ensureCss() {
  if (document.getElementById('css-04')) return;
  const l = document.createElement('link');
  l.id = 'css-04'; l.rel = 'stylesheet'; l.href = 'apps/04-import-export/app.css';
  document.head.appendChild(l);
}

export default {
  async render(el, ctx) {
    const { t, tm, say, esc, store } = ctx;
    ensureCss();
    const T = (k, o) => { let s = t(L[k]) || k; for (const [a, b] of Object.entries(o || {})) s = s.replace('{' + a + '}', b); return s; };
    const D = await load();
    const sub = ctx.sub || '';
    const mode = sub.startsWith('m/') ? 'mdetail' : ['flow', 'markets', 'money', 'save', 'docs'].includes(sub) ? sub : 'route';
    const tabMode = mode === 'mdetail' ? 'markets' : mode;
    const tabs = `<div class="x-tabs">${['route', 'flow', 'markets', 'money', 'save', 'docs'].map(m => `<a class="chip ${tabMode === m ? 'on' : ''}" href="#/04${m === 'route' ? '' : '/' + m}">${esc(T(m))}</a>`).join('')}</div>`;
    const srcBlock = d => `<div class="muted x-src">${(d.sources || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a>`).join(' · ')}
      ${d.unverified?.length ? `<div class="warnline">${esc(T('unverified'))}${d.unverified.map(esc).join('、')}</div>` : ''}${d.checked ? `<div>${esc(T('checked'))} ${esc(d.checked)}</div>` : ''}</div>`;
    const talkHtml = x => (x && x.en ? `<div class="x-talk"><div class="muted x-scene">${esc(t(x.scene))} · ${esc(T('who_' + (x.who || 'buyer')))}</div>
      <div class="x-line"><b>EN</b>${esc(x.en)}${say('en', x.en)}</div><div class="x-line"><b>日</b>${esc(x.ja || '')}${say('ja', x.ja)}</div><div class="x-line muted"><b>中</b>${esc(x.zh || '')}</div></div>` : '');
    const ul = a => (a?.length ? `<ul>${a.map(x => `<li>${tm(x)}</li>`).join('')}</ul>` : '');
    const empty = `<div class="card" style="padding:20px">${esc(T('empty'))}</div>`;

    /* ---------- 贸易术语 ---------- */
    if (mode === 'route') {
      ctx.setHelp(T('routeHelp'));
      let cur = store.get('04-rule', 'FOB');
      if (!RULES.find(r => r.code === cur)) cur = 'FOB';
      const cls = c => (c === 'S' ? 's' : c === 'B' ? 'b' : 'q');
      el.innerHTML = `${tabs}<div class="row x-rules">${RULES.map(r => `<button class="chip x-rc" data-r="${r.code}">${r.code}</button>`).join('')}</div>
        <div class="x-rule"></div>
        <section class="card x-cmp"><h4>${esc(T('compare'))}</h4><div class="x-scroll"><table><thead><tr><th></th>${SEGS.map(([, n]) => `<th><span>${esc(t(n))}</span></th>`).join('')}</tr></thead><tbody>
          ${RULES.map(r => `<tr data-r="${r.code}"><th>${r.code}</th>${[...r.who].map((c, i) => `<td class="x-c-${cls(c)} ${i === r.risk - 1 ? 'x-riskcell' : ''} ${i === 0 && r.risk === 0 ? 'x-riskcell-l' : ''}">${c === '?' ? '?' : ''}</td>`).join('')}</tr>`).join('')}
        </tbody></table></div>
        <div class="row x-legend"><span><i class="x-c-s"></i>${esc(T('seller'))}</span><span><i class="x-c-b"></i>${esc(T('buyer'))}</span><span><i class="x-c-q"></i>${esc(T('depends'))}</span><span><i class="x-riskcell"></i>${esc(T('riskAt'))}</span></div>
        <p class="muted x-note">${esc(T('icc'))} <a href="${SOURCE.url}" target="_blank" rel="noopener">${esc(SOURCE.title)}</a> · ${esc(T('checked'))} ${SOURCE.checked}</p></section>`;
      const draw = () => {
        store.set('04-rule', cur);
        const r = RULES.find(x => x.code === cur);
        el.querySelectorAll('.x-rc').forEach(b => b.classList.toggle('on', b.dataset.r === cur));
        el.querySelectorAll('.x-cmp tr[data-r]').forEach(tr => tr.classList.toggle('on', tr.dataset.r === cur));
        const nS = [...r.who].filter(c => c === 'S').length;
        el.querySelector('.x-rule').innerHTML = `<div class="card x-rhead">
          <div class="x-code">${r.code}</div>
          <div><h3>${esc(r.name.zh)}</h3><div class="x-line"><b>EN</b>${esc(r.name.en)}${say('en', r.name.en)}</div><div class="x-line"><b>日</b>${esc(r.name.ja)}${say('ja', r.name.ja)}</div>
          <div class="muted">${esc(T(r.mode === 'sea' ? 'seaOnly' : 'anyMode'))} · ${esc(T('sellerPays', { n: nS }))}</div></div></div>
          <div class="x-legs">${SEGS.map(([k, n], i) => `${i === r.risk && r.risk < 9 ? `<div class="x-riskline">⚑ ${esc(T('riskAt'))}</div>` : ''}<div class="x-leg x-c-${cls(r.who[i])}"><span class="x-ln">${i + 1}</span><span class="x-lt">${esc(t(n))}</span><span class="x-lw">${esc(T(r.who[i] === 'S' ? 'seller' : r.who[i] === 'B' ? 'buyer' : 'depends'))}</span></div>`).join('')}
          ${r.risk >= 9 ? `<div class="x-riskline">⚑ ${esc(T('riskAt'))}</div>` : ''}</div>
          <div class="card x-rnote"><p><b>⚑ ${esc(T('riskAt'))}：</b>${tm(r.risk_at)}</p><p>${tm(r.note)}</p></div>`;
      };
      el.querySelector('.x-rules').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; cur = b.dataset.r; draw(); });
      el.querySelector('.x-cmp tbody').addEventListener('click', e => { const tr = e.target.closest('[data-r]'); if (!tr) return; cur = tr.dataset.r; draw(); el.querySelector('.x-rule').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      draw();
      return;
    }

    /* ---------- 一票货怎么走 ---------- */
    if (mode === 'flow') {
      ctx.setHelp(T('flowHelp'));
      const steps = [...(D.flow.steps || [])].sort((a, b) => a.order - b.order);
      if (!steps.length) { el.innerHTML = tabs + empty; return; }
      let last = '';
      el.innerHTML = `${tabs}<div class="x-flow">${steps.map(s => {
        const head = s.seg !== last ? `<div class="x-seg x-seg-${esc(s.seg)}">${esc(t(SEG[s.seg] || { zh: s.seg }))}</div>` : '';
        last = s.seg;
        return `${head}<details class="card x-step x-seg-${esc(s.seg)}"><summary><span class="x-sn">${s.order}</span><span class="x-st"><b>${esc(t(s.name))}</b><span class="muted">${esc(t(s.one))}</span></span></summary>
          <div class="x-sb"><div class="x-line"><b>EN</b>${esc(s.name.en)}${say('en', s.name.en)}</div><div class="x-line"><b>日</b>${esc(s.name.ja)}${say('ja', s.name.ja)}</div>
          <dl><dt>${esc(T('who'))}</dt><dd>${tm(s.who, { nosay: true })}</dd><dt>${esc(T('time'))}</dt><dd>${tm(s.time, { nosay: true })}</dd></dl>
          ${s.docs?.length ? `<h5>${esc(T('docsOf'))}</h5>${ul(s.docs)}` : ''}${s.pitfall?.length ? `<h5>${esc(T('pitfall'))}</h5>${ul(s.pitfall)}` : ''}${srcBlock(s)}</div></details>`;
      }).join('')}</div>`;
      return;
    }

    /* ---------- 市场 ---------- */
    if (mode === 'markets') {
      ctx.setHelp(T('mktHelp'));
      if (!D.markets.length) { el.innerHTML = tabs + empty; return; }
      el.innerHTML = `${tabs}<div class="x-mgrid">${D.markets.map(m => `<a class="card x-mc" href="#/04/m/${esc(m.id)}">
        <div class="x-flag">${esc(m.flag || '')}</div><h3>${esc(t(m.name))}</h3><p>${tm(m.one, { nosay: true })}</p>
        <div class="muted x-msum">${esc(t(m.duty?.summary)).slice(0, 90)}…</div></a>`).join('')}</div>`;
      return;
    }
    if (mode === 'mdetail') {
      ctx.setHelp(T('mktHelp'));
      const m = D.markets.find(x => x.id === sub.slice(2));
      if (!m) { location.hash = '#/04/markets'; return; }
      const sec = (k, body, cls = '') => (body ? `<section class="card x-sec ${cls}"><h4>${esc(T(k))}</h4>${body}</section>` : '');
      const ex = m.duty?.examples || [];
      el.innerHTML = `${tabs}<a class="x-back" href="#/04/markets">${esc(T('back'))}</a>
        <div class="card x-mhead"><span class="x-flag">${esc(m.flag || '')}</span><div><h2>${esc(m.name.zh)}</h2><div class="muted">${esc(m.name.en)} · ${esc(m.name.ja)}</div><p>${tm(m.one)}</p></div></div>
        <div class="x-cols">
          ${sec('duty', `<p>${tm(m.duty?.summary)}</p>${ex.length ? `<div class="x-scroll"><table class="x-tbl"><thead><tr><th>${esc(T('hs'))}</th><th>${esc(T('item'))}</th><th>${esc(T('rate'))}</th><th>${esc(T('basis'))}</th></tr></thead><tbody>${ex.map(e => `<tr><td class="mono">${esc(e.hs)}</td><td>${esc(t(e.item))}</td><td class="mono"><b>${esc(e.rate)}</b></td><td class="muted">${esc(t(e.basis))}</td></tr>`).join('')}</tbody></table></div>` : ''}
            ${m.duty?.lookup?.url ? `<p><a href="${esc(m.duty.lookup.url)}" target="_blank" rel="noopener">${esc(T('lookup'))}</a></p>` : ''}`, 'x-star')}
          ${sec('tax', `<p>${tm(m.tax)}</p>`)}
          ${sec('deminimis', `<p>${tm(m.deminimis)}</p>`)}
          ${sec('fta', `<p>${tm(m.fta)}</p>`)}
          ${sec('docsOf', ul(m.docs))}
          ${sec('rules', ul(m.rules))}
          ${sec('whoImp', ul(m.who))}
          ${sec('talk', (m.talk || []).map(talkHtml).join(''))}
          ${sec('sources', srcBlock(m))}
        </div>`;
      window.scrollTo(0, 0);
      return;
    }

    /* ---------- 收款 ---------- */
    if (mode === 'money') {
      ctx.setHelp(T('moneyHelp'));
      const P = [...(D.money.payments || [])].sort((a, b) => a.risk_seller - b.risk_seller || b.risk_buyer - a.risk_buyer);
      if (!P.length) { el.innerHTML = tabs + empty; return; }
      const bar = (v, c) => `<span class="x-bar"><i class="${c}" style="width:${(v / 5) * 100}%"></i></span><b class="mono">${v}</b>`;
      el.innerHTML = `${tabs}<div class="x-pays">${P.map(p => `<details class="card x-pay"><summary>
        <span class="x-pn"><b>${esc(t(p.name))}</b><span class="muted mono">${esc(p.code || '')}</span></span>
        <span class="x-pr"><span class="muted">${esc(T('rs'))}</span>${bar(p.risk_seller, 'bad')}<span class="muted">${esc(T('rb'))}</span>${bar(p.risk_buyer, 'acc')}</span></summary>
        <div class="x-sb"><div class="x-line"><b>EN</b>${esc(p.name.en)}${say('en', p.name.en)}</div><div class="x-line"><b>日</b>${esc(p.name.ja)}${say('ja', p.name.ja)}</div>
        <dl><dt>${esc(T('how'))}</dt><dd>${tm(p.how)}</dd><dt>${esc(T('cost'))}</dt><dd>${tm(p.cost)}</dd><dt>${esc(T('when'))}</dt><dd>${tm(p.when)}</dd></dl>
        ${p.watch?.length ? `<h5>${esc(T('watch'))}</h5>${ul(p.watch)}` : ''}${talkHtml(p.talk)}${srcBlock(p)}</div></details>`).join('')}</div>`;
      return;
    }

    /* ---------- 合法省钱 ---------- */
    if (mode === 'save') {
      ctx.setHelp(T('saveHelp'));
      const S = D.money.savings || [];
      if (!S.length) { el.innerHTML = tabs + empty; return; }
      let f = store.get('04-mk', '');
      el.innerHTML = `${tabs}<div class="row x-mk"><button class="chip" data-k="">${esc(T('all'))}</button>${MK.filter(([k]) => k !== 'all').map(([k, n]) => `<button class="chip" data-k="${k}">${esc(t(n))}</button>`).join('')}</div><div class="x-saves"></div>`;
      const draw = () => {
        store.set('04-mk', f);
        el.querySelectorAll('.x-mk .chip').forEach(b => b.classList.toggle('on', b.dataset.k === f));
        el.querySelector('.x-saves').innerHTML = S.filter(s => !f || (s.markets || []).includes(f) || (s.markets || []).includes('all')).map(s => `<section class="card x-save">
          <h3>${tm(s.name)}</h3><div class="row x-tags">${(s.markets || []).map(k => `<span class="x-tag">${esc(t((MK.find(m => m[0] === k) || [, { zh: k }])[1]))}</span>`).join('')}</div>
          <p class="x-amt">💰 ${tm(s.save)}</p>
          <h5>${esc(T('steps'))}</h5><ol>${(s.how || []).map(x => `<li>${tm(x)}</li>`).join('')}</ol>
          <dl><dt>${esc(T('need'))}</dt><dd>${tm(s.need)}</dd><dt>${esc(T('risk'))}</dt><dd>${tm(s.risk)}</dd></dl>
          ${talkHtml(s.talk)}${srcBlock(s)}</section>`).join('');
      };
      el.querySelector('.x-mk').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; f = b.dataset.k; draw(); });
      draw();
      return;
    }

    /* ---------- 单证与术语 ---------- */
    ctx.setHelp(T('docsHelp'));
    const docs = D.flow.documents || [], terms = D.flow.terms || [];
    if (!docs.length && !terms.length) { el.innerHTML = tabs + empty; return; }
    el.innerHTML = `${tabs}<h3 class="x-h">${esc(T('docsOf'))}</h3><div class="x-dgrid">${docs.map(d => `<details class="card x-doc"><summary><b>${esc(t(d.name))}</b><span class="muted">${esc(d.name.en)} · ${esc(d.name.ja)}</span></summary>
      <div class="x-sb"><div class="x-line"><b>EN</b>${esc(d.name.en)}${say('en', d.name.en)}</div><div class="x-line"><b>日</b>${esc(d.name.ja)}${say('ja', d.name.ja)}</div>
      <dl><dt>${esc(T('issuer'))}</dt><dd>${tm(d.who, { nosay: true })}</dd><dt>${esc(T('what'))}</dt><dd>${tm(d.what, { nosay: true })}</dd><dt>${esc(T('watch'))}</dt><dd>${tm(d.watch, { nosay: true })}</dd></dl>${srcBlock(d)}</div></details>`).join('')}</div>
      <h3 class="x-h">${esc(T('terms'))}</h3><div class="x-terms">${terms.map(x => `<div class="card x-term">
        <div class="x-tn"><b>${esc(x.zh)}</b><span>${esc(x.ja)}${say('ja', x.ja)} <small class="muted">${esc(x.kana || '')}</small></span><span>${esc(x.en)}${say('en', x.en)}</span></div>
        <div class="muted x-tw"><b>${esc(T('where'))}</b> ${tm(x.where, { nosay: true })}　<b>${esc(T('when'))}</b> ${tm(x.when, { nosay: true })}</div>${talkHtml(x.talk)}</div>`).join('')}</div>`;
  },
};
