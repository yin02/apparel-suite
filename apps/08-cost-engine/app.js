// 08 成本利润计算器：面料 → 工厂成本 → FOB / CIF / DDP → 零售价、毛利；存报价单、打印中英日三语报价单。
import { compute, selfTest, DEFAULTS, MARKETS } from './calc.js';

const L = {
  calc: { zh: '算成本', en: 'Calculate', ja: '原価計算' }, quotes: { zh: '报价单', en: 'Quotes', ja: '見積書' }, how: { zh: '怎么算', en: 'Formulas', ja: '計算式' },
  calcHelp: { zh: '左边填一件衣服的用料和费用，右边实时出工厂成本、FOB / CIF / DDP 和零售价。\n所有数字存在这台设备上。关税、汇率、退税率都是示例值，报价前按税号和当天汇率改。', en: 'Fill in per-piece costs on the left; prices update live on the right. Duty, FX and rebate are examples — check before quoting.', ja: '左に1枚あたりの原価を入力すると右に FOB/CIF/DDP と売価が出ます。関税・為替・還付率は例示値です。' },
  quotesHelp: { zh: '在「算成本」里点「存成报价单」就会出现在这里。点一张看三语报价单，可以打印 / 存 PDF 发给客户。', en: 'Saved quotes. Open one to print a trilingual quotation.', ja: '保存した見積。開くと三言語の見積書を印刷できます。' },
  howHelp: { zh: '每个数是怎么来的，和要小心的地方。', en: 'How each number is computed.', ja: '各数値の計算方法と注意点。' },
  order: { zh: '订单', en: 'Order', ja: '注文' }, style: { zh: '款号 / 品名', en: 'Style / item', ja: '品番・品名' }, qty: { zh: '数量（件）', en: 'Quantity (pcs)', ja: '数量（枚）' },
  market: { zh: '卖到哪', en: 'Market', ja: '仕向地' }, mode: { zh: '怎么卖', en: 'Business model', ja: '販売形態' },
  m_oem: { zh: 'OEM 报价', en: 'OEM quote', ja: 'OEM見積' }, m_ec: { zh: '跨境电商', en: 'Cross-border e-com', ja: '越境EC' }, m_jp: { zh: '日本批发', en: 'Japan wholesale', ja: '日本卸' },
  fabric: { zh: '面料', en: 'Fabric', ja: '生地' }, fname: { zh: '名称', en: 'Name', ja: '名称' }, use: { zh: '单耗 m/件', en: 'Use m/pc', ja: '用尺 m/枚' },
  fprice: { zh: '单价 元/m', en: 'Price CNY/m', ja: '単価 元/m' }, loss: { zh: '损耗 %', en: 'Waste %', ja: 'ロス %' }, addFab: { zh: '+ 再加一种面料', en: '+ Add fabric', ja: '+ 生地を追加' },
  make: { zh: '加工与其它（元/件）', en: 'Making & other (CNY/pc)', ja: '加工・その他（元/枚）' }, trims: { zh: '辅料', en: 'Trims', ja: '付属' }, cmt: { zh: '加工费', en: 'CMT', ja: '工賃' },
  deco: { zh: '印绣花', en: 'Print / embroidery', ja: 'プリント・刺繍' }, pack: { zh: '包装', en: 'Packing', ja: '梱包' }, test: { zh: '检测验货', en: 'Testing / QC', ja: '検査・検品' },
  sampleFee: { zh: '打样费（整单，元）', en: 'Sampling (order total, CNY)', ja: 'サンプル代（総額 元）' },
  factory: { zh: '工厂', en: 'Factory', ja: '工場' }, overhead: { zh: '管理费 %', en: 'Overhead %', ja: '管理費 %' }, profit: { zh: '利润 %', en: 'Profit %', ja: '利益 %' },
  export: { zh: '出口', en: 'Export', ja: '輸出' }, inland: { zh: '内陆运输 + 报关（元/件）', en: 'Inland + export clearance (CNY/pc)', ja: '国内輸送＋輸出通関（元/枚）' },
  rebate: { zh: '出口退税率 %', en: 'Export VAT rebate %', ja: '輸出還付率 %' }, passRebate: { zh: '退税让利给客户（从 FOB 里扣）', en: 'Pass rebate to buyer', ja: '還付分を値引きに回す' },
  fx: { zh: '汇率：1 美元 = ? 元', en: 'FX: 1 USD = ? CNY', ja: '為替：1ドル＝?元' }, jpy: { zh: '汇率：1 元 = ? 日元', en: 'FX: 1 CNY = ? JPY', ja: '為替：1元＝?円' },
  freight: { zh: '海运费（美元/件）', en: 'Ocean freight (USD/pc)', ja: '海上運賃（ドル/枚）' }, insurance: { zh: '保险费率 %', en: 'Insurance rate %', ja: '保険料率 %' },
  dest: { zh: '目的国', en: 'Destination', ja: '仕向国' }, duty: { zh: '关税 %', en: 'Duty %', ja: '関税 %' }, vat: { zh: '进口增值税 / 消费税 %', en: 'Import VAT %', ja: '輸入消費税 %' },
  basis: { zh: '关税按', en: 'Duty on', ja: '課税標準' }, importFee: { zh: '清关 + 派送（元/件）', en: 'Clearance + delivery (CNY/pc)', ja: '通関＋配送（元/枚）' },
  ec: { zh: '电商', en: 'E-commerce', ja: 'EC' }, commission: { zh: '平台佣金 %', en: 'Commission %', ja: '手数料 %' }, ads: { zh: '广告 %', en: 'Ads %', ja: '広告 %' },
  fulfill: { zh: '履约 / 尾程（美元/件）', en: 'Fulfilment (USD/pc)', ja: 'フルフィルメント（ドル/枚）' }, target: { zh: '目标毛利 %', en: 'Target margin %', ja: '目標粗利 %' }, retailTax: { zh: '售价含税 %', en: 'Sales tax in price %', ja: '販売価格の税 %' },
  jp: { zh: '日本批发', en: 'Japan wholesale', ja: '日本卸' }, jodai: { zh: '上代（零售价，不含税，日元）', en: 'Jodai (retail ex-tax, JPY)', ja: '上代（税抜・円）' },
  kake: { zh: '掛率 %（卖给店的折扣）', en: 'Kakeritsu % (wholesale rate)', ja: '掛率 %' }, genka: { zh: '原価率 %（品牌能接受的成本占比）', en: 'Cost ratio % the brand accepts', ja: '原価率 %' },
  r_factory: { zh: '工厂成本', en: 'Factory cost', ja: '工場原価' }, r_ex: { zh: '出厂价', en: 'Ex-factory', ja: '工場渡し' },
  r_fob: { zh: 'FOB 报价', en: 'FOB', ja: 'FOB' }, r_cif: { zh: 'CIF', en: 'CIF', ja: 'CIF' }, r_ddp: { zh: 'DDP（含进口税）', en: 'DDP (incl. VAT)', ja: 'DDP（輸入税込）' },
  r_landed: { zh: '落地成本（进口税可抵扣时）', en: 'Landed (VAT recoverable)', ja: '着地原価（消費税控除後）' },
  perPc: { zh: '每件', en: 'per pc', ja: '1枚' }, total: { zh: '整单', en: 'order total', ja: '総額' },
  breakdown: { zh: '一件衣服的钱花在哪', en: 'Where the money goes', ja: '原価の内訳' }, chain: { zh: '从工厂到买家仓库', en: 'Factory to buyer warehouse', ja: '工場から買主倉庫まで' },
  p_fabric: { zh: '面料', en: 'Fabric', ja: '生地' }, p_trims: { zh: '辅料', en: 'Trims', ja: '付属' }, p_cmt: { zh: '加工', en: 'CMT', ja: '工賃' }, p_deco: { zh: '印绣', en: 'Deco', ja: '加飾' },
  p_pack: { zh: '包装', en: 'Pack', ja: '梱包' }, p_test: { zh: '检测', en: 'QC', ja: '検査' }, p_sample: { zh: '打样分摊', en: 'Sampling', ja: 'サンプル按分' }, p_overhead: { zh: '管理费', en: 'Overhead', ja: '管理費' }, p_profit: { zh: '利润', en: 'Profit', ja: '利益' },
  c_freight: { zh: '运费+保险', en: 'Freight + ins.', ja: '運賃・保険' }, c_duty: { zh: '关税', en: 'Duty', ja: '関税' }, c_vat: { zh: '进口税', en: 'Import VAT', ja: '輸入消費税' }, c_fee: { zh: '清关派送', en: 'Clearance', ja: '通関配送' },
  ecTitle: { zh: '跨境电商：要卖多少钱', en: 'E-com: price needed', ja: '越境EC：必要な販売価格' }, ecNet: { zh: '不含税售价', en: 'Price ex-tax', ja: '税抜価格' }, ecGross: { zh: '标价（含税）', en: 'Shelf price (incl. tax)', ja: '税込価格' },
  ecBad: { zh: '佣金 + 广告 + 目标毛利 ≥ 100%，算不出来，调低一点', en: 'Commission + ads + margin ≥ 100%', ja: '手数料＋広告＋粗利 ≥ 100%' },
  jpTitle: { zh: '日本批发：客户能不能接受', en: 'Japan: will the brand accept it?', ja: '日本卸：先方の原価率に収まるか' },
  jpCeil: { zh: '品牌能接受的落地价上限', en: 'Max landed cost the brand accepts', ja: '許容着地原価' }, jpOro: { zh: '卸価（品牌卖给店）', en: 'Wholesale price', ja: '卸価' },
  jpOk: { zh: '✓ 在上限以内，还有 {d} 的空间', en: '✓ Within limit, {d} headroom', ja: '✓ 範囲内（余裕 {d}）' }, jpNo: { zh: '✗ 超了 {d}：要么降成本，要么劝客户提上代 / 换面料', en: '✗ Over by {d}', ja: '✗ {d} 超過' },
  jpBrand: { zh: '品牌这一单的毛利率', en: 'Brand gross margin', ja: 'ブランド粗利率' },
  oemTitle: { zh: 'OEM：三种报价', en: 'OEM: three price terms', ja: 'OEM：3つの建値' }, factMargin: { zh: '工厂利润率（占出厂价）', en: 'Factory margin', ja: '工場利益率' },
  save: { zh: '存成报价单', en: 'Save as quote', ja: '見積として保存' }, saved: { zh: '已存 ✓', en: 'Saved ✓', ja: '保存しました ✓' }, reset: { zh: '恢复示例数', en: 'Reset to example', ja: '例に戻す' },
  noQuotes: { zh: '还没有报价单。去「算成本」填好后点「存成报价单」。', en: 'No saved quotes yet.', ja: '保存した見積はまだありません。' },
  print: { zh: '打印 / 存 PDF（中英日）', en: 'Print / PDF (zh·en·ja)', ja: '印刷・PDF（中英日）' }, del: { zh: '删除', en: 'Delete', ja: '削除' }, load: { zh: '载入去改', en: 'Load to edit', ja: '読み込んで編集' },
  est: { zh: '估算', en: 'estimate', ja: '概算' }, selftest: { zh: '计算自检没通过，数字可能不对：', en: 'Self-test failed: ', ja: '自己テスト失敗：' },
  dutyHint: { zh: '示例值，来自 04 进出口路线图；真报价按 10 位税号查', en: 'Example from app 04 — check the 10-digit code', ja: '04の例示値。実際はHSコード10桁で確認' },
  rcep: { zh: '有 RCEP 原产证明', en: 'With RCEP origin proof', ja: 'RCEP原産証明あり' }, wto: { zh: '没有原产证明（WTO 税率）', en: 'No origin proof (WTO rate)', ja: '原産証明なし（WTO税率）' },
  go04: { zh: '去 04 看这个市场的税 →', en: 'Market details in 04 →', ja: '04で市場詳細 →' },
};
const MK = { japan: { zh: '日本', en: 'Japan', ja: '日本' }, us: { zh: '美国', en: 'US', ja: '米国' }, eu: { zh: '欧盟', en: 'EU', ja: 'EU' }, uk: { zh: '英国', en: 'UK', ja: '英国' }, korea: { zh: '韩国', en: 'Korea', ja: '韓国' } };
const BASIS = { cif: { zh: 'CIF 价', en: 'CIF value', ja: 'CIF価格' }, fob: { zh: '成交价（不含国际运费，美国）', en: 'Transaction value (US, excl. freight)', ja: '取引価格（米国・運賃除く）' } };
const PARTS = ['fabric', 'trims', 'cmt', 'deco', 'pack', 'test', 'sample', 'overhead', 'profit'];
const COLORS = { fabric: '#2f6fed', trims: '#0f8a9a', cmt: '#7a5cd6', deco: '#c2477a', pack: '#8a6d3b', test: '#6b7385', sample: '#b5651d', overhead: '#9aa1b2', profit: '#1f9d6b' };

// 「怎么算」：每条一个公式 + 白话 + 要小心的地方
const HOW = [
  [{ zh: '面料成本', en: 'Fabric cost', ja: '生地代' }, 'Σ 单耗 × 单价 × (1 + 损耗%)', { zh: '单耗按排料图（马克）算，含缩率余量；条格、对花、倒顺毛的面料损耗要放大。', en: 'Use the marker consumption; plaids and nap fabrics need more waste.', ja: '用尺はマーカーから。柄合わせ・毛並みのある生地はロスを多めに。' }],
  [{ zh: '工厂成本', en: 'Factory cost', ja: '工場原価' }, '(面料 + 辅料 + 加工 + 印绣 + 包装 + 检测 + 打样费÷数量) × (1 + 管理费%)', { zh: '数量越少，打样费分摊越重，小单要单独加价。', en: 'Small orders carry more sampling cost per piece.', ja: '小ロットほどサンプル代の按分が重い。' }],
  [{ zh: 'FOB', en: 'FOB', ja: 'FOB' }, '(工厂成本 × (1 + 利润%) + 内陆运输报关 − 让利的退税) ÷ 汇率', { zh: '退税按「不含税成本 × 退税率」粗估。服装退税率按税号查（国家税务总局出口退税率查询），实际按「免抵退」算，标「估算」。', en: 'The rebate is a rough estimate; check the rate by HS code.', ja: '還付は概算。HSコードごとの還付率を確認。' }],
  [{ zh: 'CIF', en: 'CIF', ja: 'CIF' }, 'CIF = (FOB + 运费) ÷ (1 − 110% × 保险费率)', { zh: '保险一般按 CIF 的 110% 投保，所以要这样反推，不是简单加上去。', en: 'Insurance is usually on 110% of CIF, hence the division.', ja: '保険はCIFの110%で付保するため割り戻す。' }],
  [{ zh: '关税', en: 'Duty', ja: '関税' }, '日本 / 欧盟 / 英国 / 韩国：CIF × 税率；美国：成交价（≈FOB）× 税率', { zh: '美国的 36.5% 是示例：16.5%（棉 T 恤）+ 301 的 7.5% + 12.5%，按 04 里 2026-12 的核对；化纤、毛衫差很多。', en: 'US 36.5% is an example stack from app 04.', ja: '米国36.5%は04の例示（基本税率＋301条）。' }],
  [{ zh: '进口税', en: 'Import VAT', ja: '輸入消費税' }, '(CIF + 关税) × 税率', { zh: '日本消费税 10%、欧盟各国 17–27%、英国 20%、韩国 10%、美国没有。进口商注册了税号一般能抵扣，所以另给一个「落地成本」不含它。', en: 'Importers can usually reclaim it, so landed cost excludes it.', ja: '輸入者は通常控除できるため、着地原価には含めない。' }],
  [{ zh: '电商售价', en: 'E-com price', ja: 'EC販売価格' }, '售价 = (DDP + 履约) ÷ (1 − 佣金% − 广告% − 目标毛利%)', { zh: '退货率高的品类（尺码不合）要再加一层退货成本，这里没算。', en: 'Returns are not included.', ja: '返品コストは含まない。' }],
  [{ zh: '日本批发', en: 'Japan wholesale', ja: '日本卸' }, '落地价上限 = 上代 × 原価率；卸価 = 上代 × 掛率', { zh: '日本品牌常用「上代」（建议零售价）倒推：原価率 25–30%、掛率 50–60% 是行业经验值（估算），以客户给的为准。', en: 'Typical cost ratios 25–30% and wholesale rates 50–60% are rules of thumb.', ja: '原価率25–30%・掛率50–60%は目安。先方の数値を優先。' }],
];

function ensureCss() {
  if (document.getElementById('css-08')) return;
  const l = document.createElement('link');
  l.id = 'css-08'; l.rel = 'stylesheet'; l.href = 'apps/08-cost-engine/app.css';
  document.head.appendChild(l);
}
const f2 = v => (Number.isFinite(v) ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—');
const f0 = v => (Number.isFinite(v) ? Math.round(v).toLocaleString('en-US') : '—');

async function render(el, ctx) {
    const { t, tm, esc, store } = ctx;
    ensureCss();
    const T = (k, o) => { let s = t(L[k]) || k; for (const [a, b] of Object.entries(o || {})) s = s.replace('{' + a + '}', b); return s; };
    const sub = ctx.sub || '';
    const mode = sub.startsWith('q/') ? 'quote' : ['quotes', 'how'].includes(sub) ? sub : 'calc';
    const tabMode = mode === 'quote' ? 'quotes' : mode;
    const tabs = `<div class="c-tabs">${['calc', 'quotes', 'how'].map(m => `<a class="chip ${tabMode === m ? 'on' : ''}" href="#/08${m === 'calc' ? '' : '/' + m}">${esc(T(m))}</a>`).join('')}</div>`;
    const S = Object.assign(structuredClone(DEFAULTS), store.get('08-in', {}));
    const usd = v => '$' + f2(v), cny = v => f2(v) + ' 元', jpy = (v, r) => f0(v * r.jpyPerUsd) + ' 円';

    /* ---------- 怎么算 ---------- */
    if (mode === 'how') {
      ctx.setHelp(T('howHelp'));
      el.innerHTML = tabs + `<div class="c-how">${HOW.map(([h, f, note]) => `<section class="card"><h3>${tm(h, { nosay: true })}</h3><code>${esc(f)}</code><p>${tm(note, { nosay: true })}</p></section>`).join('')}</div>`;
      return;
    }

    /* ---------- 报价单 ---------- */
    const Q = store.get('08-quotes', []);
    if (mode === 'quotes' || mode === 'quote') {
      ctx.setHelp(T('quotesHelp'));
      if (mode === 'quotes') {
        el.innerHTML = tabs + (Q.length ? `<div class="c-qlist">${Q.map((q, i) => {
          const r = compute(q.inp);
          return `<a class="card c-qi" href="#/08/q/${i}"><b>${esc(q.inp.name || '—')}</b><span class="muted">${esc(q.date)} · ${esc(t(MK[q.inp.market]))} · ${f0(r.qty)} pcs</span><span>FOB ${usd(r.fob)}</span></a>`;
        }).join('')}</div>` : `<p class="muted">${esc(T('noQuotes'))}</p>`);
        return;
      }
      const i = +sub.slice(2), q = Q[i];
      if (!q) { ctx.go('quotes'); return; }
      const r = compute(q.inp);
      const tri = k => `<span>${esc(L[k].zh)}</span><span>${esc(L[k].en)}</span><span>${esc(L[k].ja)}</span>`;
      const row = (k, v) => `<tr><th>${tri(k)}</th><td>${v}</td></tr>`;
      el.innerHTML = tabs + `
        <div class="row c-qacts"><button class="chip on" data-print>${esc(T('print'))}</button><button class="chip" data-load>${esc(T('load'))}</button><span style="flex:1"></span><button class="chip" data-del>${esc(T('del'))}</button></div>
        <section class="card c-sheet">
          <h2>报价单 · Quotation · 御見積書</h2>
          <p class="muted">${esc(q.date)}　${esc(q.inp.name || '')}　→ ${esc(MK[q.inp.market].zh)} / ${esc(MK[q.inp.market].en)} / ${esc(MK[q.inp.market].ja)}</p>
          <table class="c-qt">
            ${row('qty', f0(r.qty))}
            ${row('r_fob', `${usd(r.fob)} <small>(${jpy(r.fob, r)})</small>`)}
            ${row('r_cif', `${usd(r.cif)} <small>(${jpy(r.cif, r)})</small>`)}
            ${row('r_ddp', `${usd(r.ddp)} <small>(${jpy(r.ddp, r)})</small>`)}
            <tr><th>${tri('total')} · FOB</th><td>${usd(r.fob * r.qty)}</td></tr>
          </table>
          <p class="c-fine">汇率 FX 1 USD = ${f2(r.fx)} CNY = ${f0(r.jpyPerUsd)} JPY · 关税 Duty ${q.inp.duty}% · 进口税 VAT ${q.inp.vat}% · Incoterms® 2020<br>
          DDP 的关税和进口税按报价日税率估算，以实际清关为准。Duty/VAT in DDP are estimates at the quote date. DDPの関税・消費税は見積日時点の概算です。</p>
        </section>`;
      el.querySelector('[data-print]').onclick = () => window.print();
      el.querySelector('[data-load]').onclick = () => { store.set('08-in', q.inp); ctx.go(''); };
      el.querySelector('[data-del]').onclick = () => { Q.splice(i, 1); store.set('08-quotes', Q); ctx.go('quotes'); };
      return;
    }

    /* ---------- 算成本 ---------- */
    ctx.setHelp(T('calcHelp'));
    const bad = selfTest();
    const num = (k, step = 'any') => `<label>${esc(T(k === 'freightUsd' ? 'freight' : k === 'fulfillUsd' ? 'fulfill' : k === 'targetMargin' ? 'target' : k === 'jpyPerCny' ? 'jpy' : k === 'kakeritsu' ? 'kake' : k === 'genkaritsu' ? 'genka' : k))}<input type="number" step="${step}" inputmode="decimal" data-k="${k}" value="${S[k]}"></label>`;
    const fabRows = () => S.fabrics.map((f, i) => `<div class="c-fab">
        <input data-f="${i}.name" placeholder="${esc(T('fname'))}" value="${esc(f.name)}">
        <input type="number" step="any" inputmode="decimal" data-f="${i}.use" title="${esc(T('use'))}" value="${f.use}">
        <input type="number" step="any" inputmode="decimal" data-f="${i}.price" title="${esc(T('fprice'))}" value="${f.price}">
        <input type="number" step="any" inputmode="decimal" data-f="${i}.loss" title="${esc(T('loss'))}" value="${f.loss}">
        ${S.fabrics.length > 1 ? `<button class="chip" data-rmfab="${i}">✕</button>` : '<span></span>'}</div>`).join('');
    const sec = (h, body, cls = '') => `<details class="c-sec ${cls}" open><summary>${esc(T(h))}</summary><div class="c-grid">${body}</div></details>`;
    el.innerHTML = `<div class="c-app">` + tabs + `
      ${bad.length ? `<p class="warnline">${esc(T('selftest'))}${esc(JSON.stringify(bad))}</p>` : ''}
      <div class="c-wrap">
        <section class="card c-in">
          ${sec('order', `<label class="w2">${esc(T('style'))}<input data-k="name" value="${esc(S.name)}"></label>${num('qty', 1)}
            <label>${esc(T('market'))}<select data-k="market">${Object.keys(MK).map(m => `<option value="${m}" ${S.market === m ? 'selected' : ''}>${esc(t(MK[m]))}</option>`).join('')}</select></label>
            <div class="w2 c-modes">${['oem', 'ec', 'jp'].map(m => `<button class="chip ${S.mode === m ? 'on' : ''}" data-mode="${m}">${esc(T('m_' + m))}</button>`).join('')}</div>`)}
          <details class="c-sec" open><summary>${esc(T('fabric'))}</summary>
            <div class="c-fab c-fabh"><span>${esc(T('fname'))}</span><span>${esc(T('use'))}</span><span>${esc(T('fprice'))}</span><span>${esc(T('loss'))}</span><span></span></div>
            <div class="c-fabs">${fabRows()}</div><button class="chip" data-addfab>${esc(T('addFab'))}</button></details>
          ${sec('make', ['trims', 'cmt', 'deco', 'pack', 'test'].map(k => num(k)).join('') + num('sampleFee'))}
          ${sec('factory', num('overhead') + num('profit'))}
          ${sec('export', num('inland') + num('rebate') + `<label class="w2 c-cb"><input type="checkbox" data-k="passRebate" ${S.passRebate ? 'checked' : ''}> ${esc(T('passRebate'))}</label>` + num('fx') + num('jpyPerCny') + num('freightUsd') + num('insurance'))}
          ${sec('dest', num('duty') + num('vat') + `<label class="w2">${esc(T('basis'))}<select data-k="basis">${Object.keys(BASIS).map(b => `<option value="${b}" ${S.basis === b ? 'selected' : ''}>${esc(t(BASIS[b]))}</option>`).join('')}</select></label>` + num('importFee')
            + `<p class="w2 muted c-hint">${esc(T('dutyHint'))}${S.market === 'japan' ? ` · <a href="#" data-duty="alt">${esc(T('rcep'))} ${MARKETS.japan.dutyAlt}%</a> · <a href="#" data-duty="std">${esc(T('wto'))} ${MARKETS.japan.duty}%</a>` : ''} · <a href="#/04/markets">${esc(T('go04'))}</a></p>`)}
          ${S.mode === 'ec' ? sec('ec', num('commission') + num('ads') + num('fulfillUsd') + num('targetMargin') + num('retailTax')) : ''}
          ${S.mode === 'jp' ? sec('jp', num('jodai', 1) + num('kakeritsu') + num('genkaritsu')) : ''}
          <div class="row c-acts"><button class="chip on" data-save>${esc(T('save'))}</button><button class="chip" data-reset>${esc(T('reset'))}</button></div>
        </section>
        <section class="c-out"></section>
      </div></div>`;
    const root = el.firstElementChild;
    const again = () => render(el, ctx);   // 同一个 hash 再 go 不会触发 hashchange，直接重画

    const draw = () => {
      store.set('08-in', S);
      const r = compute(S);
      const big = (k, v, extra = '') => `<div class="card c-big"><small>${esc(T(k))} · ${esc(T('perPc'))}</small><b>${v}</b>${extra}</div>`;
      const partsSum = PARTS.reduce((s, p) => s + r.parts[p], 0) || 1;
      const bar = PARTS.filter(p => r.parts[p] > 0).map(p => `<span style="flex:${r.parts[p]};background:${COLORS[p]}" title="${esc(T('p_' + p))} ${f2(r.parts[p])}"></span>`).join('');
      const legend = PARTS.filter(p => r.parts[p] > 0).map(p => `<span><i style="background:${COLORS[p]}"></i>${esc(T('p_' + p))} <b>${f2(r.parts[p])}</b> <small>${Math.round(r.parts[p] / partsSum * 100)}%</small></span>`).join('');
      const chain = [['r_fob', r.fob], ['c_freight', r.cif - r.fob], ['c_duty', r.duty], ['c_vat', r.vat], ['c_fee', r.importFee]];
      const cmax = r.ddp || 1;
      let modeHtml = '';
      if (S.mode === 'ec') {
        modeHtml = `<section class="card c-mode"><h4>${esc(T('ecTitle'))}</h4>${Number.isFinite(r.retailNet)
          ? `<div class="c-nums"><div><small>${esc(T('ecNet'))}</small><b>${usd(r.retailNet)}</b><span>${jpy(r.retailNet, r)}</span></div><div><small>${esc(T('ecGross'))}</small><b>${usd(r.retailGross)}</b><span>${jpy(r.retailGross, r)}</span></div></div>`
          : `<p class="bad">${esc(T('ecBad'))}</p>`}</section>`;
      } else if (S.mode === 'jp') {
        const d = Math.abs(r.ceiling - r.landed);
        modeHtml = `<section class="card c-mode"><h4>${esc(T('jpTitle'))}</h4>
          <div class="c-nums"><div><small>${esc(T('jpCeil'))}</small><b>${jpy(r.ceiling, r)}</b><span>${usd(r.ceiling)}</span></div>
          <div><small>${esc(T('r_landed'))}</small><b>${jpy(r.landed, r)}</b><span>${usd(r.landed)}</span></div>
          <div><small>${esc(T('jpOro'))}</small><b>${jpy(r.oroshi, r)}</b><span>${esc(T('jpBrand'))} ${Math.round(r.brandMargin * 100)}%</span></div></div>
          <p class="${r.fitsJapan ? 'ok' : 'bad'} c-verdict">${esc(T(r.fitsJapan ? 'jpOk' : 'jpNo', { d: jpy(d, r) }))}</p></section>`;
      } else {
        modeHtml = `<section class="card c-mode"><h4>${esc(T('oemTitle'))}</h4><table class="c-tt">
          ${[['r_fob', r.fob], ['r_cif', r.cif], ['r_ddp', r.ddp]].map(([k, v]) => `<tr><th>${esc(T(k))}</th><td>${usd(v)}</td><td>${jpy(v, r)}</td><td class="muted">${esc(T('total'))} ${usd(v * r.qty)}</td></tr>`).join('')}
          </table><p class="muted c-hint">${esc(T('factMargin'))} ${Math.round(r.marginFactory * 100)}%${S.rebate > 0 ? ` · ${esc(T('rebate'))} ≈ ${cny(r.rebate)}/${esc(T('perPc'))}（${esc(T('est'))}）` : ''}</p></section>`;
      }
      root.querySelector('.c-out').innerHTML = `
        <div class="c-bigs">${big('r_factory', cny(r.factoryCost), `<span>${esc(T('r_ex'))} ${cny(r.exFactory)}</span>`)}${big('r_fob', usd(r.fob), `<span>${jpy(r.fob, r)} · ${cny(r.fobCny)}</span>`)}
          ${big('r_ddp', usd(r.ddp), `<span>${jpy(r.ddp, r)}</span>`)}${big('r_landed', usd(r.landed), `<span>${jpy(r.landed, r)}</span>`)}</div>
        ${modeHtml}
        <section class="card c-bd"><h4>${esc(T('breakdown'))}（元）</h4><div class="c-bar">${bar}</div><div class="c-legend">${legend}</div></section>
        <section class="card c-bd"><h4>${esc(T('chain'))}（USD）</h4>${chain.map(([k, v]) => `<div class="c-ch"><span>${esc(T(k))}</span><div><i style="width:${Math.max(0, v / cmax * 100)}%"></i></div><b>${f2(v)}</b></div>`).join('')}</section>`;
    };
    draw();

    const setMarket = m => { const p = MARKETS[m]; Object.assign(S, { market: m, duty: p.duty, vat: p.vat, basis: p.basis, retailTax: p.retailTax }); };
    root.addEventListener('input', e => {
      const k = e.target.dataset.k, fk = e.target.dataset.f;
      if (k) {
        if (k === 'market') { setMarket(e.target.value); store.set('08-in', S); return again(); }
        S[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'number' ? +e.target.value : e.target.value;
        if (k === 'basis') return draw();
      } else if (fk) {
        const [i, f] = fk.split('.');
        S.fabrics[+i][f] = f === 'name' ? e.target.value : +e.target.value;
      } else return;
      draw();
    });
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-mode],[data-addfab],[data-rmfab],[data-save],[data-reset],[data-duty]');
      if (!b) return;
      e.preventDefault();
      if (b.dataset.mode) { S.mode = b.dataset.mode; store.set('08-in', S); return again(); }
      if (b.hasAttribute('data-addfab')) { S.fabrics.push({ name: '', use: 0.3, price: 10, loss: 5 }); store.set('08-in', S); return again(); }
      if (b.dataset.rmfab) { S.fabrics.splice(+b.dataset.rmfab, 1); store.set('08-in', S); return again(); }
      if (b.dataset.duty) { S.duty = b.dataset.duty === 'alt' ? MARKETS.japan.dutyAlt : MARKETS.japan.duty; store.set('08-in', S); return again(); }
      if (b.hasAttribute('data-reset')) { store.set('08-in', {}); return again(); }
      if (b.hasAttribute('data-save')) {
        const d = new Date();
        Q.unshift({ date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, inp: structuredClone(S) });
        store.set('08-quotes', Q.slice(0, 50));
        b.textContent = T('saved');
      }
    });
}
export default { render };
