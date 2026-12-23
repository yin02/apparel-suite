// 13 跟单看板：订单从询价到回款，一张单一张卡；「要我处理」按日期自己算、处理完自己消失；清单接 03 流水线。
import { STAGES, stageIdx, status, actionList, reasons, progress, summary, daysLeft, selfTest } from './board.js';

const L = {
  board: { zh: '看板', en: 'Board', ja: 'ボード' }, add: { zh: '+ 新订单', en: '+ New order', ja: '+ 新規受注' }, data: { zh: '备份', en: 'Backup', ja: 'バックアップ' },
  help: { zh: '一张订单一张卡，按阶段分列。最上面「要我处理」= 截止已过、3 天内到期、或交期一周内还没进质检的单；改日期、推进阶段或结案后自己消失。\n数据只存在这台设备的浏览器里，换手机前到「备份」导出。', en: 'One card per order. “Needs me” lists overdue / due-soon orders and disappears as you act. Data stays in this browser — export from Backup.', ja: '1受注1カード。「要対応」は期限切れ・3日以内・出荷1週間前で検品前の受注。データはこの端末のみ、バックアップで書き出し。' },
  needs: { zh: '要我处理', en: 'Needs me', ja: '要対応' }, allClear: { zh: '没有要处理的 ✓', en: 'All clear ✓', ja: '対応待ちなし ✓' },
  open: { zh: '进行中', en: 'Open', ja: '進行中' }, late: { zh: '逾期', en: 'Overdue', ja: '期限切れ' }, pcs: { zh: '件数', en: 'Pieces', ja: '枚数' }, value: { zh: '货值', en: 'Value', ja: '金額' },
  overdue: { zh: '逾期 {n} 天', en: '{n}d overdue', ja: '{n}日超過' }, dueIn: { zh: '{n} 天内到期', en: 'Due in {n}d', ja: 'あと{n}日' },
  etdRisk: { zh: '离交期 {n} 天还没进质检', en: 'ETD in {n}d, not in QC yet', ja: '出荷まで{n}日、未検品' },
  empty: { zh: '还没有订单。点「+ 新订单」，或先放两张示例单看看效果。', en: 'No orders yet.', ja: 'まだ受注がありません。' }, demo: { zh: '放两张示例单', en: 'Add 2 sample orders', ja: 'サンプルを2件追加' },
  style: { zh: '款号 / 品名', en: 'Style / item', ja: '品番・品名' }, client: { zh: '客户', en: 'Client', ja: '取引先' }, qty: { zh: '数量（件）', en: 'Qty (pcs)', ja: '数量（枚）' },
  price: { zh: '单价（美元）', en: 'Unit price (USD)', ja: '単価（USD）' }, etd: { zh: '交期（出货日）', en: 'ETD (ship date)', ja: '出荷日' },
  nextDue: { zh: '这一步截止', en: 'This step due', ja: 'この工程の期限' }, nextWhat: { zh: '这一步要做到什么', en: 'Next milestone', ja: '次のマイルストーン' },
  stage: { zh: '阶段', en: 'Stage', ja: '工程' }, save: { zh: '保存', en: 'Save', ja: '保存' }, cancel: { zh: '取消', en: 'Cancel', ja: 'キャンセル' },
  next: { zh: '推进到下一阶段 →', en: 'Advance →', ja: '次の工程へ →' }, prev: { zh: '← 退回', en: '← Back', ja: '← 戻す' },
  close: { zh: '结案（钱收齐了）', en: 'Close (paid in full)', ja: 'クローズ（入金完了）' }, reopen: { zh: '重新打开', en: 'Reopen', ja: '再オープン' },
  del: { zh: '删除这张单', en: 'Delete order', ja: '削除' }, delAsk: { zh: '再点一次确认删除', en: 'Click again to delete', ja: 'もう一度押すと削除' },
  checklist: { zh: '这个阶段的清单（来自 03 流水线）', en: 'Checklist for this stage (from app 03)', ja: 'この工程のチェックリスト（03より）' },
  noList: { zh: '这一步没有固定清单：把客户的确认（确认样、PO、合同）存好就行。', en: 'No fixed checklist: keep the buyer’s approvals (sample, PO, contract).', ja: '固定リストなし：承認サンプル・PO・契約を保管。' },
  open03: { zh: '在 03 看详细 →', en: 'Details in 03 →', ja: '03で詳細 →' },
  log: { zh: '跟单记录', en: 'Log', ja: '記録' }, logAdd: { zh: '记一笔（回车保存）', en: 'Add a note (Enter)', ja: 'メモ（Enterで保存）' },
  moved: { zh: '阶段：{a} → {b}', en: 'Stage: {a} → {b}', ja: '工程：{a} → {b}' },
  exp: { zh: '导出 JSON', en: 'Export JSON', ja: 'JSON書き出し' }, imp: { zh: '导入 JSON（会覆盖现有）', en: 'Import JSON (replaces)', ja: 'JSON読み込み（上書き）' },
  dataHelp: { zh: '网站是公开的纯静态页面，订单只存在你这台设备的浏览器里。换设备、清浏览器之前先导出；到新设备上导入。', en: 'Orders live only in this browser. Export before switching devices.', ja: '受注データはこの端末のブラウザだけに保存。端末変更前に書き出し。' },
  impOk: { zh: '导入了 {n} 张单', en: 'Imported {n} orders', ja: '{n}件読み込み' }, impBad: { zh: '文件不对，没导入', en: 'Invalid file', ja: 'ファイルが不正' },
  closed: { zh: '已结案', en: 'Closed', ja: 'クローズ' }, showClosed: { zh: '显示已结案', en: 'Show closed', ja: 'クローズも表示' },
  selftest: { zh: '自检没通过：', en: 'Self-test failed: ', ja: '自己テスト失敗：' }, need: { zh: '款号和客户必填', en: 'Style and client are required', ja: '品番と取引先は必須' },
  fobLink: { zh: '报价在 08 成本计算器算 →', en: 'Price it in 08 →', ja: '08で見積 →' },
};

let NODES = null;
async function loadNodes() {
  if (NODES) return NODES;
  const get = f => fetch(`data/03/${f}`).then(r => (r.ok ? r.json() : [])).catch(() => []);
  const arr = (await Promise.all([get('part1.json'), get('part2.json')])).flat();
  NODES = Object.fromEntries(arr.map(n => [n.id, n]));
  return NODES;
}
function ensureCss() {
  if (document.getElementById('css-13')) return;
  const l = document.createElement('link');
  l.id = 'css-13'; l.rel = 'stylesheet'; l.href = 'apps/13-order-tracker/app.css';
  document.head.appendChild(l);
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

async function render(el, ctx) {
  const { t, tm, esc, store } = ctx;
  ensureCss();
  const T = (k, o) => { let s = t(L[k]) || k; for (const [a, b] of Object.entries(o || {})) s = s.replace('{' + a + '}', b); return s; };
  const nodes = await loadNodes();
  const O = store.get('13-orders', []);
  const saveAll = () => store.set('13-orders', O);
  const sub = ctx.sub || '';
  const mode = sub.startsWith('o/') ? 'detail' : ['new', 'data'].includes(sub) ? sub : 'board';
  const T0 = today();
  const tabs = `<div class="row o-tabs"><a class="chip ${mode === 'board' ? 'on' : ''}" href="#/13">${esc(T('board'))}</a><a class="chip ${mode === 'new' ? 'on' : ''}" href="#/13/new">${esc(T('add'))}</a><a class="chip ${mode === 'data' ? 'on' : ''}" href="#/13/data">${esc(T('data'))}</a></div>`;
  const stName = id => t(STAGES[stageIdx(id)] || STAGES[0]);
  const why = o => reasons(o, T0).map(r => T(r.k, { n: r.n })).join(' · ');
  ctx.setHelp(T('help'));

  /* ---------- 备份 ---------- */
  if (mode === 'data') {
    el.innerHTML = `<div class="o-app">${tabs}<section class="card o-data"><p>${esc(T('dataHelp'))}</p>
      <div class="row"><button class="chip on" data-exp>${esc(T('exp'))}</button><label class="chip o-file">${esc(T('imp'))}<input type="file" accept="application/json,.json" data-imp hidden></label></div><p class="o-msg muted"></p></section></div>`;
    const root = el.firstElementChild;
    root.querySelector('[data-exp]').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'apparel-13', v: 1, orders: O }, null, 1)], { type: 'application/json' }));
      a.download = `orders-${T0}.json`; a.click();
    };
    root.querySelector('[data-imp]').onchange = async e => {
      const msg = root.querySelector('.o-msg');
      try {
        const j = JSON.parse(await e.target.files[0].text());
        const arr = Array.isArray(j) ? j : j.orders;
        if (!Array.isArray(arr) || arr.some(o => !o.id || !o.stage)) throw 0;
        store.set('13-orders', arr); msg.textContent = T('impOk', { n: arr.length });
      } catch { msg.textContent = T('impBad'); }
    };
    return;
  }

  /* ---------- 新订单 ---------- */
  if (mode === 'new') {
    const f = (k, type = 'text', v = '') => `<label>${esc(T(k))}<input type="${type}" data-f="${k}" value="${esc(v)}" ${type === 'number' ? 'inputmode="decimal" step="any"' : ''}></label>`;
    el.innerHTML = `<div class="o-app">${tabs}<section class="card o-form">
      ${f('style')}${f('client')}${f('qty', 'number', '1000')}${f('price', 'number')}${f('etd', 'date', addDays(T0, 60))}
      <label>${esc(T('stage'))}<select data-f="stage">${STAGES.map(s => `<option value="${s.id}">${esc(t(s))}</option>`).join('')}</select></label>
      ${f('nextWhat')}${f('nextDue', 'date', addDays(T0, 7))}
      <p class="muted o-small"><a href="#/08">${esc(T('fobLink'))}</a></p>
      <div class="row"><button class="chip on" data-save>${esc(T('save'))}</button><a class="chip" href="#/13">${esc(T('cancel'))}</a><span class="bad o-msg"></span></div>
    </section></div>`;
    const root = el.firstElementChild;
    root.querySelector('[data-save]').onclick = () => {
      const v = {};
      root.querySelectorAll('[data-f]').forEach(i => { v[i.dataset.f] = i.type === 'number' ? +i.value : i.value.trim(); });
      if (!v.style || !v.client) { root.querySelector('.o-msg').textContent = T('need'); return; }
      const o = Object.assign({ id: uid(), checks: {}, log: [{ d: T0, x: '+ ' + stName(v.stage) }] }, v);
      O.unshift(o); saveAll(); ctx.go('o/' + o.id);
    };
    return;
  }

  /* ---------- 单张订单 ---------- */
  if (mode === 'detail') {
    const o = O.find(x => x.id === sub.slice(2));
    if (!o) { ctx.go(''); return; }
    const i = stageIdx(o.stage), st = STAGES[i];
    const s = status(o, T0);
    const list = st.nodes.map(nid => {
      const n = nodes[nid];
      if (!n) return '';
      return `<div class="o-node"><div class="row"><b>${tm(n.name, { nosay: true })}</b><a class="o-small" href="#/03/${nid}">${esc(T('open03'))}</a></div>
        ${(n.todo || []).map((x, k) => `<label class="o-todo"><input type="checkbox" data-c="${nid}:${k}" ${o.checks?.[`${nid}:${k}`] ? 'checked' : ''}><span>${tm(x)}</span></label>`).join('')}</div>`;
    }).join('') || `<p class="muted">${esc(T('noList'))}</p>`;
    const fld = (k, type = 'text') => `<label>${esc(T(k))}<input type="${type}" data-f="${k}" value="${esc(o[k] ?? '')}" ${type === 'number' ? 'inputmode="decimal" step="any"' : ''}></label>`;
    el.innerHTML = `<div class="o-app">${tabs}
      <div class="o-detail">
        <section class="card o-head o-${s}">
          <div class="row"><h2>${esc(o.style)}</h2><span class="muted">${esc(o.client)}</span>${o.closed ? `<span class="o-pill">${esc(T('closed'))}</span>` : ''}</div>
          <div class="o-steps">${STAGES.map((x, k) => `<span class="${k < i ? 'past' : k === i ? 'cur' : ''}">${esc(t(x))}</span>`).join('')}</div>
          ${why(o) ? `<p class="o-why">${esc(why(o))}</p>` : ''}
          <div class="row">${i > 0 ? `<button class="chip" data-move="-1">${esc(T('prev'))}</button>` : ''}${i < STAGES.length - 1 ? `<button class="chip on" data-move="1">${esc(T('next'))}</button>` : ''}
            ${i === STAGES.length - 1 ? `<button class="chip ${o.closed ? '' : 'on'}" data-close>${esc(T(o.closed ? 'reopen' : 'close'))}</button>` : ''}</div>
          <div class="o-form o-grid">${fld('style')}${fld('client')}${fld('qty', 'number')}${fld('price', 'number')}${fld('etd', 'date')}${fld('nextWhat')}${fld('nextDue', 'date')}</div>
        </section>
        <section class="card o-list"><h4>${esc(T('checklist'))} · ${esc(t(st))}</h4>${list}</section>
        <section class="card o-log"><h4>${esc(T('log'))}</h4><input class="o-logq" placeholder="${esc(T('logAdd'))}">
          <ul>${(o.log || []).slice().reverse().map(x => `<li><span class="muted">${esc(x.d)}</span> ${esc(x.x)}</li>`).join('')}</ul>
          <button class="chip o-del" data-del>${esc(T('del'))}</button></section>
      </div></div>`;
    const root = el.firstElementChild;
    const again = () => render(el, ctx);
    root.addEventListener('change', e => {
      const k = e.target.dataset.f, c = e.target.dataset.c;
      if (k) { o[k] = e.target.type === 'number' ? +e.target.value : e.target.value; saveAll(); if (k === 'nextDue' || k === 'etd') again(); }
      if (c) { o.checks ||= {}; if (e.target.checked) o.checks[c] = 1; else delete o.checks[c]; saveAll(); }
    });
    root.querySelector('.o-logq').addEventListener('keydown', e => {
      if (e.key !== 'Enter' || !e.target.value.trim()) return;
      (o.log ||= []).push({ d: T0, x: e.target.value.trim() }); saveAll(); again();
    });
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-move],[data-close],[data-del]');
      if (!b) return;
      if (b.dataset.move) {
        const j = Math.max(0, Math.min(STAGES.length - 1, i + +b.dataset.move));
        (o.log ||= []).push({ d: T0, x: T('moved', { a: stName(o.stage), b: t(STAGES[j]) }) });
        o.stage = STAGES[j].id; o.nextDue = ''; o.nextWhat = ''; saveAll(); again();
      } else if (b.hasAttribute('data-close')) {
        o.closed = !o.closed; (o.log ||= []).push({ d: T0, x: T(o.closed ? 'close' : 'reopen') }); saveAll(); again();
      } else if (b.hasAttribute('data-del')) {
        if (b.dataset.armed) { O.splice(O.indexOf(o), 1); saveAll(); ctx.go(''); }
        else { b.dataset.armed = 1; b.textContent = T('delAsk'); }
      }
    });
    return;
  }

  /* ---------- 看板 ---------- */
  const showClosed = store.get('13-showClosed', false);
  const sm = summary(O, T0);
  const acts = actionList(O, T0);
  const card = o => {
    const s = status(o, T0), p = progress(o, nodes), d = daysLeft(o.etd, T0);
    return `<a class="card o-card o-${s}" href="#/13/o/${o.id}">
      <b>${esc(o.style)}</b><span class="muted">${esc(o.client)} · ${(+o.qty || 0).toLocaleString()} pcs</span>
      ${o.nextWhat ? `<span class="o-next">${esc(o.nextWhat)}${o.nextDue ? ` · ${esc(o.nextDue.slice(5))}` : ''}</span>` : ''}
      <span class="row o-meta">${p.total ? `<span class="o-bar"><i style="width:${p.done / p.total * 100}%"></i></span><small>${p.done}/${p.total}</small>` : ''}${Number.isFinite(d) && !o.closed ? `<small class="o-etd">ETD ${d >= 0 ? d + 'd' : '−' + -d + 'd'}</small>` : ''}</span></a>`;
  };
  if (!O.length) {
    el.innerHTML = `<div class="o-app">${tabs}<section class="card o-empty"><p>${esc(T('empty'))}</p><button class="chip on" data-demo>${esc(T('demo'))}</button></section></div>`;
    el.firstElementChild.querySelector('[data-demo]').onclick = () => {
      O.push({ id: uid(), style: 'KN-2401 ポンチ素材カットソー', client: 'Demo Apparel Co.（示例）', qty: 1200, price: 6.8, etd: addDays(T0, 5), stage: 'produce', nextWhat: '缝制完成 80%', nextDue: addDays(T0, -1), checks: {}, log: [{ d: T0, x: '示例单' }] },
        { id: uid(), style: 'WV-0918 リネンシャツ', client: 'Sample Trading（示例）', qty: 600, price: 11.5, etd: addDays(T0, 45), stage: 'sample', nextWhat: '修改样寄出', nextDue: addDays(T0, 2), checks: { 'sampling:0': 1 }, log: [{ d: T0, x: '示例单' }] });
      saveAll(); render(el, ctx);
    };
    return;
  }
  const visible = O.filter(o => showClosed || !o.closed);
  el.innerHTML = `<div class="o-app">${tabs}
    <div class="o-stats"><div><b>${sm.open}</b><small>${esc(T('open'))}</small></div><div class="${sm.late ? 'bad' : ''}"><b>${sm.late}</b><small>${esc(T('late'))}</small></div>
      <div><b>${sm.pcs.toLocaleString()}</b><small>${esc(T('pcs'))}</small></div><div><b>$${Math.round(sm.usd).toLocaleString()}</b><small>${esc(T('value'))}</small></div></div>
    <section class="card o-needs"><h4>${esc(T('needs'))} <span class="muted">${acts.length || ''}</span></h4>
      ${acts.length ? acts.map(x => `<a class="o-act o-${x.st}" href="#/13/o/${x.o.id}"><b>${esc(x.o.style)}</b><span>${esc(stName(x.o.stage))}</span><span>${esc(why(x.o))}</span></a>`).join('') : `<p class="ok">${esc(T('allClear'))}</p>`}</section>
    <label class="o-small o-sc"><input type="checkbox" data-sc ${showClosed ? 'checked' : ''}> ${esc(T('showClosed'))}</label>
    <div class="o-board">${STAGES.map(s => {
      const cs = visible.filter(o => o.stage === s.id);
      return `<section class="o-col"><h4>${esc(t(s))} <span class="muted">${cs.length || ''}</span></h4>${cs.map(card).join('')}</section>`;
    }).join('')}</div>
    ${selfTest().length ? `<p class="warnline">${esc(T('selftest'))}${esc(JSON.stringify(selfTest()))}</p>` : ''}</div>`;
  el.firstElementChild.querySelector('[data-sc]').onchange = e => { store.set('13-showClosed', e.target.checked); render(el, ctx); };
}
export default { render };
