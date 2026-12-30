// 09 买家线索：纯计算，不碰页面。日期都是 'YYYY-MM-DD' 字符串，按 UTC 算，避免时区差一天。
export const STATUS = ['new', 'sent', 'replied', 'sample', 'quote', 'won', 'lost'];
export const OPEN = ['new', 'sent', 'replied', 'sample', 'quote'];
export const GAPS = [5, 10, 10];               // 第 1 封后等 5 个工作日、第 2 封后 10 个、第 3 封后再等 10 个就收尾
export const MAX_TOUCH = 3;
export const REVIVE = 180;                     // 搁置半年后再联系
const day = s => Date.parse(s + 'T00:00:00Z');
const iso = n => new Date(n).toISOString().slice(0, 10);
export const addDays = (s, n) => iso(day(s) + n * 864e5);
const num = v => (Number.isFinite(+v) && v !== '' && v != null ? +v : 0);

// 对方多半放假的日子（惯例，不是官方历）：月日区间，含首尾
export const QUIET = {
  jp: [['12-29', '01-04'], ['04-29', '05-05'], ['08-12', '08-16']],
  us: [['12-24', '01-01'], ['07-03', '07-04']],
  uk: [['12-24', '01-01']],
  eu: [['12-24', '01-01'], ['08-01', '08-31']],
};
export function isQuiet(market, s) {
  const md = s.slice(5);
  return (QUIET[market] || []).some(([a, b]) => (a <= b ? md >= a && md <= b : md >= a || md <= b));
}
const weekend = s => [0, 6].includes(new Date(day(s)).getUTCDay());
export const isOff = (market, s) => weekend(s) || isQuiet(market, s);
export function addBiz(s, n, market) {         // 加 n 个工作日，跳过周末和对方长假
  let d = s;
  for (let i = 0; i < n;) { d = addDays(d, 1); if (!isOff(market, d)) i++; }
  return d;
}
export function nextOpen(s, market) { let d = s; while (isOff(market, d)) d = addDays(d, 1); return d; }

const touches = l => (l.touches || []).length;
// 记一次「我发了」：自动进「已联系」并排好下次
export function touch(l, date, ch) {
  if (l.status === 'lost') l = { ...l, status: 'new', past: [...(l.past || []), ...(l.touches || [])], touches: [] };   // 半年后重来 = 新的一轮，从第 1 封数起
  const t = [...(l.touches || []), { d: date, ch }], first = l.status === 'new' || l.status === 'sent';
  return { ...l, touches: t, status: l.status === 'new' ? 'sent' : l.status, peak: peakOf({ ...l, status: l.status === 'new' ? 'sent' : l.status }), next: addBiz(date, first ? GAPS[Math.min(t.length, GAPS.length) - 1] : 5, l.market) };
}
// 最远走到过哪一步：搁置以后漏斗还要算它
export function peakOf(l) {
  const i = l.status === 'lost' ? -1 : STATUS.indexOf(l.status);
  return Math.max(i, num(l.peak));
}
export const stepOf = l => (l && (l.status === 'new' || l.status === 'sent') ? Math.min(MAX_TOUCH, touches(l) + 1) : 0);

// 核实：vet.json 里适用这个市场的
export function vetState(l, vet) {
  const mine = vet.filter(v => v.markets.includes(l.market)), c = l.vet || {};
  return { n: mine.length, ok: mine.filter(v => c[v.id] === 'ok').length, bad: mine.some(v => v.weight === 3 && c[v.id] === 'bad'), todo3: mine.filter(v => v.weight === 3 && !c[v.id]).length };
}
// 值不值得先追：类型合适 40 + 数量接得住 20 + 有具体理由 15 + 知道找谁 15 + 有联系方式 10
export function score(l, types, moq) {
  const ty = types.find(x => x.id === l.type), q = num(l.qty), m = num(moq);
  let s = ty ? ty.fit / 5 * 40 : 0;
  s += !q ? 8 : q >= m ? 20 : q >= m / 2 ? 10 : 0;
  if ((l.hook || '').trim()) s += 15;
  if ((l.person || '').trim()) s += 15;
  if ((l.contact || '').trim()) s += 10;
  return Math.round(s);
}
// 要我处理。拒绝过的永远不出现；对方放假 / 周末不催着发信；处理完自己消失
export function actions(list, vet, today) {
  const out = [];
  for (const l of list) {
    if (l.optout || l.status === 'won') continue;
    const due = l.next && l.next <= today, off = isOff(l.market, today), v = vetState(l, vet);
    if (['sample', 'quote'].includes(l.status) && v.bad) { out.push({ l, k: 'bad' }); continue; }
    if (['sample', 'quote'].includes(l.status) && v.todo3) out.push({ l, k: 'vet', n: v.todo3 });
    if (!due) continue;
    if (l.status === 'lost') { if (!off) out.push({ l, k: 'revive' }); }
    else if (l.status === 'new') { if (!off) out.push({ l, k: 'write' }); }
    else if (l.status === 'sent') { if (touches(l) >= MAX_TOUCH) out.push({ l, k: 'close' }); else if (!off) out.push({ l, k: 'follow', n: touches(l) + 1 }); }
    else out.push({ l, k: 'move', n: l.next });
  }
  const rank = { bad: 0, move: 1, vet: 2, follow: 3, write: 4, close: 5, revive: 6 };
  return out.sort((a, b) => rank[a.k] - rank[b.k] || String(a.l.next || '').localeCompare(String(b.l.next || '')));
}
// 漏斗：累计走到过每一步的家数
export function funnel(list) {
  const p = list.map(peakOf), at = i => p.filter(x => x >= i).length;
  return { sent: at(1), replied: at(2), sample: at(3), quote: at(4), won: at(5) };
}
// 倒推：想要 goal 个新客户，要联系多少家（回复率、回复→打样、打样→下单，都是百分数）
export function plan(goal, a, b, c, weeks) {
  const r = num(a) * num(b) * num(c) / 1e6;
  if (r <= 0) return null;
  const total = Math.ceil(num(goal) / r - 1e-9);
  return { total, week: Math.ceil(total / Math.max(1, num(weeks))) };
}
// 公司名去重：去掉公司后缀、空格、标点、大小写
export const norm = s => String(s || '').normalize('NFKC').toLowerCase().replace(/株式会社|有限会社|合同会社|有限公司|股份|\(株\)|\(有\)|\b(co|ltd|inc|llc|corp|corporation|company|limited|gmbh|srl|spa|plc)\b/g, '').replace(/[\s.,・･\-_'’&()]/g, '');
export function findDup(list, name, exceptId) { const n = norm(name); return n ? list.find(l => l.id !== exceptId && norm(l.company) === n) || null : null; }

// 填变量：没填的留【标签】，发前检查会拦
export const fill = (s, vars, labels) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => (String(vars[k] ?? '').trim() || `【${labels[k] || k}】`));
const LIMIT = { zh: 260, ja: 480, en: 170 };   // 含签名
const HYPE = /最低价|全网最低|第一工厂|最安値|業界最安|No\.?\s*1\b|world[- ]class|best price|lowest price|cheapest|Dear Sir|To whom it may concern|Dear Friend/i;
const OPT = /不再联系|不会再联系|ご不要|不要でしたら|配信停止|今後.{0,12}(ご連絡|お送り).{0,6}(いたしません|控え|差し控え)|won.t (contact|email|write|reach)|not (contact|email|write|reach)|no longer (contact|email|write)|unsubscribe|opt out/i;
export const size = (s, lg) => (lg === 'en' ? (s.trim().match(/\S+/g) || []).length : [...s.replace(/\s/g, '')].length);
// 发之前查一遍。返回 [{ id, lv: 'bad' | 'warn', n }]；bad = 先别发
export function lint({ subject = '', body = '', lg, channel, step, lead, need = [], me = {}, source = '', today }) {
  const out = [], bad = (id, n) => out.push({ id, lv: 'bad', n }), warn = (id, n) => out.push({ id, lv: 'warn', n });
  const all = subject + '\n' + body;
  if (lead?.optout) bad('optout');
  const holes = [...new Set(all.match(/【[^】]*】|\{\w+\}/g) || [])];
  if (holes.length) bad('holes', holes.join(' '));
  if (channel === 'email') {
    if (!subject.trim()) bad('subject');
    if (need.includes('sender') && !(me.me_company && body.includes(me.me_company))) bad('sender');
    if (need.includes('address') && !(me.me_address && body.includes(me.me_address))) bad('address');
    if (need.includes('source') && step === 1 && !(source && body.includes(source))) warn('source');
    if (need.includes('optout') && !OPT.test(body)) bad('optoutLine');
  }
  if (lead && [1, 2, 3].includes(step)) {
    if (touches(lead) >= MAX_TOUCH) bad('tooMany');
    const last = (lead.touches || []).at(-1);
    if (last && today < addBiz(last.d, 3, lead.market)) warn('tooSoon', last.d);
  }
  if (lead && today && isQuiet(lead.market, today)) warn('quiet', nextOpen(today, lead.market));
  const n = size(body, lg), cap = channel === 'linkedin' ? 300 : LIMIT[lg];
  if (channel === 'linkedin' ? [...body].length > cap : n > cap) (channel === 'linkedin' ? bad : warn)('long', `${channel === 'linkedin' ? [...body].length : n}/${cap}`);
  const h = all.match(HYPE); if (h) warn('hype', h[0]);
  const links = (body.match(/https?:\/\//g) || []).length; if (links > 1) warn('links', links);
  if ((all.match(/[!！]/g) || []).length > 1 || /\b[A-Z]{5,}\b.*\b[A-Z]{5,}\b/.test(subject)) warn('shout');
  return out;
}

export function selfTest() {
  const bad = [], eq = (n, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad.push(`${n}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); };
  // 2027-02-01 是周一
  eq('5 个工作日', addBiz('2027-02-01', 5, 'jp'), '2027-02-08');
  eq('周五加 1', addBiz('2027-02-05', 1, 'jp'), '2027-02-08');
  eq('跨日本年末', addBiz('2026-12-28', 1, 'jp'), '2027-01-05');
  eq('年末首尾', ['2026-12-28', '2026-12-29', '2027-01-04', '2027-01-05'].map(d => isQuiet('jp', d)), [false, true, true, false]);
  eq('盂兰盆', ['2027-08-11', '2027-08-12', '2027-08-16', '2027-08-17'].map(d => isQuiet('jp', d)), [false, true, true, false]);
  eq('美国不过盂兰盆', isQuiet('us', '2027-08-13'), false);
  const a = { id: 'a', company: '山田', market: 'jp', type: 'brand', status: 'new', next: '2027-02-01' };
  const a1 = touch(a, '2027-02-01', 'email');
  eq('发完自动排下次', [a1.status, a1.next, a1.peak, stepOf(a1)], ['sent', '2027-02-08', 1, 2]);
  const a2 = touch(a1, '2027-02-08', 'email'), a3 = touch(a2, '2027-02-22', 'email');
  eq('第 2、3 封间隔', [a2.next, a3.next, stepOf(a3)], ['2027-02-22', '2027-03-08', 3]);
  eq('谈着的不退回已联系', touch({ ...a1, status: 'quote', peak: 4 }, '2027-02-09', 'email').status, 'quote');
  const re = touch({ ...a3, status: 'lost' }, '2027-09-06', 'email');
  eq('重新联系从第 1 封数', [re.status, re.touches.length, re.past.length, re.next], ['sent', 1, 3, '2027-09-13']);
  const vet = [{ id: 'x', markets: ['jp'], weight: 3 }, { id: 'y', markets: ['jp', 'us'], weight: 1 }];
  const k = (l, d) => actions([l], vet, d).map(x => x.k);
  eq('当天就提醒', k(a1, '2027-02-08'), ['follow']); eq('前一天不提醒', k(a1, '2027-02-07'), []);
  eq('周末不催发信', k({ ...a, next: '2027-02-05' }, '2027-02-06'), []);
  eq('对方放假不催', k({ ...a, next: '2026-12-30' }, '2026-12-30'), []);
  eq('三封没回就收尾', k(a3, '2027-03-08'), ['close']);
  eq('拒绝过的不出现', k({ ...a1, optout: true }, '2027-03-08'), []);
  eq('要样前先核实', k({ ...a, status: 'sample', next: '' }, '2027-02-08'), ['vet']);
  eq('核完消失', k({ ...a, status: 'sample', next: '', vet: { x: 'ok' } }, '2027-02-08'), []);
  eq('必过没过只提醒停', k({ ...a, status: 'quote', vet: { x: 'bad' } }, '2027-02-08'), ['bad']);
  eq('小项没过不拦', vetState({ market: 'us', vet: { y: 'bad' } }, vet), { n: 1, ok: 0, bad: false, todo3: 0 });
  eq('搁置到期再联系', k({ ...a, status: 'lost', next: '2027-02-08' }, '2027-02-08'), ['revive']);
  const ty = [{ id: 'brand', fit: 5 }];
  eq('满分', score({ type: 'brand', qty: 100, hook: 'h', person: 'p', contact: 'c' }, ty, 100), 100);
  eq('数量只有一半', score({ type: 'brand', qty: 50 }, ty, 100), 50); eq('数量太小', score({ type: 'brand', qty: 49 }, ty, 100), 40);
  eq('漏斗算上搁置的', funnel([{ status: 'lost', peak: 3 }, { status: 'sent' }, { status: 'new' }, { status: 'won' }]), { sent: 3, replied: 2, sample: 2, quote: 1, won: 1 });
  eq('倒推', plan(1, 10, 50, 20, 10), { total: 100, week: 10 }); eq('倒推要进位', plan(1, 3, 40, 30, 12), { total: 278, week: 24 }); eq('比率 0', plan(1, 0, 50, 20, 10), null);
  eq('同一家', !!findDup([{ id: '1', company: '株式会社 ヤマダ' }], '(株)ヤマダ'), true); eq('不同家', findDup([{ id: '1', company: 'Yamada Co., Ltd.' }], 'Yamato'), null);
  eq('没填留标签', fill('{to_company} 様 {hook}', { to_company: 'A' }, { hook: '理由' }), 'A 様 【理由】');
  const me = { me_company: '華', me_address: '寧波1' }, ids = o => lint({ lg: 'ja', channel: 'email', step: 1, need: ['sender', 'address', 'optout'], me, today: '2027-02-01', ...o }).map(x => x.id);
  const good = '華 寧波1 ご不要でしたらその旨お知らせください。今後のご連絡は差し控えます。';
  eq('干净的信', ids({ subject: '件', body: good, lead: a }), []);
  eq('缺地址缺退订', ids({ subject: '件', body: '華', lead: a }), ['address', 'optoutLine']);
  eq('空着的和夸大', ids({ subject: '件', body: good + '【理由】最安値' }), ['holes', 'hype']);
  eq('欧洲要写来源', [ids({ subject: '件', body: good, need: ['source'] }), ids({ subject: '件', body: good + '公式サイト', need: ['source'], source: '公式サイト' }), ids({ subject: '件', body: good, need: ['source'], step: 2 })], [['source'], [], []]);
  eq('拒绝过', ids({ subject: '件', body: good, lead: { ...a, optout: true } }), ['optout']);
  eq('第 4 封拦下', ids({ subject: '件', body: good, step: 3, lead: a3, today: '2027-03-15' }), ['tooMany']);
  eq('隔两天太急', ids({ subject: '件', body: good, step: 2, lead: a1, today: '2027-02-03' }), ['tooSoon']); eq('隔三天可以', ids({ subject: '件', body: good, step: 2, lead: a1, today: '2027-02-04' }), []);
  eq('放假提醒', ids({ subject: '件', body: good, lead: a, today: '2026-12-30' }), ['quiet']);
  eq('领英 300 字符', [lint({ lg: 'en', channel: 'linkedin', step: 1, body: 'a'.repeat(300) }).length, lint({ lg: 'en', channel: 'linkedin', step: 1, body: 'a'.repeat(301) })[0].id], [0, 'long']);
  return bad;
}
