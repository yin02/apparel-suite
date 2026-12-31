// 24 谈判与找帮手：练谈判（不用 key 也能玩的 5 轮选择 + 有 key 真对话打分）/ 对方的招数 / 备战卡（让步折成钱）/ 找帮手（岗位 + 平台）/ 我的帮手
import { METERS, order, result, PREP0, prep, ladder, HST, trueCost, rate, helperActs, addDays, selfTest as calcTest } from './nego.js';
import { compute, DEFAULTS as COST_DEF } from '../08-cost-engine/calc.js';
export const selfTest = calcTest;

const MODELS = ['deepseek/deepseek-v4.1-flash', 'google/gemini-3.1-flash-lite'];
const SIDES = ['buyer', 'supplier', 'people'];
const L = {
  drill: { zh: '练谈判', en: 'Drills', ja: '交渉練習' }, tactics: { zh: '对方的招数', en: 'Their tactics', ja: '相手の手口' }, prep: { zh: '备战卡', en: 'Prep sheet', ja: '準備シート' }, hire: { zh: '找帮手', en: 'Hire help', ja: '外注先を探す' }, mine: { zh: '我的帮手', en: 'My helpers', ja: '自分の外注先' },
  loading: { zh: '加载中…', en: 'Loading…', ja: '読み込み中…' }, empty: { zh: '数据还在写，稍后刷新', en: 'Data is still being written', ja: 'データ作成中' },
  drillHelp: { zh: '10 个真会遇到的局面，每个 5 轮：他说一句，你挑一句回，马上看到他的反应和为什么。\n三根条是利润、关系、风险。每局选项顺序都会打乱。\n场景里的价格、赔付比例是练习用的例子，不是行情。\n填了 OpenRouter key 还能自己打字跟 AI 谈，谈完按要点打分。', en: 'Ten real situations, five rounds each: pick a reply, see the reaction and why. The bars are profit, trust and safety. Options are reshuffled every game. Prices and claim percentages are made up for practice.\nWith an OpenRouter key you can also negotiate freely with AI and get scored.', ja: '実際に起きる10場面、各5ラウンド。返答を選ぶと反応と理由がすぐ分かります。バーは利益・信頼・安全。選択肢の順番は毎回変わります。価格や補償率は練習用の例です。\nOpenRouterキーがあればAIと自由に交渉・採点できます。' },
  tacticsHelp: { zh: '他说这句话，其实是什么意思，怎么接，拿什么换。\n没标出处的都是谈判经验，不是规定。', en: 'What the line really means, how to answer, and what to ask for in return. Items without a source are experience, not rules.', ja: 'その一言の本当の意味、返し方、引き換えにもらうもの。出典のないものは経験則です。' },
  prepHelp: { zh: '开谈前填一次：算出底价，把他要的降价、账期、免费样、加急全部折成「每件多少钱」，看还守不守得住。\n下面给你一条越让越小的让步路线和三语说法。\n底价 =（每件成本 + 一次性费用 ÷ 件数）÷（1 − 最低毛利率）。数据只存这台浏览器。', en: 'Fill this in before you talk. It works out your floor price and turns every ask — discount, credit days, free samples, rush — into money per piece.\nFloor = (unit cost + one-off costs ÷ qty) ÷ (1 − minimum margin). Stored in this browser only.', ja: '商談前に記入。下限価格を計算し、値引き・支払サイト・無償サンプル・特急をすべて「1枚あたりの金額」に換算します。\n下限 =（1枚原価 + 一時費用 ÷ 数量）÷（1 − 最低粗利率）。このブラウザにのみ保存。' },
  hireHelp: { zh: '10 种帮手：先看能不能不雇，再看去哪找、怎么付费试单、怎么验收、怎么付钱。\n行情都是估算，下单前自己再问两三家。', en: 'Ten kinds of help: whether you need to hire at all, where to look, paid trials, acceptance and payment. Prices are estimates — get two or three quotes.', ja: '10種類の外注：本当に必要か、どこで探すか、有償トライアル、検収、支払い。相場は目安なので2〜3件は見積もりを。' },
  mineHelp: { zh: '候选人从「找到」走到「合作」。试单到期、该打分、该付款、没签保密，会自己跑到「要我处理」，办完就消失。\n真实单价 =（付他的钱 + 平台费 + 我返工的时间）÷ 能用的件数。\n数据只存这台浏览器，换设备用导出 / 导入。', en: 'Move people from found to working. Due trials, scoring, payments and missing NDAs surface by themselves and vanish once done.\nTrue unit cost = (fee + platform fee + my rework time) ÷ usable pieces. Stored in this browser only; use export / import to move.', ja: '候補を「発見」から「取引中」へ。期限・採点・支払い・NDA未締結は自動で「要対応」に出て、済めば消えます。\n実質単価 =（報酬 + 手数料 + 自分の手直し時間）÷ 使えた数。このブラウザにのみ保存。' },
  all: { zh: '全部', en: 'All', ja: 'すべて' }, buyer: { zh: '对买家', en: 'With buyers', ja: '買い手と' }, supplier: { zh: '对供应商', en: 'With suppliers', ja: '仕入先と' }, people: { zh: '对人', en: 'With people', ja: '人と' },
  lv1: { zh: '入门', en: 'Easy', ja: '初級' }, lv2: { zh: '中等', en: 'Medium', ja: '中級' }, lv3: { zh: '难', en: 'Hard', ja: '上級' },
  spk_ja: { zh: '日语', en: 'Japanese', ja: '日本語' }, spk_en: { zh: '英语', en: 'English', ja: '英語' }, spk_zh: { zh: '中文', en: 'Chinese', ja: '中国語' },
  best: { zh: '最好 {n} 分', en: 'Best {n}', ja: '最高 {n} 点' }, notPlayed: { zh: '没练过', en: 'Not played', ja: '未挑戦' }, again80: { zh: '再练一次', en: 'Try again', ja: 'もう一度' },
  back: { zh: '← 全部场景', en: '← All drills', ja: '← 一覧へ' }, who: { zh: '对方是谁', en: 'Who they are', ja: '相手' }, setup: { zh: '局面', en: 'Situation', ja: '状況' }, goal: { zh: '目标', en: 'Goal', ja: '目標' }, floor: { zh: '底线', en: 'Walk-away line', ja: '譲れない線' },
  money: { zh: '利润', en: 'Profit', ja: '利益' }, trust: { zh: '关系', en: 'Trust', ja: '信頼' }, risk: { zh: '安全', en: 'Safety', ja: '安全' },
  round: { zh: '第 {i} / {n} 轮，你怎么回？', en: 'Round {i} / {n} — your reply?', ja: '{i} / {n} ラウンド：どう返す？' },
  g_good: { zh: '漂亮', en: 'Strong', ja: '良い' }, g_ok: { zh: '还行', en: 'Fair', ja: 'まずまず' }, g_bad: { zh: '亏了', en: 'Costly', ja: '損' },
  win: { zh: '谈下来了', en: 'You got the deal', ja: '交渉成功' }, soso: { zh: '谈成了，但让多了', en: 'Deal done, but you gave too much', ja: '成立したが譲りすぎ' }, lose: { zh: '这局亏了', en: 'You lost this one', ja: '今回は失敗' }, stopped: { zh: '谈崩了', en: 'Talks broke down', ja: '決裂' },
  hidden: { zh: '他没说出口的', en: 'What they did not tell you', ja: '相手が言わなかったこと' }, lesson: { zh: '带走这 3 条', en: 'Take these away', ja: '今回の学び' }, phrases: { zh: '背下来的 3 句', en: 'Lines to memorise', ja: '覚える3文' }, better: { zh: '更好的回法', en: 'Stronger reply', ja: 'より良い返し' }, replay: { zh: '再来一局', en: 'Play again', ja: 'もう一局' }, review: { zh: '逐轮复盘', en: 'Round by round', ja: 'ラウンドごとの振り返り' }, nextD: { zh: '下一个场景', en: 'Next drill', ja: '次の場面' },
  aiT: { zh: '自己打字跟 AI 谈', en: 'Negotiate freely with AI', ja: 'AIと自由に交渉' }, aiStart: { zh: '开始', en: 'Start', ja: '開始' }, send: { zh: '发送', en: 'Send', ja: '送信' }, fin: { zh: '结束并打分', en: 'Finish & score', ja: '終了して採点' }, clr: { zh: '清空重来', en: 'Clear', ja: 'クリア' }, thinking: { zh: '…', en: '…', ja: '…' }, typePh: { zh: '用{l}回，也可以先写中文', en: 'Reply in {l}', ja: '{l}で返信' }, aiFail: { zh: 'AI 没回：{e}', en: 'AI failed: {e}', ja: 'AIエラー：{e}' }, aiMark: { zh: 'AI 打的分，仅供参考', en: 'Scored by AI — for reference only', ja: 'AIによる採点（参考）' },
  keyPh: { zh: 'OpenRouter key', en: 'OpenRouter key', ja: 'OpenRouter キー' }, keySave: { zh: '保存', en: 'Save', ja: '保存' }, keyDel: { zh: '删掉 key', en: 'Remove key', ja: 'キーを削除' }, keyNote: { zh: '只存在这台浏览器，直接发给 openrouter.ai；和 11 外贸三语共用。', en: 'Stored in this browser only and sent straight to openrouter.ai; shared with app 11.', ja: 'このブラウザにのみ保存し、openrouter.ai に直接送信。11番と共用。' },
  means: { zh: '其实是什么意思', en: 'What it means', ja: '本当の意味' }, doT: { zh: '怎么应对', en: 'How to respond', ja: '対応' }, sayT: { zh: '可以这样回', en: 'You can say', ja: 'こう返す' }, dont: { zh: '别这样', en: 'Avoid', ja: 'やってはいけない' }, trade: { zh: '要让就换', en: 'If you give, get', ja: '譲るなら引き換えに' },
  exp: { zh: '经验', en: 'Experience', ja: '経験則' }, ver: { zh: '有出处', en: 'Sourced', ja: '出典あり' }, unver: { zh: '未核实', en: 'Unverified', ja: '未確認' }, est: { zh: '估算', en: 'Estimate', ja: '目安' }, notyet: { zh: '没核实：', en: 'Not verified: ', ja: '未確認：' }, checked: { zh: '核对日期 {d}', en: 'Checked {d}', ja: '確認日 {d}' },
  p_base: { zh: '我的报价', en: 'My quote', ja: '自社の見積' }, p_ask: { zh: '他要的', en: 'What they ask', ja: '相手の要求' }, price: { zh: '报价 / 件', en: 'Quote / pc', ja: '見積単価' }, cost: { zh: '成本 / 件', en: 'Cost / pc', ja: '原価 / 枚' }, qty: { zh: '件数', en: 'Quantity', ja: '数量' }, fixed: { zh: '一次性费用（打样、版费、开裁）', en: 'One-off costs (samples, pattern, set-up)', ja: '一時費用（サンプル・型・段取り）' }, minM: { zh: '最低毛利率 %', en: 'Minimum margin %', ja: '最低粗利率 %' }, curr: { zh: '货币', en: 'Currency', ja: '通貨' }, rate: { zh: '资金成本 % / 年', en: 'Cost of money % / yr', ja: '資金コスト % / 年' }, dep0: { zh: '原来谈的定金 %', en: 'Current deposit %', ja: '現在の前金 %' }, lead: { zh: '备料到出货天数', en: 'Days, materials to shipment', ja: '材料手配〜出荷の日数' },
  cut: { zh: '降价 %', en: 'Discount %', ja: '値引き %' }, days: { zh: '出货后晚付几天', en: 'Days of credit after shipment', ja: '出荷後の支払サイト（日）' }, dep1: { zh: '他只肯付的定金 %', en: 'Deposit they offer %', ja: '相手提示の前金 %' }, samples: { zh: '免费样衣件数', en: 'Free samples', ja: '無償サンプル枚数' }, sampleCost: { zh: '一件样衣成本', en: 'Cost per sample', ja: 'サンプル1枚の原価' }, rush: { zh: '加急多花 / 件', en: 'Rush cost / pc', ja: '特急の追加費 / 枚' }, newQty: { zh: '他实际下的件数', en: 'Quantity they will order', ja: '実際の発注数' },
  t_cut: { zh: '降价', en: 'Discount', ja: '値引き' }, t_days: { zh: '晚付款占的利息', en: 'Interest on late payment', ja: '支払い遅れの金利' }, t_dep: { zh: '定金变少占的利息', en: 'Interest on the smaller deposit', ja: '前金減の金利' }, t_samples: { zh: '免费样衣', en: 'Free samples', ja: '無償サンプル' }, t_rush: { zh: '加急', en: 'Rush', ja: '特急' }, t_newQty: { zh: '件数变化摊的费用', en: 'One-off costs spread over new qty', ja: '数量変更による一時費用' }, t_sum: { zh: '合计让出 / 件', en: 'Total given / pc', ja: '譲歩合計 / 枚' }, perPc: { zh: '每件', en: 'Per pc', ja: '1枚あたり' },
  floorP: { zh: '底价', en: 'Floor price', ja: '下限価格' }, effP: { zh: '实际等于卖', en: 'Effectively sold at', ja: '実質の売値' }, marg: { zh: '毛利率', en: 'Margin', ja: '粗利率' }, okV: { zh: '守得住：全答应，还比底价高 {n}。但先换条件再答应。', en: 'You can hold: even giving everything you stay {n} above the floor. Still, trade before you agree.', ja: '守れます。すべて受けても下限を {n} 上回ります。ただし、必ず条件と引き換えに。' }, badV: { zh: '守不住：全答应就比底价低 {n}。至少拿掉一项，或者换回同样多的钱。', en: 'You cannot hold: giving everything puts you {n} below the floor. Drop one item or win the same amount back.', ja: '守れません。すべて受けると下限を {n} 下回ります。1つ外すか、同額を取り返してください。' },
  sameQ: { zh: '降 {c}% 以后，要卖 {n} 件才赚回原来 {q} 件的钱。', en: 'After a {c}% cut you must sell {n} pcs to earn what {q} pcs earned.', ja: '{c}% 値引きすると、{q} 枚分の利益には {n} 枚の販売が必要です。' }, sameNo: { zh: '降 {c}% 以后每件都亏，卖多少都赚不回来。', en: 'After a {c}% cut every piece loses money — no volume fixes that.', ja: '{c}% 値引きすると1枚ごとに赤字。数量では取り返せません。' },
  ladT: { zh: '让步路线（一次比一次小，每步都要换东西）', en: 'Concession plan (each step smaller, each step traded)', ja: '譲歩プラン（段階ごとに小さく、必ず引き換えに）' }, noRoom: { zh: '报价没有高出底价，不能再降，只能换条件。', en: 'Your quote is not above the floor: trade terms, not price.', ja: '見積が下限を上回っていません。価格ではなく条件で交渉を。' }, stepN: { zh: '第 {i} 步', en: 'Step {i}', ja: '第{i}段階' }, gives: { zh: '让 {n}（{p}%）', en: 'give {n} ({p}%)', ja: '{n}（{p}%）譲る' }, copy: { zh: '复制', en: 'Copy', ja: 'コピー' }, copied: { zh: '已复制', en: 'Copied', ja: 'コピー済み' }, from08: { zh: '从 08 成本计算器带入', en: 'Load from app 08', ja: '08番から読み込む' }, reset: { zh: '恢复示例', en: 'Reset', ja: '例に戻す' }, needNum: { zh: '报价要大于 0。', en: 'The quote must be above 0.', ja: '見積単価は0より大きくしてください。' },
  roles: { zh: '找谁', en: 'Roles', ja: '職種' }, plats: { zh: '去哪找', en: 'Platforms', ja: '探す場所' }, alt: { zh: '先别雇', en: 'Before hiring', ja: 'まず雇わずに' }, keep: { zh: '自己要盯的', en: 'Keep in-house', ja: '自分で見る部分' }, mkt: { zh: '行情', en: 'Going rate', ja: '相場' }, where: { zh: '去哪找', en: 'Where', ja: '探す場所' }, brief: { zh: '发布需求直接贴', en: 'Job post to paste', ja: '募集文（貼り付け用）' }, trialT: { zh: '付费试单', en: 'Paid trial', ja: '有償トライアル' }, crit: { zh: '怎么验收', en: 'Acceptance scoring', ja: '検収の基準' }, ask: { zh: '先问这 3 句', en: 'Ask first', ja: '最初に聞く3つ' }, red: { zh: '看到就别合作', en: 'Red flags', ja: '危険信号' }, payT: { zh: '怎么付钱', en: 'How to pay', ja: '支払い方' }, contract: { zh: '约定里要写', en: 'Put in the agreement', ja: '契約に入れる項目' }, addR: { zh: '记一个候选人', en: 'Add a candidate', ja: '候補を登録' },
  fee: { zh: '雇主手续费', en: 'Client fee', ja: '発注側手数料' }, protect: { zh: '钱怎么保管', en: 'Payment protection', ja: '支払い保護' }, how: { zh: '步骤', en: 'Steps', ja: '手順' }, limit: { zh: '我们能不能用', en: 'Can we use it', ja: '中国から使えるか' }, tips: { zh: '小提醒', en: 'Tips', ja: 'ヒント' }, site: { zh: '官网 ↗', en: 'Site ↗', ja: '公式サイト ↗' }, jp: { zh: '日本', en: 'Japan', ja: '日本' }, cn: { zh: '中国', en: 'China', ja: '中国' }, global: { zh: '全球', en: 'Global', ja: '世界' },
  todo: { zh: '要我处理', en: 'Needs me', ja: '要対応' }, none: { zh: '现在没有要处理的', en: 'Nothing to do right now', ja: '対応待ちはありません' }, st_found: { zh: '找到', en: 'Found', ja: '発見' }, st_trial: { zh: '试单中', en: 'On trial', ja: 'トライアル中' }, st_work: { zh: '合作', en: 'Working', ja: '取引中' }, st_stop: { zh: '停用', en: 'Stopped', ja: '終了' },
  noMine: { zh: '还没有候选人。从「找帮手」里点「记一个候选人」，或者先看示例。', en: 'No one yet. Add a candidate from Hire help, or load the example.', ja: 'まだいません。「外注先を探す」から登録するか、例を表示。' }, demo: { zh: '看示例', en: 'Load example', ja: '例を表示' }, add: { zh: '+ 加一个', en: '+ Add', ja: '+ 追加' }, exportB: { zh: '导出', en: 'Export', ja: '書き出し' }, importB: { zh: '导入', en: 'Import', ja: '読み込み' }, imported: { zh: '导入了 {n} 个', en: 'Imported {n}', ja: '{n} 件読み込みました' }, badFile: { zh: '这个文件读不了', en: 'Could not read this file', ja: 'このファイルは読めません' },
  hname: { zh: '名字 / 代号', en: 'Name / nickname', ja: '名前・呼び名' }, hrole: { zh: '岗位', en: 'Role', ja: '職種' }, hst: { zh: '状态', en: 'Status', ja: '状態' }, hplat: { zh: '从哪找到', en: 'Found on', ja: '見つけた場所' }, hlink: { zh: '主页 / 联系方式', en: 'Profile / contact', ja: 'プロフィール・連絡先' }, hdue: { zh: '试单截止', en: 'Trial due', ja: 'トライアル期限' }, hfee: { zh: '付他的钱', en: 'Fee paid', ja: '報酬' }, hplatp: { zh: '平台费 %', en: 'Platform fee %', ja: '手数料 %' }, hfix: { zh: '我返工几小时', en: 'My rework hours', ja: '手直し時間' }, hhour: { zh: '我一小时值多少', en: 'My hourly value', ja: '自分の時給' }, hacc: { zh: '能用的件数 / 页数', en: 'Usable pieces / pages', ja: '使えた数' }, note: { zh: '备注', en: 'Note', ja: 'メモ' }, deliv: { zh: '试单交了', en: 'Trial delivered', ja: 'トライアル納品済み' }, nda: { zh: '保密约定签了', en: 'NDA signed', ja: '秘密保持に合意済み' },
  tc: { zh: '真实单价', en: 'True unit cost', ja: '実質単価' }, marks: { zh: '验收打分（1–5）', en: 'Score the work (1–5)', ja: '検収の採点（1〜5）' }, scoreN: { zh: '{n} 分', en: '{n} pts', ja: '{n} 点' }, ms: { zh: '分期付款：先验收，后付钱', en: 'Milestones: accept first, then pay', ja: '分割払い：検収してから支払う' }, msAdd: { zh: '+ 加一期', en: '+ Milestone', ja: '+ 追加' }, msWhat: { zh: '交什么', en: 'Deliverable', ja: '納品物' }, msAmt: { zh: '金额', en: 'Amount', ja: '金額' }, msOk: { zh: '验收了', en: 'Accepted', ja: '検収済' }, msPaid: { zh: '付了', en: 'Paid', ja: '支払済' }, del: { zh: '删掉', en: 'Delete', ja: '削除' }, delAsk: { zh: '再点一次就删', en: 'Tap again to delete', ja: 'もう一度押すと削除' }, backM: { zh: '← 我的帮手', en: '← My helpers', ja: '← 外注先一覧' },
  a_early: { zh: '没验收就付了：{x}', en: 'Paid before acceptance: {x}', ja: '検収前に支払い済み：{x}' }, a_pay: { zh: '验收完该付款：{x}', en: 'Accepted, pay now: {x}', ja: '検収済み、支払いを：{x}' }, a_late: { zh: '过期没交：{x}', en: 'Overdue: {x}', ja: '納期超過：{x}' }, a_stale: { zh: '找到一周了，给个试单或者放掉', en: 'Found a week ago — start a trial or drop', ja: '発見から1週間。試すか見送るか決める' }, a_trialLate: { zh: '试单过期没交', en: 'Trial overdue', ja: 'トライアル納期超過' }, a_mark: { zh: '试单交了，去打分', en: 'Trial delivered — score it', ja: 'トライアル納品済み。採点を' }, a_decide: { zh: '试单 {x} 分，定下来用不用', en: 'Trial scored {x} — decide', ja: 'トライアル {x} 点。採否を決める' }, a_nda: { zh: '没签保密，先别给未上市的款', en: 'No NDA — do not share unreleased designs', ja: 'NDA未締結。未発表デザインは渡さない' }, a_low: { zh: '验收只有 {x} 分，换人或重新约定', en: 'Only {x} — replace or reset expectations', ja: '{x} 点のみ。交代か条件の見直しを' },
  msgBuyer: { zh: '相关：', en: 'Related: ', ja: '関連：' }, more: { zh: '词和邮件去 11', en: 'Words & emails: app 11', ja: '用語・メールは11番' },
};
const TALK = [
  { zh: '单价到 {p} 可以，条件是数量加到 {n} 件以上。', en: 'We can do {p} per piece if you raise the order to {n} pieces or more.', ja: '数量を{n}枚以上にしていただければ、単価{p}で対応いたします。' },
  { zh: '如果定金 {d}%、出货前付清尾款，单价可以到 {p}。', en: 'With a {d}% deposit and the balance before shipment, we can go to {p} per piece.', ja: '前金{d}％、残金を出荷前にお支払いいただけるなら、単価{p}まで対応可能です。' },
  { zh: '到 {p}，我们能让的基本都让了。这周内确认，我就按这个价排产。', en: 'At {p}, we have given nearly all we can. If you confirm this week, we will schedule production at this price.', ja: '{p}で、ほぼ精一杯の価格です。今週中にご確定いただければ、この単価で生産を組みます。' },
];
const SYM = { CNY: 'RMB ', USD: 'USD ', JPY: 'JPY ' };   // 写给日本客户看的，不能用 ¥（会被当成日元）
const FILES = ['drills', 'tactics', 'roles', 'platforms'];
let D = null;
async function load() { D = Object.fromEntries(await Promise.all(FILES.map(async f => [f, await fetch(`data/24/${f}.json`).then(r => (r.ok ? r.json() : [])).catch(() => [])]))); }
function ensureCss() { if (document.getElementById('css-24')) return; const l = document.createElement('link'); l.id = 'css-24'; l.rel = 'stylesheet'; l.href = 'apps/24-negotiation-helpers/app.css'; document.head.appendChild(l); }
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const getKey = () => localStorage.getItem('as-or-key') || '';   // 和 09 / 11 共用
async function ai(messages, max = 700, temp = 0.6) {
  let last;
  for (const model of MODELS) {
    try {
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', headers: { Authorization: 'Bearer ' + getKey(), 'Content-Type': 'application/json', 'X-Title': 'Apparel Trade Toolkit' }, body: JSON.stringify({ model, messages, temperature: temp, max_tokens: max }) });
      const j = await r.json().catch(() => ({})), txt = j.choices?.[0]?.message?.content;
      if (r.ok && txt) return txt.trim();
      last = new Error(j.error?.message || 'HTTP ' + r.status);
      if (r.status === 401) break;
    } catch (e) { last = e; }
  }
  throw last;
}

async function render(el, ctx) {
  const { t, tm, esc, store, say } = ctx, ns = { nosay: true };
  ensureCss();
  const T = (k, o) => (t(L[k]) || k).replace(/\{(\w+)\}/g, (_, x) => (o || {})[x] ?? '');
  if (!D) { el.innerHTML = `<div class="muted">${esc(T('loading'))}</div>`; await load(); }
  if (!D.drills.length) { D = null; el.innerHTML = `<div class="card" style="padding:20px">${esc(T('empty'))}</div>`; return; }
  const [s0, s1] = (ctx.sub || '').split('/');
  const mode = ['tactics', 'prep', 'hire', 'mine'].includes(s0) ? s0 : 'drill';
  const T0 = today(), root = document.createElement('div');
  root.className = 's24'; el.innerHTML = ''; el.appendChild(root);
  const again = () => render(el, ctx), keep = () => { const y = scrollY; again().then(() => scrollTo(0, y)); };
  const S = store.get('24-helpers', []), save = () => store.set('24-helpers', S);
  const acts = helperActs(S, D.roles, T0), role = Object.fromEntries(D.roles.map(r => [r.id, r])), plat = Object.fromEntries(D.platforms.map(p => [p.id, p]));
  const tabs = `<div class="s24-tabs row">${['drill', 'tactics', 'prep', 'hire', 'mine'].map(m => `<a class="chip ${m === mode ? 'on' : ''}" href="#/24${m === 'drill' ? '' : '/' + m}">${esc(T(m))}${m === 'mine' && acts.length ? ` <b>${acts.length}</b>` : ''}</a>`).join('')}</div>`;
  ctx.setHelp(T(mode + 'Help'));
  const ul = (a, g = 'ul', o = ns) => `<${g}>${(a || []).map(x => `<li>${tm(x, o)}</li>`).join('')}</${g}>`;
  const est = `<span class="s24-unv">${esc(T('est'))}</span>`;
  const enja = x => ['en', 'ja'].map(l => `<div class="s24-line"><b>${l === 'en' ? 'EN' : '日'}</b><span>${esc(x[l])}${say(l, x[l])}</span></div>`).join('');
  const tri = x => `<div>${esc(x.zh)}</div>${enja(x)}`;
  const ver = x => (x.verified ? `<span class="s24-ok">${esc(T('ver'))}</span>` : `<span class="s24-unv">${esc(T((x.sources || []).length || (x.unverified || []).length ? 'unver' : 'exp'))}</span>`);
  const srcs = x => ((x.sources || []).length || (x.unverified || []).length ? `<div class="s24-src s24-s">${(x.sources || []).map(r => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)} ↗</a>${r.note ? `<span class="muted"> ${esc(t(r.note))}</span>` : ''}`).join('<br>')}${(x.unverified || []).length ? `<div class="warnline">${esc(T('notyet'))}${x.unverified.map(u => esc(t(u))).join('；')}</div>` : ''}<div class="muted">${esc(T('checked', { d: x.checked }))}</div></div>` : '');
  const opt = (o, v) => o.map(([k, n]) => `<option value="${esc(k)}" ${String(v ?? '') === k ? 'selected' : ''}>${esc(n)}</option>`).join('');
  const copyBtn = s => `<button type="button" class="chip sm" data-copy="${esc(s)}">${esc(T('copy'))}</button>`;
  root.addEventListener('click', async e => { const c = e.target.closest('[data-copy]'); if (c) try { await navigator.clipboard.writeText(c.dataset.copy); c.textContent = T('copied'); } catch { /* 没给剪贴板权限 */ } });
  const side = s => `<span class="tag g-${s}">${esc(T(s))}</span>`;

  /* ---------- 练谈判：列表 ---------- */
  const best = store.get('24-best', {});
  if (mode === 'drill' && !D.drills.some(d => d.id === s0)) {
    const F = store.get('24-side', '');
    // 没练过的在前，其次分低的；80 分以上沉底
    const rank = d => (best[d.id] == null ? -1 : best[d.id] >= 80 ? 1000 : best[d.id]);
    root.innerHTML = tabs + `<div class="row s24-bar">${['', ...SIDES].map(s => `<button class="chip ${F === s ? 'on' : ''}" data-s="${s}">${esc(T(s || 'all'))}</button>`).join('')}<span class="s24-flex"></span><a class="s24-s" href="#/11">${esc(T('more'))} →</a></div><div class="s24-grid">` + D.drills.filter(d => !F || d.side === F).sort((a, b) => rank(a) - rank(b) || a.level - b.level).map(d => `<a class="card s24-card" href="#/24/${d.id}"><div class="row">${side(d.side)}<span class="s24-pill">${esc(T('spk_' + d.lang))}</span><span class="s24-pill">${esc(T('lv' + d.level))}</span></div><h3>${tm(d.name, ns)}</h3><p class="muted s24-s">${esc(t(d.goal))}</p><div class="s24-foot s24-s ${best[d.id] >= 80 ? 'ok' : 'muted'}">${best[d.id] == null ? esc(T('notPlayed')) : esc(T('best', { n: best[d.id] })) + (best[d.id] < 80 ? ' · ' + esc(T('again80')) : ' ✓')}</div></a>`).join('') + '</div>';
    root.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { store.set('24-side', b.dataset.s); again(); } });
    return;
  }

  /* ---------- 练谈判：一局 ---------- */
  if (mode === 'drill') {
    const d = D.drills.find(x => x.id === s0), GK = '24-game-' + d.id, G = store.get(GK, null) || { seed: 1 + Math.floor(Math.random() * 1e9), picks: [] };
    const CK = '24-chat-' + d.id, chat = store.get(CK, []), SK = '24-score-' + d.id;
    // 对方说外语的场景：界面语言一行 + 对方那种语言一行（带 🔊）
    const line = x => (d.lang === 'zh' || ctx.lang === 'mix' || ctx.lang === d.lang ? tm(x) : `${esc(t(x))}<span class="alt">${esc(x[d.lang])}${say(d.lang, x[d.lang])}</span>`);
    const scoreBox = () => { const j = store.get(SK, null); return j ? `<p class="warnline">${esc(T('aiMark'))}</p><div class="s24-score">${esc(j.score)}</div><ul>${(Array.isArray(j.items) ? j.items : []).map(i => `<li>${i.ok ? '✅' : '❌'} ${esc(i.point)} <span class="muted">${esc(i.note)}</span></li>`).join('')}</ul>${(Array.isArray(j.better) ? j.better : []).map(x => `<div class="s24-fb good"><s class="muted">${esc(x.mine)}</s><div>${esc(x.better)}</div><div class="muted">${esc(x.zh)}</div></div>`).join('')}` : ''; };
    const aiBox = () => `<details class="card s24-sec s24-ai" ${chat.length ? 'open' : ''}><summary><b>${esc(T('aiT'))}</b></summary>${getKey() ? `<div class="s24-chat" style="margin-top:8px">${chat.map(c => `<div class="s24-b ${c.role === 'user' ? 'me' : ''}">${esc(c.text)}${c.zh ? `<span class="alt">${esc(c.zh)}</span>` : ''}</div>`).join('')}</div>
      ${chat.length ? `<textarea class="s24-in" data-ta rows="2" placeholder="${esc(T('typePh', { l: T('spk_' + d.lang) }))}"></textarea><div class="row" style="margin-top:8px"><button class="chip on" data-send>${esc(T('send'))}</button><button class="chip" data-fin ${chat.some(c => c.role === 'user') ? '' : 'disabled'}>${esc(T('fin'))}</button><button class="chip" data-clr>${esc(T('clr'))}</button></div>` : `<button class="chip on" data-start>${esc(T('aiStart'))}</button>`}<div class="s24-aim warnline"></div><div class="s24-sb">${scoreBox()}</div><button class="chip sm" data-kdel>${esc(T('keyDel'))}</button>`
      : `<div class="row" style="margin-top:8px"><input class="s24-in" type="password" autocomplete="off" data-kin placeholder="${esc(T('keyPh'))}"><button class="chip on" data-ksave>${esc(T('keySave'))}</button></div><p class="muted s24-s">${esc(T('keyNote'))}</p>`}</details>`;
    const draw = scroll => {
      const R = result(d, G.picks), i = G.picks.length;
      const fb = (o, r) => { const b = r.options.find(x => x.grade === 'good'); return `<div class="s24-b">${line(o.react)}</div><div class="s24-fb ${o.grade}"><b>${esc(T('g_' + o.grade))}</b> <span class="muted">${METERS.filter(k => o.fx[k]).map(k => `${esc(T(k))} ${o.fx[k] > 0 ? '+' : ''}${o.fx[k]}`).join('　')}</span><div>${tm(o.why, ns)}</div>${R.done && o !== b ? `<div style="margin-top:6px"><b>${esc(T('better'))}</b><div>${line(b.say)}</div><div class="muted">${tm(b.why, ns)}</div></div>` : ''}</div>`; };
      const past = G.picks.map((p, n) => { const r = d.rounds[n], o = r.options[p]; return `<div class="s24-b">${line(r.them)}</div><div class="s24-b me">${line(o.say)}</div>${fb(o, r)}`; }).join('');
      const nx = [...D.drills].filter(x => x.id !== d.id).sort((a, b) => (best[a.id] ?? -1) - (best[b.id] ?? -1))[0];
      root.innerHTML = tabs + `<div class="s24-play"><a class="s24-back" href="#/24">${esc(T('back'))}</a><div class="card s24-head"><div class="row">${side(d.side)}<span class="s24-pill">${esc(T('spk_' + d.lang))}</span><span class="s24-pill">${esc(T('lv' + d.level))}</span></div><h2>${tm(d.name, ns)}</h2></div>
        <div class="card s24-brief">${['setup', 'who', 'goal', 'floor'].map(k => `<div><small>${esc(T(k))}</small><span>${tm(d[k], ns)}</span></div>`).join('')}</div>
        <div class="s24-meter">${METERS.map(k => `<div class="${R.m[k] < 40 ? 'lo' : R.m[k] > 65 ? 'hi' : ''}">${esc(T(k))} <b>${R.m[k]}</b><i><i style="width:${R.m[k]}%"></i></i></div>`).join('')}</div>`
        + (R.done ? `<section class="card s24-sec s24-end"><div class="row"><span class="s24-score">${R.score}</span><b>${esc(T(R.stopped ? 'stopped' : R.grade))}</b><span class="s24-flex"></span><button class="chip on" data-re>${esc(T('replay'))}</button><a class="chip" href="#/24/${nx.id}">${esc(T('nextD'))} →</a></div>
          <h4>${esc(T('hidden'))}</h4><p>${tm(d.hidden, ns)}</p><h4>${esc(T('lesson'))}</h4>${ul(d.lesson)}<h4>${esc(T('phrases'))}</h4>${d.phrases.map(x => `<div style="margin-bottom:8px">${tri(x)}</div>`).join('')}</section><h4 class="s24-h">${esc(T('review'))}</h4>${past}`
          : `${past}<div class="s24-cur"><div class="s24-b">${line(d.rounds[i].them)}</div><h4 class="s24-h">${esc(T('round', { i: i + 1, n: d.rounds.length }))}</h4>${order(3, G.seed + i * 7919).map(k => `<div class="s24-opt" role="button" tabindex="0" data-o="${k}">${line(d.rounds[i].options[k].say)}</div>`).join('')}</div>`)
        + aiBox() + '</div>';
      if (scroll) root.querySelector(R.done ? '.s24-end' : '.s24-fb:nth-last-of-type(1), .s24-cur')?.scrollIntoView({ block: R.done ? 'center' : 'start', behavior: 'smooth' });
    };
    const pick = k => {
      G.picks.push(k); store.set(GK, G);
      const R = result(d, G.picks); if (R.done) { best[d.id] = Math.max(best[d.id] ?? 0, R.score); store.set('24-best', best); }
      draw(true);
    };
    const sys = `Role-play a business negotiation for training. You are: ${d.who.en} Situation: ${d.setup.en} Hidden truth only you know (reveal only if asked good questions): ${d.hidden.en} The trainee works for a Chinese garment factory and wants: ${d.goal.en}. Stay in character, speak only ${{ ja: 'natural Japanese business speech', en: 'natural business English', zh: '自然的中文口语' }[d.lang]}, 1-3 short sentences per turn. Push back realistically; concede only when offered something real in return. Never coach.${d.lang === 'zh' ? '' : ' After your line add a new line starting with 〔中〕 and a Chinese translation of it.'}`;
    const split = s => { const i = s.indexOf('〔中〕'); return i < 0 ? { text: s.trim() } : { text: s.slice(0, i).trim(), zh: s.slice(i + 3).trim() }; };
    const turn = async () => {
      const note = root.querySelector('.s24-aim'); note.textContent = T('thinking');
      try {
        const r = split(await ai([{ role: 'system', content: sys }, { role: 'user', content: '(start with your first line)' }, ...chat.map(c => ({ role: c.role, content: c.text + (c.zh ? '\n〔中〕' + c.zh : '') }))], 300));
        chat.push({ role: 'assistant', ...r }); store.set(CK, chat); draw(); const b = root.querySelector('.s24-chat'); if (b) b.scrollTop = 1e6;
      } catch (er) { draw(); root.querySelector('.s24-aim').textContent = T('aiFail', { e: er.message }); }
    };
    root.addEventListener('click', async e => {
      if (e.target.closest('.say')) return;
      const o = e.target.closest('[data-o]'); if (o) return pick(+o.dataset.o);
      const b = e.target.closest('button'); if (!b) return; const k = b.dataset;
      if ('re' in k) { G.seed = 1 + Math.floor(Math.random() * 1e9); G.picks = []; store.set(GK, G); draw(); scrollTo(0, 0); }
      else if ('ksave' in k) { const v = root.querySelector('[data-kin]').value.trim(); if (v) { localStorage.setItem('as-or-key', v); draw(); root.querySelector('.s24-ai').open = true; } }
      else if ('kdel' in k) { localStorage.removeItem('as-or-key'); draw(); }
      else if ('start' in k) { b.disabled = true; await turn(); }
      else if ('clr' in k) { chat.length = 0; store.set(CK, chat); store.set(SK, null); draw(); root.querySelector('.s24-ai').open = true; }
      else if ('send' in k) { const v = root.querySelector('[data-ta]').value.trim(); if (!v) return; chat.push({ role: 'user', text: v }); store.set(CK, chat); draw(); root.querySelectorAll('.s24-ai button').forEach(x => (x.disabled = true)); await turn(); }
      else if ('fin' in k) {
        b.disabled = true; const note = root.querySelector('.s24-aim'); note.textContent = T('thinking');
        try {
          const raw = await ai([{ role: 'system', content: 'You are a strict but kind negotiation coach for a small Chinese garment factory. Honest negotiation only: lying or bribing scores zero on that point. Reply with JSON only.' }, { role: 'user', content: `Goal: ${d.goal.en}\nWalk-away line: ${d.floor.en}\nRubric:\n${d.rubric.map((r, i) => `${i + 1}. ${r.en}`).join('\n')}\n\nTranscript:\n${chat.map(c => (c.role === 'user' ? 'TRAINEE: ' : 'OTHER: ') + c.text).join('\n')}\n\nReturn {"score":0-100,"items":[{"point":"rubric point in Chinese","ok":true,"note":"one short Chinese sentence"}],"better":[{"mine":"trainee line","better":"improved line in ${{ ja: 'Japanese', en: 'English', zh: 'Chinese' }[d.lang]}","zh":"Chinese meaning"}]} (max 3 better)` }], 900, 0.2);
          const j = JSON.parse(raw.replace(/^[^{]*/, '').replace(/[^}]*$/, '')); store.set(SK, j); draw();
        } catch (er) { note.textContent = T('aiFail', { e: er.message }); b.disabled = false; }
      }
    });
    root.addEventListener('keydown', e => { const o = e.target.closest('[data-o]'); if (o && e.target === o && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(+o.dataset.o); } if (e.target.matches?.('[data-ta]') && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) root.querySelector('[data-send]').click(); });
    draw(); return;
  }

  /* ---------- 对方的招数 ---------- */
  if (mode === 'tactics') {
    const F = store.get('24-tside', '');
    root.innerHTML = tabs + `<div class="row s24-bar">${['', ...SIDES].map(s => `<button class="chip ${F === s ? 'on' : ''}" data-s="${s}">${esc(T(s || 'all'))}</button>`).join('')}</div>` + D.tactics.filter(x => !F || x.side.includes(F)).map(x => `<details class="card s24-d" data-id="${x.id}" ${x.id === s1 ? 'open' : ''}><summary><span class="s24-dn"><b>${esc(t(x.name))}</b><span class="muted s24-s">${esc(t(x.looks))}</span></span><span class="row">${x.side.map(side).join('')}</span></summary>
      <div class="s24-body"><div class="s24-cols"><div><h4>${esc(T('means'))}</h4><p>${tm(x.means, ns)}</p><h4>${esc(T('doT'))}</h4>${ul(x.do, 'ol')}</div><div class="s24-star" style="padding-left:10px"><h4>${esc(T('sayT'))}</h4>${tri(x.say)}${x.trade ? `<h4>${esc(T('trade'))}</h4><p>${tm(x.trade, ns)}</p>` : ''}<h4 class="bad">${esc(T('dont'))}</h4><p>${tm(x.dont, ns)}</p></div></div><div class="row">${ver(x)}</div>${srcs(x)}</div></details>`).join('');
    root.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { store.set('24-tside', b.dataset.s); again(); } });
    if (s1) root.querySelector(`[data-id="${s1}"]`)?.scrollIntoView({ block: 'start' });
    return;
  }

  /* ---------- 备战卡 ---------- */
  if (mode === 'prep') {
    const P = Object.assign({}, PREP0, store.get('24-prep', {}));
    const f = k => `<label>${esc(T(k))}<input class="s24-in" data-p="${k}" type="number" min="0" step="any" inputmode="decimal" value="${esc(P[k])}"></label>`;
    root.innerHTML = tabs + `<div class="s24-pw"><section class="card s24-sec"><fieldset><legend>${esc(T('p_base'))}</legend>${['price', 'cost', 'qty', 'fixed', 'minM'].map(f).join('')}<label>${esc(T('curr'))}<select class="s24-in" data-p="cur">${opt(Object.keys(SYM).map(x => [x, x]), P.cur)}</select></label>${['dep0', 'lead', 'rate'].map(f).join('')}</fieldset>
      <fieldset><legend>${esc(T('p_ask'))}</legend>${['cut', 'days', 'dep1', 'samples', 'sampleCost', 'rush', 'newQty'].map(f).join('')}</fieldset><div class="row"><button class="chip" data-from08>${esc(T('from08'))}</button><button class="chip" data-reset>${esc(T('reset'))}</button></div></section><div class="s24-out"></div></div>`;
    const draw = () => {
      const out = root.querySelector('.s24-out'), m = x => (x < 0 ? '−' : '') + SYM[P.cur] + Math.abs(x).toFixed(2), pc = x => (x * 100).toFixed(1) + '%';
      if (!(+P.price > 0)) { out.innerHTML = `<div class="card s24-sec warnline">${esc(T('needNum'))}</div>`; return; }
      const r = prep(P), lad = ladder(+P.price, r.floor);
      out.innerHTML = `<section class="card s24-sec"><div class="s24-kv">${[['floorP', m(r.floor)], ['effP', m(r.eff)], ['marg', `${pc(r.m0)} → ${pc(r.m1)}`]].map(([k, v]) => `<div><span>${esc(T(k))}</span><b>${v}</b></div>`).join('')}</div>
        <table class="s24-t"><tr><th>${esc(T('p_ask'))}</th><th>${esc(T('perPc'))}</th></tr>${r.items.filter(x => x.v).map(x => `<tr><td>${esc(T('t_' + x.k))}</td><td>${m(x.v)}</td></tr>`).join('')}<tr><td><b>${esc(T('t_sum'))}</b></td><td><b>${m(r.sum)}</b></td></tr></table>
        <div class="s24-vd ${r.ok ? '' : 'bad'}">${esc(T(r.ok ? 'okV' : 'badV', { n: m(Math.abs(r.eff - r.floor)) }))}</div>${+P.cut > 0 ? `<p style="margin-top:8px">${esc(r.same ? T('sameQ', { c: P.cut, n: r.same, q: P.qty }) : T('sameNo', { c: P.cut }))}</p>` : ''}</section>
        <section class="card s24-sec"><h4>${esc(T('ladT'))}</h4>${lad.length ? lad.map((x, i) => {
          const n = prep({ ...P, cut: ((+P.price - x.at) / +P.price) * 100 }).same, o = { p: SYM[P.cur] + x.at.toFixed(2), n, d: Math.max(30, +P.dep0) }, y = Object.fromEntries(['zh', 'en', 'ja'].map(l => [l, TALK[i][l].replace(/\{(\w)\}/g, (_, k) => o[k])]));
          return `<div class="s24-stepc"><div class="row"><b>${esc(T('stepN', { i: i + 1 }))}　${m(x.at)}</b><span class="muted">${esc(T('gives', { n: m(x.give), p: (x.pct * 100).toFixed(1) }))}</span></div><div>${esc(y.zh)}</div>${['en', 'ja'].map(l => `<div class="s24-line"><b>${l === 'en' ? 'EN' : '日'}</b><span>${esc(y[l])} ${copyBtn(y[l])}</span></div>`).join('')}</div>`; }).join('') : `<p>${esc(T('noRoom'))}</p>`}</section>`;
    };
    const st = () => store.set('24-prep', P);
    root.addEventListener('input', e => { const k = e.target.dataset.p; if (!k) return; const old = P[k]; P[k] = k === 'cur' ? e.target.value : Math.max(0, +e.target.value || 0);
      const twin = { qty: 'newQty', dep0: 'dep1' }[k]; if (twin && P[twin] === old) { P[twin] = P[k]; root.querySelector(`[data-p=${twin}]`).value = P[k]; }   // 没单独改过就跟着走
      st(); draw(); });
    root.addEventListener('click', e => {
      if (e.target.closest('[data-reset]')) { store.set('24-prep', {}); again(); }
      if (e.target.closest('[data-from08]')) {
        const x = Object.assign({}, COST_DEF, store.get('08-in', {})), c = compute(x), F = ((+x.sampleFee || 0) / c.qty) * (c.direct > 0 ? c.factoryCost / c.direct : 1), r2 = v => Math.round(v * 100) / 100;
        Object.assign(P, { cur: 'CNY', price: r2(c.fobCny), cost: r2(c.fobCny - (c.exFactory - c.factoryCost) - F), fixed: r2(F * c.qty), qty: c.qty, newQty: c.qty }); st(); again();
      }
    });
    draw(); return;
  }

  /* ---------- 找帮手 ---------- */
  const newH = o => { const h = { id: uid(), name: '', role: D.roles[0]?.id, status: 'found', created: T0, steps: [], marks: {}, ...o }; S.unshift(h); save(); return h; };
  if (mode === 'hire') {
    const V = s1 && plat[s1] ? 'plats' : s1 && role[s1] ? 'roles' : store.get('24-hv', 'roles');
    const head = tabs + `<div class="row s24-bar">${['roles', 'plats'].map(v => `<button class="chip ${v === V ? 'on' : ''}" data-v="${v}">${esc(T(v))}</button>`).join('')}</div>`;
    root.innerHTML = head + (V === 'roles' ? D.roles.map(x => `<details class="card s24-d" data-id="${x.id}" ${x.id === s1 ? 'open' : ''}><summary><span class="s24-dn"><b>${esc(t(x.name))}</b><span class="muted s24-s">${esc(t(x.one))}</span></span><span class="s24-when"><small>${esc(t(x.price.v))}</small></span></summary><div class="s24-body">${enja(x.name)}
      <div class="s24-kv"><div><span>${esc(T('mkt'))} ${est}</span><b>${esc(t(x.price.v))}</b><small class="muted">${esc(t(x.price.unit))}</small></div><div><span>${esc(T('alt'))}</span><span>${tm(x.alt, ns)}</span></div><div><span>${esc(T('keep'))}</span><span>${tm(x.keep, ns)}</span></div></div>
      <div class="row"><span class="muted s24-s">${esc(T('where'))}</span>${x.where.filter(w => plat[w]).map(w => `<a class="chip sm" href="#/24/hire/${w}">${esc(t(plat[w].name))}</a>`).join('')}<button class="chip on" data-add="${x.id}">${esc(T('addR'))}</button></div>
      <div class="s24-cols"><div><h4>${esc(T('brief'))}</h4>${['zh', 'en', 'ja'].map(l => `<details ${l === (ctx.lang === 'mix' ? 'zh' : ctx.lang) ? 'open' : ''}><summary>${{ zh: '中', en: 'EN', ja: '日' }[l]} ${copyBtn(x.brief[l])}</summary><p class="s24-pre">${esc(x.brief[l])}</p></details>`).join('')}<h4>${esc(T('ask'))}</h4><ul>${x.ask.map(q => `<li>${tm(q)}</li>`).join('')}</ul></div>
      <div><h4>${esc(T('trialT'))} ${est}</h4><p>${tm(x.trial.task, ns)}</p><p class="muted">${esc(t(x.trial.time))} · ${esc(t(x.trial.fee))}</p><h4>${esc(T('crit'))}</h4><ul>${x.criteria.map(c => `<li>${tm(c.name, ns)} <span class="s24-q">${'●'.repeat(c.weight)}</span></li>`).join('')}</ul></div>
      <div><h4>${esc(T('payT'))}</h4><p>${tm(x.pay, ns)}</p><h4>${esc(T('contract'))}</h4>${ul(x.contract)}</div><div><h4 class="bad">${esc(T('red'))}</h4>${ul(x.red)}</div></div></div></details>`).join('')
      : D.platforms.map(x => `<details class="card s24-d" data-id="${x.id}" ${x.id === s1 ? 'open' : ''}><summary><span class="s24-dn"><b>${esc(t(x.name))}</b><span class="muted s24-s">${esc(t(x.one))}</span></span><span class="tag m-${x.region}">${esc(T(x.region))}</span></summary><div class="s24-body"><div class="row">${ver(x)}<a class="chip" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(T('site'))}</a></div>
      <div class="s24-kv"><div><span>${esc(T('fee'))}${x.fee.verified ? '' : ` <span class="s24-unv">${esc(T('unver'))}</span>`}</span><span>${tm(x.fee.v, ns)}</span></div><div><span>${esc(T('protect'))}</span><span>${tm(x.protect, ns)}</span></div><div><span>${esc(T('limit'))}</span><span>${tm(x.limit, ns)}</span></div></div><div class="s24-cols"><div><h4>${esc(T('how'))}</h4>${ul(x.how, 'ol')}</div><div><h4>${esc(T('tips'))}</h4>${ul(x.tips)}</div></div>
      <div class="row"><span class="muted s24-s">${esc(T('roles'))}</span>${D.roles.filter(r => r.where.includes(x.id)).map(r => `<a class="chip sm" href="#/24/hire/${r.id}">${esc(t(r.name))}</a>`).join('')}</div>${srcs(x)}</div></details>`).join(''));
    root.addEventListener('click', e => { const b = e.target.closest('[data-v],[data-add]'); if (!b) return; if (b.dataset.add) return ctx.go('mine/' + newH({ role: b.dataset.add }).id); store.set('24-hv', b.dataset.v); if (s1) ctx.go('hire'); else again(); });
    if (s1) root.querySelector(`[data-id="${s1}"]`)?.scrollIntoView({ block: 'start' });
    return;
  }

  /* ---------- 我的帮手：一个人 ---------- */
  const rname = h => (role[h.role] ? t(role[h.role].name) : '');
  if (s1 && S.some(h => h.id === s1)) {
    const h = S.find(x => x.id === s1), R = role[h.role], sc = rate(h, R), tc = trueCost(h); h.steps ||= []; h.marks ||= {};
    const f = (k, lb, type = 'text') => `<label>${esc(T(lb))}<input class="s24-in" data-k="${k}" type="${type}" ${type === 'number' ? 'min="0" step="any" inputmode="decimal"' : ''} value="${esc(h[k] ?? '')}"></label>`, ck = (k, lb) => `<label class="s24-ck"><input type="checkbox" data-k="${k}" ${h[k] ? 'checked' : ''}> ${esc(T(lb))}</label>`;
    const my = acts.filter(a => a.h === h);
    root.innerHTML = tabs + `<a class="s24-back" href="#/24/mine">${esc(T('backM'))}</a>${my.map(a => `<div class="s24-act ${a.bad ? 'bad' : ''}">${esc(T('a_' + a.k, { x: a.x || '—' }))}</div>`).join('')}
      <section class="card s24-form">${f('name', 'hname')}<label>${esc(T('hst'))}<select class="s24-in" data-k="status">${opt(HST.map(x => [x, T('st_' + x)]), h.status)}</select></label><label>${esc(T('hrole'))}<select class="s24-in" data-k="role">${opt(D.roles.map(x => [x.id, t(x.name)]), h.role)}</select></label><label>${esc(T('hplat'))}<select class="s24-in" data-k="plat0">${opt([['', '—'], ...D.platforms.map(x => [x.id, t(x.name)])], h.plat0)}</select></label>${f('link', 'hlink')}${f('due', 'hdue', 'date')}${ck('delivered', 'deliv')}${ck('nda', 'nda')}<label class="wide">${esc(T('note'))}<textarea class="s24-in" data-k="note" rows="2">${esc(h.note || '')}</textarea></label></section>
      <section class="card s24-sec"><h4>${esc(T('marks'))}${sc ? ` · ${esc(T('scoreN', { n: sc.score }))}` : ''}</h4>${(R?.criteria || []).map(c => `<div class="s24-crow"><span>${esc(t(c.name))} <span class="s24-q">${'●'.repeat(c.weight)}</span></span><span class="s24-flex"></span><span class="s24-mk">${[1, 2, 3, 4, 5].map(n => `<button class="${h.marks[c.id] === n ? 'on' : ''}" data-mk="${c.id}|${n}">${n}</button>`).join('')}</span></div>`).join('')}</section>
      <section class="card s24-sec"><h4>${esc(T('ms'))}</h4>${h.steps.map((s, i) => `<div class="s24-ms"><input class="s24-in" data-ms="${i}|what" placeholder="${esc(T('msWhat'))}" aria-label="${esc(T('msWhat'))}" value="${esc(s.what || '')}"><input class="s24-in" type="number" min="0" data-ms="${i}|amt" placeholder="${esc(T('msAmt'))}" aria-label="${esc(T('msAmt'))}" value="${esc(s.amt ?? '')}"><input class="s24-in" type="date" data-ms="${i}|due" aria-label="${esc(T('hdue'))}" value="${esc(s.due || '')}"><label class="s24-ck"><input type="checkbox" data-ms="${i}|ok" ${s.ok ? 'checked' : ''}> ${esc(T('msOk'))}</label><label class="s24-ck"><input type="checkbox" data-ms="${i}|paid" ${s.paid ? 'checked' : ''}> ${esc(T('msPaid'))}</label><button class="chip sm" data-msdel="${i}" aria-label="${esc(T('del'))}">✕</button></div>`).join('')}<button class="chip" data-msadd>${esc(T('msAdd'))}</button></section>
      <section class="card s24-sec"><h4>${esc(T('tc'))}${tc == null ? '' : ` · ${tc}`}</h4><div class="s24-nf">${f('fee', 'hfee', 'number')}${f('plat', 'hplatp', 'number')}${f('fix', 'hfix', 'number')}${f('hour', 'hhour', 'number')}${f('accepted', 'hacc', 'number')}</div></section><button class="chip" data-del>${esc(T('del'))}</button>`;
    root.addEventListener('change', e => {
      const x = e.target, v = x.type === 'checkbox' ? x.checked : x.type === 'number' ? (x.value === '' ? '' : Math.max(0, +x.value)) : x.value;
      if (x.dataset.k) h[x.dataset.k] = v; else if (x.dataset.ms) { const [i, k] = x.dataset.ms.split('|'); h.steps[i][k] = v; } else return;
      save(); keep();
    });
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-mk],[data-msadd],[data-msdel],[data-del]'); if (!b) return;
      if (b.dataset.mk) { const [c, n] = b.dataset.mk.split('|'); if (h.marks[c] === +n) delete h.marks[c]; else h.marks[c] = +n; } else if ('msadd' in b.dataset) h.steps.push({}); else if (b.dataset.msdel) h.steps.splice(+b.dataset.msdel, 1);
      else if (b.dataset.armed) { S.splice(S.indexOf(h), 1); save(); return ctx.go('mine'); } else { b.dataset.armed = 1; b.textContent = T('delAsk'); return; }
      save(); keep();
    });
    return;
  }

  /* ---------- 我的帮手：看板 ---------- */
  const card = h => { const r = rate(h, role[h.role]), c = trueCost(h); return `<a class="card s24-lead ${acts.some(a => a.h === h && a.bad) ? 'late' : ''}" href="#/24/mine/${h.id}"><b>${esc(h.name || '—')}</b><div class="muted s24-s">${esc(rname(h))}</div><div class="row">${r ? `<span class="s24-pt">${esc(T('scoreN', { n: r.score }))}</span>` : ''}${c == null ? '' : `<span class="muted s24-s">${esc(T('tc'))} ${c}</span>`}</div></a>`; };
  root.innerHTML = tabs + (S.length ? `<section class="card s24-acts"><h4>${esc(T('todo'))} · ${acts.length}</h4>${acts.map(a => `<a class="s24-act ${a.bad ? 'bad' : ''}" href="#/24/mine/${a.h.id}"><b>${esc(a.h.name || rname(a.h))}</b>${esc(T('a_' + a.k, { x: a.x || '—' }))}</a>`).join('') || `<p class="muted">${esc(T('none'))}</p>`}</section>
    <div class="s24-board s24-board4">${HST.map(s => { const g = S.filter(h => h.status === s); return `<div class="s24-col ${g.length ? '' : 'nil'}"><h5><span>${esc(T('st_' + s))}</span><span>${g.length}</span></h5>${g.map(card).join('')}</div>`; }).join('')}</div>` : `<div class="card s24-empty"><p>${esc(T('noMine'))}</p><button class="chip" data-demo>${esc(T('demo'))}</button></div>`)
    + `<div class="row s24-io"><button class="chip on" data-new>${esc(T('add'))}</button><button class="chip" data-exp>${esc(T('exportB'))}</button><label class="chip s24-imp">${esc(T('importB'))}<input type="file" accept=".json,application/json" hidden></label><span class="muted s24-msg"></span></div>`;
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-demo],[data-new],[data-exp]'); if (!b) return;
    if ('new' in b.dataset) return ctx.go('mine/' + newH({}).id);
    if ('exp' in b.dataset) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'apparel-24', v: 1, helpers: S }, null, 1)], { type: 'application/json' })); a.download = `helpers-${T0}.json`; a.click(); return; }
    const mk = (r, n) => Object.fromEntries((role[r]?.criteria || []).map(c => [c.id, n])), ex = n => ({ zh: '示例 ' + n, en: 'Example ' + n, ja: '例 ' + n }[ctx.lang === 'mix' ? 'zh' : ctx.lang]);
    newH({ name: ex('A'), role: 'ja-translator', status: 'trial', due: addDays(T0, -1), delivered: true }); newH({ name: ex('B'), role: 'photographer', status: 'work', marks: mk('photographer', 4), fee: 800, plat: 0, fix: 1, hour: 50, accepted: 40, steps: [{ what: ex('1'), amt: 400, ok: true }] }); newH({ name: ex('C'), role: 'interpreter', created: addDays(T0, -8) }); again();
  });
  root.querySelector('.s24-imp input').addEventListener('change', async e => {
    const msg = x => { root.querySelector('.s24-msg').textContent = x; };
    try {
      const a = JSON.parse(await e.target.files[0].text()).helpers; if (!Array.isArray(a)) throw 0;
      const ok = a.filter(h => h && typeof h === 'object' && typeof h.id === 'string' && /^[a-z0-9]+$/i.test(h.id) && HST.includes(h.status)).map(h => ({ ...h, steps: (Array.isArray(h.steps) ? h.steps : []).filter(s => s && typeof s === 'object'), marks: h.marks && typeof h.marks === 'object' ? h.marks : {} }));
      const ids = new Set(ok.map(h => h.id)), rest = S.filter(h => !ids.has(h.id)); S.length = 0; S.push(...ok, ...rest); save(); await again(); el.querySelector('.s24-msg').textContent = T('imported', { n: ok.length });
    } catch { msg(T('badFile')); }
  });
}
export default { render };
