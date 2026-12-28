// 17 关税与政治风险：政策看板（要我处理 / 生效中 / 将来 / 提案 / 已失效）/ 日历 / 关税涨了报价怎么调 / 转产比一比 / 我的盘子压力测试。计算都在 risk.js。
import { BASIS, fobFor, reprice, compareOrigins, breakEven, stress, agenda, todo, impactOf, daysTo, selfTest } from './risk.js';
import { compute, DEFAULTS as COST_DEF } from '../08-cost-engine/calc.js';
const MK = ['jp', 'us', 'eu', 'uk', 'kr', 'cn', 'other'];
const DEST = ['jp', 'us', 'eu', 'uk'];
const FLAG = { jp: '🇯🇵', us: '🇺🇸', eu: '🇪🇺', uk: '🇬🇧', kr: '🇰🇷', cn: '🇨🇳', other: '🌐', vn: '🇻🇳', bd: '🇧🇩', kh: '🇰🇭', id: '🇮🇩', in: '🇮🇳', mm: '🇲🇲' };
const STAT = ['active', 'upcoming', 'proposed', 'ended'];
const KIND = ['tariff', 'origin', 'minimis', 'forced', 'green', 'politics', 'money'];
const L = {
  board: { zh: '政策看板', en: 'Policy board', ja: '政策ボード' }, cal: { zh: '日历', en: 'Calendar', ja: 'カレンダー' }, price: { zh: '报价怎么调', en: 'Re-quote', ja: '見積の見直し' }, move: { zh: '转产比一比', en: 'Compare origins', ja: '産地比較' }, book: { zh: '我的盘子', en: 'My exposure', ja: '自社の耐性' },
  loading: { zh: '加载中…', en: 'Loading…', ja: '読み込み中…' }, empty: { zh: '数据没加载出来，刷新再试', en: 'Data failed to load — refresh', ja: 'データを読み込めません。再読み込みしてください' },
  mine: { zh: '我做的市场', en: 'My markets', ja: '自社の市場' }, all: { zh: '全部', en: 'All', ja: 'すべて' },
  m_jp: { zh: '日本', en: 'Japan', ja: '日本' }, m_us: { zh: '美国', en: 'USA', ja: '米国' }, m_eu: { zh: '欧盟', en: 'EU', ja: 'EU' }, m_uk: { zh: '英国', en: 'UK', ja: '英国' }, m_kr: { zh: '韩国', en: 'Korea', ja: '韓国' }, m_cn: { zh: '中国', en: 'China', ja: '中国' }, m_other: { zh: '其它', en: 'Other', ja: 'その他' },
  s_todo: { zh: '要我处理', en: 'Needs me', ja: '要対応' }, s_active: { zh: '生效中', en: 'In force', ja: '発効中' }, s_upcoming: { zh: '已定，还没生效', en: 'Coming', ja: '施行予定' }, s_proposed: { zh: '提案 / 调查中', en: 'Proposed', ja: '提案・調査中' }, s_ended: { zh: '已失效', en: 'Ended', ja: '失効' },
  k_tariff: { zh: '关税', en: 'Tariff', ja: '関税' }, k_origin: { zh: '原产地', en: 'Origin', ja: '原産地' }, k_minimis: { zh: '小包免税', en: 'De minimis', ja: '少額免税' }, k_forced: { zh: '强迫劳动', en: 'Forced labour', ja: '強制労働' }, k_green: { zh: '环保法规', en: 'Green rules', ja: '環境規制' }, k_politics: { zh: '政治', en: 'Politics', ja: '政治' }, k_money: { zh: '汇率 / 退税', en: 'FX / rebate', ja: '為替・還付' },
  i0: { zh: '没影响', en: 'None', ja: '影響なし' }, i1: { zh: '影响小', en: 'Low', ja: '影響小' }, i2: { zh: '影响中', en: 'Medium', ja: '影響中' }, i3: { zh: '影响大', en: 'High', ja: '影響大' },
  todoNone: { zh: '你做的市场里，影响大的动作都打勾了。', en: 'All actions for high-impact policies in your markets are done.', ja: '対象市場の重要な対応はすべて完了しています。' },
  more: { zh: '还有 {n} 条', en: '{n} more', ja: 'ほか{n}件' }, left: { zh: '还有 {n} 天', en: 'in {n} days', ja: 'あと{n}日' }, todayD: { zh: '今天', en: 'today', ja: '本日' }, ago: { zh: '{n} 天前', en: '{n} days ago', ja: '{n}日前' }, nDone: { zh: '{a}/{b} 做完', en: '{a}/{b} done', ja: '{a}/{b} 完了' },
  back: { zh: '← 返回看板', en: '← Back', ja: '← ボードへ' }, detail: { zh: '来龙去脉', en: 'Background', ja: '経緯と内容' }, impact: { zh: '对我们工厂', en: 'Impact on us', ja: '自社への影響' }, iJapan: { zh: '日本单', en: 'Japan orders', ja: '日本向け' }, iExport: { zh: '直接接这个市场', en: 'Direct orders there', ja: '現地直接受注' },
  acts: { zh: '现在就能做', en: 'Do now', ja: '今できること' }, dates: { zh: '关键日期', en: 'Key dates', ja: '重要日程' }, watch: { zh: '看到这个信号就要变了', en: 'Signal to watch', ja: '変化の兆し' }, docs: { zh: '客户会要的单据', en: 'Documents buyers ask for', ja: '顧客が求める書類' }, talk: { zh: '会话', en: 'What to say', ja: '会話' }, srcs: { zh: '出处', en: 'Sources', ja: '出典' }, checked: { zh: '核对日期 {d}', en: 'Checked {d}', ja: '確認日 {d}' }, ver: { zh: '已核实', en: 'Verified', ja: '確認済み' }, unver: { zh: '未核实', en: 'Unverified', ja: '未確認' }, unvList: { zh: '没核实的点', en: 'Not verified', ja: '未確認の点' }, who_buyer: { zh: '客户说', en: 'Buyer', ja: '顧客' }, who_factory: { zh: '我们说', en: 'Us', ja: '自社' },
  d_start: { zh: '生效', en: 'Start', ja: '発効' }, d_end: { zh: '截止', en: 'End', ja: '終了' }, d_deadline: { zh: '申请 / 评论截止', en: 'Deadline', ja: '期限' }, d_step: { zh: '变一档', en: 'Step', ja: '段階変更' }, d_event: { zh: '公布', en: 'Event', ja: '公表' },
  future: { zh: '接下来', en: 'Ahead', ja: '今後' }, pastT: { zh: '已经过去', en: 'Past', ja: '過去' }, noneCal: { zh: '没有日期', en: 'Nothing here', ja: '予定なし' },
  dest: { zh: '卖到', en: 'Destination', ja: '仕向地' }, item: { zh: '品类', en: 'Item', ja: '品目' }, fob: { zh: 'FOB 现报价（美元/件）', en: 'Current FOB (US$/pc)', ja: '現在のFOB（米ドル/枚）' }, freight: { zh: '运费（美元/件）', en: 'Freight (US$/pc)', ja: '運賃（米ドル/枚）' }, rateNow: { zh: '现在的关税 %', en: 'Duty now %', ja: '現在の関税 %' }, add: { zh: '再涨几个点', en: 'Extra points', ja: '追加関税（ポイント）' }, share: { zh: '工厂让多少', en: 'We absorb', ja: '自社負担' }, margin: { zh: '现在毛利率 %', en: 'Margin now %', ja: '現在の粗利率 %' }, floor: { zh: '最低能接受 %', en: 'Lowest OK %', ja: '最低粗利率 %' },
  from08: { zh: '从 08 带入我的报价', en: 'Load my quote from 08', ja: '08の見積を読み込む' }, qty: { zh: '年数量（件）', en: 'Pieces a year', ja: '年間数量（枚）' },
  extra: { zh: '每件多交税', en: 'Extra duty / pc', ja: '1枚あたり追加関税' }, oAll: { zh: '我们全扛', en: 'We absorb all', ja: '全額自社負担' }, oSplit: { zh: '按比例分', en: 'Split', ja: '分担' }, oNone: { zh: '客户全扛', en: 'Buyer absorbs all', ja: '全額顧客負担' }, newFob: { zh: '新 FOB', en: 'New FOB', ja: '新FOB' }, newLand: { zh: '客户落地价', en: "Buyer's landed cost", ja: '顧客の着地価格' }, ourMargin: { zh: '我们毛利率', en: 'Our margin', ja: '自社粗利率' }, cut: { zh: '降价', en: 'Price cut', ja: '値下げ' }, year: { zh: '一年少赚', en: 'Lost per year', ja: '年間の減益' },
  vOk: { zh: '守得住：按这个分法，毛利还在底线以上。', en: 'Holds: margin stays above your floor with this split.', ja: 'この分担なら粗利は下限を上回ります。' }, vBad: { zh: '守不住：客户至少要扛 {n}% 才能保住底线，FOB 不能低于 ${f}。', en: 'Below your floor: the buyer must carry at least {n}%, FOB no lower than ${f}.', ja: '下限割れ：顧客が最低{n}%負担し、FOBは${f}以上が必要です。' }, vOver: { zh: '客户全扛也守不住：现在的毛利已经低于底线，先重算成本。', en: 'Even with the buyer absorbing all, margin is under your floor — recheck costs first.', ja: '顧客が全額負担しても下限割れです。先に原価を見直してください。' }, maxAdd: { zh: '我们全扛时，再涨 {n} 个点就一分不赚。', en: 'If we absorb it all, {n} more points wipes out our profit.', ja: '全額自社負担の場合、あと{n}ポイントで利益がゼロになります。' }, maxNeg: { zh: '现在已经没有毛利可以让了。', en: 'There is no margin left to give.', ja: '値引きできる粗利がありません。' },
  say: { zh: '跟客户这么说', en: 'Say this to the buyer', ja: '顧客への伝え方' }, copy: { zh: '复制', en: 'Copy', ja: 'コピー' }, copied: { zh: '已复制', en: 'Copied', ja: 'コピーしました' },
  zeroAdd: { zh: '涨 0 个点，没有变化。', en: 'Zero extra points — nothing changes.', ja: '追加0ポイント。変化はありません。' },
  cnFab: { zh: '用中国面料', en: 'Chinese fabric', ja: '中国製生地を使用' }, cnAdd: { zh: '假设中国再加几个点', en: 'If China gets extra points', ja: '中国への追加関税（仮定）' }, sw: { zh: '换厂一次性成本（美元）', en: 'One-off switching cost (US$)', ja: '工場切替の一時費用（米ドル）' }, origin: { zh: '产地', en: 'Origin', ja: '産地' }, fobIdx: { zh: 'FOB 估算', en: 'FOB (est.)', ja: 'FOB（概算）' }, duty: { zh: '关税', en: 'Duty', ja: '関税' }, land: { zh: '落地价', en: 'Landed', ja: '着地価格' }, vsCn: { zh: '比中国', en: 'vs China', ja: '中国比' }, be: { zh: '打平点', en: 'Break-even', ja: '損益分岐' }, lead: { zh: '交期多', en: 'Lead +', ja: '納期+' }, days: { zh: '{n} 天', en: '{n} d', ja: '{n}日' }, beNow: { zh: '已更便宜；中国 FOB 要到 ${f}', en: 'cheaper already; China FOB must be ${f}', ja: 'すでに割安。中国のFOBは${f}まで' }, beAt: { zh: '中国再涨 {n} 点', en: 'China +{n} pts', ja: '中国+{n}pt' },
  prop: { zh: '假设产能过剩 301 提案按上限落地', en: 'If the excess-capacity 301 proposal lands at its cap', ja: '過剰生産能力301条の提案が上限で発効した場合' },
  fabNo: { zh: '面料不合规，按正常税', en: 'Fabric fails origin rule — full duty', ja: '生地が原産地規則を満たさず通常税率' }, fabUnk: { zh: '待核', en: 'to check', ja: '要確認' }, noPref: { zh: '无优惠', en: 'No preference', ja: '特恵なし' }, usUnk: { zh: '附加税未核实', en: 'Surcharge unverified', ja: '追加関税は未確認' }, est: { zh: '估算', en: 'Estimate', ja: '概算' }, base: { zh: '基础 {a}% ＋ 附加 {b}%', en: 'Base {a}% + extra {b}%', ja: '基本{a}%＋追加{b}%' }, rule: { zh: '面料产地规则', en: 'Fabric origin rule', ja: '生地の原産地規則' },
  best: { zh: '{d}单：落地价最低是{o}，比中国低 {p}%，但交期多 {l} 天。', en: '{d}: {o} lands cheapest, {p}% below China, but takes {l} days longer.', ja: '{d}向け：最安は{o}で中国より{p}%低い。ただし納期は{l}日長い。' }, bestCn: { zh: '{d}单：现在中国的落地价最低。', en: '{d}: China lands cheapest today.', ja: '{d}向け：現在は中国が最安です。' }, reset: { zh: '恢复默认', en: 'Reset', ja: '初期値に戻す' },
  rev: { zh: '年销售额（万元）', en: 'Sales/yr (10k CNY)', ja: '年間売上（万元）' }, gm: { zh: '毛利率 %', en: 'Margin %', ja: '粗利率 %' }, shock: { zh: '勾上会发生的事', en: 'Tick what could happen', ja: '起こり得る事態を選択' }, hit: { zh: '让价 %', en: 'Price cut %', ja: '値下げ %' }, lose: { zh: '丢单 %', en: 'Orders lost %', ja: '失注 %' }, gpNow: { zh: '年毛利', en: 'Gross profit/yr', ja: '年間粗利' }, revNow: { zh: '年销售额', en: 'Sales/yr', ja: '年間売上' }, conc: { zh: '{m}占 {p}%：一个市场出事就伤筋动骨，至少再养一个占 15% 以上的市场。', en: '{m} is {p}% of sales: one shock there hurts badly. Build a second market to 15%+.', ja: '{m}が{p}%を占めます。一市場への依存が高いため、15%以上の第二市場を育てましょう。' }, wan: { zh: '{n} 万', en: '¥{n}0k', ja: '{n}万元' }, loss: { zh: '少赚', en: 'Loss', ja: '減益' }, fillBook: { zh: '先填各市场的年销售额，再勾下面的情况。', en: 'Enter sales per market first, then tick scenarios.', ja: '先に市場別の売上を入力し、下の事態を選択してください。' },
  x_us_excess: { zh: '美国产能过剩 301 落地，中国货再加税', en: 'US excess-capacity 301 adds more duty on China', ja: '米国の過剰生産能力301条で対中関税が上乗せ' }, x_jp_yen: { zh: '日元再贬 10%，日本客户要求降价', en: 'Yen falls 10% and Japanese buyers push for cuts', ja: '円が10%下落し、日本の顧客が値下げを要求' }, x_jp_shift: { zh: '日本客户把基础款转去越南 / 孟加拉', en: 'Japanese buyers move basics to Vietnam / Bangladesh', ja: '日本の顧客が定番品をベトナム・バングラデシュへ移管' }, x_jp_origin: { zh: 'RCEP 原产地证出错，客户补税找我们赔', en: 'RCEP certificate rejected; buyer claims the duty back', ja: 'RCEP原産地証明の不備で追徴、顧客から補償請求' }, x_eu_forced: { zh: '欧盟强迫劳动条例开始执法，溯源不全被停单', en: 'EU forced-labour rule enforced; orders paused for missing traceability', ja: 'EU強制労働規則の執行で、追跡資料不足の注文が停止' }, x_uk_india: { zh: '英国客户转去零关税的印度', en: 'UK buyers move to duty-free India', ja: '英国の顧客が無税のインドへ移管' }, x_rebate: { zh: '出口退税率从 13% 降到 9%', en: 'Export VAT rebate cut from 13% to 9%', ja: '輸出増値税の還付率が13%から9%へ低下' }, x_cny: { zh: '人民币升值 5%', en: 'CNY strengthens 5%', ja: '人民元が5%上昇' },
  export: { zh: '导出', en: 'Export', ja: '書き出し' }, import: { zh: '导入', en: 'Import', ja: '読み込み' }, impOk: { zh: '已导入', en: 'Imported', ja: '読み込みました' }, impBad: { zh: '文件不对', en: 'Wrong file', ja: 'ファイルが違います' },
  hBoard: { zh: '「要我处理」= 你做的市场里影响中以上、动作还没打勾的，勾完自己消失。\n影响分是我们按对日 OEM 工厂判断的，不是官方说法。政策会变，报价前点出处再看一眼。', en: '"Needs me" lists policies with medium+ impact in your markets until every action is ticked.\nImpact scores are our judgement for a Japan-focused OEM factory. Check the source before quoting.', ja: '「要対応」は対象市場で影響が中以上、かつ未完了の項目です。すべてチェックすると消えます。\n影響度は対日OEM工場としての当社判断です。見積前に出典をご確認ください。' },
  hPrice: { zh: '美国按 FOB 计税，日本 / 欧盟 / 英国按 CIF（这里用 FOB＋运费）。进口增值税、消费税客户能抵扣，没算进来。', en: 'The US taxes FOB value; Japan, EU and UK tax CIF (FOB + freight here). Recoverable import VAT is left out.', ja: '米国はFOB、日本・EU・英国はCIF（ここではFOB＋運賃）で課税。控除できる輸入消費税・VATは含めていません。' },
  hMove: { zh: '关税是官方税率表查到的（出处在最下面）；各国 FOB 是按经验估的，点数字就能改成你拿到的真报价。\n打平点 = 中国再加多少个点，那个产地就更划算。', en: 'Duties come from official tariff tables (sources below). FOB per origin is an estimate — overwrite it with real quotes.\nBreak-even = extra points on China at which that origin wins.', ja: '関税は公式の税率表によるものです（出典は下）。各国のFOBは概算なので、実際の見積に書き換えてください。\n損益分岐＝中国に何ポイント追加されるとその産地が有利になるか。' },
  hBook: { zh: '让价和丢单比例都是假设，点进去改成你自己的判断。数据只存在这台浏览器。', en: 'Price-cut and lost-order rates are assumptions — edit them. Data stays in this browser.', ja: '値下げ率と失注率は仮定です。自由に変更できます。データはこのブラウザだけに保存されます。' },
  hCal: { zh: '所有政策的日期排在一起；过了的自动挪到「已经过去」。', en: 'Every policy date in one list; past ones move over automatically.', ja: 'すべての政策の日程を一覧にしています。過ぎたものは自動で「過去」に移ります。' },
};
// 压力测试的情况：m = 打到哪个市场（all = 每个市场都打）；让价 / 丢单 % 都是假设，可改
const SHOCKS = [
  { id: 'jp_yen', m: 'jp', hit: 3, lose: 5 }, { id: 'jp_shift', m: 'jp', hit: 0, lose: 15 }, { id: 'jp_origin', m: 'jp', hit: 1, lose: 0 },
  { id: 'us_excess', m: 'us', hit: 4, lose: 20 }, { id: 'eu_forced', m: 'eu', hit: 0, lose: 15 }, { id: 'uk_india', m: 'uk', hit: 0, lose: 20 },
  { id: 'rebate', m: 'all', hit: 3.5, lose: 0 }, { id: 'cny', m: 'all', hit: 5, lose: 0 },
];
const PRE = { dest: 'us', item: 'tee', fob: 3.2, freight: 0.2, rate: null, add: 10, share: 50, margin: 15, floor: 8, qty: 20000 };
const CMP = { dest: 'jp', item: 'tee', cnFab: true, prop: false, cnAdd: 0, sw: 3000, qty: 20000, fob: {} };
const BOOK = { book: { jp: { rev: 0, margin: 15 }, us: { rev: 0, margin: 15 }, eu: { rev: 0, margin: 15 }, uk: { rev: 0, margin: 15 } }, on: [], sh: {} };
const KEYS = ['17-mine', '17-done', '17-re', '17-cmp', '17-book'];

let DATA = null, RATES = null, US = null;
async function getJ(u, d) { try { const r = await fetch(u); return r.ok ? await r.json() : d; } catch { return d; } }
async function load() {
  if (DATA && DATA.length && RATES) return;
  const [a, b, c, r, u] = await Promise.all([getJ('data/17/a.json', []), getJ('data/17/b.json', []), getJ('data/17/c.json', []), getJ('data/17/rates.json', null), getJ('data/17/us-rates.json', null)]);
  DATA = [...b, ...a, ...c].filter(x => x && x.id && x.name); RATES = r; US = u;
}
function ensureCss() {
  if (document.getElementById('css-17')) return;
  const l = document.createElement('link');
  l.id = 'css-17'; l.rel = 'stylesheet'; l.href = 'apps/17-tariff-policy/app.css';
  document.head.appendChild(l);
}
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const num = v => (Number.isFinite(+v) ? +v : 0);
const r2 = v => Math.round(v * 100) / 100;

// 某产地 → 某市场的适用税率。返回 {base, extra, total, scheme, flag}；flag: fabric 面料不合规 / unk 面料规则待核 / usunk 美国附加税没查到
export function rateOf(R, usR, dest, item, origin, cnFab, prop = false) {
  const mfn = R.mfn[dest][item];
  if (dest === 'us') {
    const x = usR && usR.rates && usR.rates[origin];
    const extra = (x ? num(x.forced301) + (x.other || []).reduce((s, o) => s + num(o.rate), 0) : 0) + (prop && usR && usR.proposed ? num(usR.proposed.net[origin]) : 0);
    return { base: mfn, extra, total: r2(mfn + extra), scheme: null, flag: !x || x.forced301 == null ? 'usunk' : '' };
  }
  const p = R.pref[dest] && R.pref[dest][origin];
  if (!p || p.rate[item] == null) return { base: mfn, extra: 0, total: mfn, scheme: null, flag: '' };
  if (cnFab && origin !== 'cn' && p.fabric === 'no') return { base: mfn, extra: 0, total: mfn, scheme: p.scheme, flag: 'fabric' };
  return { base: p.rate[item], extra: 0, total: p.rate[item], scheme: p.scheme, flag: cnFab && origin !== 'cn' && p.fabric === 'unk' ? 'unk' : '' };
}
export { selfTest };

export default {
  async render(el, ctx) {
    const { t, tm, esc, store } = ctx;
    ensureCss();
    const T = (k, o) => t(L[k]).replace(/\{(\w+)\}/g, (_, x) => (o || {})[x] ?? '');
    el.innerHTML = `<div class="muted">${esc(T('loading'))}</div>`;
    await load();
    if (!DATA.length || !RATES) { DATA = null; el.innerHTML = `<div class="card" style="padding:20px">${esc(T('empty'))}</div>`; return; }
    const byId = Object.fromEntries(DATA.map(d => [d.id, d]));
    const sub = ctx.sub || '';
    const mode = ['cal', 'price', 'move', 'book'].includes(sub) ? sub : byId[sub] ? 'detail' : 'board';
    const root = document.createElement('div');
    root.className = 's17';
    el.innerHTML = ''; el.appendChild(root);
    const TD = today();
    const tabs = `<div class="row s17-tabs">${['board', 'cal', 'price', 'move', 'book'].map(m => `<a class="chip ${m === mode || (mode === 'detail' && m === 'board') ? 'on' : ''}" href="#/17${m === 'board' ? '' : '/' + m}">${esc(T(m))}</a>`).join('')}</div>`;
    const getMine = () => { const v = store.get('17-mine', ['jp']); return Array.isArray(v) ? v : ['jp']; };
    const getDone = () => store.get('17-done', {});
    const exact = d => String(d).length === 10;
    const leftD = (d, n) => (exact(d) ? leftS(n) : '');
    const leftS = n => (n === 0 ? T('todayD') : n > 0 ? T('left', { n }) : T('ago', { n: -n }));
    const imp = v => `<span class="s17-i i${v}">${esc(T('i' + v))}</span>`;
    const verTag = v => (v ? `<span class="s17-ok">${esc(T('ver'))}</span>` : `<span class="s17-unv">${esc(T('unver'))}</span>`);
    const mName = m => T('m_' + m);
    const $$ = v => '$' + num(v).toFixed(2);

    /* ---------- 看板 ---------- */
    if (mode === 'board') {
      ctx.setHelp(T('hBoard'));
      let more = false; const openS = {};
      const card = p => {
        const nx = agenda([p], TD)[0], v = Math.max(num(p.impact?.japan), num(p.impact?.export));
        return `<a class="card s17-card" href="#/17/${p.id}"><div class="row s17-top"><span>${FLAG[p.market]}</span><span class="s17-k">${esc(T('k_' + p.kind))}</span><span class="s17-flex"></span>${p.rate ? `<b class="s17-rate">${esc(p.rate)}</b>` : ''}</div>
          <h3>${esc(t(p.name))}</h3><p>${esc(t(p.one))}</p>
          <div class="row s17-small">${imp(v)}${p.verified ? '' : verTag(false)}${nx ? `<span class="s17-flex"></span><span class="${nx.left <= 30 ? 's17-soon' : 'muted'}">${esc(nx.d)}${exact(nx.d) ? ' · ' + esc(leftS(nx.left)) : ''}</span>` : ''}</div></a>`;
      };
      const draw = () => {
        const mine = getMine(), done = getDone();
        const seen = store.get('17-filter', 'all');
        const f = p => seen === 'all' || p.market === seen;
        const td = todo(DATA, mine, done, TD).filter(f);
        const show = more ? td : td.slice(0, 5);
        root.innerHTML = tabs + `<div class="row s17-bar"><span class="muted s17-small">${esc(T('mine'))}</span>${['jp', 'us', 'eu', 'uk', 'kr'].map(m => `<button type="button" class="chip ${mine.includes(m) ? 'on' : ''}" data-mine="${m}">${FLAG[m]} ${esc(mName(m))}</button>`).join('')}</div>
          <section class="card s17-todo"><h4>${esc(T('s_todo'))} <span class="s17-n">${td.length}</span></h4>
          ${show.map(p => { const dn = done[p.id] || []; const nx = agenda([p], TD)[0];
            return `<div class="s17-t"><a class="s17-th" href="#/17/${p.id}"><span>${FLAG[p.market]}</span><b>${esc(t(p.name))}</b>${imp(impactOf(p, mine))}${nx ? `<span class="${nx.left <= 30 ? 's17-soon' : 'muted'} s17-small">${esc(leftD(nx.d, nx.left) || nx.d)}</span>` : ''}</a>
              ${(p.actions || []).map((a, i) => (dn.includes(i) ? '' : `<label class="s17-a"><input type="checkbox" data-do="${p.id}|${i}"><span>${esc(t(a))}</span></label>`)).join('')}</div>`; }).join('') || `<p class="muted">${esc(T('todoNone'))}</p>`}
          ${td.length > show.length ? `<button type="button" class="chip" data-more="1">${esc(T('more', { n: td.length - show.length }))}</button>` : ''}</section>
          <div class="row s17-bar"><button type="button" class="chip ${seen === 'all' ? 'on' : ''}" data-f="all">${esc(T('all'))} ${DATA.length}</button>${MK.filter(m => DATA.some(p => p.market === m)).map(m => `<button type="button" class="chip ${seen === m ? 'on' : ''}" data-f="${m}">${FLAG[m]} ${esc(mName(m))}</button>`).join('')}</div>
          <div class="s17-cols">${STAT.map(s => { const list = DATA.filter(p => p.status === s && f(p)).sort((a, b) => Math.max(b.impact.japan, b.impact.export) - Math.max(a.impact.japan, a.impact.export));
            return `<section><h4>${esc(T('s_' + s))} <span class="s17-n">${list.length}</span></h4>${(openS[s] ? list : list.slice(0, 6)).map(card).join('')}${!openS[s] && list.length > 6 ? `<button type="button" class="chip" data-opens="${s}">${esc(T('more', { n: list.length - 6 }))}</button>` : ''}</section>`; }).join('')}</div>`;
      };
      root.addEventListener('click', e => {
        const m = e.target.closest('[data-mine]');
        if (m) { const v = getMine(), k = m.dataset.mine; store.set('17-mine', v.includes(k) ? v.filter(x => x !== k) : [...v, k]); return draw(); }
        const f = e.target.closest('[data-f]'); if (f) { store.set('17-filter', f.dataset.f); return draw(); }
        const os = e.target.closest('[data-opens]'); if (os) { openS[os.dataset.opens] = 1; return draw(); }
        if (e.target.closest('[data-more]')) { more = true; draw(); }
      });
      root.addEventListener('change', e => { const c = e.target.closest('[data-do]'); if (!c) return; const [id, i] = c.dataset.do.split('|'); const d = getDone(); d[id] = [...new Set([...(d[id] || []), +i])]; store.set('17-done', d); draw(); });
      return draw();
    }

    /* ---------- 详情 ---------- */
    if (mode === 'detail') {
      ctx.setHelp(T('hBoard'));
      const p = byId[sub], tk = p.talk;
      const sec = (k, body, cls = '') => `<section class="card s17-sec ${cls}"><h4>${esc(T(k))}</h4>${body}</section>`;
      const draw = () => {
        const dn = getDone()[p.id] || [];
        root.innerHTML = tabs + `<a class="s17-back" href="#/17">${esc(T('back'))}</a>
          <div class="card s17-head"><div class="row"><span class="s17-flag">${FLAG[p.market]}</span><span class="chip">${esc(T('s_' + p.status))}</span><span class="chip">${esc(T('k_' + p.kind))}</span>${verTag(p.verified)}<span class="s17-flex"></span>${p.rate ? `<b class="s17-rate big">${esc(p.rate)}</b>` : ''}</div>
            <h2>${esc(p.name.zh)}</h2>
            <div class="s17-line"><b>EN</b>${esc(p.name.en)}${ctx.say('en', p.name.en)}</div>
            <div class="s17-line"><b>日</b>${esc(p.name.ja)}${p.kana && p.kana !== p.name.ja ? ` <span class="muted">${esc(p.kana)}</span>` : ''}${ctx.say('ja', p.name.ja)}</div>
            <p class="s17-one">${tm(p.one, { nosay: true })}</p></div>
          <div class="s17-grid2">
            ${sec('acts', (p.actions || []).map((a, i) => `<label class="s17-a ${dn.includes(i) ? 'done' : ''}"><input type="checkbox" data-do="${i}" ${dn.includes(i) ? 'checked' : ''}><span>${tm(a, { nosay: true })}</span></label>`).join('') + `<p class="muted s17-small">${esc(T('nDone', { a: dn.length, b: (p.actions || []).length }))}</p>`, 's17-star')}
            ${sec('impact', `<div class="row"><span>${esc(T('iJapan'))}</span>${imp(num(p.impact.japan))}<span>${esc(T('iExport'))}</span>${imp(num(p.impact.export))}</div><p>${tm(p.impact.why, { nosay: true })}</p>`)}
            ${sec('detail', `<p>${tm(p.detail, { nosay: true })}</p>`, 'wide')}
            ${sec('dates', `<ul class="s17-dates">${(p.dates || []).map(d => { const n = daysTo(d.d, TD); return `<li class="${n < 0 ? 'past' : ''}"><b>${esc(d.d)}</b><span class="s17-k">${esc(T('d_' + d.kind))}</span><span>${esc(t(d.what))}</span><span class="${n >= 0 && n <= 30 ? 's17-soon' : 'muted'} s17-small">${esc(leftD(d.d, n))}</span></li>`; }).join('')}</ul>`, 'wide')}
            ${sec('watch', `<p>${tm(p.watch, { nosay: true })}</p>`)}
            ${p.docs ? sec('docs', `<p>${tm(p.docs, { nosay: true })}</p>`) : ''}
            ${tk ? sec('talk', `<p class="muted s17-small">${esc(t(tk.scene))} · ${esc(T('who_' + tk.who))}</p><div>${esc(tk.ja)}${ctx.say('ja', tk.ja)}</div><div class="muted">${esc(tk.en)}${ctx.say('en', tk.en)}</div><div class="muted">${esc(tk.zh)}</div>`, 'wide') : ''}
            ${sec('srcs', `<ul class="s17-ul">${(p.sources || []).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a>${s.note ? `<div class="muted s17-small">${esc(t(s.note))}</div>` : ''}</li>`).join('')}</ul>${(p.unverified || []).length ? `<p class="s17-small"><b>${esc(T('unvList'))}</b></p><ul class="s17-ul s17-small">${p.unverified.map(u => `<li>${esc(t(u))}</li>`).join('')}</ul>` : ''}<p class="muted s17-small">${esc(T('checked', { d: p.checked }))}</p>`, 'wide')}
          </div>`;
      };
      root.addEventListener('change', e => { const c = e.target.closest('[data-do]'); if (!c) return; const i = +c.dataset.do, d = getDone(), v = d[p.id] || []; d[p.id] = c.checked ? [...new Set([...v, i])] : v.filter(x => x !== i); store.set('17-done', d); draw(); });
      return draw();
    }

    /* ---------- 日历 ---------- */
    if (mode === 'cal') {
      ctx.setHelp(T('hCal'));
      let past = false;
      const draw = () => {
        const a = agenda(DATA, TD, past); let ym = '';
        root.innerHTML = tabs + `<div class="row s17-bar">${[[false, 'future'], [true, 'pastT']].map(([v, k]) => `<button type="button" class="chip ${past === v ? 'on' : ''}" data-past="${v ? 1 : 0}">${esc(T(k))}</button>`).join('')}</div>
          <div class="card s17-cal">${a.map(x => { const h = x.d.slice(0, 7) !== ym ? `<h4>${esc(ym = x.d.slice(0, 7))}</h4>` : ''; return h + `<a class="s17-ev" href="#/17/${x.id}"><b>${esc(x.d.slice(5) || '')}</b><span>${FLAG[x.market]}</span><span class="s17-k">${esc(T('d_' + x.kind))}</span><span class="s17-evt"><b>${esc(t(byId[x.id].name))}</b> ${esc(t(x.what))}</span><span class="${!past && x.left <= 30 ? 's17-soon' : 'muted'} s17-small">${esc(leftD(x.d, x.left))}</span></a>`; }).join('') || `<p class="muted">${esc(T('noneCal'))}</p>`}</div>`;
      };
      root.addEventListener('click', e => { const b = e.target.closest('[data-past]'); if (b) { past = b.dataset.past === '1'; draw(); } });
      return draw();
    }

    // 数字输入框：只在 change（离开/回车）时重画，打字不丢焦点
    const inp = (k, v, step = 'any', ph = '') => `<input type="number" inputmode="decimal" step="${step}" min="0" value="${v === null || v === undefined ? '' : esc(v)}" placeholder="${esc(ph)}" data-k="${k}">`;
    const field = (k, body) => `<label class="s17-f"><span>${esc(T(k))}</span>${body}</label>`;
    const pickers = S => `<div class="row s17-bar">${DEST.map(d => `<button type="button" class="chip ${S.dest === d ? 'on' : ''}" data-dest="${d}">${FLAG[d]} ${esc(mName(d))}</button>`).join('')}</div><div class="row s17-bar">${RATES.items.map(i => `<button type="button" class="chip ${S.item === i.id ? 'on' : ''}" data-item="${i.id}">${esc(t(i.name))}</button>`).join('')}</div>`;
    const itemOf = id => RATES.items.find(i => i.id === id) || RATES.items[0];

    /* ---------- 报价怎么调 ---------- */
    if (mode === 'price') {
      ctx.setHelp(T('hPrice'));
      const S = Object.assign({}, PRE, store.get('17-re', {}));
      const save = () => store.set('17-re', S);
      const draw = () => {
        const auto = rateOf(RATES, US, S.dest, S.item, 'cn', true);
        const rate = S.rate == null ? auto.total : num(S.rate);
        const R = reprice({ fob: S.fob, freight: S.freight, rate, add: S.add, basis: BASIS[S.dest], share: S.share, margin: S.margin, floor: S.floor });
        const pc = v => (Number.isFinite(v) ? v.toFixed(1) + '%' : '—');
        const cell = (k, x) => `<div class="card s17-opt ${x.margin < num(S.floor) - 1e-9 ? 'bad' : 'good'}"><h4>${esc(T(k))}${k === 'oSplit' ? ` ${num(S.share)}/${100 - num(S.share)}` : ''}</h4><div><span>${esc(T('newFob'))}</span><b>${$$(x.fob)}</b></div><div><span>${esc(T('cut'))}</span><b>${pc(x.cut)}</b></div><div><span>${esc(T('ourMargin'))}</span><b>${pc(x.margin)}</b></div><div><span>${esc(T('newLand'))}</span><b>${$$(x.landed)}</b></div><div><span>${esc(T('year'))}</span><b>$${Math.round((num(S.fob) - x.fob) * num(S.qty)).toLocaleString('en-US')}</b></div></div>`;
        const okS = R.split.margin >= num(S.floor) - 1e-9;
        const verdict = num(S.add) === 0 ? T('zeroAdd') : okS ? T('vOk') : R.clientMin > 100 + 1e-9 ? T('vOver') : T('vBad', { n: Math.ceil(R.clientMin - 1e-9), f: (Math.ceil(R.fobFloor * 100 - 1e-9) / 100).toFixed(2) });
        const A = num(S.add), X = $$(R.extra), F0 = $$(S.fob), F1 = $$(R.split.fob), sh = num(S.share);
        const sayT = sh === 0 ? { zh: `关税如果再涨 ${A} 个点，每件多 ${X}。我们的 FOB ${F0} 已经没有空间，这部分请贵司承担。`, en: `If duty rises ${A} points, it adds ${X} per piece. Our FOB of ${F0} has no room left, so we ask you to cover it.`, ja: `関税が${A}ポイント上がりますと、1枚あたり${X}の負担増となります。FOB ${F0}からのお値引きは難しく、増加分は御社にてご負担いただけますでしょうか。` }
          : sh >= 100 ? { zh: `关税如果再涨 ${A} 个点，每件多 ${X}。这次我们把 FOB 从 ${F0} 调到 ${F1}，贵司的落地价不变。`, en: `If duty rises ${A} points, it adds ${X} per piece. We will lower FOB from ${F0} to ${F1}, so your landed cost stays the same.`, ja: `関税が${A}ポイント上がりますと、1枚あたり${X}の負担増となりますが、弊社でFOBを${F0}から${F1}に調整し、御社の着地価格は据え置きといたします。` }
          : { zh: `关税如果再涨 ${A} 个点，每件多 ${X}。我们可以把 FOB 从 ${F0} 调到 ${F1}，其余请贵司承担。`, en: `If duty rises ${A} points, it adds ${X} per piece. We can lower FOB from ${F0} to ${F1} and ask you to cover the rest.`, ja: `関税が${A}ポイント上がりますと、1枚あたり${X}の負担増となります。弊社ではFOBを${F0}から${F1}まで調整いたしますので、残りは御社にてご負担いただけますでしょうか。` };
        root.innerHTML = tabs + pickers(S) + `<div class="s17-two"><section class="card s17-sec"><div class="s17-form">
            ${field('fob', inp('fob', S.fob))}${field('freight', inp('freight', S.freight))}${field('rateNow', inp('rate', S.rate == null ? rate : S.rate))}${field('margin', inp('margin', S.margin))}${field('floor', inp('floor', S.floor))}${field('qty', inp('qty', S.qty, '1'))}</div>
            <p class="muted s17-small">${S.rate == null ? esc(S.dest === 'us' ? T('base', { a: auto.base, b: auto.extra }) : auto.scheme ? t(auto.scheme) : '') : ''}</p>
            <label class="s17-r"><span>${esc(T('add'))}</span><input type="range" min="0" max="50" step="0.5" value="${num(S.add)}" data-r="add"><b>+${num(S.add)}</b></label>
            <label class="s17-r"><span>${esc(T('share'))}</span><input type="range" min="0" max="100" step="5" value="${num(S.share)}" data-r="share"><b>${num(S.share)}%</b></label>
            <div class="row"><button type="button" class="chip" data-from08="1">${esc(T('from08'))}</button><button type="button" class="chip" data-reset="1">${esc(T('reset'))}</button></div></section>
          <section><div class="card s17-verdict ${okS ? 'good' : 'bad'}"><b>${esc(T('extra'))} ${$$(R.extra)}</b><p>${esc(verdict)}</p><p class="muted s17-small">${esc(R.maxAdd > 0 ? T('maxAdd', { n: R.maxAdd.toFixed(1) }) : T('maxNeg'))}</p></div>
            <div class="s17-opts">${cell('oAll', R.all)}${cell('oSplit', R.split)}${cell('oNone', R.none)}</div></section></div>
          ${num(S.add) > 0 ? `<section class="card s17-sec"><h4>${esc(T('say'))}</h4>${['ja', 'en', 'zh'].map(l => `<div class="s17-sayl"><span>${esc(sayT[l])}</span><button type="button" class="chip" data-copy="${esc(sayT[l])}">${esc(T('copy'))}</button></div>`).join('')}</section>` : ''}
          <p class="s17-small"><a href="#/17/move">${esc(T('move'))} →</a></p>`;
      };
      const pick = () => { const i = itemOf(S.item); S.fob = i.fob; S.freight = i.freight; S.rate = null; };
      root.addEventListener('click', async e => {
        const d = e.target.closest('[data-dest]'); if (d) { S.dest = d.dataset.dest; S.rate = null; save(); return draw(); }
        const i = e.target.closest('[data-item]'); if (i) { S.item = i.dataset.item; pick(); save(); return draw(); }
        if (e.target.closest('[data-from08]')) {
          const x = Object.assign({}, COST_DEF, store.get('08-in', {})), c = compute(x);
          const back = { japan: 'jp', us: 'us', eu: 'eu', uk: 'uk' }[x.market];
          Object.assign(S, { fob: r2(c.fob), freight: r2(num(x.freightUsd)), margin: r2(c.marginFactory * 100), qty: c.qty, rate: num(x.duty) }); if (back) S.dest = back;
          save(); return draw();
        }
        if (e.target.closest('[data-reset]')) { for (const k of Object.keys(S)) delete S[k]; Object.assign(S, PRE); save(); return draw(); }
        const c = e.target.closest('[data-copy]'); if (c) { try { await navigator.clipboard.writeText(c.dataset.copy); c.textContent = T('copied'); } catch { /* 浏览器不给剪贴板权限就算了 */ } }
      });
      root.addEventListener('change', e => { const k = e.target.dataset.k; if (k) { S[k] = e.target.value === '' ? (k === 'rate' ? null : 0) : Math.max(0, num(e.target.value)); save(); draw(); } });
      root.addEventListener('input', e => { const k = e.target.dataset.r; if (!k) return; S[k] = num(e.target.value); save(); draw(); const n = root.querySelector(`[data-r="${k}"]`); n && n.focus({ preventScroll: true }); });
      return draw();
    }

    /* ---------- 转产比一比 ---------- */
    if (mode === 'move') {
      ctx.setHelp(T('hMove'));
      const S = Object.assign({}, CMP, store.get('17-cmp', {})); S.fob = Object.assign({}, S.fob);
      const save = () => store.set('17-cmp', S);
      const oOf = id => RATES.origins.find(o => o.id === id);
      const draw = () => {
        const it = itemOf(S.item), basis = BASIS[S.dest];
        const fobOf = o => { const v = S.fob[S.item + '|' + o.id]; return v == null ? r2(it.fob * o.fob / 100) : num(v); };
        const info = Object.fromEntries(RATES.origins.map(o => [o.id, rateOf(RATES, US, S.dest, S.item, o.id, S.cnFab, S.prop)]));
        const rows = compareOrigins(RATES.origins.map(o => ({ id: o.id, fob: fobOf(o), freight: it.freight, rate: info[o.id].total + (o.id === 'cn' ? num(S.cnAdd) : 0) })), basis);
        const cnBase = { fob: fobOf(oOf('cn')), freight: it.freight, rate: info.cn.total };
        const swPer = num(S.qty) > 0 ? num(S.sw) / num(S.qty) : 0;
        const best = rows[0], max = Math.max(...rows.map(r => r.landed));
        root.innerHTML = tabs + pickers(S) + `<div class="card s17-sec"><div class="s17-form"><label class="s17-f chk"><input type="checkbox" data-fab="1" ${S.cnFab ? 'checked' : ''}><span>${esc(T('cnFab'))}</span></label>${S.dest === 'us' && US && US.proposed ? `<label class="s17-f chk"><input type="checkbox" data-prop="1" ${S.prop ? 'checked' : ''}><span>${esc(T('prop'))} <a href="#/17/${US.proposed.id}">↗</a></span></label>` : ''}${field('cnAdd', inp('cnAdd', S.cnAdd))}${field('sw', inp('sw', S.sw))}${field('qty', inp('qty', S.qty, '1'))}</div></div>
          <div class="card s17-verdict"><b>${esc(best.id === 'cn' ? T('bestCn', { d: mName(S.dest) }) : T('best', { d: mName(S.dest), o: t(oOf(best.id).name), p: Math.abs(best.diff).toFixed(1), l: oOf(best.id).lead }))}</b></div>
          <div class="s17-origins">${rows.map(r => { const o = oOf(r.id), x = info[r.id], be = r.id === 'cn' ? null : breakEven(cnBase, { fob: r.fob, freight: r.freight, rate: x.total }, basis, swPer);
            const fl = x.flag === 'fabric' ? `<span class="s17-unv">${esc(T('fabNo'))}</span>` : x.flag === 'unk' ? `<span class="s17-unv">${esc(T('fabUnk'))}</span>` : x.flag === 'usunk' ? `<span class="s17-unv">${esc(T('usUnk'))}</span>` : '';
            return `<div class="card s17-o ${r.id === 'cn' ? 'cn' : ''}"><div class="row"><span class="s17-flag">${FLAG[r.id]}</span><b>${esc(t(o.name))}</b><span class="s17-flex"></span><b class="s17-land">${$$(r.landed)}</b>${r.id === 'cn' ? '' : `<span class="${r.diff < 0 ? 's17-good' : 's17-badt'}">${r.diff > 0 ? '+' : ''}${r.diff.toFixed(1)}%</span>`}</div>
              <div class="s17-stack" style="width:${(r.landed / max * 100).toFixed(1)}%"><i style="flex:${r.fob}"></i><i class="f" style="flex:${r.freight}"></i><i class="d" style="flex:${r.duty}"></i></div>
              <div class="s17-okv"><label><span>${esc(T('fobIdx'))}</span><input type="number" step="any" min="0" value="${r.fob}" data-fob="${r.id}" class="${S.fob[S.item + '|' + r.id] != null ? 'mine' : ''}"></label><div><span>${esc(T('duty'))}</span><b>${r2(r.rate)}%</b> <small class="muted">${esc(S.dest === 'us' ? T('base', { a: x.base, b: r2(x.extra + (r.id === 'cn' ? num(S.cnAdd) : 0)) }) : x.flag === 'fabric' || !x.scheme ? T('noPref') : t(x.scheme))}</small> ${fl}</div>
              ${be == null ? '' : `<div><span>${esc(T('be'))}</span><b>${esc(be <= num(S.cnAdd) ? T('beNow', { f: Math.max(0, fobFor(r.landed + swPer, cnBase.freight, info.cn.total + num(S.cnAdd), basis)).toFixed(2) }) : T('beAt', { n: be.toFixed(1) }))}</b></div><div><span>${esc(T('lead'))}</span><b>${esc(T('days', { n: o.lead }))}</b> <span class="s17-unv">${esc(T('est'))}</span></div>`}</div>
              <p class="muted s17-small">${esc(t(o.note))}</p></div>`; }).join('')}</div>
          <div class="row s17-leg s17-small"><span><i></i>FOB</span><span><i class="f"></i>${esc(T('freight'))}</span><span><i class="d"></i>${esc(T('duty'))}</span><span class="s17-flex"></span><button type="button" class="chip" data-reset="1">${esc(T('reset'))}</button></div>
          <section class="card s17-sec"><h4>${esc(T('rule'))}</h4><p>${tm(RATES.fabric_notes[S.dest], { nosay: true })}</p></section>
          <section class="card s17-sec"><h4>${esc(T('srcs'))}</h4><ul class="s17-ul s17-small">${[...RATES.sources, ...(S.dest === 'us' && US ? US.sources || [] : [])].map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a></li>`).join('')}</ul><p class="muted s17-small">HS ${esc(it.hs[S.dest])} · ${esc(T('checked', { d: RATES.checked }))}</p></section>`;
      };
      root.addEventListener('click', e => {
        const d = e.target.closest('[data-dest]'); if (d) { S.dest = d.dataset.dest; save(); return draw(); }
        const i = e.target.closest('[data-item]'); if (i) { S.item = i.dataset.item; save(); return draw(); }
        if (e.target.closest('[data-reset]')) { Object.assign(S, CMP, { dest: S.dest, item: S.item, fob: {} }); save(); draw(); }
      });
      root.addEventListener('change', e => {
        const x = e.target;
        if (x.dataset.fab) S.cnFab = x.checked;
        else if (x.dataset.prop) S.prop = x.checked;
        else if (x.dataset.fob) { const k = S.item + '|' + x.dataset.fob; if (x.value === '') delete S.fob[k]; else S.fob[k] = Math.max(0, num(x.value)); }
        else if (x.dataset.k) S[x.dataset.k] = Math.max(0, num(x.value));
        else return;
        save(); draw();
      });
      return draw();
    }

    /* ---------- 我的盘子 ---------- */
    ctx.setHelp(T('hBook'));
    let msg = '';
    const getB = () => { const s = store.get('17-book', {}); const b = structuredClone(BOOK); for (const m of DEST) Object.assign(b.book[m], (s.book || {})[m]); b.on = (s.on || []).filter(id => SHOCKS.some(x => x.id === id)); b.sh = s.sh || {}; return b; };
    const draw = () => {
      const B = getB();
      const val = (s, k) => num((B.sh[s.id] || {})[k] ?? s[k]);
      const flat = SHOCKS.filter(s => B.on.includes(s.id)).flatMap(s => (s.m === 'all' ? DEST : [s.m]).map(m => ({ id: s.id, market: m, hit: val(s, 'hit'), lose: val(s, 'lose') })));
      const R = stress(B.book, flat);
      const lossOf = id => R.rows.filter(r => r.id === id).reduce((a, r) => a + r.loss, 0);
      const top = DEST.map(m => [m, R.rev ? num(B.book[m].rev) / R.rev * 100 : 0]).sort((a, b) => b[1] - a[1])[0];
      const w = v => T('wan', { n: r2(Math.round(v * 10) / 10) });
      const pctGp = R.gp > 0 ? Math.max(0, R.gpNow / R.gp * 100) : 0;
      root.innerHTML = tabs + `<div class="s17-two"><section class="card s17-sec"><table class="s17-tbl"><tr><th></th><th>${esc(T('rev'))}</th><th>${esc(T('gm'))}</th></tr>${DEST.map(m => `<tr><td>${FLAG[m]} ${esc(mName(m))}</td><td>${`<input type="number" min="0" step="any" value="${num(B.book[m].rev) || ''}" data-b="${m}|rev">`}</td><td><input type="number" min="0" max="100" step="any" value="${num(B.book[m].margin)}" data-b="${m}|margin"></td></tr>`).join('')}</table>
          <div class="row"><button type="button" class="chip" data-exp="1">${esc(T('export'))}</button><label class="chip s17-imp">${esc(T('import'))}<input type="file" accept="application/json" hidden></label><span class="s17-small">${esc(msg)}</span></div></section>
        <section class="card s17-sec">${R.rev ? `<div class="s17-big"><div><span class="muted">${esc(T('gpNow'))}</span><b>${esc(w(R.gp))} → <em class="${R.gpNow < R.gp ? 's17-badt' : ''}">${esc(w(R.gpNow))}</em></b></div><div><span class="muted">${esc(T('revNow'))}</span><b>${esc(w(R.rev))} → ${esc(w(R.revNow))}</b></div></div><div class="s17-gp"><i style="width:${pctGp.toFixed(1)}%"></i></div>${top[1] >= 70 ? `<p class="s17-small">${esc(T('conc', { m: mName(top[0]), p: Math.round(top[1]) }))}</p>` : ''}` : `<p class="muted">${esc(T('fillBook'))}</p>`}</section></div>
        <section class="card s17-sec"><h4>${esc(T('shock'))} <span class="s17-unv">${esc(T('est'))}</span></h4>${SHOCKS.map(s => { const on = B.on.includes(s.id), l = on ? lossOf(s.id) : 0;
          return `<div class="s17-sh ${on ? 'on' : ''}"><label><input type="checkbox" data-on="${s.id}" ${on ? 'checked' : ''}><span>${s.m === 'all' ? '🌐' : FLAG[s.m]} ${esc(T('x_' + s.id))}</span></label><span class="s17-shv"><label>${esc(T('hit'))}<input type="number" min="0" max="100" step="any" value="${val(s, 'hit')}" data-s="${s.id}|hit"></label><label>${esc(T('lose'))}<input type="number" min="0" max="100" step="any" value="${val(s, 'lose')}" data-s="${s.id}|lose"></label><b class="s17-badt">${on && R.rev ? esc(T('loss')) + ' ' + esc(w(l)) : ''}</b></span></div>`; }).join('')}</section>`;
      msg = '';
    };
    root.addEventListener('change', async e => {
      const x = e.target, B = getB();
      if (x.matches('.s17-imp input')) {
        try {
          const j = JSON.parse(await x.files[0].text());
          if (j.app !== '17' || !j.data || typeof j.data !== 'object') throw 0;
          for (const k of KEYS) if (j.data[k] != null) store.set(k, j.data[k]);
          msg = T('impOk');
        } catch { msg = T('impBad'); }
        return draw();
      }
      if (x.dataset.b) { const [m, k] = x.dataset.b.split('|'); B.book[m][k] = Math.max(0, k === 'margin' ? Math.min(100, num(x.value)) : num(x.value)); }
      else if (x.dataset.on) B.on = x.checked ? [...B.on, x.dataset.on] : B.on.filter(i => i !== x.dataset.on);
      else if (x.dataset.s) { const [id, k] = x.dataset.s.split('|'); B.sh[id] = { ...(B.sh[id] || {}), [k]: Math.max(0, Math.min(100, num(x.value))) }; }
      else return;
      store.set('17-book', B); draw();
    });
    root.addEventListener('click', e => {
      if (!e.target.closest('[data-exp]')) return;
      const data = {}; for (const k of KEYS) data[k] = store.get(k, null);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: '17', data }, null, 1)], { type: 'application/json' }));
      a.download = `tariff-risk-${TD}.json`; a.click();
    });
    draw();
  },
};
