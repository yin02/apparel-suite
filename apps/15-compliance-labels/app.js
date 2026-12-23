// 15 合规认证与洗标：各国标签法 / 认证与法规 / 洗标生成器 / 洗涤符号
import { CARE, CATS, CAT_NAME, sym, svg, suggestCare, composition, careText, selfTest } from './care.js';

const L = {
  laws: { zh: '各国标签法', en: 'Label laws', ja: '各国の表示法' }, certs: { zh: '认证与法规', en: 'Certs & rules', ja: '認証・規制' },
  maker: { zh: '洗标生成器', en: 'Label maker', ja: '表示ラベル作成' }, symbols: { zh: '洗涤符号', en: 'Care symbols', ja: '洗濯表示記号' },
  lawsHelp: { zh: '日本、美国、欧盟、英国：衣服上必须写什么、用什么语言、原产地怎么写、化学品红线、常踩的坑。\n每个市场写了核对日期和官方出处。', en: 'What must be on the label in Japan, US, EU and UK, with sources.', ja: '日本・米国・EU・英国のラベル必須事項。出典付き。' },
  certsHelp: { zh: '客户常要的认证和法规：产品安全（有害物质）、环保（有机 / 回收）、社会责任审核、强迫劳动法规。\n按市场和类型筛。费用和周期是行业估算，以机构报价为准。', en: 'Common certifications and rules, filtered by market and type. Costs are estimates.', ja: 'よく求められる認証と規制。費用は概算。' },
  makerHelp: { zh: '填面料成分（百分比加起来 100），选市场，就出那个市场写法的组成、洗涤符号和文字。\n洗涤方式是按纤维给的建议起点，最后要以洗涤、缩率、色牢度测试为准。', en: 'Enter fiber %, pick a market, get the composition, symbols and care text. Care is a starting point — confirm by testing.', ja: '混用率と市場を選ぶと組成・記号・文言を表示。取扱いは目安で、試験で確認を。' },
  symHelp: { zh: '日本 JIS L 0001、欧盟 GINETEX 都是 ISO 3758 体系，美国 ASTM D5489 画法基本一样（也可以只写文字）。', en: 'JIS L 0001 and GINETEX follow ISO 3758; US ASTM D5489 is very similar (words also allowed).', ja: 'JIS L 0001・GINETEX は ISO 3758 系。米国 ASTM D5489 もほぼ同じ。' },
  law: { zh: '依据', en: 'Law', ja: '根拠法' }, must: { zh: '必须写', en: 'Must show', ja: '必須事項' }, lang: { zh: '语言', en: 'Language', ja: '言語' },
  origin: { zh: '原产地', en: 'Origin', ja: '原産国' }, chem: { zh: '化学品 / 安全红线', en: 'Chemicals & safety', ja: '化学物質・安全' },
  who: { zh: '谁管', en: 'Who enforces', ja: '所管' }, pitfalls: { zh: '常踩的坑', en: 'Pitfalls', ja: 'よくある落とし穴' },
  sources: { zh: '出处', en: 'Sources', ja: '出典' }, checked: { zh: '核对', en: 'Checked', ja: '確認日' }, unverified: { zh: '还没核实：', en: 'Not verified: ', ja: '未確認：' },
  all: { zh: '全部', en: 'All', ja: 'すべて' }, k_product: { zh: '产品安全', en: 'Product safety', ja: '製品安全' }, k_eco: { zh: '环保 / 材料', en: 'Eco / materials', ja: '環境・素材' },
  k_social: { zh: '社会责任审核', en: 'Social audit', ja: '社会監査' }, k_law: { zh: '法规', en: 'Regulation', ja: '法規制' },
  what: { zh: '是什么', en: 'What', ja: '概要' }, factory: { zh: '我们工厂要做什么', en: 'What the factory does', ja: '工場がやること' },
  cost: { zh: '大概花多少', en: 'Cost', ja: '費用' }, time: { zh: '多久', en: 'Time', ja: '期間' }, asks: { zh: '谁会要', en: 'Asked by', ja: '求める市場' },
  comp: { zh: '面料成分', en: 'Fiber content', ja: '組成' }, addFib: { zh: '+ 加一种纤维', en: '+ Add fiber', ja: '+ 繊維を追加' },
  sum: { zh: '合计 {n}%', en: 'Total {n}%', ja: '合計 {n}%' }, sumBad: { zh: '加起来要等于 100%', en: 'Must add up to 100%', ja: '合計100%にしてください' },
  care: { zh: '洗涤方式（自动建议，可以改）', en: 'Care (suggested, editable)', ja: '取扱い（自動提案・変更可）' }, auto: { zh: '按成分重新建议', en: 'Re-suggest from fibers', ja: '組成から再提案' },
  preview: { zh: '标签预览', en: 'Label preview', ja: 'ラベルプレビュー' }, copy: { zh: '复制文字', en: 'Copy text', ja: '文字をコピー' }, copied: { zh: '已复制 ✓', en: 'Copied ✓', ja: 'コピーしました ✓' },
  labeler: { zh: '表示者：日本客户的公司名 + 地址或电话', en: 'Labeler: Japanese client’s name + address or phone', ja: '表示者名・連絡先' },
  rn: { zh: 'RN 号或公司名', en: 'RN number or company name', ja: 'RN番号または社名' },
  euLang: { zh: '欧盟：要翻成销售国的官方语言（下面是英文名）', en: 'EU: translate into each selling country’s language', ja: 'EU：販売国の公用語に翻訳が必要' },
  testNote: { zh: '洗涤方式是按纤维给的起点建议；面料后整理、印花、配件都会改变结果，最后以测试为准。', en: 'Care is a starting point; finishes, prints and trims change it — confirm by testing.', ja: '取扱いは目安。加工・プリント・付属で変わるため試験で確認。' },
  selftest: { zh: '自检没通过：', en: 'Self-test failed: ', ja: '自己テスト失敗：' }, fiberNote: { zh: '纤维名注意：', en: 'Fiber names: ', ja: '繊維名の注意：' },
  m_japan: { zh: '日本', en: 'Japan', ja: '日本' }, m_us: { zh: '美国', en: 'US', ja: '米国' }, m_eu: { zh: '欧盟', en: 'EU', ja: 'EU' }, m_uk: { zh: '英国', en: 'UK', ja: '英国' },
  link01: { zh: '每种纤维的详细介绍在 01 面料图鉴 →', en: 'Fiber details in app 01 →', ja: '繊維の詳細は 01 素材図鑑 →' },
};
const MKS = ['japan', 'us', 'eu', 'uk'];
const KINDS = ['product', 'eco', 'social', 'law'];

let DATA = null;
async function load() {
  if (DATA) return DATA;
  const get = f => fetch(`data/15/${f}`).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const [markets, certs, fibers] = await Promise.all([get('markets.json'), get('certs.json'), get('fibers.json')]);
  DATA = { markets: markets || [], certs: certs || [], fibers: fibers || { fibers: [] } };
  return DATA;
}
function ensureCss() {
  if (document.getElementById('css-15')) return;
  const l = document.createElement('link');
  l.id = 'css-15'; l.rel = 'stylesheet'; l.href = 'apps/15-compliance-labels/app.css';
  document.head.appendChild(l);
}

async function render(el, ctx) {
  const { t, tm, esc, store } = ctx;
  ensureCss();
  const T = (k, o) => { let s = t(L[k]) || k; for (const [a, b] of Object.entries(o || {})) s = s.replace('{' + a + '}', b); return s; };
  const data = await load();
  const FIB = data.fibers.fibers;
  const sub = ctx.sub || '';
  const mode = ['certs', 'maker', 'symbols'].includes(sub) ? sub : 'laws';
  const tabs = `<div class="l-tabs">${['laws', 'certs', 'maker', 'symbols'].map(m => `<a class="chip ${mode === m ? 'on' : ''}" href="#/15${m === 'laws' ? '' : '/' + m}">${esc(T(m))}</a>`).join('')}</div>`;
  const srcs = d => `<div class="l-src"><b>${esc(T('sources'))}</b> ${(d.sources || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a>`).join(' · ')} <span class="muted">· ${esc(T('checked'))} ${esc(d.checked || '')}</span>
    ${(d.unverified || []).length ? `<p class="warnline">${esc(T('unverified'))}${esc(d.unverified.join('；'))}</p>` : ''}</div>`;
  const ul = arr => `<ul>${(arr || []).map(x => `<li>${tm(x)}</li>`).join('')}</ul>`;

  /* ---------- 各国标签法 ---------- */
  if (mode === 'laws') {
    ctx.setHelp(T('lawsHelp'));
    const cur = store.get('15-mk', 'japan');
    const m = data.markets.find(x => x.id === cur) || data.markets[0];
    el.innerHTML = `<div class="l-app">${tabs}
      <div class="row l-mks">${data.markets.map(x => `<button class="chip ${x.id === m.id ? 'on' : ''}" data-mk="${x.id}">${esc(t(x.name))}</button>`).join('')}</div>
      <section class="card l-law">
        <h2>${tm(m.name, { nosay: true })}</h2>
        <p class="l-lawname"><b>${esc(T('law'))}</b> ${tm(m.law, { nosay: true })}</p>
        <div class="l-cols">
          <div><h4>${esc(T('must'))}</h4>${ul(m.must)}</div>
          <div><h4>${esc(T('lang'))}</h4><p>${tm(m.lang)}</p><h4>${esc(T('origin'))}</h4><p>${tm(m.origin)}</p></div>
          <div><h4>${esc(T('chem'))}</h4>${ul(m.chem)}</div>
          <div><h4>${esc(T('pitfalls'))}</h4>${ul(m.pitfalls)}<h4>${esc(T('who'))}</h4><p>${tm(m.who)}</p></div>
        </div>
        ${srcs(m)}
      </section></div>`;
    el.querySelector('.l-app').addEventListener('click', e => {
      const b = e.target.closest('[data-mk]');
      if (b) { store.set('15-mk', b.dataset.mk); render(el, ctx); }
    });
    return;
  }

  /* ---------- 认证与法规 ---------- */
  if (mode === 'certs') {
    ctx.setHelp(T('certsHelp'));
    const f = Object.assign({ mk: '', kind: '' }, store.get('15-cf', {}));
    const list = data.certs.filter(c => (!f.mk || c.asks.includes(f.mk)) && (!f.kind || c.kind === f.kind));
    el.innerHTML = `<div class="l-app">${tabs}
      <div class="row l-filter"><button class="chip ${!f.mk ? 'on' : ''}" data-fm="">${esc(T('all'))}</button>${MKS.map(m => `<button class="chip ${f.mk === m ? 'on' : ''}" data-fm="${m}">${esc(T('m_' + m))}</button>`).join('')}
        <span class="l-sep"></span><button class="chip ${!f.kind ? 'on' : ''}" data-fk="">${esc(T('all'))}</button>${KINDS.map(k => `<button class="chip ${f.kind === k ? 'on' : ''}" data-fk="${k}">${esc(T('k_' + k))}</button>`).join('')}</div>
      <div class="l-certs">${list.map(c => `<details class="card l-cert">
        <summary><span class="l-kind l-k-${c.kind}">${esc(T('k_' + c.kind))}</span><b>${esc(c.name)}</b><span class="muted l-asks">${c.asks.map(m => esc(T('m_' + m))).join(' · ')}</span></summary>
        <div class="l-cbody"><h4>${esc(T('what'))}</h4><p>${tm(c.what)}</p><h4>${esc(T('factory'))}</h4><p>${tm(c.factory)}</p>
        <div class="l-two"><div><h4>${esc(T('cost'))}</h4><p>${tm(c.cost, { nosay: true })}</p></div><div><h4>${esc(T('time'))}</h4><p>${tm(c.time, { nosay: true })}</p></div></div>
        ${srcs(c)}</div></details>`).join('')}</div></div>`;
    el.querySelector('.l-app').addEventListener('click', e => {
      const b = e.target.closest('[data-fm],[data-fk]');
      if (!b) return;
      if (b.dataset.fm !== undefined) f.mk = b.dataset.fm; else f.kind = b.dataset.fk;
      store.set('15-cf', f); render(el, ctx);
    });
    return;
  }

  /* ---------- 洗涤符号 ---------- */
  if (mode === 'symbols') {
    ctx.setHelp(T('symHelp'));
    el.innerHTML = `<div class="l-app">${tabs}${CATS.map(c => `<section class="card l-symsec"><h3>${tm(CAT_NAME[c], { nosay: true })}</h3><div class="l-syms">
      ${CARE[c].map(s => `<div class="l-sym"><div class="l-icon">${svg(s.id)}</div><div>${tm({ zh: s.zh, en: s.en, ja: s.ja })}</div></div>`).join('')}</div></section>`).join('')}</div>`;
    return;
  }

  /* ---------- 洗标生成器 ---------- */
  ctx.setHelp(T('makerHelp'));
  const bad = selfTest(FIB);
  const S = Object.assign({ market: 'japan', rows: [{ id: 'cotton', pct: 95 }, { id: 'spandex', pct: 5 }], care: null }, store.get('15-maker', {}));
  if (!S.care) S.care = suggestCare(S.rows, FIB);
  const save = () => store.set('15-maker', S);
  const fopt = cur => FIB.map(f => `<option value="${f.id}" ${f.id === cur ? 'selected' : ''}>${esc(f.zh)} · ${esc(f.ja)} · ${esc(f.us)}</option>`).join('');
  el.innerHTML = `<div class="l-app">${tabs}
    ${bad.length ? `<p class="warnline">${esc(T('selftest'))}${esc(JSON.stringify(bad))}</p>` : ''}
    <div class="l-maker">
      <section class="card l-min">
        <div class="row l-mks">${MKS.map(m => `<button class="chip ${S.market === m ? 'on' : ''}" data-m="${m}">${esc(T('m_' + m))}</button>`).join('')}</div>
        <h4>${esc(T('comp'))}</h4>
        <div class="l-rows">${S.rows.map((r, i) => `<div class="l-row"><select data-r="${i}.id">${fopt(r.id)}</select><input type="number" min="0" max="100" step="0.1" inputmode="decimal" data-r="${i}.pct" value="${r.pct}"><span>%</span>${S.rows.length > 1 ? `<button class="chip" data-rm="${i}">✕</button>` : ''}</div>`).join('')}</div>
        <div class="row"><button class="chip" data-add>${esc(T('addFib'))}</button><span class="l-sum"></span></div>
        <p class="muted l-small"><a href="#/01">${esc(T('link01'))}</a></p>
        <h4>${esc(T('care'))} <button class="chip" data-auto>${esc(T('auto'))}</button></h4>
        ${CATS.map(c => `<label class="l-care">${esc(t(CAT_NAME[c]))}<select data-c="${c}">${CARE[c].map(s => `<option value="${s.id}" ${S.care[c] === s.id ? 'selected' : ''}>${esc(t({ zh: s.zh, en: s.en, ja: s.ja }))}</option>`).join('')}</select></label>`).join('')}
        <p class="muted l-small">${esc(T('testNote'))}</p>
        ${data.fibers.unverified?.length ? `<p class="warnline">${esc(T('fiberNote'))}${esc(data.fibers.unverified.join('；'))}</p>` : ''}
      </section>
      <section class="l-out"></section>
    </div></div>`;
  const root = el.querySelector('.l-app');
  const draw = () => {
    save();
    const total = S.rows.reduce((s, r) => s + (+r.pct || 0), 0);
    const ok = Math.abs(total - 100) < 0.01;
    root.querySelector('.l-sum').innerHTML = `<span class="${ok ? 'ok' : 'bad'}">${esc(T('sum', { n: Math.round(total * 10) / 10 }))}${ok ? '' : ' · ' + esc(T('sumBad'))}</span>`;
    const comp = composition(S.rows, FIB, S.market);
    const words = careText(S.care, S.market);
    const icons = CATS.map(c => `<span title="${esc(t(sym(S.care[c])))}">${svg(S.care[c])}</span>`).join('');
    let lines;
    if (S.market === 'japan') lines = [...comp, '', ...words.map(w => '・' + w), '', '中国製', `（${L.labeler.ja}）`];
    else if (S.market === 'us') lines = [...comp, '', 'Made in China', `(${L.rn.en})`, '', words.join('. ') + '.'];
    else lines = [...comp, '', 'Made in China', '', words.join('. ') + '.'];
    root.querySelector('.l-out').innerHTML = `<div class="card l-label ${ok ? '' : 'l-dim'}">
        <h4>${esc(T('preview'))} · ${esc(T('m_' + S.market))}</h4>
        <div class="l-tag"><div class="l-icons">${icons}</div><pre>${esc(lines.join('\n'))}</pre></div>
        ${S.market === 'eu' ? `<p class="warnline">${esc(T('euLang'))}</p>` : ''}
        <button class="chip" data-copy>${esc(T('copy'))}</button>
      </div>`;
    root.querySelector('[data-copy]').onclick = e => { navigator.clipboard?.writeText(lines.join('\n')); e.target.textContent = T('copied'); };
  };
  draw();
  root.addEventListener('input', e => {
    const r = e.target.dataset.r, c = e.target.dataset.c;
    if (r) {
      const [i, k] = r.split('.');
      S.rows[+i][k] = k === 'pct' ? +e.target.value : e.target.value;
      if (k === 'id') { S.care = suggestCare(S.rows, FIB); save(); return render(el, ctx); }
      S.care = suggestCare(S.rows, FIB);
      CATS.forEach(cc => { root.querySelector(`[data-c="${cc}"]`).value = S.care[cc]; });
    } else if (c) S.care[c] = e.target.value;
    else return;
    draw();
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-m],[data-add],[data-rm],[data-auto]');
    if (!b) return;
    if (b.dataset.m) S.market = b.dataset.m;
    else if (b.hasAttribute('data-add')) S.rows.push({ id: 'polyester', pct: 0 });
    else if (b.dataset.rm) S.rows.splice(+b.dataset.rm, 1);
    if (!b.dataset.m) S.care = suggestCare(S.rows, FIB);
    save(); render(el, ctx);
  });
}
export default { render };
