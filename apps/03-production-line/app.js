// 03 流水线地图：总图（三段、可点）/ 节点详情（清单可打勾）/ 按现象倒查
const PARTS = ['part1', 'part2'];
const STAGES = [
  ['pre', { zh: '接单 · 打样 · 备料', en: 'Order · Sample · Materials', ja: '受注・サンプル・資材' }],
  ['make', { zh: '车间生产', en: 'Production floor', ja: '生産' }],
  ['post', { zh: '检验 · 包装 · 出货 · 回款', en: 'QC · Pack · Ship · Payment', ja: '検査・梱包・出荷・入金' }],
];
const LV = { critical: { zh: '致命', en: 'Critical', ja: '致命' }, major: { zh: '严重', en: 'Major', ja: '重' }, minor: { zh: '轻微', en: 'Minor', ja: '軽' } };
const L = {
  map: { zh: '总图', en: 'Map', ja: '全体図' }, lookup: { zh: '按现象倒查', en: 'Trace a problem', ja: '不良から逆引き' },
  mapHelp: { zh: '点一个工序看：我要做什么（能打勾）、要什么单据、常出什么问题、对日客户在意什么。\n打勾存在这台设备上，点「清空打勾」开始下一张单。', en: 'Click a step for the checklist, documents, typical problems and Japanese buyer expectations.', ja: '工程をクリックすると、やること・書類・よくある不良・日本の顧客の要求が見られます。' },
  lookupHelp: { zh: '输入客户或 QC 说的现象（中英日都行），找出是哪一步出的问题、怎么补救、下次怎么防。', en: 'Type the symptom (any language) to find which step causes it.', ja: '症状を入力（中英日OK）すると、どの工程の問題か分かります。' },
  find: { zh: '例：色差 / skipped stitch / 目飛び', en: 'e.g. shade variation, skipped stitch', ja: '例：色ブレ・目飛び' },
  hits: { zh: '{n} 个可能原因', en: '{n} possible causes', ja: '{n}件の原因候補' }, none: { zh: '没找到，换个说法试试', en: 'No match — try other words', ja: '該当なし' },
  progress: { zh: '已打勾 {a} / {b}', en: '{a} / {b} checked', ja: '{a} / {b} 完了' }, clear: { zh: '清空打勾', en: 'Clear checks', ja: 'チェックをリセット' },
  who: { zh: '谁负责', en: 'Owner', ja: '担当' }, time: { zh: '一般多久', en: 'Typical time', ja: '目安時間' },
  input: { zh: '开始前要拿到', en: 'Before you start', ja: '開始前に必要なもの' }, todo: { zh: '我要做的事', en: 'What to do', ja: 'やること' }, output: { zh: '交出去的东西', en: 'Hand over', ja: '引き渡すもの' },
  docs: { zh: '单据', en: 'Documents', ja: '書類' }, problems: { zh: '常见问题', en: 'Common problems', ja: 'よくある不良' },
  symptom: { zh: '现象', en: 'Symptom', ja: '症状' }, cause: { zh: '原因', en: 'Cause', ja: '原因' }, fix: { zh: '补救', en: 'Fix', ja: '対処' }, prevent: { zh: '下次怎么防', en: 'Prevent', ja: '再発防止' },
  kpi: { zh: '看哪些数字', en: 'KPIs', ja: '管理指標' }, japan: { zh: '日本客户在意', en: 'Japanese buyers care about', ja: '日本の顧客が重視する点' },
  terms: { zh: '术语', en: 'Terms', ja: '用語' }, where: { zh: '用在哪', en: 'Where', ja: '使う場面' }, when: { zh: '什么时候', en: 'When', ja: 'タイミング' },
  talk: { zh: '会这样说到它', en: 'How it comes up', ja: '会話例' }, prev: { zh: '← 上一步', en: '← Previous', ja: '← 前へ' }, next: { zh: '下一步 →', en: 'Next →', ja: '次へ →' },
  sources: { zh: '出处', en: 'Sources', ja: '出典' }, unverified: { zh: '这些还没核实到可靠出处：', en: 'Not yet verified: ', ja: '未確認：' }, checked: { zh: '核对日期', en: 'Checked', ja: '確認日' },
  back: { zh: '← 返回总图', en: '← Back to map', ja: '← 全体図へ' }, step: { zh: '第 {n} 步', en: 'Step {n}', ja: '工程 {n}' },
  empty: { zh: '流水线数据还在写，稍后刷新', en: 'Data is still being written', ja: 'データ作成中' },
  who_buyer: { zh: '客户', en: 'Buyer', ja: 'バイヤー' }, who_factory: { zh: '工厂', en: 'Factory', ja: '工場' }, who_supplier: { zh: '供应商', en: 'Supplier', ja: '仕入先' },
  nProb: { zh: '{n} 个常见问题', en: '{n} problems', ja: '不良 {n}件' },
};

let DATA = null;
async function load() {
  if (DATA) return DATA;
  const parts = await Promise.all(PARTS.map(p => fetch(`data/03/${p}.json`).then(r => (r.ok ? r.json() : [])).catch(() => [])));
  DATA = parts.flat().filter(x => x && x.id).sort((a, b) => a.order - b.order);
  return DATA;
}
function ensureCss() {
  if (document.getElementById('css-03')) return;
  const l = document.createElement('link');
  l.id = 'css-03'; l.rel = 'stylesheet'; l.href = 'apps/03-production-line/app.css';
  document.head.appendChild(l);
}

export default {
  async render(el, ctx) {
    const { t, tm, say, esc, store } = ctx;
    ensureCss();
    const T = (k, o) => { let s = t(L[k]); for (const [a, b] of Object.entries(o || {})) s = s.replace('{' + a + '}', b); return s; };
    const data = await load();
    if (!data.length) { el.innerHTML = `<div class="card" style="padding:20px">${esc(T('empty'))}</div>`; return; }
    const byId = Object.fromEntries(data.map(d => [d.id, d]));
    const sub = ctx.sub || '';
    const mode = sub === 'lookup' ? 'lookup' : byId[sub] ? 'node' : 'map';
    const checks = store.get('03-checks', {});
    const doneOf = d => (d.todo || []).filter((_, i) => checks[d.id + ':' + i]).length;
    const tabs = `<div class="p-tabs">${['map', 'lookup'].map(m => `<a class="chip ${mode === m || (mode === 'node' && m === 'map') ? 'on' : ''}" href="#/03${m === 'map' ? '' : '/lookup'}">${esc(T(m))}</a>`).join('')}</div>`;
    const lvTag = l => `<span class="p-lv p-${l}">${esc(t(LV[l] || LV.minor))}</span>`;

    /* ---------- 总图 ---------- */
    if (mode === 'map') {
      ctx.setHelp(T('mapHelp'));
      const all = data.reduce((s, d) => s + (d.todo || []).length, 0), done = data.reduce((s, d) => s + doneOf(d), 0);
      el.innerHTML = `${tabs}
        <div class="row p-prog"><span class="muted">${esc(T('progress', { a: done, b: all }))}</span><div class="p-bar"><i style="width:${all ? (done / all) * 100 : 0}%"></i></div>
          ${done ? `<button class="chip" data-clear>${esc(T('clear'))}</button>` : ''}</div>
        ${STAGES.map(([sg, nm]) => {
          const nodes = data.filter(d => d.stage === sg);
          if (!nodes.length) return '';
          return `<section class="p-stage"><h3 class="p-sh"><span class="p-dot p-${sg}"></span>${esc(t(nm))}</h3>
            <div class="p-flow">${nodes.map((d, i) => {
              const dn = doneOf(d), tot = (d.todo || []).length;
              return `${i ? '<span class="p-arrow">→</span>' : ''}<a class="card p-node p-${d.stage} ${dn && dn === tot ? 'done' : ''}" href="#/03/${d.id}">
                <span class="p-n">${d.order}</span><b>${esc(t(d.name))}</b><span class="p-ja">${esc(d.name.ja || '')}</span>
                <span class="p-meta">${esc(T('nProb', { n: (d.problems || []).length }))}${tot ? ` · ${dn}/${tot}` : ''}</span></a>`;
            }).join('')}</div></section>`;
        }).join('')}`;
      el.querySelector('[data-clear]')?.addEventListener('click', () => { store.set('03-checks', {}); ctx.go(''); location.reload(); });
      return;
    }

    /* ---------- 按现象倒查 ---------- */
    if (mode === 'lookup') {
      ctx.setHelp(T('lookupHelp'));
      const rows = data.flatMap(d => (d.problems || []).map(p => ({ d, p, hay: [...Object.values(p.symptom || {}), ...Object.values(p.cause || {}), ...(p.keys || [])].join(' ').toLowerCase() })));
      const common = [...new Set(rows.flatMap(r => (r.p.keys || []).slice(0, 1)))].slice(0, 18);
      const q0 = store.get('03-q', '');
      el.innerHTML = `${tabs}<input class="p-q" type="search" placeholder="${esc(T('find'))}" value="${esc(q0)}">
        <div class="row p-common">${common.map(k => `<button class="chip" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div>
        <div class="muted p-hits"></div><div class="p-res"></div>`;
      const draw = q => {
        store.set('03-q', q);
        const ws = q.toLowerCase().split(/\s+/).filter(Boolean);
        const hit = ws.length ? rows.filter(r => ws.every(w => r.hay.includes(w))) : [];
        const order = { critical: 0, major: 1, minor: 2 };
        hit.sort((a, b) => (order[a.p.level] ?? 3) - (order[b.p.level] ?? 3) || a.d.order - b.d.order);
        el.querySelector('.p-hits').textContent = ws.length ? (hit.length ? T('hits', { n: hit.length }) : T('none')) : '';
        el.querySelector('.p-res').innerHTML = hit.map(({ d, p }) => `<div class="card p-pcard">
          <div class="row">${lvTag(p.level)}<a href="#/03/${d.id}" class="p-from">${esc(T('step', { n: d.order }))} · ${esc(t(d.name))}</a></div>
          <h4>${tm(p.symptom)}</h4>
          <dl><dt>${esc(T('cause'))}</dt><dd>${tm(p.cause)}</dd><dt>${esc(T('fix'))}</dt><dd>${tm(p.fix)}</dd><dt>${esc(T('prevent'))}</dt><dd>${tm(p.prevent)}</dd></dl></div>`).join('');
      };
      const inp = el.querySelector('.p-q');
      inp.addEventListener('input', () => draw(inp.value));
      el.querySelector('.p-common').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; inp.value = b.dataset.k; draw(inp.value); });
      draw(q0);
      return;
    }

    /* ---------- 节点详情 ---------- */
    const d = byId[sub];
    ctx.setHelp(T('mapHelp'));
    const i = data.indexOf(d), prev = data[i - 1], next = data[i + 1];
    const sec = (k, body, cls = '') => (body ? `<section class="card p-sec ${cls}"><h4>${esc(T(k))}</h4>${body}</section>` : '');
    const ul = arr => (arr?.length ? `<ul>${arr.map(x => `<li>${tm(x)}</li>`).join('')}</ul>` : '');
    const todo = (d.todo || []).map((x, k) => `<label class="p-todo"><input type="checkbox" data-c="${d.id}:${k}" ${checks[d.id + ':' + k] ? 'checked' : ''}><span>${tm(x)}</span></label>`).join('');
    const probs = (d.problems || []).map(p => `<div class="p-prob">
        <div class="row">${lvTag(p.level)}<b>${tm(p.symptom)}</b></div>
        <dl><dt>${esc(T('cause'))}</dt><dd>${tm(p.cause)}</dd><dt>${esc(T('fix'))}</dt><dd>${tm(p.fix)}</dd><dt>${esc(T('prevent'))}</dt><dd>${tm(p.prevent)}</dd></dl></div>`).join('');
    const terms = (d.terms || []).length ? `<table class="p-terms"><tbody>${d.terms.map(x => `<tr>
        <td><b>${esc(x.zh)}</b></td>
        <td>${esc(x.en)}${say('en', x.en)}</td>
        <td>${esc(x.ja)}${say('ja', x.ja)}<div class="muted">${esc(x.kana || '')}</div></td>
        <td class="muted">${tm(x.where, { nosay: true })}<br>${tm(x.when, { nosay: true })}</td></tr>`).join('')}</tbody></table>` : '';
    const talk = (d.talk || []).map(x => `<div class="p-talk"><div class="muted p-scene">${esc(t(x.scene))} · ${esc(T('who_' + (x.who || 'buyer')))}</div>
        <div class="p-line"><b>EN</b>${esc(x.en || '')}${say('en', x.en)}</div>
        <div class="p-line"><b>日</b>${esc(x.ja || '')}${say('ja', x.ja)}</div>
        <div class="p-line muted"><b>中</b>${esc(x.zh || '')}</div></div>`).join('');
    el.innerHTML = `${tabs}<a class="p-back" href="#/03">${esc(T('back'))}</a>
      <div class="card p-head p-${d.stage}">
        <div class="muted">${esc(T('step', { n: d.order }))}</div>
        <h2>${esc(d.name.zh || '')} <small class="muted">${esc(d.read?.zh || '')}</small></h2>
        <div class="p-line"><b>EN</b>${esc(d.name.en || '')}${say('en', d.name.en)}</div>
        <div class="p-line"><b>日</b>${esc(d.name.ja || '')} <span class="muted">${esc(d.read?.ja || '')}</span>${say('ja', d.name.ja)}</div>
        <p>${tm(d.one)}</p>
        <div class="row p-facts"><span><b>${esc(T('who'))}</b> ${tm(d.who, { nosay: true })}</span><span><b>${esc(T('time'))}</b> ${tm(d.time, { nosay: true })}</span></div>
      </div>
      <div class="p-cols">
        ${sec('todo', `<div class="p-io"><div class="muted">${esc(T('input'))}</div>${ul(d.input)}</div>${todo}<div class="p-io"><div class="muted">${esc(T('output'))}</div>${ul(d.output)}</div>`, 'p-star')}
        ${sec('japan', `<p>${tm(d.japan)}</p>`, 'p-jp')}
        ${sec('problems', probs)}
        ${sec('docs', (d.docs || []).length ? `<ul>${d.docs.map(x => `<li><b>${tm(x.name)}</b>${x.note ? ` <span class="muted">— ${tm(x.note)}</span>` : ''}</li>`).join('')}</ul>` : '')}
        ${sec('kpi', (d.kpi || []).length ? `<table class="p-kpi"><tbody>${d.kpi.map(x => `<tr><th>${tm(x.name)}</th><td>${tm(x.target)}</td></tr>`).join('')}</tbody></table>` : '')}
        ${sec('terms', terms)}
        ${sec('talk', talk)}
        ${sec('sources', `<ul class="p-src">${(d.sources || []).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a></li>`).join('')}</ul>` +
          (d.unverified?.length ? `<p class="warnline">${esc(T('unverified'))}${d.unverified.map(k => esc(L[k] ? T(k) : k)).join('、')}</p>` : '') + `<p class="muted">${esc(T('checked'))} ${esc(d.checked || '')}</p>`)}
      </div>
      <div class="row p-nav">${prev ? `<a class="chip" href="#/03/${prev.id}">${esc(T('prev'))} ${esc(t(prev.name))}</a>` : ''}<span style="flex:1"></span>${next ? `<a class="chip on" href="#/03/${next.id}">${esc(t(next.name))} ${esc(T('next'))}</a>` : ''}</div>`;
    el.querySelectorAll('input[data-c]').forEach(cb => cb.addEventListener('change', () => {
      const c = store.get('03-checks', {}); if (cb.checked) c[cb.dataset.c] = 1; else delete c[cb.dataset.c]; store.set('03-checks', c);
    }));
    window.scrollTo(0, 0);
  },
};
