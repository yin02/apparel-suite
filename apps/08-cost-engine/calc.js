// 08 成本利润计算器：纯计算（不碰 DOM），页面和 check.py 的自检都用它。
// 所有金额先用人民币（元/件）算，最后按汇率换成 USD / JPY。百分比字段都存「数字 %」（如 13 表示 13%）。

// 目的市场预设：关税、进口税的「示例值」，来自 04 进出口路线图 markets.json（核对日期见 04）。
// 真报价必须按 10 位税号查官方税则；页面上这几个数都能改。
export const MARKETS = {
  japan: { duty: 7.4, dutyAlt: 4.6, vat: 10, basis: 'cif', retailTax: 10, cur: 'JPY' },
  us: { duty: 36.5, vat: 0, basis: 'fob', retailTax: 0, cur: 'USD' },
  eu: { duty: 12, vat: 20, basis: 'cif', retailTax: 20, cur: 'USD' },
  uk: { duty: 12, vat: 20, basis: 'cif', retailTax: 20, cur: 'USD' },
  korea: { duty: 13, vat: 10, basis: 'cif', retailTax: 10, cur: 'USD' },
};

export const DEFAULTS = {
  name: '', qty: 1000, market: 'japan', mode: 'oem',
  fabrics: [{ name: '', use: 1.6, price: 22, loss: 5 }],
  trims: 3.5, cmt: 14, deco: 0, pack: 1.2, test: 0.3, sampleFee: 800,
  overhead: 8, profit: 12,
  inland: 0.8, rebate: 0, passRebate: false,
  fx: 7.1, jpyPerCny: 21,
  freightUsd: 0.25, insurance: 0.3,
  duty: 7.4, vat: 10, basis: 'cif', importFee: 1.5,
  // 跨境电商
  commission: 15, ads: 10, fulfillUsd: 3.5, targetMargin: 20, retailTax: 10,
  // 日本批发：上代（零售价，不含税，日元）→ 掛率 → 原価率
  jodai: 6900, kakeritsu: 55, genkaritsu: 28,
};

const n = v => (Number.isFinite(+v) ? +v : 0);
const pct = v => n(v) / 100;

export function compute(inp) {
  const x = Object.assign({}, DEFAULTS, inp || {});
  const qty = Math.max(1, Math.round(n(x.qty)));
  const fabric = (x.fabrics || []).reduce((s, f) => s + n(f.use) * n(f.price) * (1 + pct(f.loss)), 0);
  const sample = n(x.sampleFee) / qty;
  const direct = fabric + n(x.trims) + n(x.cmt) + n(x.deco) + n(x.pack) + n(x.test) + sample;
  const overhead = direct * pct(x.overhead);
  const factoryCost = direct + overhead;
  const profit = factoryCost * pct(x.profit);
  const exFactory = factoryCost + profit;
  // 退税估算：按不含增值税的成本 × 退税率（粗估，实际按报关金额和「免抵退」算，标估算）
  const rebate = factoryCost / 1.13 * pct(x.rebate);
  const fobCny = exFactory + n(x.inland) - (x.passRebate ? rebate : 0);
  const fx = n(x.fx) || 1;
  const fob = fobCny / fx;                                   // USD
  const cfr = fob + n(x.freightUsd);
  const ins = pct(x.insurance);
  const cif = ins > 0 && ins < 0.5 ? cfr / (1 - 1.1 * ins) : cfr;   // CIF = CFR / (1 − 110% × 保险费率)
  const dutyBase = x.basis === 'fob' ? fob : cif;            // 美国按成交价（不含国际运费），其余按 CIF
  const duty = dutyBase * pct(x.duty);
  const vat = (cif + duty) * pct(x.vat);
  const importFee = n(x.importFee) / fx;                     // 清关 + 派送（元/件 → USD）
  const ddp = cif + duty + vat + importFee;                  // 含进口税
  const landed = cif + duty + importFee;                     // 进口商能抵扣进口税时的真实落地成本

  // 跨境电商：P − 佣金·P − 广告·P − 履约 − 落地 = 目标毛利·P
  const denom = 1 - pct(x.commission) - pct(x.ads) - pct(x.targetMargin);
  const retailNet = denom > 0 ? (ddp + n(x.fulfillUsd)) / denom : NaN;   // 不含销售税的售价（USD）
  const retailGross = retailNet * (1 + pct(x.retailTax));

  // 日本批发：客户（品牌）能接受的落地价上限 = 上代 × 原価率
  const jpy = fx * (n(x.jpyPerCny) || 1);                    // 1 USD = 多少日元
  const jodaiUsd = n(x.jodai) / jpy;
  const oroshi = jodaiUsd * pct(x.kakeritsu);                // 卸価
  const ceiling = jodaiUsd * pct(x.genkaritsu);              // 落地价上限
  const fitsJapan = landed <= ceiling;
  const brandMargin = oroshi > 0 ? (oroshi - landed) / oroshi : NaN;

  const parts = { fabric, trims: n(x.trims), cmt: n(x.cmt), deco: n(x.deco), pack: n(x.pack), test: n(x.test), sample, overhead, profit };
  return {
    qty, parts, direct, factoryCost, exFactory, rebate, fobCny,
    fob, cfr, cif, duty, vat, importFee, ddp, landed,
    retailNet, retailGross, jodaiUsd, oroshi, ceiling, fitsJapan, brandMargin,
    marginFactory: exFactory > 0 ? profit / exFactory : 0,
    jpyPerUsd: jpy, fx,
  };
}

// 自检：手算过的几组数，算错了页面顶上会出黄字，check.py 也会跑。
export function selfTest() {
  const bad = [];
  const near = (a, b, w) => { if (!(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)))) bad.push([w, a, b]); };
  // 1) 面料 1.6m × 22 元 × 1.05 = 36.96；直接成本 = 36.96+3.5+14+0+1.2+0.3+0.8 = 56.76
  const a = compute({});
  near(a.parts.fabric, 36.96, 'fabric');
  near(a.direct, 56.76, 'direct');
  near(a.factoryCost, 56.76 * 1.08, 'factory');
  near(a.exFactory, 56.76 * 1.08 * 1.12, 'exFactory');
  near(a.fobCny, 56.76 * 1.08 * 1.12 + 0.8, 'fobCny');
  // 2) CIF：FOB 10 USD，运费 1，保险 0.3% → 11 / (1 − 0.0033)
  const b = compute({ fabrics: [], trims: 0, cmt: 71, pack: 0, test: 0, sampleFee: 0, overhead: 0, profit: 0, inland: 0, fx: 7.1, freightUsd: 1, insurance: 0.3, duty: 10, vat: 10, basis: 'cif', importFee: 0 });
  near(b.fob, 10, 'fob');
  near(b.cif, 11 / (1 - 0.0033), 'cif');
  near(b.duty, b.cif * 0.1, 'duty');
  near(b.vat, (b.cif + b.duty) * 0.1, 'vat');
  // 3) 美国按 FOB 计关税
  const c = compute({ fabrics: [], trims: 0, cmt: 71, pack: 0, test: 0, sampleFee: 0, overhead: 0, profit: 0, inland: 0, fx: 7.1, freightUsd: 1, insurance: 0, duty: 36.5, vat: 0, basis: 'fob', importFee: 0 });
  near(c.duty, 3.65, 'us duty');
  near(c.ddp, 11 + 3.65, 'us ddp');
  // 4) 电商反推：落地 10 + 履约 0 ，佣金 15% 广告 10% 毛利 20% → 10 / 0.55
  const d = compute({ fabrics: [], trims: 0, cmt: 71, pack: 0, test: 0, sampleFee: 0, overhead: 0, profit: 0, inland: 0, fx: 7.1, freightUsd: 0, insurance: 0, duty: 0, vat: 0, importFee: 0, fulfillUsd: 0, commission: 15, ads: 10, targetMargin: 20, retailTax: 10 });
  near(d.retailNet, 10 / 0.55, 'retail');
  near(d.retailGross, 10 / 0.55 * 1.1, 'retail+tax');
  // 5) 日本：上代 7100 日元、1 USD = 7.1×20 = 142 日元 → 50 USD；原価率 28% → 14
  const e = compute({ fx: 7.1, jpyPerCny: 20, jodai: 7100, kakeritsu: 55, genkaritsu: 28 });
  near(e.jodaiUsd, 50, 'jodai');
  near(e.ceiling, 14, 'ceiling');
  near(e.oroshi, 27.5, 'oroshi');
  // 6) 打样费分摊：800 / 1000 件
  near(a.parts.sample, 0.8, 'sample');
  return bad;
}
