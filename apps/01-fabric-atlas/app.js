// 01 面料图鉴：图鉴（筛选 + 详情）/ 对比 / 燃烧法测验
const PARTS = ['plant', 'animal', 'regenerated', 'synthetic', 'structure'];
const GROUPS = {
  plant: { zh: '植物', en: 'Plant', ja: '植物' }, animal: { zh: '动物', en: 'Animal', ja: '動物' },
  regenerated: { zh: '再生', en: 'Regenerated', ja: '再生' }, synthetic: { zh: '合成', en: 'Synthetic', ja: '合成' },
  blend: { zh: '混纺', en: 'Blend', ja: '混紡' }, woven: { zh: '梭织', en: 'Woven', ja: '織物' },
  knit: { zh: '针织', en: 'Knit', ja: 'ニット' }, nonwoven: { zh: '无纺', en: 'Nonwoven', ja: '不織布' },
};
const AXES = [
  ['breath', { zh: '透气', en: 'Breathable', ja: '通気' }], ['moisture', { zh: '吸湿', en: 'Absorbent', ja: '吸湿' }],
  ['warmth', { zh: '保暖', en: 'Warm', ja: '保温' }], ['stretch', { zh: '弹性', en: 'Stretch', ja: '伸縮' }],
  ['wrinkle', { zh: '抗皱', en: 'Anti-wrinkle', ja: '防シワ' }], ['pilling', { zh: '抗起球', en: 'Anti-pill', ja: '抗ピル' }],
  ['durable', { zh: '耐用', en: 'Durable', ja: '耐久' }], ['shrink', { zh: '不缩', en: 'Stable', ja: '寸法安定' }],
  ['price', { zh: '价格', en: 'Price', ja: '価格' }],
];
const NEEDS = [
  ['cool', { zh: '凉快透气', en: 'Cool & airy', ja: '涼しい' }, s => s.breath >= 4],
  ['nowrinkle', { zh: '不容易皱', en: 'Wrinkle-free', ja: 'シワになりにくい' }, s => s.wrinkle >= 4],
  ['stretch', { zh: '有弹性', en: 'Stretchy', ja: '伸びる' }, s => s.stretch >= 4],
  ['warm', { zh: '保暖', en: 'Warm', ja: '暖かい' }, s => s.warmth >= 4],
  ['cheap', { zh: '便宜', en: 'Low cost', ja: '安い' }, s => s.price <= 2],
  ['stable', { zh: '不缩水', en: "Doesn't shrink", ja: '縮みにくい' }, s => s.shrink >= 4],
  ['nopill', { zh: '不起球', en: 'Pill-resistant', ja: '毛玉になりにくい' }, s => s.pilling >= 4],
];
const L = {
  atlas: { zh: '图鉴', en: 'Atlas', ja: '図鑑' }, compare: { zh: '对比', en: 'Compare', ja: '比較' }, quiz: { zh: '燃烧法测验', en: 'Burn-test quiz', ja: '燃焼テスト' },
  all: { zh: '全部', en: 'All', ja: 'すべて' }, fibers: { zh: '纤维', en: 'Fibers', ja: '繊維' }, structs: { zh: '组织', en: 'Structures', ja: '組織' },
  need: { zh: '我要', en: 'I need', ja: '条件' }, find: { zh: '搜名字 / 别名 / 日文…', en: 'Search name, alias…', ja: '名前・別名で検索…' },
  none: { zh: '没有符合条件的，少选一个条件试试', en: 'Nothing matches — remove a filter', ja: '該当なし。条件を減らしてください' },
  back: { zh: '← 返回图鉴', en: '← Back', ja: '← 図鑑へ戻る' },
  source: { zh: '取自哪里', en: 'Where it comes from', ja: '原料と製法' },
  producers: { zh: '主要产地', en: 'Main producers', ja: '主な産地' },
  identify: { zh: '怎么辨别', en: 'How to identify', ja: '見分け方' },
  hand: { zh: '手感', en: 'Hand feel', ja: '風合い' }, look: { zh: '外观', en: 'Look', ja: '外観' }, other: { zh: '其它方法', en: 'Other tests', ja: 'その他' },
  burn: { zh: '燃烧法', en: 'Burn test', ja: '燃焼試験' }, near: { zh: '靠近火', en: 'Near flame', ja: '炎に近づける' }, flame: { zh: '燃烧中', en: 'In flame', ja: '燃焼中' }, smell: { zh: '气味', en: 'Smell', ja: 'におい' }, ash: { zh: '灰烬', en: 'Ash', ja: '灰' },
  props: { zh: '特性', en: 'Properties', ja: '特性' }, pros: { zh: '优点', en: 'Pros', ja: '長所' }, cons: { zh: '缺点', en: 'Cons', ja: '短所' },
  factory: { zh: '工厂里要注意', en: 'On the factory floor', ja: '工場での注意点' },
  care: { zh: '洗护', en: 'Care', ja: 'お手入れ' }, uses: { zh: '常做什么', en: 'Typical uses', ja: '主な用途' },
  trade: { zh: '进出口', en: 'Import / export', ja: '輸出入' }, exporters: { zh: '主要出口国', en: 'Top exporters', ja: '主な輸出国' }, importers: { zh: '需求在哪', en: 'Where demand is', ja: '需要のある地域' },
  how: { zh: '怎么进出口', en: 'How to trade it', ja: '取引の注意点' }, japan: { zh: '日本客户', en: 'Japanese buyers', ja: '日本の顧客' },
  hs: { zh: 'HS 编码', en: 'HS code', ja: 'HSコード' }, label: { zh: '日本标签写法', en: 'Japan label term', ja: '品質表示' },
  talk: { zh: '会这样说到它', en: 'How it comes up', ja: '会話例' }, pair: { zh: '常一起看', en: 'Often paired with', ja: '関連' },
  sources: { zh: '出处', en: 'Sources', ja: '出典' }, unverified: { zh: '这些还没核实到可靠出处：', en: 'Not yet verified: ', ja: '未確認：' },
  checked: { zh: '核对日期', en: 'Checked', ja: '確認日' }, weave: { zh: '组织', en: 'Construction', ja: '組織' }, gsm: { zh: '常见克重', en: 'Typical GSM', ja: '目付' }, fiberOf: { zh: '常用纤维', en: 'Usual fibers', ja: '主な繊維' },
  pick: { zh: '选 2–3 种对比', en: 'Pick 2–3 to compare', ja: '2〜3種類を選んで比較' }, add: { zh: '+ 加一种', en: '+ Add', ja: '+ 追加' },
  qPrompt: { zh: '剪一小条布去烧，看到这样：', en: 'You burn a snippet and see:', ja: '布片を燃やすと：' },
  qWhich: { zh: '这是哪一大类纤维？', en: 'Which fiber family?', ja: 'どの系統の繊維？' }, qWas: { zh: '这次烧的是：', en: 'This one was:', ja: '今回の繊維：' }, qNext: { zh: '下一题 →', en: 'Next →', ja: '次へ →' },
  qRight: { zh: '对了', en: 'Correct', ja: '正解' }, qWrong: { zh: '不对，是', en: 'No — it is', ja: '不正解。正解は' },
  qScore: { zh: '答对 {a} / {b}', en: '{a} / {b} correct', ja: '{a} / {b} 正解' },
  quizHelp: { zh: '燃烧法是工厂里最快的辨别办法：剪一小条布，用镊子夹着慢慢靠近火。\n纤维素（棉麻粘胶）烧纸味、灰软；蛋白质（毛丝）烧头发味、灰脆成团；合成纤维熔成硬珠。\n混纺会两种表现都有，最后要靠成分检测。', en: 'Burn test is the fastest floor check. Cellulose smells like paper; protein like hair; synthetics melt into hard beads.', ja: '燃焼試験は現場で一番早い見分け方。セルロースは紙、タンパク質は髪の毛のにおい、合成繊維は硬い玉に。' },
  atlasHelp: { zh: '点卡片看详情：产地、辨别、特性、工厂注意、进出口、日本标签、场景对话。\n「我要」可以多选，按特性筛。英文日文旁边的 🔊 可以听。', en: 'Click a card for details. "I need" filters by properties. 🔊 plays audio.', ja: 'カードをクリックで詳細。「条件」で特性から絞り込み。🔊で読み上げ。' },
  compareHelp: { zh: '雷达图越往外越好（价格那一项越往外越贵）。', en: 'Further out is better (except price: further = pricier).', ja: '外側ほど良い（価格は外側ほど高い）。' },
  loading: { zh: '面料数据加载中…', en: 'Loading…', ja: '読み込み中…' }, empty: { zh: '面料数据还在写，稍后刷新', en: 'Data is still being written', ja: 'データ作成中' },
  who_buyer: { zh: '客户', en: 'Buyer', ja: 'バイヤー' }, who_factory: { zh: '工厂', en: 'Factory', ja: '工場' }, who_supplier: { zh: '面料商', en: 'Mill', ja: '生地屋' },
};
const COLORS = ['#2f6fed', '#d64545', '#1f9d6b'];

let DATA = null;
async function load() {
  if (DATA) return DATA;
  const parts = await Promise.all(PARTS.map(p => fetch(`data/01/${p}.json`).then(r => (r.ok ? r.json() : [])).catch(() => [])));
  DATA = parts.flat().filter(x => x && x.id && x.name);
  return DATA;
}

function ensureCss() {
  if (document.getElementById('css-01')) return;
  const l = document.createElement('link');
  l.id = 'css-01'; l.rel = 'stylesheet'; l.href = 'apps/01-fabric-atlas/app.css';
  document.head.appendChild(l);
}

function radar(items, size = 220) {
  const c = size / 2, R = size / 2 - 34, n = AXES.length;
  const pt = (i, v) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [c + Math.cos(a) * R * v / 5, c + Math.sin(a) * R * v / 5]; };
  let s = `<svg class="radar" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img">`;
  for (const lv of [1, 2, 3, 4, 5]) s += `<polygon points="${AXES.map((_, i) => pt(i, lv).join(',')).join(' ')}" class="rg"/>`;
  AXES.forEach(([, name], i) => {
    const [x, y] = pt(i, 5.9);
    s += `<line x1="${c}" y1="${c}" x2="${pt(i, 5)[0]}" y2="${pt(i, 5)[1]}" class="rg"/><text x="${x}" y="${y}" class="rl">${name.__t}</text>`;
  });
  items.forEach((it, k) => {
    const sc = it.score || {};
    s += `<polygon points="${AXES.map(([key], i) => pt(i, sc[key] || 0).join(',')).join(' ')}" fill="${COLORS[k]}" fill-opacity=".16" stroke="${COLORS[k]}" stroke-width="2"/>`;
  });
  return s + '</svg>';
}

export default {
  async render(el, ctx) {
    const { t, tm, ui, say, esc, store } = ctx;
    ensureCss();
    // 雷达轴的显示名按当前语言
    AXES.forEach(a => (a[1].__t = esc(t(a[1]))));
    const T = k => t(L[k]);
    el.innerHTML = `<div class="muted">${esc(T('loading'))}</div>`;
    const data = await load();
    if (!data.length) { el.innerHTML = `<div class="card" style="padding:20px">${esc(T('empty'))}</div>`; return; }
    const byId = Object.fromEntries(data.map(d => [d.id, d]));
    const sub = ctx.sub || '';
    const mode = sub === 'compare' || sub.startsWith('compare/') ? 'compare' : sub === 'quiz' ? 'quiz' : sub && byId[sub] ? 'detail' : 'atlas';

    const tabs = `<div class="f-tabs">${['atlas', 'compare', 'quiz'].map(m => `<a class="chip ${mode === m || (mode === 'detail' && m === 'atlas') ? 'on' : ''}" href="#/01${m === 'atlas' ? '' : '/' + m}">${esc(T(m))}</a>`).join('')}</div>`;
    const tagOf = d => `<span class="tag g-${d.group}">${esc(t(GROUPS[d.group] || { zh: d.group }))}</span>`;
    const name3 = d => `${esc(t(d.name))}`;

    /* ---------- 图鉴 ---------- */
    if (mode === 'atlas') {
      ctx.setHelp(T('atlasHelp'));
      const f = store.get('01-filter', { g: 'all', needs: [], q: '' });
      const draw = () => {
        const q = f.q.trim().toLowerCase();
        const list = data.filter(d => {
          if (f.g === 'fiber' && d.kind !== 'fiber') return false;
          if (f.g === 'structure' && d.kind !== 'structure') return false;
          if (!['all', 'fiber', 'structure'].includes(f.g) && d.group !== f.g) return false;
          if (f.needs.some(n => !NEEDS.find(x => x[0] === n)[2](d.score || {}))) return false;
          if (q) {
            const hay = [d.id, ...Object.values(d.name || {}), ...Object.values(d.aka || {}), ...Object.values(d.read || {}), d.jp_label].join(' ').toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });
        el.querySelector('.f-grid').innerHTML = list.length ? list.map(d => `
          <a class="card f-card" href="#/01/${d.id}">
            <div class="row" style="justify-content:space-between">${tagOf(d)}<span class="muted f-jp">${esc(d.name.ja || '')}</span></div>
            <h3>${name3(d)} <span class="muted f-en">${esc(d.name.en || '')}</span></h3>
            <p>${esc(t(d.one))}</p>
            <div class="f-bars">${AXES.slice(0, 8).map(([k, nm]) => `<span title="${esc(t(nm))} ${d.score?.[k] ?? '-'}/5"><i style="height:${(d.score?.[k] || 0) * 20}%"></i></span>`).join('')}</div>
          </a>`).join('') : `<div class="muted">${esc(T('none'))}</div>`;
        el.querySelector('.f-count').textContent = `${list.length} / ${data.length}`;
        store.set('01-filter', f);
      };
      const gchips = [['all', L.all], ['fiber', L.fibers], ...['plant', 'animal', 'regenerated', 'synthetic', 'blend'].map(g => [g, GROUPS[g]]), ['structure', L.structs], ...['woven', 'knit', 'nonwoven'].map(g => [g, GROUPS[g]])]
        .filter(([g]) => ['all', 'fiber', 'structure'].includes(g) || data.some(d => d.group === g));
      el.innerHTML = `${tabs}
        <div class="f-tools">
          <input class="f-q" type="search" placeholder="${esc(T('find'))}" value="${esc(f.q)}">
          <div class="row f-g">${gchips.map(([g, n]) => `<button class="chip ${f.g === g ? 'on' : ''}" data-g="${g}">${esc(t(n))}</button>`).join('')}</div>
          <div class="row f-n"><span class="muted">${esc(T('need'))}</span>${NEEDS.map(([k, n]) => `<button class="chip ${f.needs.includes(k) ? 'on' : ''}" data-n="${k}">${esc(t(n))}</button>`).join('')}<span class="muted f-count"></span></div>
        </div>
        <div class="f-grid"></div>`;
      el.querySelector('.f-q').addEventListener('input', e => { f.q = e.target.value; draw(); });
      el.querySelector('.f-g').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; f.g = b.dataset.g; el.querySelectorAll('.f-g .chip').forEach(x => x.classList.toggle('on', x === b)); draw(); });
      el.querySelector('.f-n').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; const k = b.dataset.n; f.needs = f.needs.includes(k) ? f.needs.filter(x => x !== k) : [...f.needs, k]; b.classList.toggle('on'); draw(); });
      draw();
      return;
    }

    /* ---------- 详情 ---------- */
    if (mode === 'detail') {
      const d = byId[sub];
      ctx.setHelp(T('atlasHelp'));
      const sec = (k, body, cls = '') => body ? `<section class="card f-sec ${cls}"><h4>${esc(T(k))}</h4>${body}</section>` : '';
      const p = T => (T ? `<p>${tm(T)}</p>` : '');
      const li = arr => (arr && arr.length ? `<ul>${arr.map(x => `<li>${tm(x)}</li>`).join('')}</ul>` : '');
      const kv = (k, v) => (v ? `<div class="f-kv"><b>${esc(T(k))}</b><div>${tm(v)}</div></div>` : '');
      const id = d.identify || {};
      const burn = id.burn ? `<table class="f-burn"><tbody>${['near', 'flame', 'smell', 'ash'].filter(k => id.burn[k]).map(k => `<tr><th>${esc(T(k))}</th><td>${tm(id.burn[k])}</td></tr>`).join('')}</tbody></table>` : '';
      const tr = d.trade || {};
      const talk = (d.talk || []).map(x => `<div class="f-talk"><div class="muted f-scene">${esc(t(x.scene))} · ${esc(T('who_' + (x.who || 'buyer')))}</div>
          <div class="f-line"><b>EN</b>${esc(x.en || '')}${say('en', x.en)}</div>
          <div class="f-line"><b>日</b>${esc(x.ja || '')}${say('ja', x.ja)}</div>
          <div class="f-line muted"><b>中</b>${esc(x.zh || '')}</div></div>`).join('');
      el.innerHTML = `${tabs}<a class="f-back" href="#/01">${esc(T('back'))}</a>
        <div class="f-head card">
          <div class="f-names">
            <div class="row">${tagOf(d)}${d.jp_label ? `<span class="chip" title="${esc(T('label'))}">🏷 ${esc(d.jp_label)}</span>` : ''}</div>
            <h2>${esc(d.name.zh || '')} <small class="muted">${esc(d.read?.zh || '')}</small></h2>
            <div class="f-line"><b>EN</b>${esc(d.name.en || '')} <span class="muted">${esc(d.read?.en || '')}</span>${say('en', d.name.en)}</div>
            <div class="f-line"><b>日</b>${esc(d.name.ja || '')} <span class="muted">${esc(d.read?.ja || '')}</span>${say('ja', d.name.ja)}</div>
            ${d.aka ? `<div class="muted f-aka">${tm(d.aka)}</div>` : ''}
            <p class="f-one">${tm(d.one)}</p>
          </div>
          <div class="f-radar">${radar([d])}</div>
        </div>
        <div class="f-cols">
          ${sec('factory', p(d.factory), 'f-star')}
          ${sec('talk', talk)}
          ${sec('source', p(d.source))}
          ${sec('producers', d.producers?.length ? `<ol class="f-prod">${d.producers.map(x => `<li><b>${tm(x.country, { nosay: true })}</b>${x.note ? ` <span class="muted">— ${tm(x.note)}</span>` : ''}</li>`).join('')}</ol>` : '')}
          ${sec('identify', kv('hand', id.hand) + kv('look', id.look) + (burn ? `<div class="f-kv"><b>${esc(T('burn'))}</b>${burn}</div>` : '') + kv('other', id.other))}
          ${sec('props', `<div class="f-pc"><div><h5>${esc(T('pros'))}</h5>${li(d.pros)}</div><div><h5>${esc(T('cons'))}</h5>${li(d.cons)}</div></div>` + kv('care', d.care) + kv('uses', d.uses) + kv('weave', d.weave?.note) + (d.gsm ? `<div class="f-kv"><b>${esc(T('gsm'))}</b><div>${esc(d.gsm)} g/m²</div></div>` : '') + kv('fiberOf', d.fibers))}
          ${sec('trade', kv('exporters', tr.exporters) + kv('importers', tr.importers) + kv('how', tr.how) + kv('japan', tr.japan) + (d.hs ? `<div class="f-kv"><b>${esc(T('hs'))}</b><div><code>${esc(d.hs.code)}</code> ${tm(d.hs.note)}</div></div>` : ''))}
          ${sec('pair', (d.pair || []).filter(x => byId[x]).map(x => `<a class="chip" href="#/01/${x}">${esc(t(byId[x].name))}</a>`).join(' '))}
          ${sec('sources', `<ul class="f-src">${(d.sources || []).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title || s.url)}</a></li>`).join('')}</ul>` +
            (d.unverified?.length ? `<p class="warnline">${esc(T('unverified'))}${d.unverified.map(k => esc(T(k) || k)).join('、')}</p>` : '') +
            `<p class="muted">${esc(T('checked'))} ${esc(d.checked || '')}</p>`)}
        </div>`;
      el.scrollIntoView?.({ block: 'start' });
      return;
    }

    /* ---------- 对比 ---------- */
    if (mode === 'compare') {
      ctx.setHelp(T('compareHelp'));
      let ids = (sub.split('/')[1] || store.get('01-compare', 'cotton,polyester,linen')).split(',').filter(x => byId[x]).slice(0, 3);
      if (ids.length < 2) ids = data.slice(0, 2).map(d => d.id);
      const opts = sel => data.map(d => `<option value="${d.id}" ${d.id === sel ? 'selected' : ''}>${esc(t(d.name))} · ${esc(t(GROUPS[d.group] || {}))}</option>`).join('');
      const rows = [
        ['one', d => tm(d.one)], ['hand', d => tm(d.identify?.hand)], ['factory', d => tm(d.factory)],
        ['care', d => tm(d.care)], ['uses', d => tm(d.uses)], ['label', d => esc(d.jp_label || '')],
        ['japan', d => tm(d.trade?.japan)],
      ];
      const items = ids.map(i => byId[i]);
      el.innerHTML = `${tabs}
        <div class="row f-pickers">${ids.map((id, k) => `<select data-k="${k}" style="border-color:${COLORS[k]}">${opts(id)}</select>`).join('')}${ids.length < 3 ? `<button class="chip" data-add>${esc(T('add'))}</button>` : ''}</div>
        <div class="card f-cmp">
          <div class="f-radar">${radar(items, 280)}</div>
          <table class="f-sc"><thead><tr><th></th>${items.map((d, k) => `<th style="color:${COLORS[k]}">${esc(t(d.name))}</th>`).join('')}</tr></thead>
          <tbody>${AXES.map(([key, nm]) => `<tr><th>${esc(t(nm))}</th>${items.map(d => `<td>${'●'.repeat(d.score?.[key] || 0)}<span class="muted">${'○'.repeat(5 - (d.score?.[key] || 0))}</span></td>`).join('')}</tr>`).join('')}</tbody></table>
        </div>
        <div class="card f-cmpt"><table><tbody>${rows.map(([k, fn]) => `<tr><th>${esc(T(k))}</th>${items.map(d => `<td>${fn(d)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      const save = () => { store.set('01-compare', ids.join(',')); ctx.go('compare/' + ids.join(',')); };
      el.querySelectorAll('select[data-k]').forEach(s => s.addEventListener('change', () => { ids[+s.dataset.k] = s.value; save(); }));
      el.querySelector('[data-add]')?.addEventListener('click', () => { ids.push(data.find(d => !ids.includes(d.id)).id); save(); });
      return;
    }

    /* ---------- 燃烧法测验：燃烧只能分出「哪一大类」，所以问大类，答完再揭晓是哪种纤维 ---------- */
    ctx.setHelp(T('quizHelp'));
    const FAM = {
      cellulose: { zh: '纤维素类（棉麻、粘胶）', en: 'Cellulose (cotton, linen, rayon)', ja: 'セルロース系（綿・麻・レーヨン）' },
      protein: { zh: '蛋白质类（毛、丝）', en: 'Protein (wool, silk)', ja: 'タンパク質系（毛・絹）' },
      synthetic: { zh: '合成纤维（涤纶、尼龙等）', en: 'Synthetic (polyester, nylon…)', ja: '合成繊維（ポリエステル等）' },
      acetate: { zh: '醋酯类', en: 'Acetate', ja: 'アセテート系' },
    };
    const famOf = d => {
      if (d.group === 'blend' || d.group === 'plant' && /pinatex|pineapple/.test(d.id) || /soybean|milk|pu-coated|leather|down|aramid|functional/.test(d.id)) return null;
      if (/acetate/.test(d.id)) return 'acetate';
      return { plant: 'cellulose', regenerated: 'cellulose', animal: 'protein', synthetic: 'synthetic' }[d.group] || null;
    };
    const pool = data.filter(d => d.kind === 'fiber' && famOf(d) && d.identify?.burn?.smell && d.identify?.burn?.ash);
    const st = store.get('01-quiz', { a: 0, b: 0 });
    const fams = Object.keys(FAM).filter(f => pool.some(d => famOf(d) === f));
    const next = () => {
      const ans = pool[Math.floor(Math.random() * pool.length)];
      const right = famOf(ans);
      const b = ans.identify.burn;
      el.innerHTML = `${tabs}<div class="card f-quiz">
        <div class="muted">${esc(T('qPrompt'))}</div>
        <table class="f-burn"><tbody>${['near', 'flame', 'smell', 'ash'].filter(k => b[k]).map(k => `<tr><th>${esc(T(k))}</th><td>${tm(b[k])}</td></tr>`).join('')}</tbody></table>
        <h4>${esc(T('qWhich'))}</h4>
        <div class="f-choices">${fams.map(f => `<button class="chip" data-id="${f}">${esc(t(FAM[f]))}</button>`).join('')}</div>
        <div class="f-res"></div>
        <div class="muted f-score">${esc(t(L.qScore).replace('{a}', st.a).replace('{b}', st.b))}</div></div>`;
      el.querySelector('.f-choices').addEventListener('click', e => {
        const btn = e.target.closest('[data-id]');
        if (!btn || el.querySelector('.f-choices').dataset.done) return;
        el.querySelector('.f-choices').dataset.done = 1;
        const ok = btn.dataset.id === right;
        st.b++; if (ok) st.a++; store.set('01-quiz', st);
        el.querySelectorAll('.f-choices [data-id]').forEach(x => x.classList.add(x.dataset.id === right ? 'right' : x === btn ? 'wrong' : 'dim'));
        el.querySelector('.f-res').innerHTML = `<p><b>${ok ? '✓ ' + esc(T('qRight')) : '✗ ' + esc(T('qWrong')) + ' ' + esc(t(FAM[right]))}</b></p>
          <p>${esc(T('qWas'))} <a href="#/01/${ans.id}">${esc(t(ans.name))}</a></p>
          <p class="muted">${tm(ans.identify.other || ans.one)}</p><button class="chip on f-next">${esc(T('qNext'))}</button>`;
        el.querySelector('.f-score').textContent = t(L.qScore).replace('{a}', st.a).replace('{b}', st.b);
        el.querySelector('.f-next').addEventListener('click', next);
      });
    };
    if (fams.length < 2) { el.innerHTML = tabs + `<div class="card" style="padding:20px">${esc(T('empty'))}</div>`; return; }
    next();
  },
};
