// 09 买家开发：去哪找（渠道）/ 找谁（9 类买家）/ 线索看板（自动排跟进、漏斗倒推）/ 开发信（三语模板 + 发前检查，只起草不发）/ 规矩与核实
import { STATUS, OPEN, MAX_TOUCH, REVIVE, addDays, addBiz, touch, peakOf, stepOf, vetState, score, actions, funnel, plan, findDup, fill, lint, size, selfTest as calcTest } from './leads.js';
export const selfTest = calcTest;

const KINDS = ['field', 'data', 'fair', 'body', 'online'];
const MARKETS = ['jp', 'us', 'eu', 'uk'];
const CHS = ['email', 'form', 'line', 'linkedin', 'call', 'meet'];
const MODELS = ['deepseek/deepseek-v4.1-flash', 'google/gemini-3.1-flash-lite'];
const L = {
  map: { zh: '去哪找', en: 'Where to look', ja: '探し方' }, types: { zh: '找谁', en: 'Who to target', ja: '狙う相手' }, leads: { zh: '线索看板', en: 'Leads', ja: '見込み客' }, letter: { zh: '开发信', en: 'Outreach', ja: '営業メール' }, rules: { zh: '规矩与核实', en: 'Rules & vetting', ja: 'ルールと確認' },
  loading: { zh: '加载中…', en: 'Loading…', ja: '読み込み中…' }, empty: { zh: '数据还在写，稍后刷新', en: 'Data is still being written', ja: 'データ作成中' },
  mapHelp: { zh: '能找到买家的渠道，按「适合我们」从高到低排；同样合适的展会，近的在前。\n点开看怎么用、开口说什么。日期来自官网，没查到的写「没查到」，去之前再看一眼官网。\n找到一家就点「记一家」，放进线索看板。', en: 'Channels ranked by fit for us; ties between fairs go to the nearest date. Open one for steps and what to say. Log each company you find to the board.', ja: '自社に合う順（同点の展示会は開催が近い順）。開くと手順と声のかけ方。見つけた会社は「登録」で見込み客へ。' },
  typesHelp: { zh: '9 类会找工厂下单的买家，按「适合我们这种对日小单 OEM 工厂」排。\n起订量、周期、付款都是行业经验估算。', en: 'Nine buyer types ranked by fit for a small-lot OEM factory serving Japan. MOQ, cycle and payment are estimates.', ja: '工場に発注する9タイプ。日本向け小ロットOEM工場との相性順。ロット・期間・支払条件は目安。' },
  leadsHelp: { zh: '每家公司一张卡。\n· 点「我发了」会自动排下次跟进：第 1 封后 5 个工作日，第 2 封后 10 个；跳过周末和对方长假\n· 发满 3 封没回就收尾，半年后再提醒\n· 说过「不要」的勾上，永远不再提醒\n· 对方要样品 / 要报价前，先把「必过」核完\n分数 = 类型合适 40 + 数量接得住 20 + 有具体理由 15 + 知道找谁 15 + 有联系方式 10。\n数据只在这台浏览器，换设备前先导出。', en: 'One card per company. “I sent it” schedules the next follow-up (5, then 10 business days, skipping weekends and holidays). Three unanswered messages and you stop; you are reminded again after six months. Data stays in this browser.', ja: '1社1枚。「送った」で次回連絡日を自動設定（5営業日→10営業日、週末と長期休暇は除く）。3通で返信がなければ終了、半年後に再通知。データはこのブラウザのみ。' },
  letterHelp: { zh: '选一家线索和一个场合，自动填好三语；可以直接改字，下面会马上检查：空着没填的、缺地址、缺「不需要请说一声」、太长、太急、夸大。\n这里只起草：复制或在你的邮箱里打开，由你自己看过再发。一封一封写，不群发。', en: 'Pick a lead and an occasion to get a draft in three languages. Edit freely; the checks update live. Drafts only — you review and send each one yourself.', ja: '相手と場面を選ぶと三言語の下書きを作成。編集すると送信前チェックが即時更新。作成のみで、送信は必ず自分で1通ずつ。' },
  rulesHelp: { zh: '上半：给公司主动发信，各国的规矩。下半：对方真不真，按顺序核。\n这是整理，不是法律意见；拿不准就问律师或只用对方官网表单。', en: 'Top: rules for contacting companies cold. Bottom: checking a buyer is real. A summary, not legal advice.', ja: '上：各国の営業メールのルール。下：相手が実在するかの確認手順。整理であり法的助言ではありません。' },
  all: { zh: '全部', en: 'All', ja: 'すべて' }, jp: { zh: '日本', en: 'Japan', ja: '日本' }, us: { zh: '美国', en: 'US', ja: '米国' }, eu: { zh: '欧盟', en: 'EU', ja: 'EU' }, uk: { zh: '英国', en: 'UK', ja: '英国' }, ca: { zh: '加拿大', en: 'Canada', ja: 'カナダ' }, platform: { zh: '平台', en: 'Platform', ja: 'SNS' },
  k_fair: { zh: '展会', en: 'Fairs', ja: '展示会' }, k_data: { zh: '查数据', en: 'Data lookup', ja: 'データで調べる' }, k_body: { zh: '协会 / 官方', en: 'Associations / official', ja: '協会・公的機関' }, k_online: { zh: '线上', en: 'Online', ja: 'オンライン' }, k_field: { zh: '实地 / 人脉', en: 'In person / referrals', ja: '現地・紹介' },
  fit: { zh: '适合我们', en: 'Fit', ja: '相性' }, e1: { zh: '今天就能做', en: 'Doable today', ja: '今日できる' }, e2: { zh: '准备几周', en: 'Weeks of prep', ja: '準備に数週間' }, e3: { zh: '准备几个月', en: 'Months of prep', ja: '準備に数か月' },
  inDays: { zh: '还有 {n} 天', en: 'in {n} days', ja: 'あと{n}日' }, now: { zh: '正在开', en: 'On now', ja: '開催中' }, tba: { zh: '下一届日期没查到', en: 'Next dates not found', ja: '次回日程は未確認' },
  steps: { zh: '怎么用', en: 'How to use it', ja: '使い方' }, say: { zh: '开口说什么', en: 'What to say', ja: '声のかけ方' }, get: { zh: '做完手里会有', en: 'You end up with', ja: '得られるもの' }, traps: { zh: '常见坑', en: 'Common traps', ja: 'よくある落とし穴' }, cost: { zh: '花费', en: 'Cost', ja: '費用' }, site: { zh: '打开网站 ↗', en: 'Open site ↗', ja: 'サイトを開く ↗' }, meets: { zh: '能碰到', en: 'You can meet', ja: '出会える相手' },
  ver: { zh: '有出处', en: 'Sourced', ja: '出典あり' }, unver: { zh: '未核实', en: 'Unverified', ja: '未確認' }, est: { zh: '估算', en: 'Estimate', ja: '目安' }, exp0: { zh: '经验判断', en: 'Our judgement', ja: '経験則' }, checked: { zh: '核对于 {d}', en: 'Checked {d}', ja: '{d} 確認' }, notyet: { zh: '还没核实：', en: 'Not verified: ', ja: '未確認：' },
  addHere: { zh: '+ 记一家', en: '+ Log a company', ja: '+ 会社を登録' },
  wants: { zh: '他看重什么', en: 'What they care about', ja: '重視する点' }, who: { zh: '找谁', en: 'Who to contact', ja: '窓口' }, moq: { zh: '单款量', en: 'Qty per style', ja: '1型の数量' }, cycle: { zh: '到首单多久', en: 'Time to first order', ja: '初回受注まで' }, pay: { zh: '付款', en: 'Payment', ja: '支払条件' }, open: { zh: '第一次用什么打动他', en: 'Your opening angle', ja: '最初の切り口' }, show: { zh: '带什么 / 发什么', en: 'What to show', ja: '見せるもの' }, avoid: { zh: '别这么做', en: 'Avoid', ja: 'やらないこと' }, chs: { zh: '在哪碰到他', en: 'Where to find them', ja: '出会う場所' }, talk: { zh: '见面第一句', en: 'First line', ja: '最初の一言' },
  needs: { zh: '要我处理', en: 'Needs me', ja: '要対応' }, clear: { zh: '没有要处理的 ✓', en: 'All clear ✓', ja: '対応待ちなし ✓' },
  a_write: { zh: '写第一封', en: 'Write the first message', ja: '初回連絡を書く' }, a_follow: { zh: '该跟进了（第 {n} 封）', en: 'Follow up (message {n})', ja: '{n}通目のフォロー' }, a_close: { zh: '3 封没回，先收尾', en: 'Three sent, no reply — wrap up', ja: '3通返信なし。いったん終了' }, a_move: { zh: '轮到我们动（{n}）', en: 'Our move ({n})', ja: '当社の番（{n}）' }, a_vet: { zh: '还有 {n} 项必过没核，先别寄样排产', en: '{n} must-pass checks left before samples', ja: '必須{n}項目が未確認。サンプル前に確認' }, a_bad: { zh: '必过项没过，停', en: 'Failed a must-pass check — stop', ja: '必須項目が不合格。停止' }, a_revive: { zh: '半年了，可以再问候一次', en: 'Six months on — say hello again', ja: '半年経過。再度ご挨拶' },
  st_new: { zh: '没联系', en: 'New', ja: '未連絡' }, st_sent: { zh: '已联系', en: 'Contacted', ja: '連絡済' }, st_replied: { zh: '有回音', en: 'Replied', ja: '返信あり' }, st_sample: { zh: '打样', en: 'Sampling', ja: 'サンプル' }, st_quote: { zh: '报价', en: 'Quoting', ja: '見積' }, st_won: { zh: '成交', en: 'Won', ja: '受注' }, st_lost: { zh: '搁置', en: 'Parked', ja: '保留' },
  add: { zh: '+ 加一家', en: '+ Add company', ja: '+ 会社を追加' }, bulk: { zh: '一次贴多家', en: 'Paste a list', ja: 'まとめて登録' }, bulkPh: { zh: '一行一家公司名（重复的自动跳过）', en: 'One company per line (duplicates are skipped)', ja: '1行に1社（重複は自動で除外）' }, bulkGo: { zh: '加进看板', en: 'Add to board', ja: '登録する' }, bulkOk: { zh: '加了 {n} 家，跳过重复 {d} 家', en: 'Added {n}, skipped {d} duplicates', ja: '{n}社を登録、重複{d}社を除外' },
  leadsEmpty: { zh: '还没有线索。点「+ 加一家」，或放四家示例看看怎么转。', en: 'No leads yet. Add one, or load four samples.', ja: 'まだ登録がありません。追加するか、サンプル4件で試せます。' }, demo: { zh: '放四家示例', en: 'Load 4 samples', ja: 'サンプル4件' }, parked: { zh: '搁置 {n} 家', en: '{n} parked', ja: '保留 {n}件' }, sent3: { zh: '发了 {n}/3', en: '{n}/3 sent', ja: '{n}/3通' }, nextOn: { zh: '下次 {d}', en: 'Next {d}', ja: '次回 {d}' },
  funnelT: { zh: '要联系多少家才够', en: 'How many companies to contact', ja: '何社に連絡すればよいか' }, goal: { zh: '想要几个新客户', en: 'New clients wanted', ja: '欲しい新規客数' }, r1: { zh: '回复率 %', en: 'Reply rate %', ja: '返信率 %' }, r2: { zh: '回复→打样 %', en: 'Reply → sample %', ja: '返信→サンプル %' }, r3: { zh: '打样→成交 %', en: 'Sample → order %', ja: 'サンプル→受注 %' }, weeks: { zh: '几周内', en: 'Within weeks', ja: '期間（週）' }, planOut: { zh: '要联系 {n} 家，每周 {w} 家。', en: 'Contact {n} companies, {w} a week.', ja: '{n}社に連絡、週{w}社。' }, planBad: { zh: '比率不能是 0', en: 'Rates cannot be zero', ja: '率は0にできません' }, planNote: { zh: '默认比率是假设，按你自己的看板数改', en: 'Default rates are assumptions; replace with your own numbers', ja: '初期値は仮定。自社の実績に置き換えてください' }, realN: { zh: '看板里实际走到这一步的家数', en: 'Companies that reached each stage', ja: '各段階に到達した社数' }, ourMoq: { zh: '我们最少接几件/款', en: 'Our MOQ per style', ja: '当社の最小ロット/型' },
  company: { zh: '公司名', en: 'Company', ja: '会社名' }, type: { zh: '买家类型', en: 'Buyer type', ja: '相手のタイプ' }, market: { zh: '市场', en: 'Market', ja: '市場' }, channel: { zh: '从哪找到的', en: 'Found via', ja: '入手経路' }, person: { zh: '找谁（姓名 / 部门）', en: 'Person / department', ja: '担当者・部署' }, contact: { zh: '邮箱 / 表单 / LINE', en: 'Email / form / LINE', ja: 'メール・フォーム・LINE' }, url: { zh: '官网', en: 'Website', ja: '公式サイト' }, qty: { zh: '估计单款件数', en: 'Est. pieces per style', ja: '1型の想定数量' }, product: { zh: '他做什么品类', en: 'Their products', ja: '取扱品目' }, hook: { zh: '为什么找他（一句具体的）', en: 'Why them (one specific line)', ja: '連絡する理由（具体的に一文）' }, hookPh: { zh: '例：店里那款双层罗纹卫衣，我们正好有同类面料', en: 'e.g. your double-rib sweatshirt — we stock a similar fabric', ja: '例：店頭のダブルリブのスウェットを拝見し、近い生地が当社にあります' }, source: { zh: '联系方式从哪来（写给对方看）', en: 'Where you got the contact', ja: '連絡先の入手元（相手に伝える文）' }, status: { zh: '进度', en: 'Status', ja: '状態' }, next: { zh: '下次动作日', en: 'Next action date', ja: '次回対応日' }, note: { zh: '备注', en: 'Notes', ja: 'メモ' }, optout: { zh: '对方说过不要联系（以后都不提醒、不起草）', en: 'They asked us not to contact them', ja: '連絡不要と言われた（以後通知・作成しない）' },
  backLeads: { zh: '← 返回看板', en: '← Back to board', ja: '← 一覧へ' }, writeIt: { zh: '写信 →', en: 'Write →', ja: '文面を作る →' }, sentIt: { zh: '我发了，记一笔', en: 'I sent it — log it', ja: '送った（記録）' }, via: { zh: '用什么发的', en: 'Sent via', ja: '連絡手段' }, hist: { zh: '联系记录', en: 'History', ja: '連絡履歴' }, noHist: { zh: '还没联系过', en: 'No contact yet', ja: 'まだ連絡なし' }, undo: { zh: '撤销最后一笔', en: 'Undo last', ja: '最後の記録を取消' }, park: { zh: '搁置，半年后提醒', en: 'Park for six months', ja: '保留（半年後に通知）' }, dup: { zh: '看板里已经有这家：{n}', en: 'Already on the board: {n}', ja: '登録済み：{n}' }, wonTo13: { zh: '成交了，去 13 跟单看板开单 →', en: 'Won — open the order in app 13 →', ja: '受注。13で案件を作成 →' }, to08: { zh: '去 08 算报价 →', en: 'Quote in app 08 →', ja: '08で見積 →' }, to12: { zh: '去 12 写工艺单 →', en: 'Spec sheet in app 12 →', ja: '12で仕様書 →' },
  c_email: { zh: '邮件', en: 'Email', ja: 'メール' }, c_form: { zh: '官网表单', en: 'Web form', ja: '問い合わせフォーム' }, c_line: { zh: 'LINE', en: 'LINE', ja: 'LINE' }, c_linkedin: { zh: '领英', en: 'LinkedIn', ja: 'LinkedIn' }, c_call: { zh: '电话', en: 'Phone', ja: '電話' }, c_meet: { zh: '见面', en: 'In person', ja: '対面' },
  vetT: { zh: '核实他真不真', en: 'Is this buyer real?', ja: '相手の確認' }, okB: { zh: '过', en: 'OK', ja: '可' }, badB: { zh: '不过', en: 'Fail', ja: '否' }, w3: { zh: '必过', en: 'Must pass', ja: '必須' }, w2: { zh: '重要', en: 'Important', ja: '重要' }, w1: { zh: '加分', en: 'Nice to have', ja: '加点' }, howc: { zh: '怎么查', en: 'How to check', ja: '確認方法' }, pass: { zh: '过关标准', en: 'Pass if', ja: '合格基準' }, red: { zh: '危险信号', en: 'Red flags', ja: '危険信号' }, goSite: { zh: '去查 ↗', en: 'Look up ↗', ja: '照会 ↗' }, del: { zh: '删除', en: 'Delete', ja: '削除' }, delAsk: { zh: '再点一次确认', en: 'Click again to confirm', ja: 'もう一度で削除' },
  exp: { zh: '导出 JSON', en: 'Export JSON', ja: 'JSON書き出し' }, imp: { zh: '导入 JSON（覆盖）', en: 'Import JSON (replaces)', ja: 'JSON読み込み（上書き）' }, impOk: { zh: '导入了 {n} 家', en: 'Imported {n}', ja: '{n}件読み込み' }, impBad: { zh: '文件不对，没导入', en: 'Invalid file', ja: 'ファイルが不正' },
  forWho: { zh: '写给谁', en: 'Write to', ja: '宛先' }, noLead: { zh: '（不选线索，先练手）', en: '(no lead — just practise)', ja: '（指定なし・練習）' }, occasion: { zh: '什么场合', en: 'Occasion', ja: '場面' }, meT: { zh: '我们的资料（填一次就记住）', en: 'Our details (saved)', ja: '当社情報（保存されます）' }, thisT: { zh: '这封信要填的', en: 'For this message', ja: 'この文面の項目' }, whyT: { zh: '为什么这么写', en: 'Why it is written this way', ja: 'この書き方の理由' }, subj: { zh: '标题', en: 'Subject', ja: '件名' }, copy: { zh: '复制', en: 'Copy', ja: 'コピー' }, copied: { zh: '已复制 ✓', en: 'Copied ✓', ja: 'コピー済み ✓' }, copyBad: { zh: '复制失败，长按选中', en: 'Copy failed — select manually', ja: 'コピー失敗。手動で選択' }, openMail: { zh: '在我的邮箱里打开', en: 'Open in my mail app', ja: 'メールソフトで開く' }, reset: { zh: '恢复模板', en: 'Reset', ja: '元に戻す' }, chk: { zh: '发之前查一遍', en: 'Pre-send check', ja: '送信前チェック' }, chkOk: { zh: '可以发了。自己再读一遍，一次只发一家。', en: 'Looks good. Read it once more and send to one company at a time.', ja: '問題なし。もう一度読み、1社ずつ送ってください。' }, zhRef: { zh: '中文意思', en: 'Chinese version', ja: '中国語版' }, logged: { zh: '记好了，下次 {d}', en: 'Logged. Next: {d}', ja: '記録しました。次回 {d}' }, optBlock: { zh: '这家说过不要联系，不起草。', en: 'They opted out — no draft.', ja: '連絡不要の相手のため作成しません。' },
  l_holes: { zh: '还有没填的：{n}', en: 'Still blank: {n}', ja: '未記入：{n}' }, l_subject: { zh: '没写标题', en: 'No subject', ja: '件名がありません' }, l_sender: { zh: '信里没写我们公司名', en: 'Our company name is missing', ja: '当社名がありません' }, l_address: { zh: '信里没写我们的地址（这个市场要写）', en: 'Our postal address is missing', ja: '当社の住所がありません' }, l_optoutLine: { zh: '没写「不需要请说一声，我们就不再联系」', en: 'No opt-out line', ja: '配信停止の一文がありません' }, l_optout: { zh: '对方说过不要联系，别发', en: 'They opted out — do not send', ja: '連絡不要の相手です。送らないこと' }, l_tooMany: { zh: '已经发过 3 封没回，别再发', en: 'Three already sent — stop', ja: '既に3通。これ以上送らない' }, l_tooSoon: { zh: '上次 {n} 才发过，不到 3 个工作日', en: 'Last message was {n}, under 3 business days ago', ja: '前回{n}から3営業日未満' }, l_quiet: { zh: '对方多半在放假，等到 {n} 再发', en: 'Likely on holiday; send from {n}', ja: '長期休暇の可能性。{n}以降に' }, l_long: { zh: '太长了（{n}），删到只剩一件事', en: 'Too long ({n}); keep one request', ja: '長すぎます（{n}）。用件は一つに' }, l_hype: { zh: '「{n}」像群发广告，换掉', en: '“{n}” reads like spam', ja: '「{n}」は広告的。言い換えを' }, l_links: { zh: '有 {n} 个链接，第一封最多放 1 个', en: '{n} links; use one at most', ja: 'リンクが{n}件。1件までに' }, l_shout: { zh: '感叹号或全大写太多', en: 'Too many exclamation marks or capitals', ja: '感嘆符・大文字が多すぎます' }, l_source: { zh: '没写从哪得到他的联系方式（这个市场建议写）', en: 'Say where you found their contact', ja: '連絡先の入手元が書かれていません' },
  aiT: { zh: 'AI 帮我改（要自己的 OpenRouter key）', en: 'AI rewrite (your OpenRouter key)', ja: 'AIで書き直す（自分のOpenRouterキー）' }, aiPh: { zh: '想怎么改？例：更短一点；提一下我们有现货天竺布', en: 'How should it change?', ja: 'どう直す？例：もっと短く' }, aiGo: { zh: '改一版', en: 'Rewrite', ja: '書き直す' }, aiBusy: { zh: '在写…', en: 'Writing…', ja: '作成中…' }, aiFail: { zh: 'AI 没回：{e}', en: 'AI failed: {e}', ja: 'AI応答なし：{e}' }, aiDone: { zh: '改好了，数字和事实自己再核一遍', en: 'Done. Verify facts and numbers yourself', ja: '完了。数字と事実は自分で確認' }, keyPh: { zh: 'sk-or-…（只存在这台浏览器）', en: 'sk-or-… (stored only in this browser)', ja: 'sk-or-…（このブラウザのみ）' }, keySave: { zh: '保存 key', en: 'Save key', ja: '保存' }, keyDel: { zh: '清除 key', en: 'Clear key', ja: '削除' }, keyNote: { zh: '点「改一版」时，这封信的内容会发给 openrouter.ai。', en: 'The draft is sent to openrouter.ai when you tap Rewrite.', ja: '「書き直す」を押すと文面が openrouter.ai に送信されます。' },
  can: { zh: '能不能主动发', en: 'Can you write first?', ja: '最初の連絡は可能か' }, must: { zh: '信里必须有', en: 'Must include', ja: '必ず記載' }, dont: { zh: '不能做', en: 'Do not', ja: '禁止' }, penalty: { zh: '罚则', en: 'Penalty', ja: '罰則' }, rulesT: { zh: '主动发信的规矩', en: 'Rules for cold outreach', ja: '営業メールのルール' }, vetList: { zh: '核实买家，按顺序来', en: 'Vet the buyer, in order', ja: '相手の確認（順番に）' },
  v_me_company: { zh: '我们公司名', en: 'Our company', ja: '当社名' }, v_me_name: { zh: '我的名字', en: 'My name', ja: '担当者名' }, v_me_city: { zh: '工厂所在城市', en: 'Factory city', ja: '工場所在地' }, v_me_address: { zh: '地址', en: 'Address', ja: '住所' }, v_me_contact: { zh: '联系方式（邮箱 / LINE）', en: 'Contact (email / LINE)', ja: '連絡先（メール・LINE）' }, v_moq: { zh: '最少接几件', en: 'Our MOQ', ja: '最小ロット' }, v_sample_days: { zh: '打样几天', en: 'Sample days', ja: 'サンプル日数' }, v_lead_days: { zh: '大货几天', en: 'Production days', ja: '量産日数' }, v_to_company: { zh: '对方公司', en: 'Their company', ja: '相手会社名' }, v_to_name: { zh: '对方称呼', en: 'Their name', ja: '相手のお名前' }, v_hook: { zh: '为什么找他', en: 'Why them', ja: '連絡理由' }, v_product: { zh: '品类', en: 'Product', ja: '品目' }, v_met_at: { zh: '在哪见过', en: 'Where you met', ja: 'お会いした場所' }, v_source: { zh: '联系方式来源', en: 'Contact source', ja: '連絡先の入手元' }, v_last_date: { zh: '上次联系日', en: 'Last contact', ja: '前回連絡日' },
  langNote: { zh: '填的字会原样放进三种语言，给日本客户的请直接填日文', en: 'What you type appears as is in all languages', ja: '入力した文字は各言語にそのまま入ります' },
};
const FILES = ['channels', 'types', 'rules', 'vet', 'letters'];
let D = null;
async function load() {
  if (D) return;
  const a = await Promise.all(FILES.map(f => fetch(`data/09/${f}.json`).then(r => (r.ok ? r.json() : [])).catch(() => [])));
  D = Object.fromEntries(FILES.map((f, i) => [f, a[i]]));
}
function ensureCss() {
  if (document.getElementById('css-09')) return;
  const l = document.createElement('link');
  l.id = 'css-09'; l.rel = 'stylesheet'; l.href = 'apps/09-buyer-finder/app.css';
  document.head.appendChild(l);
}
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const ME = ['me_company', 'me_name', 'me_city', 'me_address', 'me_contact', 'moq', 'sample_days', 'lead_days'];
const FROM_LEAD = { to_company: 'company', to_name: 'person', hook: 'hook', product: 'product', source: 'source' };
function nextFair(f, d0) {
  const x = (f.next || []).filter(n => n.end >= d0).sort((a, b) => a.start.localeCompare(b.start))[0];
  return x ? { ...x, days: Math.max(0, Math.round((Date.parse(x.start) - Date.parse(d0)) / 864e5)) } : null;
}
const getKey = () => localStorage.getItem('as-or-key') || '';   // 和 11 外贸三语共用同一个 key
async function ai(messages) {
  let last;
  for (const model of MODELS) {
    try {
      const r = await fetch('https://openrouter.ai/api/v1/chat/completions', { method: 'POST', headers: { Authorization: 'Bearer ' + getKey(), 'Content-Type': 'application/json', 'X-Title': 'Apparel Trade Toolkit' }, body: JSON.stringify({ model, messages, temperature: 0.5, max_tokens: 900 }) });
      const j = await r.json().catch(() => ({})), txt = j.choices?.[0]?.message?.content;
      if (r.ok && txt) return txt.trim();
      last = new Error(j.error?.message || 'HTTP ' + r.status);
      if (r.status === 401) break;
    } catch (e) { last = e; }
  }
  throw last;
}

async function render(el, ctx) {
  const { t, tm, esc, store, say } = ctx;
  ensureCss();
  const T = (k, o) => (t(L[k]) || k).replace(/\{(\w+)\}/g, (_, x) => (o || {})[x] ?? '');
  const ns = { nosay: true };
  if (!D) el.innerHTML = `<div class="muted">${esc(T('loading'))}</div>`;
  await load();
  if (!D.channels.length) { el.innerHTML = `<div class="card" style="padding:20px">${esc(T('empty'))}</div>`; return; }
  const [s0, s1] = (ctx.sub || '').split('/');
  const mode = ['types', 'leads', 'letter', 'rules'].includes(s0) ? s0 : 'map';
  const T0 = today();
  const root = document.createElement('div');
  root.className = 's9';
  el.innerHTML = ''; el.appendChild(root);
  const S = store.get('09-leads', []);
  const save = () => store.set('09-leads', S);
  const again = () => render(el, ctx);
  const me = store.get('09-me', {});
  const acts = actions(S, D.vet, T0);
  const chan = Object.fromEntries(D.channels.map(c => [c.id, c])), typ = Object.fromEntries(D.types.map(c => [c.id, c]));
  const tabs = `<div class="s9-tabs row">${['map', 'types', 'leads', 'letter', 'rules'].map(m => `<a class="chip ${m === mode ? 'on' : ''}" href="#/09${m === 'map' ? '' : '/' + m}">${esc(T(m))}${m === 'leads' && acts.length ? ` <b>${acts.length}</b>` : ''}</a>`).join('')}</div>`;
  const dots = (n, m = 5) => `<span class="s9-q">${'●'.repeat(n)}${'○'.repeat(m - n)}</span>`;
  const mk = m => `<span class="tag m-${m}">${esc(T(m))}</span>`;
  const ul = a => `<ul>${(a || []).map(x => `<li>${tm(x, ns)}</li>`).join('')}</ul>`;
  const ver = x => (x.verified ? `<span class="s9-ok">${esc(T('ver'))}</span>` : `<span class="s9-unv">${esc(T((x.sources || []).length || (x.unverified || []).length ? 'unver' : 'exp0'))}</span>`);
  const est = v => (v?.est ? ` <span class="s9-unv">${esc(T('est'))}</span>` : '');
  const nm = x => `<div class="s9-line"><b>EN</b><span>${esc(x.name.en)}${say('en', x.name.en)}</span></div><div class="s9-line"><b>日</b><span>${esc(x.name.ja)}${x.kana && x.kana !== x.name.ja ? ` <span class="muted">${esc(x.kana)}</span>` : ''}${say('ja', x.name.ja)}</span></div>`;
  const srcs = x => `<div class="s9-src s9-s">${(x.sources || []).map(r => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)} ↗</a>${r.note ? `<span class="muted"> ${esc(t(r.note))}</span>` : ''}`).join('<br>')}
    ${(x.unverified || []).length ? `<div class="warnline">${esc(T('notyet'))}${x.unverified.map(u => esc(t(u))).join('；')}</div>` : ''}<div class="muted">${esc(T('checked', { d: x.checked }))}</div></div>`;
  const wt = w => `<span class="s9-w w${w}">${esc(T('w' + w))}</span>`;
  const newLead = o => { const l = { id: uid(), company: '', market: 'jp', type: 'brand', channel: '', status: 'new', next: T0, touches: [], vet: {}, created: T0, ...o }; S.unshift(l); save(); return l; };
  const put = (l, o) => { Object.assign(l, o); l.peak = peakOf(l); save(); };
  // 链接只认 http(s)，他自己填的网址不能变成脚本
  const web = u => (/^https?:\/\//i.test(u || '') ? u : /^[\w-]+(\.[\w-]+)+/.test(u || '') ? 'https://' + u : '');

  /* ---------- 去哪找 ---------- */
  if (mode === 'map') {
    ctx.setHelp(T('mapHelp'));
    const F = Object.assign({ m: '', type: '' }, store.get('09-filter', {}));
    const draw = () => {
      const open = new Set([...root.querySelectorAll('details[open]')].map(d => d.dataset.id)); if (s0) open.add(s0);
      const list = D.channels.filter(x => (!F.m || x.markets.includes(F.m)) && (!F.type || x.buyers.includes(F.type))).map(x => ({ x, n: x.kind === 'fair' ? nextFair(x, T0) : null }));
      root.innerHTML = tabs + `<div class="row s9-bar">${['', ...MARKETS].map(m => `<button class="chip ${F.m === m ? 'on' : ''}" data-m="${m}">${esc(T(m || 'all'))}</button>`).join('')}<select class="s9-in" data-ty><option value="">${esc(T('meets'))}：${esc(T('all'))}</option>${D.types.map(y => `<option value="${y.id}" ${F.type === y.id ? 'selected' : ''}>${esc(t(y.name))}</option>`).join('')}</select></div>` + KINDS.map(k => {
        const g = list.filter(r => r.x.kind === k).sort((a, b) => b.x.fit - a.x.fit || (a.n?.days ?? 1e6) - (b.n?.days ?? 1e6));
        return g.length ? `<h4 class="s9-h">${esc(T('k_' + k))}</h4>` + g.map(({ x, n }) => `<details class="card s9-d" data-id="${x.id}" ${open.has(x.id) ? 'open' : ''}><summary>
          <span class="s9-dn"><b>${esc(t(x.name))}</b><span class="muted s9-s">${esc(t(x.one))}</span><span class="s9-s"><span class="muted">${esc(T('fit'))}</span> ${dots(x.fit)} <span class="muted">${esc(T('e' + x.effort))}</span></span></span>
          ${k === 'fair' ? (n ? `<span class="s9-when ${n.days <= 60 ? 'soon' : ''}"><b>${esc(n.days ? T('inDays', { n: n.days }) : T('now'))}</b><small>${n.start} → ${n.end.slice(5)}</small></span>` : `<span class="s9-when"><small>${esc(T('tba'))}</small></span>`) : `<span class="row">${x.markets.map(mk).join('')}</span>`}</summary>
          <div class="s9-body">${nm(x)}<div class="row">${x.markets.map(mk).join('')}${ver(x)}${x.url ? `<a class="chip" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(T('site'))}</a>` : ''}<button class="chip on" data-add="${x.id}">${esc(T('addHere'))}</button></div>
          ${n ? `<p>📍 ${tm(n.where, ns)}${n.verified ? '' : ` <span class="s9-unv">${esc(T('unver'))}</span>`}</p>` : ''}
          <div class="s9-cols"><div><h4>${esc(T('steps'))}</h4><ol>${x.steps.map(s => `<li>${tm(s, ns)}</li>`).join('')}</ol><h4>${esc(T('get'))}</h4><p>${tm(x.get, ns)}</p></div><div><h4>${esc(T('say'))}</h4><ul>${x.ask.map(q => `<li>${tm(q)}</li>`).join('')}</ul></div><div><h4>${esc(T('traps'))}</h4>${ul(x.traps)}</div><div><h4>${esc(T('meets'))}</h4><div class="row">${x.buyers.map(b => (typ[b] ? `<a class="chip sm" href="#/09/types/${b}">${esc(t(typ[b].name))}</a>` : '')).join('')}</div><h4>${esc(T('cost'))}</h4><p>${tm(x.cost, ns)}</p>${srcs(x)}</div></div></div></details>`).join('') : '';
      }).join('');
    };
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-m],[data-add]'); if (!b) return;
      if (b.dataset.add) { const c = chan[b.dataset.add]; ctx.go('leads/' + newLead({ channel: c.id, market: c.markets[0], type: c.buyers.find(x => typ[x]) || 'brand' }).id); return; }
      F.m = b.dataset.m; store.set('09-filter', F); draw();
    });
    root.addEventListener('change', e => { if ('ty' in e.target.dataset) { F.type = e.target.value; store.set('09-filter', F); draw(); } });
    draw();
    if (s0 && chan[s0]) root.querySelector(`[data-id="${s0}"]`)?.scrollIntoView({ block: 'start' });
    return;
  }

  /* ---------- 找谁 ---------- */
  if (mode === 'types') {
    ctx.setHelp(T('typesHelp'));
    root.innerHTML = tabs + [...D.types].sort((a, b) => b.fit - a.fit).map(x => `<details class="card s9-d" data-id="${x.id}" ${x.id === s1 ? 'open' : ''}><summary><span class="s9-dn"><b>${esc(t(x.name))}</b><span class="muted s9-s">${esc(t(x.one))}</span><span class="s9-s"><span class="muted">${esc(T('fit'))}</span> ${dots(x.fit)}</span></span><span class="row">${x.markets.map(mk).join('')}</span></summary>
      <div class="s9-body">${nm(x)}<div class="s9-kv"><div><span>${esc(T('who'))}</span><b>${tm(x.who, ns)}</b></div>${['moq', 'cycle', 'pay'].map(k => `<div><span>${esc(T(k))}${est(x[k])}</span><b>${esc(t(x[k].v))}</b></div>`).join('')}</div>
      <div class="s9-cols"><div class="s9-star" style="padding-left:10px"><h4>${esc(T('open'))}</h4><p>${tm(x.open, ns)}</p><h4>${esc(T('show'))}</h4>${ul(x.show)}</div><div><h4>${esc(T('wants'))}</h4><ol>${x.wants.map(w => `<li>${tm(w, ns)}</li>`).join('')}</ol></div><div><h4 class="bad">${esc(T('avoid'))}</h4>${ul(x.avoid)}</div>
      <div><h4>${esc(T('talk'))}</h4><p class="muted s9-s">${tm(x.talk.scene, ns)}</p><div>${esc(x.talk.zh)}</div><div class="s9-line"><b>EN</b><span>${esc(x.talk.en)}${say('en', x.talk.en)}</span></div><div class="s9-line"><b>日</b><span>${esc(x.talk.ja)}${say('ja', x.talk.ja)}</span></div></div></div>
      <div class="row"><span class="muted s9-s">${esc(T('chs'))}</span>${x.channels.filter(c => chan[c]).map(c => `<a class="chip sm" href="#/09/${c}">${esc(t(chan[c].name))}</a>`).join('')}<button class="chip on" data-add="${x.id}">${esc(T('addHere'))}</button></div><div class="row">${ver(x)}</div>${(x.sources || []).length || (x.unverified || []).length ? srcs(x) : ''}</div></details>`).join('');
    root.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) ctx.go('leads/' + newLead({ type: b.dataset.add, market: typ[b.dataset.add].markets[0] }).id); });
    if (s1) root.querySelector(`[data-id="${s1}"]`)?.scrollIntoView({ block: 'start' });
    return;
  }

  /* ---------- 规矩与核实 ---------- */
  if (mode === 'rules') {
    ctx.setHelp(T('rulesHelp'));
    root.innerHTML = tabs + `<h4 class="s9-h">${esc(T('rulesT'))}</h4>` + D.rules.map(x => `<details class="card s9-d" ${x.id === s1 ? 'open' : ''} data-id="${x.id}"><summary><span class="s9-dn"><b>${esc(t(x.name))}</b><span class="muted s9-s">${esc(t(x.can))}</span></span>${mk(x.market)}</summary>
      <div class="s9-body"><div class="row"><b>${tm(x.law, ns)}</b>${ver(x)}</div><div class="s9-cols"><div><h4>${esc(T('can'))}</h4><p>${tm(x.can, ns)}</p><h4>${esc(T('must'))}</h4>${ul(x.must)}</div><div><h4 class="bad">${esc(T('dont'))}</h4>${ul(x.dont)}${x.penalty ? `<h4>${esc(T('penalty'))}</h4><p>${tm(x.penalty, ns)}</p>` : ''}</div></div>${srcs(x)}</div></details>`).join('')
      + `<h4 class="s9-h">${esc(T('vetList'))}</h4>` + D.vet.map((c, i) => `<details class="card s9-d" ${c.id === s1 ? 'open' : ''} data-id="${c.id}"><summary><span class="s9-dn"><b>${i + 1}. ${esc(t(c.name))}</b><span class="muted s9-s">${esc(t(c.why))}</span></span>${wt(c.weight)}</summary>
      <div class="s9-body"><div class="row">${c.markets.map(mk).join('')}${c.url ? `<a class="chip" href="${esc(c.url)}" target="_blank" rel="noopener">${esc(t(c.site) || '')} ${esc(T('goSite'))}</a>` : ''}${ver(c)}</div><div class="s9-cols"><div><h4>${esc(T('howc'))}</h4><ol>${c.how.map(s => `<li>${tm(s, ns)}</li>`).join('')}</ol></div><div><h4>${esc(T('pass'))}</h4><p>${tm(c.pass, ns)}</p><h4 class="bad">${esc(T('red'))}</h4>${ul(c.red)}</div></div>${srcs(c)}</div></details>`).join('');
    if (s1) root.querySelector(`[data-id="${s1}"]`)?.scrollIntoView({ block: 'center' });
    return;
  }

  const opt = (o, v) => o.map(([k, n]) => `<option value="${esc(k)}" ${String(v ?? '') === k ? 'selected' : ''}>${esc(n)}</option>`).join('');
  /* ---------- 线索：单家 ---------- */
  if (mode === 'leads' && s1 && S.some(l => l.id === s1)) {
    ctx.setHelp(T('leadsHelp'));
    const c = S.find(l => l.id === s1);
    const f = (k, type = 'text', x = '') => `<label>${esc(T(k))}<input class="s9-in" data-k="${k}" type="${type}" value="${esc(c[k] ?? '')}" ${x}></label>`;
    const sel = (k, o) => `<label>${esc(T(k))}<select class="s9-in" data-k="${k}">${opt(o, c[k])}</select></label>`;
    const vs = D.vet.filter(v => v.markets.includes(c.market)), v = vetState(c, D.vet), n = (c.touches || []).length, dup = findDup(S, c.company, c.id);
    root.innerHTML = tabs + `<a class="s9-back" href="#/09/leads">${esc(T('backLeads'))}</a>
      ${c.status === 'won' ? `<p><a class="chip on" href="#/13">${esc(T('wonTo13'))}</a></p>` : ''}
      <section class="card s9-form">${f('company')}${sel('status', STATUS.map(x => [x, T('st_' + x)]))}${sel('market', MARKETS.map(x => [x, T(x)]))}${sel('type', D.types.map(x => [x.id, t(x.name)]))}
      ${dup ? `<div class="wide warnline">${esc(T('dup', { n: dup.company }))}</div>` : ''}
      ${f('person')}${f('contact')}${f('url')}${sel('channel', [['', '—'], ...D.channels.map(x => [x.id, t(x.name)])])}${f('product')}${f('qty', 'number', 'min="0" inputmode="numeric"')}${f('source')}${f('next', 'date')}
      <label class="wide">${esc(T('hook'))}<textarea class="s9-in" data-k="hook" rows="2" placeholder="${esc(T('hookPh'))}">${esc(c.hook || '')}</textarea></label>
      <label class="wide">${esc(T('note'))}<textarea class="s9-in" data-k="note" rows="2">${esc(c.note || '')}</textarea></label>
      <label class="s9-ck wide"><input type="checkbox" data-k="optout" ${c.optout ? 'checked' : ''}> ${esc(T('optout'))}</label></section>
      <section class="card s9-sec"><h4>${esc(T('hist'))} · ${n}</h4><div class="s9-tl">${[...(c.past || []), ...(c.touches || [])].map(x => `<div><b>${esc(x.d)}</b><span class="muted">${esc(T('c_' + x.ch))}</span></div>`).join('') || `<span class="muted">${esc(T('noHist'))}</span>`}</div>
      <div class="row">${c.optout ? '' : `<a class="chip on" href="#/09/letter/${c.id}">${esc(T('writeIt'))}</a>`}<select class="s9-in" data-via aria-label="${esc(T('via'))}">${opt(CHS.map(x => [x, T('c_' + x)]), store.get('09-via', 'email'))}</select><button class="chip" data-touch ${c.optout ? 'disabled' : ''}>${esc(T('sentIt'))}</button>${n ? `<button class="chip" data-undo>${esc(T('undo'))}</button>` : ''}${OPEN.includes(c.status) ? `<button class="chip" data-park>${esc(T('park'))}</button>` : ''}${web(c.url) ? `<a class="chip" href="${esc(web(c.url))}" target="_blank" rel="noopener noreferrer">${esc(T('url'))} ↗</a>` : ''}<a class="chip" href="#/12">${esc(T('to12'))}</a><a class="chip" href="#/08">${esc(T('to08'))}</a></div></section>
      <section class="card s9-sec"><h4>${esc(T('vetT'))} · ${v.ok}/${v.n}</h4>${vs.map(x => { const y = (c.vet || {})[x.id]; return `<div class="s9-crow"><a href="#/09/rules/${x.id}">${esc(t(x.name))}</a>${wt(x.weight)}<span class="s9-flex"></span><button class="chip ${y === 'ok' ? 'ok' : ''}" data-c="${x.id}|ok">${esc(T('okB'))}</button><button class="chip ${y === 'bad' ? 'no' : ''}" data-c="${x.id}|bad">${esc(T('badB'))}</button></div>`; }).join('')}</section>
      <button class="chip" data-del>${esc(T('del'))}</button>`;
    const keep = () => { const y = scrollY; again().then(() => scrollTo(0, y)); };
    root.addEventListener('change', e => {
      if ('via' in e.target.dataset) { store.set('09-via', e.target.value); return; }
      const k = e.target.dataset.k; if (!k) return;
      put(c, { [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'number' ? (e.target.value === '' ? '' : Math.max(0, +e.target.value)) : e.target.value });
      if (k === 'status') put(c, { next: c.status === 'lost' ? addDays(T0, REVIVE) : ['won'].includes(c.status) ? '' : c.status === 'new' ? T0 : addBiz(T0, 3, c.market) });
      if (['status', 'market', 'optout', 'company', 'url'].includes(k)) keep();
    });
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-c],[data-del],[data-touch],[data-undo],[data-park]'); if (!b) return;
      if (b.dataset.c) { const [id, x] = b.dataset.c.split('|'); c.vet ||= {}; if (c.vet[id] === x) delete c.vet[id]; else c.vet[id] = x; save(); keep(); }
      else if ('touch' in b.dataset) { put(c, touch(c, T0, root.querySelector('[data-via]').value)); keep(); }
      else if ('undo' in b.dataset) { c.touches.pop(); if (!c.touches.length && c.status === 'sent') { c.status = 'new'; c.peak = 0; } c.next = T0; put(c, {}); keep(); }
      else if ('park' in b.dataset) { put(c, { status: 'lost', next: addDays(T0, REVIVE), peak: peakOf(c) }); ctx.go('leads'); }
      else if (b.dataset.armed) { S.splice(S.indexOf(c), 1); save(); ctx.go('leads'); }
      else { b.dataset.armed = 1; b.textContent = T('delAsk'); }
    });
    return;
  }

  /* ---------- 线索看板 ---------- */
  if (mode === 'leads') {
    ctx.setHelp(T('leadsHelp'));
    const P = Object.assign({ goal: 1, r1: 5, r2: 40, r3: 30, weeks: 12, moq: 100 }, store.get('09-plan', {}));
    const cols = STATUS.filter(x => x !== 'lost'), lost = S.filter(l => l.status === 'lost');
    const card = l => `<a class="card s9-lead ${acts.some(a => a.l === l) ? 'late' : ''}" href="#/09/leads/${l.id}"><b>${esc(l.company || '—')}</b><div class="row">${mk(l.market)}<span class="s9-pt">${score(l, D.types, P.moq)}</span>${l.optout ? '<span>🚫</span>' : ''}</div><div class="muted s9-s">${esc(typ[l.type] ? t(typ[l.type].name) : '')}</div><div class="muted s9-s">${l.status === 'sent' ? esc(T('sent3', { n: (l.touches || []).length })) + ' · ' : ''}${l.next ? esc(T('nextOn', { d: l.next.slice(5) })) : ''}</div></a>`;
    const io = `<div class="row s9-io"><button class="chip" data-exp>${esc(T('exp'))}</button><label class="chip s9-imp">${esc(T('imp'))}<input type="file" accept=".json,application/json" hidden></label><span class="muted s9-msg"></span></div>`;
    const bulk = `<details class="card s9-sec"><summary>${esc(T('bulk'))}</summary><textarea class="s9-in" data-bulk rows="4" placeholder="${esc(T('bulkPh'))}" style="margin:8px 0"></textarea><div class="row"><select class="s9-in" data-bm>${opt(MARKETS.map(x => [x, T(x)]), 'jp')}</select><select class="s9-in" data-bt>${opt(D.types.map(x => [x.id, t(x.name)]), 'brand')}</select><button class="chip on" data-bgo>${esc(T('bulkGo'))}</button></div></details>`;
    const calc = () => {
      const F = funnel(S), r = plan(P.goal, P.r1, P.r2, P.r3, P.weeks);
      root.querySelector('.s9-plan').innerHTML = `<p class="s9-big"><b>${esc(r ? T('planOut', { n: r.total, w: r.week }) : T('planBad'))}</b> <span class="s9-unv">${esc(T('est'))}</span></p><p class="muted s9-s">${esc(T('planNote'))}</p><h4>${esc(T('realN'))}</h4><div class="s9-fun">${['sent', 'replied', 'sample', 'quote', 'won'].map(k => `<div><small>${esc(T('st_' + k))}</small><b>${F[k]}</b><small>${k !== 'sent' && F.sent ? Math.round(F[k] / F.sent * 100) + '%' : ''}</small></div>`).join('')}</div>`;
    };
    const pf = k => `<label>${esc(T(k === 'moq' ? 'ourMoq' : k))}<input class="s9-in" type="number" min="0" step="any" inputmode="decimal" data-p="${k}" value="${esc(P[k])}"></label>`;
    root.innerHTML = tabs + (S.length ? `<section class="card s9-acts"><div class="row"><h4>${esc(T('needs'))} <span class="muted">${acts.length || ''}</span></h4><span class="s9-flex"></span><button class="chip on" data-new>${esc(T('add'))}</button></div>${acts.map(a => `<a class="s9-act ${a.k}" href="#/09/${['write', 'follow', 'revive'].includes(a.k) ? 'letter' : 'leads'}/${a.l.id}"><b>${esc(a.l.company || '—')}</b><span>${esc(T('a_' + a.k, { n: a.n }))}</span></a>`).join('') || `<p class="ok">${esc(T('clear'))}</p>`}</section>
      <div class="s9-board">${cols.map(k => { const g = S.filter(l => l.status === k).sort((a, b) => score(b, D.types, P.moq) - score(a, D.types, P.moq)); return `<div class="s9-col ${g.length ? '' : 'nil'}"><h5><span>${esc(T('st_' + k))}</span><span>${g.length || ''}</span></h5>${g.map(card).join('')}</div>`; }).join('')}</div>
      ${lost.length ? `<details class="s9-s" style="margin:8px 0"><summary class="muted">${esc(T('parked', { n: lost.length }))}</summary><div class="s9-grid" style="margin-top:8px">${lost.map(card).join('')}</div></details>` : ''}`
      : `<section class="card s9-empty"><p>${esc(T('leadsEmpty'))}</p><div class="row"><button class="chip on" data-new>${esc(T('add'))}</button><button class="chip" data-demo>${esc(T('demo'))}</button></div></section>`)
      + bulk + `<details class="card s9-sec" open><summary><b>${esc(T('funnelT'))}</b></summary><div class="s9-nf">${['goal', 'weeks', 'r1', 'r2', 'r3', 'moq'].map(pf).join('')}</div><div class="s9-plan"></div></details>` + io;
    calc();
    root.addEventListener('input', e => { const k = e.target.dataset.p; if (k) { P[k] = Math.max(0, +e.target.value || 0); store.set('09-plan', P); calc(); } });
    root.addEventListener('change', async e => {
      if (e.target.dataset.p === 'moq') { again(); return; }
      if (e.target.type !== 'file') return;
      try {
        const j = JSON.parse(await e.target.files[0].text()), a = j.leads;
        if (j.app !== 'apparel-09' || !Array.isArray(a) || a.some(l => !l || !/^[\w-]+$/.test(l.id) || !STATUS.includes(l.status) || !MARKETS.includes(l.market) || (l.touches || []).some(x => !/^\d{4}-\d\d-\d\d$/.test(x.d) || !CHS.includes(x.ch)))) throw 0;
        store.set('09-leads', a); if (j.me) store.set('09-me', j.me);
        await again(); el.querySelector('.s9-msg').textContent = T('impOk', { n: a.length });
      } catch { root.querySelector('.s9-msg').textContent = T('impBad'); }
    });
    root.addEventListener('click', async e => {
      const b = e.target.closest('[data-new],[data-demo],[data-exp],[data-bgo]'); if (!b) return;
      if ('new' in b.dataset) ctx.go('leads/' + newLead({}).id);
      if ('bgo' in b.dataset) {
        let n = 0, d = 0;
        for (const x of root.querySelector('[data-bulk]').value.split('\n').map(s => s.trim()).filter(Boolean)) { if (findDup(S, x)) d++; else { newLead({ company: x.slice(0, 120), market: root.querySelector('[data-bm]').value, type: root.querySelector('[data-bt]').value }); n++; } }
        await again(); el.querySelector('.s9-msg').textContent = T('bulkOk', { n, d }); el.querySelector('.s9-msg').scrollIntoView({ block: 'center' });
      }
      if ('demo' in b.dataset) {
        const back = n => addDays(T0, -n), must = Object.fromEntries(D.vet.filter(v => v.weight === 3).map(v => [v.id, 'ok']));
        newLead({ company: '示例：小品牌 A', type: 'brand', person: 'ご担当者', contact: 'info@example.jp', hook: '店頭のダブルリブのスウェットを拝見し、近い生地が当社にございます', product: 'スウェット', source: '貴社公式サイト', qty: 80 });
        newLead({ company: '示例：商社 B', type: 'trading', person: '佐藤', contact: 'sato@example.jp', qty: 500, status: 'sent', touches: [{ d: back(14), ch: 'email' }], next: back(3), peak: 1 });
        newLead({ company: '示例：D2C C', type: 'd2c', person: '田中', contact: 'LINE', qty: 150, status: 'sample', touches: [{ d: back(30), ch: 'line' }], next: addDays(T0, 5), peak: 3 });
        newLead({ company: '示例：US importer D', type: 'importer', market: 'us', person: 'Alex', qty: 1200, status: 'quote', touches: [{ d: back(40), ch: 'email' }], next: T0, peak: 4, vet: must });
        again();
      }
      if ('exp' in b.dataset) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'apparel-09', v: 1, me, leads: S }, null, 1)], { type: 'application/json' })); a.download = `buyer-leads-${T0}.json`; a.click(); }
    });
    return;
  }

  /* ---------- 开发信 ---------- */
  ctx.setHelp(T('letterHelp'));
  const lead = S.find(l => l.id === s1) || null;
  const byStep = s => D.letters.find(x => x.step === s && lead && x.for.includes(lead.type) && !/fair|referral|linkedin/.test(x.id)) || D.letters.find(x => x.step === s);
  const A = Object.assign({ tpl: '', market: 'jp', v: {} }, store.get('09-letter', {}));
  const tplById = id => D.letters.find(x => x.id === id);
  let tpl = lead ? (lead.tpl && lead.tplStep === stepOf(lead) && tplById(lead.tpl)) || tplById({ lost: 'reopen-season', replied: 'reply-sample', sample: 'reply-sample', quote: 'reply-sample' }[lead.status]) || byStep(stepOf(lead)) || D.letters[0] : tplById(s1) || tplById(A.tpl) || D.letters[0];
  const market = lead ? lead.market : A.market, rule = D.rules.find(r => r.market === market);
  let lg = store.get('09-lg', '') && !lead ? store.get('09-lg', '') : market === 'jp' ? 'ja' : 'en';
  const keys = () => [...new Set(((t(tpl.subject) || '') + tpl.body.zh + tpl.body.ja + (tpl.subject?.ja || '')).match(/\{(\w+)\}/g) || [])].map(x => x.slice(1, -1));
  const lastD = lead?.touches?.at(-1)?.d;
  const val = k => (ME.includes(k) ? me[k] : lead ? (FROM_LEAD[k] ? lead[FROM_LEAD[k]] : k === 'last_date' ? (lead.lv || {})[k] || lastD : (lead.lv || {})[k]) : A.v[k]) || '';
  const setVal = (k, v) => {
    if (ME.includes(k)) { me[k] = v; store.set('09-me', me); }
    else if (lead) { if (FROM_LEAD[k]) lead[FROM_LEAD[k]] = v; else (lead.lv ||= {})[k] = v; save(); }
    else { A.v[k] = v; store.set('09-letter', A); }
  };
  const vars = () => Object.fromEntries(keys().map(k => [k, val(k)]));
  const labels = l => Object.fromEntries(keys().map(k => [k, (L['v_' + k] || {})[l] || k]));
  const make = l => ({ subject: tpl.subject ? fill(tpl.subject[l], vars(), labels(l)) : '', body: fill(tpl.body[l], vars(), labels(l)) });
  const vf = k => `<label>${esc(T('v_' + k))}${k === 'hook' ? `<textarea class="s9-in" rows="2" data-v="${k}" placeholder="${esc(T('hookPh'))}">${esc(val(k))}</textarea>` : `<input class="s9-in" data-v="${k}" value="${esc(val(k))}">`}</label>`;
  const mine = keys().filter(k => ME.includes(k)), here = keys().filter(k => !ME.includes(k));
  if (lead?.optout) { root.innerHTML = tabs + `<a class="s9-back" href="#/09/leads/${lead.id}">${esc(T('backLeads'))}</a><section class="card s9-empty"><p class="bad">${esc(T('optBlock'))}</p></section>`; return; }
  root.innerHTML = tabs + `<div class="s9-askw"><section class="card s9-askf">
      <label>${esc(T('forWho'))}<select class="s9-in" data-lead><option value="">${esc(T('noLead'))}</option>${S.filter(l => !l.optout).map(l => `<option value="${l.id}" ${lead === l ? 'selected' : ''}>${esc(l.company || '—')} · ${esc(T('st_' + l.status))}</option>`).join('')}</select></label>
      ${lead ? `<div class="row s9-s">${mk(market)}<a href="#/09/leads/${lead.id}">${esc(T('st_' + lead.status))} · ${esc(T('sent3', { n: (lead.touches || []).length }))} →</a></div>` : `<div class="row">${MARKETS.map(m => `<button class="chip sm ${m === market ? 'on' : ''}" data-mk="${m}">${esc(T(m))}</button>`).join('')}</div>`}
      <label>${esc(T('occasion'))}<select class="s9-in" data-tpl>${D.letters.map(x => `<option value="${x.id}" ${x === tpl ? 'selected' : ''}>${esc(t(x.name))} · ${esc(T('c_' + x.channel))}</option>`).join('')}</select></label>
      <div class="muted s9-s">${tm(tpl.when, ns)}</div>
      ${here.length ? `<h4>${esc(T('thisT'))} <span class="help" tabindex="0" data-tip="${esc(T('langNote'))}">?</span></h4>${here.map(vf).join('')}` : ''}
      ${mine.length ? `<details ${mine.every(k => me[k]) ? '' : 'open'}><summary><b>${esc(T('meT'))}</b></summary>${mine.map(vf).join('')}</details>` : ''}
      <details><summary class="muted s9-s">${esc(T('whyT'))}</summary><div class="s9-why">${ul(tpl.why)}</div></details></section>
    <div><section class="card s9-msgc"><div class="row">${['ja', 'en', 'zh'].map(l => `<button class="chip ${l === lg ? 'on' : ''}" data-lg="${l}">${{ zh: '中文', en: 'English', ja: '日本語' }[l]}</button>`).join('')}<span class="s9-flex"></span><button class="chip" data-reset>${esc(T('reset'))}</button></div>
      ${tpl.subject ? `<label class="s9-s muted" style="display:block;margin-top:8px">${esc(T('subj'))}<input class="s9-in" data-sub style="width:100%;font-size:14px"></label>` : ''}<textarea class="s9-in" data-body rows="16" style="margin-top:8px"></textarea>
      <h4 style="margin-top:8px">${esc(T('chk'))} <a class="s9-s" href="#/09/rules/${rule ? rule.id : ''}">${esc(T(market))} · ${esc(T('rulesT'))} →</a></h4><div class="s9-lint"></div>
      <div class="row"><button class="chip on" data-copy>${esc(T('copy'))}</button>${tpl.channel === 'email' ? `<button class="chip" data-mail>${esc(T('openMail'))}</button>` : ''}${lead ? `<button class="chip" data-sent>${esc(T('sentIt'))}</button>` : ''}<span class="muted s9-s s9-msg"></span></div></section>
      <details class="card s9-msgc s9-ref"><summary>${esc(T('zhRef'))}</summary><pre></pre></details>
      <details class="card s9-msgc"><summary>${esc(T('aiT'))}</summary>${getKey() ? `<textarea class="s9-in" data-aiq rows="2" placeholder="${esc(T('aiPh'))}" style="margin:8px 0"></textarea><div class="row"><button class="chip on" data-aigo>${esc(T('aiGo'))}</button><button class="chip" data-kdel>${esc(T('keyDel'))}</button><span class="muted s9-s s9-aim"></span></div>` : `<div class="row" style="margin-top:8px"><input class="s9-in" type="password" autocomplete="off" data-kin placeholder="${esc(T('keyPh'))}"><button class="chip on" data-ksave>${esc(T('keySave'))}</button></div>`}<p class="muted s9-s">${esc(T('keyNote'))}</p></details></div></div>`;
  const $ = q => root.querySelector(q);
  const cur = () => ({ subject: $('[data-sub]')?.value || '', body: $('[data-body]').value });
  const check = () => {
    const r = lint({ ...cur(), lg, channel: tpl.channel, step: tpl.step, lead, need: tpl.step || tpl.id === 'reopen-season' ? rule?.need || [] : ['sender'], me, source: val('source'), today: T0 });
    $('.s9-lint').innerHTML = r.map(x => `<div class="${x.lv}">${x.lv === 'bad' ? '✕' : '!'} ${esc(T('l_' + x.id, { n: x.n }))}</div>`).join('') || `<div class="good">✓ ${esc(T('chkOk'))}</div>`;
    return r;
  };
  const fillIn = () => { const m = make(lg); if ($('[data-sub]')) $('[data-sub]').value = m.subject; $('[data-body]').value = m.body; const z = make('zh'); $('.s9-ref pre').textContent = (z.subject ? z.subject + '\n\n' : '') + z.body; $('.s9-ref').hidden = lg === 'zh'; check(); };
  fillIn();
  root.addEventListener('input', e => {
    if (e.target.dataset.v) { setVal(e.target.dataset.v, e.target.value); fillIn(); }
    else if ('sub' in e.target.dataset || 'body' in e.target.dataset) check();
  });
  root.addEventListener('change', e => {
    if ('lead' in e.target.dataset) ctx.go('letter' + (e.target.value ? '/' + e.target.value : ''));
    if ('tpl' in e.target.dataset) {
      if (lead) { lead.tpl = e.target.value; lead.tplStep = stepOf(lead); save(); again(); }
      else { A.tpl = e.target.value; store.set('09-letter', A); if (s1) ctx.go('letter'); else again(); }
    }
  });
  root.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.lg) { lg = d.lg; if (!lead) store.set('09-lg', lg); root.querySelectorAll('[data-lg]').forEach(x => x.classList.toggle('on', x === b)); fillIn(); }
    if (d.mk) { A.market = d.mk; store.set('09-letter', A); store.set('09-lg', d.mk === 'jp' ? 'ja' : 'en'); again(); }
    if ('reset' in d) fillIn();
    if ('copy' in d) { const c = cur(); try { await navigator.clipboard.writeText(c.body); b.textContent = T('copied'); } catch { b.textContent = T('copyBad'); } setTimeout(() => { b.textContent = T('copy'); }, 1600); }
    if ('mail' in d) { const c = cur(), to = /^[^\s@?&]+@[^\s@?&]+$/.test(lead?.contact || '') ? lead.contact : ''; location.href = `mailto:${to}?subject=${encodeURIComponent(c.subject)}&body=${encodeURIComponent(c.body.replace(/\n/g, '\r\n'))}`; }
    if ('sent' in d) { put(lead, { ...touch(lead, T0, tpl.channel), tpl: '' }); const n = lead.next; await again(); el.querySelector('.s9-msg').textContent = T('logged', { d: n }); }
    if ('ksave' in d) { const v = $('[data-kin]').value.trim(); if (v) { localStorage.setItem('as-or-key', v); again(); } }
    if ('kdel' in d) { localStorage.removeItem('as-or-key'); again(); }
    if ('aigo' in d) {
      const m = $('.s9-aim'), c = cur(), tplNow = tpl, lgNow = lg; m.textContent = T('aiBusy'); b.disabled = true;
      try {
        const r = await ai([{ role: 'system', content: `You edit one short B2B outreach message from a Chinese garment OEM factory. Language: ${{ ja: 'Japanese (natural business keigo)', en: 'English (plain, short)', zh: 'Chinese' }[lg]}. Keep every fact, number, name, signature, postal address and the opt-out sentence. Never invent facts, clients, certificates or numbers. No hype. Keep any 【…】 placeholder as is. Return only the message body.` }, { role: 'user', content: `Request: ${$('[data-aiq]').value.trim() || 'Make it shorter and more natural.'}\n\nMessage:\n${c.body}` }]);
        if (root.isConnected && tplNow === tpl && lgNow === lg) { $('[data-body]').value = r; check(); m.textContent = T('aiDone'); }
      } catch (x) { m.textContent = T('aiFail', { e: x.message }); }
      b.disabled = false;
    }
  });
}
export default { render };
