/* stats.js — distributions, course table values, helpers. No DOM. */
(function (G) {
  'use strict';
  const S = {};

  /* ---------- random helpers ---------- */
  S.ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  S.rf = (a, b, dp) => +(a + Math.random() * (b - a)).toFixed(dp);
  S.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  S.shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  S.rnorm = (m, s) => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  S.r = (x, dp) => { const p = 10 ** dp; return Math.round((x + Number.EPSILON * Math.sign(x)) * p) / p; };
  S.f = (x, dp) => { if (!isFinite(x)) return String(x); const v = S.r(x, dp); return (Object.is(v, -0) ? 0 : v).toFixed(dp); };
  S.sum = a => a.reduce((s, x) => s + x, 0);
  S.mean = a => S.sum(a) / a.length;
  S.ss = a => { const m = S.mean(a); return S.sum(a.map(x => (x - m) ** 2)); };
  S.variance = a => S.ss(a) / (a.length - 1);

  /* ---------- special functions ---------- */
  function lgamma(x) {
    const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t);
    let s = 1.000000000190015; for (let j = 0; j < 6; j++) s += c[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  S.lgamma = lgamma;
  function betacf(a, b, x) {
    const MAXIT = 300, EPS = 3e-14, FPMIN = 1e-300;
    let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN; d = 1 / d; let h = d;
    for (let m = 1; m <= MAXIT; m++) {
      const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d;
      const del = d * c; h *= del; if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  }
  function ibeta(x, a, b) { // regularized incomplete beta I_x(a,b)
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  function gammp(a, x) { // regularized lower incomplete gamma P(a,x)
    if (x <= 0) return 0;
    if (x < a + 1) { let ap = a, sum = 1 / a, del = sum; for (let n = 0; n < 500; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-15) break; } return sum * Math.exp(-x + a * Math.log(x) - lgamma(a)); }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-15) break; }
    return 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
  }
  S.erfc = function (x) { const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r; };
  S.pnorm = z => 0.5 * S.erfc(-z / Math.SQRT2);
  S.dnorm = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  S.pt = (t, df) => { const x = df / (df + t * t); const p = 0.5 * ibeta(x, df / 2, 0.5); return t > 0 ? 1 - p : p; };
  S.pf = (F, d1, d2) => F <= 0 ? 0 : ibeta(d1 * F / (d1 * F + d2), d1 / 2, d2 / 2);
  S.pchisq = (x, df) => gammp(df / 2, x / 2);
  function invert(cdf, p, lo, hi) { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (cdf(m) < p) lo = m; else hi = m; if (hi - lo < 1e-10) break; } return (lo + hi) / 2; }
  S.qt = (p, df) => invert(t => S.pt(t, df), p, -1000, 1000);
  S.qf = (p, d1, d2) => invert(F => S.pf(F, d1, d2), p, 0, 1e4);
  S.qchisq = (p, df) => invert(x => S.pchisq(x, df), p, 0, 1e4);
  S.qnorm = p => invert(S.pnorm, p, -10, 10);

  /* Studentized range (Tukey) by numerical integration */
  function prange(w, k) { // P(range of k std normals < w)
    if (w <= 0) return 0; let s = 0; const a = -8, b = 8, n = 160, h = (b - a) / n;
    for (let i = 0; i <= n; i++) { const z = a + i * h, wt = (i === 0 || i === n) ? 1 : (i % 2 ? 4 : 2); s += wt * S.dnorm(z) * Math.pow(S.pnorm(z) - S.pnorm(z - w), k - 1); }
    return Math.min(1, k * s * h / 3);
  }
  S.ptukey = (q, k, df) => { // integrate over s = sqrt(chi2_df/df)
    const n = 120, lo = Math.max(1e-6, 1 - 6 / Math.sqrt(2 * df)), hi = 1 + 8 / Math.sqrt(2 * df) + 1, h = (hi - lo) / n;
    const lc = (df / 2) * Math.log(df / 2) - lgamma(df / 2) + Math.log(2);
    let s = 0, wsum = 0;
    for (let i = 0; i <= n; i++) { const x = lo + i * h, wt = (i === 0 || i === n) ? 1 : (i % 2 ? 4 : 2);
      const dens = Math.exp(lc + (df - 1) * Math.log(x) - df * x * x / 2); s += wt * dens * prange(q * x, k); wsum += wt * dens; }
    return s / wsum; // normalise (removes truncation error)
  };
  S.qtukey = (p, k, df) => invert(q => S.ptukey(q, k, df), p, 0, 30);

  /* ---------- course tables ---------- */
  // t table rows: one-tail alpha columns .10 .05 .025 .01 .005
  const TCOL = [0.10, 0.05, 0.025, 0.01, 0.005];
  const TT = {1:[3.078,6.314,12.71,31.82,63.66],2:[1.886,2.920,4.303,6.965,9.925],3:[1.638,2.353,3.182,4.541,5.841],4:[1.533,2.132,2.776,3.747,4.604],5:[1.476,2.015,2.571,3.365,4.032],6:[1.440,1.943,2.447,3.143,3.707],7:[1.415,1.895,2.365,2.998,3.499],8:[1.397,1.860,2.306,2.896,3.355],9:[1.383,1.833,2.262,2.821,3.250],10:[1.372,1.812,2.228,2.764,3.169],11:[1.363,1.796,2.201,2.718,3.106],12:[1.356,1.782,2.179,2.681,3.055],13:[1.350,1.771,2.160,2.650,3.012],14:[1.345,1.761,2.145,2.624,2.977],15:[1.341,1.753,2.131,2.602,2.947],16:[1.337,1.746,2.120,2.583,2.921],17:[1.333,1.740,2.110,2.567,2.898],18:[1.330,1.734,2.101,2.552,2.878],19:[1.328,1.729,2.093,2.539,2.861],20:[1.325,1.725,2.086,2.528,2.845],21:[1.323,1.721,2.080,2.518,2.831],22:[1.321,1.717,2.074,2.508,2.819],23:[1.319,1.714,2.069,2.500,2.807],24:[1.318,1.711,2.064,2.492,2.797],25:[1.316,1.708,2.060,2.485,2.787],26:[1.315,1.706,2.056,2.479,2.779],27:[1.314,1.703,2.052,2.473,2.771],28:[1.313,1.701,2.048,2.467,2.763],29:[1.311,1.699,2.045,2.462,2.756],30:[1.310,1.697,2.042,2.457,2.750],40:[1.303,1.684,2.021,2.423,2.704],60:[1.296,1.671,2.000,2.390,2.660],80:[1.292,1.664,1.990,2.374,2.639],100:[1.290,1.660,1.984,2.364,2.626],1000:[1.282,1.646,1.962,2.330,2.581]};
  const TROWS = Object.keys(TT).map(Number).sort((a, b) => a - b);
  // returns {v, row, alts[]} using the course t table; df not in table -> next lower row (conservative), next higher accepted too
  S.tTab = (df, alpha = 0.05, tails = 2) => {
    const one = tails === 2 ? alpha / 2 : alpha, ci = TCOL.findIndex(c => Math.abs(c - one) < 1e-9);
    df = Math.floor(df); if (df < 1) df = 1;
    if (TT[df]) return { v: TT[df][ci], row: df, alts: [] };
    let lo = TROWS.filter(r => r <= df).pop() || 1, hi = TROWS.find(r => r > df) || 1000;
    return { v: TT[lo][ci], row: lo, alts: [TT[hi][ci], S.r(S.qt(1 - one, df), 3)] };
  };
  S.inTTable = df => !!TT[df];
  // F table (P=0.05) row/col sets
  const FC = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,22,24,26,28,30,35,40,45,50,60,70,80,100,200,500,1000];
  const FR = [3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,22,24,26,28,30,35,40,45,50,60,70,80,100,200,500,1000];
  S.FR = FR; S.FC = FC;
  const fx = (d1, d2) => S.r(S.qf(0.95, d1, d2), 2);
  S.fTab = (d1, d2) => {
    const alts = []; const v = fx(d1, d2);
    const c0 = FC.filter(c => c <= d1).pop() || 1, c1 = FC.find(c => c >= d1) || 1000;
    const r0 = FR.filter(r => r <= d2).pop() || 3, r1 = FR.find(r => r >= d2) || 1000;
    for (const c of [c0, c1]) for (const r of [r0, r1]) alts.push(fx(c, r));
    const exact = FC.includes(d1) && FR.includes(d2);
    return { v: exact ? v : fx(c0, r0), exact, alts: exact ? [] : [...new Set(alts.concat([v]))] };
  };
  S.chiTab = (df, alpha = 0.05) => S.r(S.qchisq(1 - alpha, df), 3);
  // Mann-Whitney Us critical values, 0.05 (two-tailed) column, key "n,n'" (n = larger sample)
  const MW = {'4,4':16,'5,3':15,'5,4':19,'5,5':23,'6,3':17,'6,4':22,'6,5':27,'6,6':31,'7,3':20,'7,4':25,'7,5':30,'7,6':36,'7,7':41,'8,2':16,'8,3':22,'8,4':28,'8,5':34,'8,6':40,'8,7':46,'8,8':51,'9,2':18,'9,3':25,'9,4':32,'9,5':38,'9,6':44,'9,7':51,'9,8':57,'9,9':64,'10,2':20,'10,3':27,'10,4':35,'10,5':42,'10,6':49,'10,7':56,'10,8':63,'10,9':70,'10,10':77,'11,4':38,'11,5':46,'11,6':53,'11,7':61,'11,8':69,'11,9':76,'11,10':84,'11,11':91,'12,4':41,'12,5':49,'12,6':58,'12,7':66,'12,8':74,'12,9':82,'12,10':91,'12,11':99,'12,12':107};
  S.mwTab = (a, b) => MW[Math.max(a, b) + ',' + Math.min(a, b)];
  S.zTab = z => S.r(S.pnorm(S.r(z, 2)), 4);

  /* ---------- ranks ---------- */
  S.ranks = (vals, desc) => { // average ranks for ties
    const idx = vals.map((v, i) => [v, i]).sort((a, b) => desc ? b[0] - a[0] : a[0] - b[0]);
    const r = new Array(vals.length); let i = 0;
    while (i < idx.length) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; const avg = (i + j + 2) / 2; for (let k = i; k <= j; k++) r[idx[k][1]] = avg; i = j + 1; }
    return r;
  };
  S.distinct = (n, lo, hi, dp) => { const set = new Set(); let guard = 0; while (set.size < n && guard++ < 5000) set.add(S.rf(lo, hi, dp)); return [...set]; };

  /* ---------- R-style formatting ---------- */
  S.sig = (x, d = 4) => { if (x === 0) return '0'; return String(+x.toPrecision(d)); };
  S.rp = (p, coef) => { // p value as R prints
    if (p < 2.2e-16) return coef ? '<2e-16' : '< 2.2e-16';
    if (p < 1e-4) { const e = p.toExponential(coef ? 2 : 2); return e.replace(/e-(\d)$/, 'e-0$1'); }
    return S.sig(p, coef ? 3 : 4);
  };
  S.stars = p => p < 0.001 ? '***' : p < 0.01 ? '**' : p < 0.05 ? '*' : p < 0.1 ? '.' : '';
  S.pad = (s, w, left) => { s = String(s); return left ? s.padEnd(w) : s.padStart(w); };
  S.quantile = (arr, q) => { const a = arr.slice().sort((x, y) => x - y), h = (a.length - 1) * q, lo = Math.floor(h); return a[lo] + (h - lo) * ((a[lo + 1] ?? a[lo]) - a[lo]); };

  G.S = S;
})(window);
