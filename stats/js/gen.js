/* gen.js — question generators. Each: {name, group, formula, tables, make(), build(state)} */
(function (G) {
  'use strict';
  const { ri, rf, pick, shuffle, rnorm, r, f, sum, mean, ss } = S;
  const Q = {};

  /* ---------- part builders ---------- */
  // number part
  const NP = (q, ans, dp, o = {}) => ({ type: 'num', q, ans, dp, tol: o.tol ?? 0.01, abs: o.abs ?? 0, alts: o.alts || [], anySign: !!o.anySign, pct: !!o.pct, unit: o.unit || '', hints: o.hints || [], sol: o.sol || '' });
  // choice part (ans = index of correct option in opts). Options shuffled unless keep.
  const C = (q, opts, ans, o = {}) => {
    let order = opts.map((_, i) => i); if (!o.keep) order = shuffle(order);
    return { type: 'choice', q, opts: order.map(i => opts[i]), ans: order.indexOf(ans), hints: o.hints || [], sol: o.sol || '' };
  };
  const YN = (q, yes, o) => C(q, ['Yes', 'No'], yes ? 0 : 1, Object.assign({ keep: true }, o));
  const REJ = (q, rej, o) => C(q, ['Reject the null hypothesis', 'Fail to reject the null hypothesis'], rej ? 0 : 1, Object.assign({ keep: true }, o));
  const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const sq = x => `<span class="sq">√<span>${x}</span></span>`;
  const b = s => `<b>${s}</b>`;
  G.fr = fr; G.sq = sq;
  const cmp = (calc, tab, gt) => `${b(f(Math.abs(calc), 3))} ${gt ? '&gt;' : '&lt;'} ${b(tab)}`;

  const TESTS = ['Two-sample t-test (equal variances)', 'Two-sample t-test (unequal variances, Welch)', 'Paired t-test', 'Mann-Whitney U test', 'One-sample t-test', 'Chi-square test', 'One-way ANOVA', 'Kruskal-Wallis test'];
  const testPick = (q, correct, sol, extra) => { const others = shuffle(TESTS.filter(t => t !== correct)).slice(0, 3); const opts = [correct, ...others, ...(extra || [])]; return C(q, opts, 0, { sol }); };

  /* ===================================================== BASICS */
  const CI_CTX = [
    { sp: 'little brown bats', m: 'weight', u: 'g', lo: 6, hi: 12, place: 'Sackville, NB' },
    { sp: 'brook trout', m: 'fork length', u: 'cm', lo: 15, hi: 35, place: 'the Tantramar River' },
    { sp: 'eastern chipmunks', m: 'body mass', u: 'g', lo: 80, hi: 130, place: 'Waterfowl Park' },
    { sp: 'blue mussels', m: 'shell length', u: 'mm', lo: 30, hi: 70, place: 'the Bay of Fundy' },
    { sp: 'red maple seedlings', m: 'height', u: 'cm', lo: 10, hi: 30, place: 'a clear-cut near Dorchester' },
    { sp: 'black-capped chickadees', m: 'wing chord', u: 'mm', lo: 60, hi: 68, place: 'campus feeders' }];
  Q.desc = {
    name: 'Descriptive stats + confidence limits', group: 'Basics', formula: 'desc', tables: ['t'],
    make() { const c = pick(CI_CTX), n = pick([8, 9, 10, 12, 13, 15, 16, 17, 20, 21, 25, 26, 30]), m = rf(c.lo, c.hi, 1), s = m * rf(0.08, 0.35, 3);
      return { c, n, m, v: r(s * s, 2), mode: Math.random() < 0.4 ? 'ss' : 'var' }; },
    build(st) {
      const { c, n, m, v, mode } = st, SSv = r(v * (n - 1), 2), sd = Math.sqrt(v), se = sd / Math.sqrt(n), df = n - 1, tt = S.tTab(df, 0.05, 2).v;
      const ucl = m + tt * se, lcl = m - tt * se, cv = sd / m * 100;
      const given = mode === 'ss' ? `a sums of squares (SS) of ${f(SSv, 2)} ${c.u}²` : `a variance (s²) of ${f(v, 2)} ${c.u}²`;
      const parts = [];
      if (mode === 'ss') parts.push(NP('What is the variance (s²) of the sample?', v, 2, { hints: ['Variance (s²) = sums of squares (SS) ÷ degrees of freedom (n − 1).'], sol: `s² = SS ÷ (n − 1) = ${f(SSv, 2)} ÷ ${n - 1} = ${b(f(v, 2))} ${c.u}²` }));
      parts.push(
        NP('What is the standard deviation (s)?', sd, 3, { hints: ['Standard deviation (s) is the square root of the variance (s²).'], sol: `s = ${sq(f(v, 2))} = ${b(f(sd, 3))} ${c.u}` }),
        NP('What is the standard error of the mean (SE)?', se, 3, { hints: ['Standard error (SE) = standard deviation (s) ÷ √sample size (n).'], sol: `SE = s ÷ √n = ${f(sd, 3)} ÷ ${sq(n)} = ${b(f(se, 3))}` }),
        NP('What are the degrees of freedom (df) for this calculation?', df, 0, { tol: 0, hints: ['For a confidence interval of one mean, df = n − 1.'], sol: `df = n − 1 = ${n} − 1 = ${b(df)}` }),
        NP('What t table value (t<sub>tab</sub>) do you use for a 95% confidence interval?', tt, 3, { tol: 0.002, hints: ['A 95% interval leaves 0.05 split over two tails. Use the two-tails 0.05 column (t.975).', `Go to the row for df = ${df}.`], sol: `Two-tailed α = 0.05, df = ${df} → t<sub>tab</sub> = ${b(tt)}` }),
        NP('What is the upper 95% confidence limit (UCL)? (0.00)', ucl, 2, { hints: ['Confidence limits = mean (x̄) ± t<sub>tab</sub> × standard error (SE).', 'For the upper limit, add.'], sol: `UCL = x̄ + t<sub>tab</sub> × SE = ${m} + ${tt} × ${f(se, 3)} = ${b(f(ucl, 2))} ${c.u}` }),
        NP('What is the lower 95% confidence limit (LCL)? (0.00)', lcl, 2, { hints: ['Subtract t<sub>tab</sub> × SE from the mean.'], sol: `LCL = ${m} − ${tt} × ${f(se, 3)} = ${b(f(lcl, 2))} ${c.u}` }),
        NP('What is the coefficient of variation (CV, in %)? (0.00)', cv, 2, { unit: '%', hints: ['CV = standard deviation (s) ÷ mean (x̄) × 100. Use s, not the variance!'], sol: `CV = s ÷ x̄ × 100 = ${f(sd, 3)} ÷ ${m} × 100 = ${b(f(cv, 2))}%` }));
      return { scenario: `A researcher wants to determine the confidence limits of the mean ${c.m} of ${c.sp} from a sample taken in ${c.place}. The researcher found the mean ${c.m} to be ${b(m + ' ' + c.u)} with ${given}. The sample size was ${b(n)}.`, parts };
    }
  };

  const Z_CTX = [
    { sp: 'Great White Sharks', where: 'the Bay of Fundy', m: 'length', u: 'm', mu: [3, 5], sd: [0.5, 1] },
    { sp: 'Atlantic salmon smolts', where: 'the Miramichi River', m: 'length', u: 'cm', mu: [14, 20], sd: [1, 2] },
    { sp: 'moose', where: 'Fundy National Park', m: 'body mass', u: 'kg', mu: [380, 450], sd: [20, 25, 40] },
    { sp: 'snowshoe hares', where: 'northern New Brunswick', m: 'body mass', u: 'g', mu: [1300, 1500], sd: [100, 50] },
    { sp: 'herring gull eggs', where: 'Machias Seal Island', m: 'egg mass', u: 'g', mu: [80, 95], sd: [4, 5] }];
  Q.z = {
    name: 'Normal distribution (Z) probabilities', group: 'Basics', formula: 'z', tables: ['z'],
    make() { const c = pick(Z_CTX), mu = ri(c.mu[0], c.mu[1]), sd = pick(c.sd);
      const z1 = ri(2, 25) / 10, zl = -ri(2, 20) / 10, zu = ri(2, 20) / 10, zc = (Math.random() < .5 ? -1 : 1) * ri(1, 22) / 10;
      return { c, mu, sd, z1, zl, zu, zc }; },
    build(st) {
      const { c, mu, sd, z1, zl, zu, zc } = st, X = z => r(mu + z * sd, 2), T = S.zTab;
      const a = X(z1), lo = X(zl), hi = X(zu), cc = X(zc);
      const pA = (1 - T(z1)) * 100, pB = (T(zu) - T(zl)) * 100, pC = T(zc) * 100;
      const look = z => z >= 0 ? `table at z = ${f(z, 2)} → ${f(T(z), 4)}` : `z is negative, so P = 1 − table(${f(-z, 2)}) = 1 − ${f(T(-z), 4)} = ${f(T(z), 4)}`;
      return {
        scenario: `${c.sp} in ${c.where} have a normally distributed ${c.m} with a <b>known</b> population mean (μ) of ${b(mu + ' ' + c.u)} and a standard deviation (σ) of ${b(sd + ' ' + c.u)}. Give probabilities as percentages (0–100) to two decimals.`,
        parts: [
          NP(`What is the z value for a ${c.m} of ${a} ${c.u}?`, z1, 2, { abs: 0.006, hints: ['z = (value − mean (μ)) ÷ standard deviation (σ).'], sol: `z = (${a} − ${mu}) ÷ ${sd} = ${b(f(z1, 2))}` }),
          NP(`What is the probability (%) of finding one larger than ${a} ${c.u}?`, pA, 2, { abs: 0.06, unit: '%', hints: ['The Z table gives the area to the LEFT of z (smaller than).', '"Larger than" = 1 − table value.'], sol: `${look(z1)}. P(larger) = (1 − ${f(T(z1), 4)}) × 100 = ${b(f(pA, 2))}%` }),
          NP(`What is the probability (%) of finding one between ${lo} and ${hi} ${c.u}?`, pB, 2, { abs: 0.06, unit: '%', hints: ['Find z for both values.', 'Area between = table(upper z) − table(lower z).'], sol: `z<sub>low</sub> = (${lo} − ${mu}) ÷ ${sd} = ${f(zl, 2)}; ${look(zl)}<br>z<sub>high</sub> = ${f(zu, 2)}; ${look(zu)}<br>P = (${f(T(zu), 4)} − ${f(T(zl), 4)}) × 100 = ${b(f(pB, 2))}%` }),
          NP(`What is the probability (%) of finding one smaller than ${cc} ${c.u}?`, pC, 2, { abs: 0.06, unit: '%', hints: ['"Smaller than" is exactly what the table gives (area to the left).', 'If z is negative, use 1 − table value of the positive z.'], sol: `z = (${cc} − ${mu}) ÷ ${sd} = ${f(zc, 2)}; ${look(zc)} → ${b(f(pC, 2))}%` })]
      };
    }
  };

  /* ===================================================== t-TESTS */
  const ONE_CTX = [
    { pop: 'black-capped chickadees wintering in Sackville', m: 'body mass', u: 'g', mu0: 11, sd: [0.6, 1.2], dp: 2 },
    { pop: 'brook trout from a stream below a mine', m: 'fork length', u: 'cm', mu0: 22, sd: [2, 4], dp: 1 },
    { pop: 'harbour seals from the Bay of Fundy', m: 'blubber thickness', u: 'mm', mu0: 35, sd: [3, 6], dp: 1 },
    { pop: 'sugar maple leaves from an urban park', m: 'leaf area', u: 'cm²', mu0: 120, sd: [10, 20], dp: 1 }];
  Q.t1 = {
    name: 'One-sample t-test', group: 't-tests', formula: 't1', tables: ['t'],
    make() { const c = pick(ONE_CTX), dir = pick(['two', 'greater', 'less']), n = ri(8, 25), sd = rf(c.sd[0], c.sd[1], 2);
      const eff = (Math.random() < 0.65 ? 1 : 0.15) * rf(0.5, 1.2, 2) * (dir === 'less' ? -1 : dir === 'greater' ? 1 : pick([-1, 1])) * (Math.random() < 0.12 ? -1 : 1);
      return { c, dir, n, sd, xbar: r(c.mu0 + eff * sd, c.dp) }; },
    build(st) {
      const { c, dir, n, sd, xbar } = st, tails = dir === 'two' ? 2 : 1, df = n - 1, se = sd / Math.sqrt(n), t = (xbar - c.mu0) / se, tt = S.tTab(df, 0.05, tails).v;
      const rej = dir === 'two' ? Math.abs(t) > tt : dir === 'greater' ? t > tt : t < -tt;
      const word = { two: 'differs from', greater: 'is greater than', less: 'is less than' }[dir];
      const H0 = { two: `μ = ${c.mu0}`, greater: `μ ≤ ${c.mu0}`, less: `μ ≥ ${c.mu0}` }, HA = { two: `μ ≠ ${c.mu0}`, greater: `μ &gt; ${c.mu0}`, less: `μ &lt; ${c.mu0}` };
      const opts = [`H₀: ${H0[dir]} ${c.u}`, `H₀: ${HA[dir]} ${c.u}`, `H₀: ${dir === 'two' ? H0.greater : H0.two} ${c.u}`, `H₀: x̄ = ${xbar}`];
      return {
        scenario: `The published mean ${c.m} for this species is ${b(c.mu0 + ' ' + c.u)}. A biologist wants to know if the mean ${c.m} of ${c.pop} ${b(word)} this value. A sample of ${b(n)} gave a mean (x̄) of ${b(xbar + ' ' + c.u)} and a standard deviation (s) of ${b(sd + ' ' + c.u)}. Shapiro-Wilk p &gt; 0.05. α = 0.05.`,
        parts: [
          C('Is this a one- or two-tailed test?', ['One-tailed', 'Two-tailed'], tails === 1 ? 0 : 1, { keep: true, hints: ['Words like "greater", "less", "improve", "increase" point in one direction = one-tailed. "Differ" or "different" = two-tailed.'], sol: `"${word}" ${tails === 1 ? 'has a direction → one-tailed' : 'has no direction → two-tailed'}.` }),
          C('Which is the correct null hypothesis?', opts, 0, { hints: ['The null always contains the equals sign (=, ≤ or ≥).', 'The alternative is what the biologist is trying to show.'], sol: `Alternative = what we want to show: ${HA[dir]}. The null is everything else: ${b(H0[dir])}.` }),
          NP('What are the degrees of freedom (df)?', df, 0, { tol: 0, sol: `df = n − 1 = ${b(df)}` }),
          NP('What is the standard error (SE)?', se, 4, { hints: ['SE = standard deviation (s) ÷ √sample size (n).'], sol: `SE = ${sd} ÷ ${sq(n)} = ${b(f(se, 4))}` }),
          NP('What is the calculated t value (t<sub>calc</sub>)? (0.000)', t, 3, { hints: ['t<sub>calc</sub> = (sample mean (x̄) − hypothesised mean (μ)) ÷ SE'], sol: `t = (${xbar} − ${c.mu0}) ÷ ${f(se, 4)} = ${b(f(t, 3))}` }),
          NP('What is the t table value (t<sub>tab</sub>)?', tt, 3, { tol: 0.002, hints: [tails === 1 ? 'One-tailed → use the one-tail 0.05 column (t.95).' : 'Two-tailed → use the two-tails 0.05 column (t.975).', `Row df = ${df}.`], sol: `${tails === 1 ? 'One-tail 0.05' : 'Two-tails 0.05'}, df = ${df} → ${b(tt)}` }),
          REJ('Do you reject or fail to reject the null hypothesis?', rej, { hints: ['Reject if |t<sub>calc</sub>| &gt; t<sub>tab</sub>.', tails === 1 ? 'For one-tailed tests, t<sub>calc</sub> must ALSO be in the predicted direction.' : ''], sol: tails === 2 ? `|t<sub>calc</sub>| = ${f(Math.abs(t), 3)} ${Math.abs(t) > tt ? '&gt;' : '&lt;'} ${tt} → ${b(rej ? 'reject' : 'fail to reject')}` : `Predicted direction: t ${dir === 'greater' ? 'positive' : 'negative'}. t<sub>calc</sub> = ${f(t, 3)}, t<sub>tab</sub> = ${tt} → ${b(rej ? 'reject' : 'fail to reject')}${!rej && Math.sign(t) !== (dir === 'greater' ? 1 : -1) ? ' (t is in the wrong direction, so it can never be significant)' : ''}` })]
      };
    }
  };

  const T2_CTX = [
    { a: 'Ringneck', b: 'Smooth green', what: 'snakes caught in the Waterfowl Park', m: 'weight', u: 'g', lo: 15, hi: 40, sd: [3, 6] },
    { a: 'Female', b: 'Male', what: 'winter flounder', m: 'weight', u: 'g', lo: 250, hi: 400, sd: [25, 45] },
    { a: 'Pond A', b: 'Pond B', what: 'green frogs', m: 'snout-vent length', u: 'mm', lo: 55, hi: 80, sd: [4, 7] },
    { a: 'Forest', b: 'Field', what: 'deer mice', m: 'body mass', u: 'g', lo: 16, hi: 24, sd: [1.2, 2.5] },
    { a: 'Upstream', b: 'Downstream', what: 'mayfly larvae', m: 'body length', u: 'mm', lo: 8, hi: 15, sd: [1, 2] }];
  const genGroups = (c, n1, n2, effSd) => { const sd = rf(c.sd[0], c.sd[1], 2), m1 = rf(c.lo, c.hi, 1), m2 = m1 + effSd * sd; const dp = c.hi > 100 ? 0 : 1;
    return [Array.from({ length: n1 }, () => r(rnorm(m1, sd), dp)), Array.from({ length: n2 }, () => r(rnorm(m2, sd), dp))]; };
  const editableCols = (st, cols, heads) => { // build rows for raw data columns
    const nmax = Math.max(...cols.map(c => st.d[c].length)), rows = [];
    for (let i = 0; i < nmax; i++) rows.push(['', ...cols.map(c => i < st.d[c].length ? { v: st.d[c][i], set: x => { st.d[c][i] = x; } } : '')]);
    return rows;
  };
  Q.t2 = {
    name: 't-test, equal variances', group: 't-tests', formula: 't2', tables: ['t'],
    make() { const c = pick(T2_CTX), n1 = ri(5, 9), n2 = Math.random() < .5 ? n1 : ri(5, 9), e = pick([0.2, 0.5, 1, 1.5, 2, 2.5]) * pick([-1, 1]);
      const [g1, g2] = genGroups(c, n1, n2, e); return { c, d: { g1, g2 } }; },
    build(st) {
      const { c } = st, g1 = st.d.g1, g2 = st.d.g2, n1 = g1.length, n2 = g2.length;
      const m1 = r(mean(g1), 2), m2 = r(mean(g2), 2), v1 = r(S.variance(g1), 2), v2 = r(S.variance(g2), 2), s1 = r(ss(g1), 2), s2 = r(ss(g2), 2);
      const df = n1 + n2 - 2, sp = (s1 + s2) / df, t = (m1 - m2) / Math.sqrt(sp / n1 + sp / n2), tt = S.tTab(df, 0.05, 2).v, rej = Math.abs(t) > tt;
      const rows = editableCols(st, ['g1', 'g2']);
      rows.push(['Mean', f(m1, 2), f(m2, 2)], ['Variance', f(v1, 2), f(v2, 2)], ['Sums of squares', f(s1, 2), f(s2, 2)], ['N', '', '']);
      return {
        scenario: `A researcher compared the ${c.m} (${c.u}) of ${c.what}: ${c.a} vs ${c.b}. They developed the following spreadsheet of data. Is there a difference in ${c.m} between groups? <i>Note — Bartlett's test p-value was &gt; 0.05. Shapiro-Wilk's test p-values were both &gt; 0.05.</i> α = 0.05.`,
        tables: [{ head: ['', c.a, c.b], rows, editable: true }],
        parts: [
          testPick(`What test should you use to test the differences in ${c.m} between ${c.a} and ${c.b}?`, TESTS[0], 'Two separate (independent) groups, data normal (Shapiro p &gt; 0.05), variances homogeneous (Bartlett p &gt; 0.05) → t-test with equal (pooled) variances.'),
          NP('What are the degrees of freedom (df) for your test?', df, 0, { tol: 0, hints: ['Each group loses one: df = (n₁ − 1) + (n₂ − 1). Count the data — N is left blank on purpose.'], sol: `df = (${n1} − 1) + (${n2} − 1) = ${b(df)}` }),
          NP('What is the pooled variance (s²<sub>p</sub>)? (0.000)', sp, 3, { hints: ['Pooled variance (s²<sub>p</sub>) = (SS₁ + SS₂) ÷ df', 'Use the sums of squares (SS) row, not the variance row.'], sol: `s²<sub>p</sub> = (${f(s1, 2)} + ${f(s2, 2)}) ÷ ${df} = ${b(f(sp, 3))}` }),
          NP('What is the calculated value of the test statistic (t<sub>calc</sub>)? (0.000)', t, 3, { anySign: true, hints: ['t<sub>calc</sub> = (x̄₁ − x̄₂) ÷ √(s²<sub>p</sub>/n₁ + s²<sub>p</sub>/n₂)', 'The sign just tells you which mean is bigger; compare the absolute value.'], sol: `t = (${f(m1, 2)} − ${f(m2, 2)}) ÷ ${sq(`${f(sp, 3)}/${n1} + ${f(sp, 3)}/${n2}`)} = ${b(f(t, 3))}` }),
          NP('What is the critical value used to test whether there is a significant difference?', tt, 3, { tol: 0.002, hints: ['"Is there a difference" has no direction → two-tailed, α = 0.05 (two-tails 0.05 column).', `Row df = ${df}. (Remember: the critical value is the t table number, not 0.05!)`], sol: `Two-tails 0.05, df = ${df} → ${b(tt)}` }),
          REJ('Do you reject the null hypothesis?', rej, { sol: `|t<sub>calc</sub>| ${cmp(t, tt, rej)} t<sub>tab</sub> → ${b(rej ? 'reject H₀: the groups differ' : 'fail to reject H₀: no significant difference')}` })]
      };
    }
  };

  Q.welch = {
    name: 't-test, unequal variances (Welch)', group: 't-tests', formula: 'welch', tables: ['t'],
    make() { const c = pick(T2_CTX), n1 = ri(6, 12), n2 = ri(6, 12), sd = rf(c.sd[0], c.sd[1], 2), ratio = rf(2, 3.2, 2);
      const m1 = rf(c.lo, c.hi, 1), m2 = r(m1 + pick([0.3, 0.8, 1.3, 1.8]) * sd * pick([-1, 1]), 1);
      const big = Math.random() < .5; return { c, n1, n2, m1, m2, v1: r((big ? sd * ratio : sd) ** 2, 2), v2: r((big ? sd : sd * ratio) ** 2, 2), bp: rf(0.001, 0.03, 4) }; },
    build(st) {
      const { c, n1, n2, m1, m2, v1, v2, bp } = st, a = v1 / n1, bb = v2 / n2, se = Math.sqrt(a + bb), t = (m1 - m2) / se;
      const dfw = (a + bb) ** 2 / (a * a / (n1 - 1) + bb * bb / (n2 - 1)), dfi = Math.floor(dfw), T = S.tTab(dfi, 0.05, 2), tt = T.v, rej = Math.abs(t) > tt;
      return {
        scenario: `${c.what[0].toUpperCase() + c.what.slice(1)} were sampled from two groups (${c.a} and ${c.b}) and their ${c.m} (${c.u}) recorded. <i>Shapiro-Wilk p-values were both &gt; 0.05. Bartlett's test p-value = ${bp}.</i> Is there a difference between groups? α = 0.05.`,
        tables: [{ head: ['', c.a, c.b], rows: [['n', n1, n2], ['Mean', m1, m2], ['Variance (s²)', f(v1, 2), f(v2, 2)]] }],
        parts: [
          testPick('Which test should you use?', TESTS[1], `Normal (Shapiro p &gt; 0.05) but Bartlett p = ${bp} &lt; 0.05 → variances are NOT homogeneous, so they can't be pooled → Welch (unequal variances) t-test.`),
          NP('What is the standard error of the difference, √(s₁²/n₁ + s₂²/n₂)? (0.000)', se, 3, { hints: ['Divide each variance by its own sample size, add, then square root.'], sol: `${sq(`${f(v1, 2)}/${n1} + ${f(v2, 2)}/${n2}`)} = ${sq(f(a + bb, 4))} = ${b(f(se, 3))}` }),
          NP('What is t<sub>calc</sub>? (0.000)', t, 3, { anySign: true, hints: ['t<sub>calc</sub> = (x̄₁ − x̄₂) ÷ the standard error you just found.'], sol: `t = (${m1} − ${m2}) ÷ ${f(se, 3)} = ${b(f(t, 3))}` }),
          NP("What are the Welch degrees of freedom (df')? (0.00)", dfw, 2, { tol: 0.015, hints: ["df' = (s₁²/n₁ + s₂²/n₂)² ÷ [ (s₁²/n₁)²/(n₁−1) + (s₂²/n₂)²/(n₂−1) ]", 'This will be smaller than n₁ + n₂ − 2 and usually not a whole number (R shows decimals; Excel rounds).'], sol: `s₁²/n₁ = ${f(a, 4)}, s₂²/n₂ = ${f(bb, 4)}<br>df' = (${f(a + bb, 4)})² ÷ (${f(a, 4)}²/${n1 - 1} + ${f(bb, 4)}²/${n2 - 1}) = ${b(f(dfw, 2))}` }),
          NP("What t table value do you use? (round df' down to a whole number)", tt, 3, { tol: 0.002, alts: [S.tTab(Math.round(dfw), 0.05, 2).v, ...T.alts], hints: [`Round df' down to ${dfi}, two-tails 0.05 column.`], sol: `df = ${dfi}, two-tails 0.05 → ${b(tt)}` }),
          REJ('Do you reject the null hypothesis?', rej, { sol: `|t<sub>calc</sub>| ${cmp(t, tt, rej)} t<sub>tab</sub> → ${b(rej ? 'reject' : 'fail to reject')}` })]
      };
    }
  };

  const PAIR_CTX = [
    { intro: 'A new hand speed reaction enhancement system was developed using a brain wave modulation helmet. The scientists wanted to test if the helmet <b>improved</b> (reduced) reaction time. Each student had their reaction time (ms) measured with the helmet turned off and on (order randomised).', who: 'Student', A: 'Helmet turned off', B: 'Helmet turned on', pred: -1, base: [70, 90], sd: 4, dp: 0, q: 'Did the helmet significantly improve their reaction times?', thing: 'the helmet reduces reaction time', u: 'ms' },
    { intro: 'A physiologist tested whether caffeine <b>increases</b> resting heart rate (bpm). Each volunteer\'s heart rate was measured before and 30 minutes after a coffee.', who: 'Volunteer', A: 'Before', B: 'After', pred: 1, base: [58, 80], sd: 3, dp: 0, q: 'Did caffeine significantly increase heart rate?', thing: 'caffeine increases heart rate', u: 'bpm' },
    { intro: 'A wildlife biologist tested whether handling stress <b>lowers</b> body temperature (°C) of meadow voles. Temperature was measured on capture and again after 10 minutes of handling.', who: 'Vole', A: 'At capture', B: 'After handling', pred: -1, base: [37, 38.5], sd: 0.3, dp: 1, q: 'Did handling significantly lower body temperature?', thing: 'handling lowers body temperature', u: '°C' },
    { intro: 'An ecologist tested whether a new diet <b>changes</b> the body mass (g) of lab rats. Each rat was weighed before and after four weeks on the diet.', who: 'Rat', A: 'Before', B: 'After', pred: 0, base: [250, 320], sd: 8, dp: 0, q: 'Did the diet significantly change body mass?', thing: 'the diet changes body mass', u: 'g' },
    { intro: 'Crab biologists asked whether the <b>left and right claws differ</b> in length (mm) in green crabs. Both claws were measured on each crab.', who: 'Crab', A: 'Left claw', B: 'Right claw', pred: 0, base: [18, 30], sd: 1, dp: 1, q: 'Do the claws differ significantly in length?', thing: 'left and right claws differ', u: 'mm' }];
  Q.paired = {
    name: 'Paired t-test', group: 't-tests', formula: 'paired', tables: ['t'],
    make() { const c = pick(PAIR_CTX), n = ri(6, 10), roll = Math.random(), dir = c.pred || pick([-1, 1]);
      const eff = roll < 0.6 ? rf(0.8, 1.6, 2) * dir : roll < 0.82 ? rf(0.1, 0.4, 2) * dir : -rf(0.5, 1.2, 2) * dir;
      const A = [], B = []; for (let i = 0; i < n; i++) { const base = rf(c.base[0], c.base[1], c.dp); A.push(base); B.push(r(base + eff * c.sd * 1.5 + rnorm(0, c.sd), c.dp)); }
      return { c, d: { A, B } }; },
    build(st) {
      const { c } = st, A = st.d.A, B = st.d.B, n = Math.min(A.length, B.length), dif = Array.from({ length: n }, (_, i) => r(B[i] - A[i], c.dp + 1));
      const dbar = r(mean(dif), 3), vd = S.variance(dif), sd = r(Math.sqrt(vd), 4), tails = c.pred ? 1 : 2, df = n - 1, tt = S.tTab(df, 0.05, tails).v;
      const se = sd / Math.sqrt(n), t = dbar / se, rej = tails === 2 ? Math.abs(t) > tt : (c.pred > 0 ? t > tt : t < -tt);
      const sign = c.pred > 0 ? '&gt;' : '&lt;', anti = c.pred > 0 ? '≤' : '≥';
      const H0 = tails === 2 ? `mean difference (d̄) = 0: ${c.thing.replace(/differ|changes/, m => m === 'differ' ? 'do not differ' : 'does not change')}` : `mean difference (${c.B} − ${c.A}) ${anti} 0: it is NOT true that ${c.thing}`;
      const HA = tails === 2 ? `mean difference (d̄) ≠ 0: ${c.thing}` : `mean difference (${c.B} − ${c.A}) ${sign} 0: ${c.thing}`;
      const wrongDir = tails === 1 ? `mean difference (${c.B} − ${c.A}) ${c.pred > 0 ? '&lt;' : '&gt;'} 0` : 'mean difference (d̄) &gt; 0';
      const rows = []; for (let i = 0; i < n; i++) rows.push([i + 1, { v: A[i], set: x => { A[i] = x; } }, { v: B[i], set: x => { B[i] = x; } }, f(dif[i], c.dp)]);
      const dirNote = tails === 1 && Math.sign(dbar) !== c.pred ? ` <br>Watch out: the mean difference is ${dbar > 0 ? 'positive' : 'negative'}, the OPPOSITE of the prediction, so the result can't support the claim no matter how big t is.` : '';
      return {
        scenario: c.intro + ` α = 0.05. Differences are calculated as <b>${c.B} − ${c.A}</b>.`,
        tables: [{ head: [c.who, c.A, c.B, 'Difference'], rows, editable: true },
          { head: ['', ''], rows: [['Mean difference', f(dbar, 3)], ['Variance', f(vd, 4)], ['Standard deviation', f(sd, 4)], ['Std error', ''], ['T<sub>calc</sub>', '']] }],
        parts: [
          C('Is this a one- or two-tailed test?', ['One-tailed', 'Two-tailed'], tails === 1 ? 0 : 1, { keep: true, hints: ['Look at the question wording: does it predict a direction (improve, increase, lower) or just "change/differ"?'], sol: tails === 1 ? 'The claim has a direction → one-tailed.' : '"Change/differ" has no direction → two-tailed.' }),
          C('State the null hypothesis.', [`H₀: ${H0}`, `H₀: ${HA}`, `H₀: ${wrongDir}`], 0, { hints: ['The null is the "nothing happened (or the opposite happened)" statement. It holds the = sign.', tails === 1 ? 'For a one-tailed test, the null includes "no change OR change in the opposite direction".' : ''], sol: `H₀: ${b(H0)}. (On Midterm 2 the null "no effect" lost marks for a one-tailed test: it must also cover the opposite direction.)` }),
          C('State the alternate hypothesis.', [`H<sub>A</sub>: ${HA}`, `H<sub>A</sub>: ${H0}`, `H<sub>A</sub>: ${wrongDir}`], 0, { sol: `H<sub>A</sub>: ${b(HA)}` }),
          NP('What are the degrees of freedom for this test?', df, 0, { tol: 0, hints: ['Paired test: df = number of pairs − 1.'], sol: `df = n − 1 = ${n} − 1 = ${b(df)}` }),
          NP('What is the t table value you need for this test?', tt, 3, { tol: 0.002, hints: [tails === 1 ? 'One-tailed! Use the one-tail 0.05 column (t.95), not two-tails.' : 'Two-tailed → two-tails 0.05 column (t.975).'], sol: `${tails === 1 ? 'One-tailed, t.95' : 'Two-tailed, t.975'}, df = ${df} → ${b(tt)}` }),
          NP('What is the standard error of the mean difference (s<sub>d̄</sub>)? (0.0000)', se, 4, { hints: ['Standard error (s<sub>d̄</sub>) = standard deviation of the differences ÷ √n. Use the standard deviation, NOT the variance.'], sol: `s<sub>d̄</sub> = ${f(sd, 4)} ÷ ${sq(n)} = ${b(f(se, 4))}` }),
          NP('What is your calculated t-value? (0.000)', t, 3, { anySign: true, hints: ['t<sub>calc</sub> = mean difference (d̄) ÷ standard error (s<sub>d̄</sub>)'], sol: `t = ${f(dbar, 3)} ÷ ${f(se, 4)} = ${b(f(t, 3))}` }),
          REJ('Do you reject or fail to reject the null hypothesis?', rej, { hints: ['Compare |t<sub>calc</sub>| with t<sub>tab</sub>.', tails === 1 ? 'One-tailed: the mean difference must ALSO be in the predicted direction.' : ''], sol: `|t<sub>calc</sub>| = ${f(Math.abs(t), 3)}, t<sub>tab</sub> = ${tt}.${dirNote} → ${b(rej ? 'reject H₀' : 'fail to reject H₀')}` }),
          YN(c.q, rej, { sol: rej ? `Yes: H₀ was rejected and the change was in the claimed direction.` : `No: we failed to reject H₀.${dirNote}` })]
      };
    }
  };

  /* ===================================================== NON-PARAMETRIC */
  const MW_CTX = [
    { a: 'Burned plots', b: 'Unburned plots', m: 'seedling density (per m²)', lo: 2, hi: 40 },
    { a: 'Males', b: 'Females', m: 'home range size (ha)', lo: 1, hi: 25 },
    { a: 'Urban', b: 'Rural', m: 'song frequency of song sparrows (kHz)', lo: 2, hi: 6 },
    { a: 'Lake A', b: 'Lake B', m: 'parasite load (mg)', lo: 0.5, hi: 15 }];
  Q.mw = {
    name: 'Mann-Whitney U test', group: 'Non-parametric', formula: 'mw', tables: ['mw'],
    make() { const c = pick(MW_CTX), n1 = ri(5, 9), n2 = ri(4, n1), all = S.distinct(n1 + n2, c.lo, c.hi, 1);
      let g1, g2;
      if (Math.random() < 0.6) { const s = all.slice().sort((x, y) => x - y); if (Math.random() < .5) s.reverse(); g2 = s.slice(0, n2); g1 = s.slice(n2);
        for (let k = ri(0, 2); k > 0; k--) { const i = ri(0, n1 - 1), j = ri(0, n2 - 1); [g1[i], g2[j]] = [g2[j], g1[i]]; } g1 = shuffle(g1); g2 = shuffle(g2); }
      else { const s = shuffle(all); g1 = s.slice(0, n1); g2 = s.slice(n1); }
      return { c, d: { g1, g2 } }; },
    build(st) {
      const { c } = st, g1 = st.d.g1, g2 = st.d.g2, n1 = g1.length, n2 = g2.length, rk = S.ranks(g1.concat(g2), true);
      const R1 = sum(rk.slice(0, n1)), R2 = sum(rk.slice(n1)), U = n1 * n2 + n1 * (n1 + 1) / 2 - R1, Up = n1 * n2 - U, Us = Math.max(U, Up), crit = S.mwTab(n1, n2), rej = crit != null && Us >= crit;
      return {
        scenario: `A researcher compared ${c.m} between ${c.a.toLowerCase()} and ${c.b.toLowerCase()}. <i>Shapiro-Wilk p-values were &lt; 0.05 for both groups and transformations did not fix it.</i> Rank all values together, giving <b>rank 1 to the largest value</b> (as in lecture). α = 0.05, two-tailed.`,
        tables: [{ head: ['', `${c.a} (n₁)`, `${c.b} (n₂)`], rows: editableCols(st, ['g1', 'g2']), editable: true }],
        parts: [
          testPick('Which test should you use?', TESTS[3], 'Two independent groups, but the data are not normal → non-parametric Mann-Whitney U test (ranks).'),
          NP(`What is the sum of the ranks for ${c.a} (R₁)?`, R1, 1, { tol: 0, abs: 0.01, hints: ['List all values from both groups, largest = rank 1.', 'Add up the ranks that belong to the first group.'], sol: `Ranks for ${c.a}: ${rk.slice(0, n1).join(', ')} → R₁ = ${b(R1)}` }),
          NP(`What is the sum of the ranks for ${c.b} (R₂)?`, R2, 1, { tol: 0, abs: 0.01, hints: [`Check: R₁ + R₂ must equal N(N+1)/2 = ${(n1 + n2) * (n1 + n2 + 1) / 2}.`], sol: `Ranks: ${rk.slice(n1).join(', ')} → R₂ = ${b(R2)}` }),
          NP('What is U?', U, 1, { tol: 0, abs: 0.01, hints: ['U = n₁n₂ + n₁(n₁ + 1)/2 − R₁'], sol: `U = ${n1}×${n2} + ${n1}(${n1 + 1})/2 − ${R1} = ${b(U)}` }),
          NP("What is U'?", Up, 1, { tol: 0, abs: 0.01, hints: ["U' = n₁n₂ − U"], sol: `U' = ${n1 * n2} − ${U} = ${b(Up)}` }),
          NP('What is the critical value from the Mann-Whitney table?', crit, 0, { tol: 0, hints: [`n = larger sample (${Math.max(n1, n2)}), n' = smaller sample (${Math.min(n1, n2)}).`, 'Use the 0.05 column (bold number).'], sol: `n = ${Math.max(n1, n2)}, n' = ${Math.min(n1, n2)}, 0.05 column → ${b(crit)}` }),
          REJ('Do you reject the null hypothesis?', rej, { hints: ["Compare the LARGER of U and U' with the table value. Reject if it is ≥ the table value."], sol: `Larger of U and U' = ${Us} ${rej ? '≥' : '&lt;'} ${crit} → ${b(rej ? 'reject H₀' : 'fail to reject H₀')}` })]
      };
    }
  };

  const KW_CTX = [
    { f: 'leech activity at three temperatures', lv: ['5 °C', '15 °C', '25 °C'], m: 'movements per minute', lo: 1, hi: 30 },
    { f: 'invertebrate counts at three stream sites', lv: ['Site A', 'Site B', 'Site C'], m: 'abundance score', lo: 3, hi: 60 },
    { f: 'nest predation index in three forest types', lv: ['Softwood', 'Mixedwood', 'Hardwood'], m: 'predation index', lo: 0.1, hi: 9 }];
  Q.kw = {
    name: 'Kruskal-Wallis test', group: 'Non-parametric', formula: 'kw', tables: ['chi'],
    make() { const c = pick(KW_CTX), ns = [ri(4, 6), ri(4, 6), ri(4, 6)], N = sum(ns), vals = S.distinct(N, c.lo, c.hi, 1).sort((a, b) => a - b);
      const sep = Math.random() < 0.55, pool = sep ? vals : shuffle(vals), d = {}; let i = 0;
      const order = sep ? shuffle([0, 1, 2]) : [0, 1, 2];
      for (const k of order) { d['g' + k] = shuffle(pool.slice(i, i + ns[k])); i += ns[k]; }
      if (sep) { const a = d.g0, bq = d.g1; const x = ri(0, a.length - 1), y = ri(0, bq.length - 1); [a[x], bq[y]] = [bq[y], a[x]]; }
      return { c, d }; },
    build(st) {
      const { c } = st, gs = [st.d.g0, st.d.g1, st.d.g2], ns = gs.map(g => g.length), N = sum(ns), rk = S.ranks(gs.flat(), false);
      const Rs = []; let i = 0; gs.forEach(g => { Rs.push(sum(rk.slice(i, i + g.length))); i += g.length; });
      const H = 12 / (N * (N + 1)) * sum(Rs.map((R, k) => R * R / ns[k])) - 3 * (N + 1), tab = S.chiTab(2), rej = H > tab;
      return {
        scenario: `Researchers compared ${c.f} (${c.m}). <i>Shapiro-Wilk test on the residuals: p = ${rf(0.001, 0.03, 4)}.</i> Rank all values together from <b>smallest (rank 1) to largest</b>. α = 0.05.`,
        tables: [{ head: ['', ...c.lv], rows: editableCols(st, ['g0', 'g1', 'g2']), editable: true }],
        parts: [
          testPick('Which test should you use?', TESTS[7], 'More than two groups, but residuals are not normal (p &lt; 0.05) → Kruskal-Wallis (the non-parametric one-way ANOVA).'),
          NP('What is the total sample size (N)?', N, 0, { tol: 0, sol: `N = ${ns.join(' + ')} = ${b(N)}` }),
          ...gs.map((g, k) => NP(`What is the sum of ranks for ${c.lv[k]} (R<sub>${k + 1}</sub>)?`, Rs[k], 1, { tol: 0, abs: 0.01, hints: k === 0 ? ['Rank all N values together, smallest = 1.', 'Sum the ranks in each group.'] : [`Check: all R's add up to N(N+1)/2 = ${N * (N + 1) / 2}.`], sol: `R<sub>${k + 1}</sub> = ${b(Rs[k])}` })),
          NP('What is the Kruskal-Wallis statistic (H)? (0.000)', H, 3, { tol: 0.01, hints: ['H = [12 ÷ (N(N+1))] × Σ(R²/n) − 3(N+1)', 'Do each R²/n separately, add them, then finish the formula.'], sol: `Σ R²/n = ${Rs.map((R, k) => `${R}²/${ns[k]}`).join(' + ')} = ${f(sum(Rs.map((R, k) => R * R / ns[k])), 3)}<br>H = 12/(${N}×${N + 1}) × ${f(sum(Rs.map((R, k) => R * R / ns[k])), 3)} − 3(${N + 1}) = ${b(f(H, 3))}` }),
          NP('What are the degrees of freedom?', 2, 0, { tol: 0, hints: ['df = number of groups (k) − 1'], sol: `df = 3 − 1 = ${b(2)}` }),
          NP('What is the critical value? (H is compared with the chi-square table)', tab, 3, { tol: 0.002, sol: `χ² table, df = 2, 0.05 → ${b(tab)}` }),
          REJ('Do you reject the null hypothesis?', rej, { sol: `H = ${f(H, 3)} ${rej ? '&gt;' : '&lt;'} ${tab} → ${b(rej ? 'reject: at least one group differs' : 'fail to reject')}` })]
      };
    }
  };

  /* ===================================================== CHI-SQUARE */
  const GOF = [
    { r: [3, 1], cats: ['Purple', 'White'], ctx: 'In a monohybrid pea cross, flower colour is expected in a', what: 'flowers', thing: 'flower colour' },
    { r: [9, 3, 3, 1], cats: ['Round yellow', 'Round green', 'Wrinkled yellow', 'Wrinkled green'], ctx: 'In a dihybrid pea cross, seed type is expected in a', what: 'seeds', thing: 'seed type' },
    { r: [1, 2, 1], cats: ['Red', 'Pink', 'White'], ctx: 'Snapdragon flower colour (incomplete dominance) is expected in a', what: 'plants', thing: 'flower colour' },
    { r: [2, 2, 1], cats: ['Red', 'Yellow', 'Green'], ctx: 'In a genetics experiment, a cross is expected to produce flower colours in a', what: 'flowers', thing: 'flower colour' },
    { r: [1, 1], cats: ['Female', 'Male'], ctx: 'Sea turtle hatchlings at a nesting beach are expected to show a sex ratio of', what: 'hatchlings', thing: 'sex ratio' },
    { r: [1, 1, 1], cats: ['Pool', 'Riffle', 'Run'], ctx: 'If juvenile salmon use habitats equally, counts should follow a', what: 'fish', thing: 'habitat use' }];
  Q.gof = {
    name: 'Chi-square goodness of fit', group: 'Chi-square', formula: 'gof', tables: ['chi'],
    make() { const g = pick(GOF), T = sum(g.r), Ntot = T * ri(15, 50), noise = pick([0.04, 0.08, 0.15, 0.25]);
      const exp = g.r.map(x => Ntot * x / T), obs = exp.map(e => Math.max(1, Math.round(e * (1 + rnorm(0, noise)))));
      obs[obs.length - 1] += Ntot - sum(obs); if (obs[obs.length - 1] < 1) obs[obs.length - 1] = 1; return { g, d: { obs } }; },
    build(st) {
      const { g } = st, obs = st.d.obs, Ntot = sum(obs), T = sum(g.r), E = g.r.map(x => Ntot * x / T), con = obs.map((o, i) => (o - E[i]) ** 2 / E[i]);
      const conR = con.map(x => r(x, 2)), chi = sum(conR), k = obs.length, df = k - 1, tab = S.chiTab(df), rej = chi > tab;
      const ie = ri(0, k - 1), ic = (ie + 1) % k, ratio = g.r.join(':');
      return {
        scenario: `${g.ctx} <b>${ratio}</b> ratio (${g.cats.join(' : ')}). A student counted ${b(Ntot)} ${g.what}. Using a chi-square goodness-of-fit test at α = 0.05, do the observed frequencies differ significantly from the expected ${ratio} ratio?`,
        tables: [{ head: ['Category', 'Observed', 'Expected', '(O − E)²/E'], rows: obs.map((o, i) => [g.cats[i], { v: o, set: x => { obs[i] = Math.round(x); } }, '', '']), editable: true }],
        parts: [
          C('State the null hypothesis.', [`H₀: the ${g.thing} follows the expected ${ratio} ratio`, `H₀: the ${g.thing} does not follow the ${ratio} ratio`, `H₀: all categories have equal counts`], 0, { hints: ['For goodness of fit, the null says the data MATCH the expected ratio.'], sol: `H₀: ${b(`the ${g.thing} follows ${ratio}`)}. (Midterm 2 lost marks by flipping these two!)` }),
          C('State the alternate hypothesis.', [`H<sub>A</sub>: the ${g.thing} does not follow the ${ratio} ratio`, `H<sub>A</sub>: the ${g.thing} follows the ${ratio} ratio`, `H<sub>A</sub>: one category is larger than expected`], 0, { sol: `H<sub>A</sub>: ${b('does not follow ' + ratio)}` }),
          NP('What are the degrees of freedom for this test?', df, 0, { tol: 0, hints: ['Goodness of fit: df = number of categories − 1.'], sol: `df = ${k} − 1 = ${b(df)}` }),
          NP(`What is the expected number of ${g.cats[ie]}? (0.00)`, E[ie], 2, { hints: [`Expected = total × (ratio part ÷ sum of ratio) = ${Ntot} × ${g.r[ie]}/${T}`], sol: `E = ${Ntot} × ${g.r[ie]}/${T} = ${b(f(E[ie], 2))}` }),
          NP(`What is (O − E)²/E for ${g.cats[ic]}? (0.00)`, con[ic], 2, { abs: 0.011, sol: `E = ${Ntot} × ${g.r[ic]}/${T} = ${f(E[ic], 2)}; (${obs[ic]} − ${f(E[ic], 2)})² ÷ ${f(E[ic], 2)} = ${b(f(con[ic], 2))}` }),
          NP('What is your calculated chi-square value (χ²<sub>calc</sub>)? (0.00)', chi, 2, { tol: 0.015, abs: 0.02, hints: ['Do (O − E)²/E for every category, then add them all.'], sol: `${conR.map(f2 => f(f2, 2)).join(' + ')} = ${b(f(chi, 2))}` }),
          NP('What is the chi-square table value you use to test for significance?', tab, 3, { tol: 0.002, hints: [`Chi-square table, df = ${df}, 0.05 column.`], sol: `df = ${df}, 0.05 → ${b(tab)}` }),
          REJ('Do you reject or fail to reject the null hypothesis?', rej, { sol: `χ²<sub>calc</sub> = ${f(chi, 2)} ${rej ? '&gt;' : '&lt;'} ${tab} → ${b(rej ? 'reject' : 'fail to reject')}` }),
          YN(`Did the ${g.thing} follow the expected ${ratio} ratio?`, !rej, { sol: rej ? 'No — H₀ (follows the ratio) was rejected.' : `Yes — we failed to reject H₀, so the data are consistent with ${ratio}. (Midterm 2: failing to reject → "Yes, it follows the ratio".)` })]
      };
    }
  };

  const CONT = [
    { rows: ['Bright colour', 'Dull colour'], cols: ['No predators', 'Predators'], ctx: 'Researchers examined the relationship between northern redbelly dace colour and the occurrence of predators in lakes.', a: 'brightness of colour', b: 'presence of predators' },
    { rows: ['Black', 'Red'], cols: ['Industrial', 'Rural'], ctx: 'Ladybird beetle colour morphs were counted in industrial and rural areas.', a: 'colour morph', b: 'land use' },
    { rows: ['Infected', 'Not infected'], cols: ['Pond', 'Stream', 'Lake'], ctx: 'Frogs were tested for chytrid fungus in three habitat types.', a: 'infection status', b: 'habitat' },
    { rows: ['Feeding', 'Resting', 'Grooming'], cols: ['Morning', 'Afternoon', 'Evening'], ctx: 'Behaviour of captive gibbons was recorded at three times of day.', a: 'behaviour', b: 'time of day' },
    { rows: ['Species A', 'Species B'], cols: ['Forest', 'Edge', 'Field'], ctx: 'Two vole species were live-trapped in three habitats.', a: 'species', b: 'habitat' }];
  Q.cont = {
    name: 'Chi-square contingency table', group: 'Chi-square', formula: 'cont', tables: ['chi'],
    make() { const c = pick(CONT), assoc = Math.random() < 0.6; const o = c.rows.map(() => c.cols.map(() => ri(8, 45)));
      if (assoc) { const i = ri(0, c.rows.length - 1), j = ri(0, c.cols.length - 1); o[i][j] += ri(25, 60); }
      return { c, d: { o } }; },
    build(st) {
      const { c } = st, o = st.d.o, R = o.map(row => sum(row)), Cc = c.cols.map((_, j) => sum(o.map(row => row[j]))), G = sum(R);
      const E = o.map((row, i) => row.map((_, j) => R[i] * Cc[j] / G)), con = o.map((row, i) => row.map((x, j) => (x - r(E[i][j], 2)) ** 2 / r(E[i][j], 2)));
      const yi = o.length - 1, yj = c.cols.length - 1, df = (o.length - 1) * (c.cols.length - 1), tab = S.chiTab(df);
      const flat = []; o.forEach((row, i) => row.forEach((x, j) => flat.push({ i, j, x })));
      const chi = sum(flat.map(q => (q.i === yi && q.j === yj) ? con[q.i][q.j] : r(con[q.i][q.j], 2))), rej = chi > tab;
      const t1 = o.map((row, i) => [c.rows[i], ...row.map((x, j) => ({ v: x, set: v => { o[i][j] = Math.round(v); } })), R[i]]); t1.push(['Column totals', ...Cc, 'X']);
      const t2 = E.map((row, i) => [c.rows[i], ...row.map((x, j) => (i === yi && j === yj) ? 'Y' : f(x, 2)), '']);
      const t3 = flat.map(q => [`${c.rows[q.i]} and ${c.cols[q.j].toLowerCase()}`, q.x, (q.i === yi && q.j === yj) ? 'Y' : f(E[q.i][q.j], 2), (q.i === yi && q.j === yj) ? 'Z' : f(con[q.i][q.j], 2)]);
      const others = flat.filter(q => !(q.i === yi && q.j === yj)).map(q => f(con[q.i][q.j], 2));
      return {
        scenario: `${c.ctx} They built the contingency table below (α = 0.05). Use these tables to answer the questions.`,
        tables: [{ caption: 'Observed', head: ['', ...c.cols, 'Row totals'], rows: t1, editable: true }, { caption: 'Expected', head: ['', ...c.cols, ''], rows: t2 }, { caption: '', head: ['', 'O', 'E', '(O − E)²/E'], rows: t3 }],
        parts: [
          NP('What number should be entered in position X (grand total)?', G, 0, { tol: 0, sol: `Grand total = sum of row totals = ${R.join(' + ')} = ${b(G)}` }),
          NP('What number should be entered in position Y in the expected table? (0.00)', E[yi][yj], 2, { hints: ['Expected = (row total × column total) ÷ grand total (G).'], sol: `E = (${R[yi]} × ${Cc[yj]}) ÷ ${G} = ${b(f(E[yi][yj], 2))}` }),
          NP('What number should be entered in position Z? (0.00)', con[yi][yj], 2, { abs: 0.011, hints: ['Z = (O − E)² ÷ E for that cell.'], sol: `(${o[yi][yj]} − ${f(E[yi][yj], 2)})² ÷ ${f(E[yi][yj], 2)} = ${b(f(con[yi][yj], 2))}` }),
          NP('What is the calculated total χ² value for this test? (0.00)', chi, 2, { tol: 0.01, abs: 0.02, hints: ['Add every value in the (O − E)²/E column, including Z.'], sol: `${others.join(' + ')} + ${f(con[yi][yj], 2)} = ${b(f(chi, 2))}` }),
          NP('What are the degrees of freedom?', df, 0, { tol: 0, hints: ['Contingency table: df = (rows − 1) × (columns − 1). Don\'t count the totals row/column.'], sol: `df = (${o.length} − 1) × (${c.cols.length} − 1) = ${b(df)}` }),
          NP('What is the χ² table value you compare with your calculated χ² value?', tab, 3, { tol: 0.002, hints: [`df = ${df}, 0.05 column. (Midterm 1: a 2×2 table has df = 1 → 3.841, not 5.991.)`], sol: `df = ${df}, 0.05 → ${b(tab)}` }),
          YN(`Do we reject the null hypothesis that ${c.a} and ${c.b} are independent?`, rej, { sol: `${f(chi, 2)} ${rej ? '&gt;' : '&lt;'} ${tab} → ${b(rej ? 'Yes, reject: they are associated (not independent)' : 'No: no evidence of an association')}` })]
      };
    }
  };

  /* ===================================================== ANOVA */
  const AN_CTX = [
    { intro: 'A scientist was interested in testing the effect of light intensity on rat growth.', lv: 'light levels', unit: 'cages' },
    { intro: 'A biologist tested whether oxygen concentration affects amphibian survival.', lv: 'oxygen levels', unit: 'tanks' },
    { intro: 'An agronomist compared plant biomass under different fertilizer types.', lv: 'fertilizer types', unit: 'plots' },
    { intro: 'A stream ecologist compared invertebrate density among sites.', lv: 'stream sites', unit: 'kick samples per site' },
    { intro: 'A nutritionist compared weight gain of mice on different diets.', lv: 'diets', unit: 'mice' }];
  const W = ['five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'], word = n => ({ 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six' })[n] || n;
  Q.anova = {
    name: 'One-way ANOVA table', group: 'ANOVA', formula: 'anova', tables: ['f'],
    make() { let k, n; do { k = ri(3, 6); n = ri(4, 12); } while (!S.FR.includes(k * (n - 1))); const c = pick(AN_CTX), dfb = k - 1, dfw = k * (n - 1);
      const msw = ri(2, 40) / (Math.random() < .5 ? 1 : 2), fc = S.fTab(dfb, dfw).v, F = Math.random() < 0.65 ? fc * rf(1.3, 4, 2) : fc * rf(0.25, 0.9, 2);
      const ssw = r(msw * dfw, 0), ssb = r(F * msw * dfb, 0); return { c, k, n, ssb, ssw, miss: pick(['b', 'w', 't']) }; },
    build(st) {
      const { c, k, n, ssb, ssw, miss } = st, sst = ssb + ssw, N = k * n, dfb = k - 1, dfw = N - k, dft = N - 1, msb = ssb / dfb, msw = ssw / dfw, F = msb / msw, Ft = S.fTab(dfb, dfw), rej = F > Ft.v, eta = ssb / sst * 100;
      const ssCell = (key, v) => miss === key ? 'A' : v, missVal = { b: ssb, w: ssw, t: sst }[miss], missName = { b: 'between', w: 'within', t: 'total' }[miss];
      const howA = { b: `SS<sub>between</sub> = SS<sub>total</sub> − SS<sub>within</sub> = ${sst} − ${ssw}`, w: `SS<sub>within</sub> = SS<sub>total</sub> − SS<sub>between</sub> = ${sst} − ${ssb}`, t: `SS<sub>total</sub> = SS<sub>between</sub> + SS<sub>within</sub> = ${ssb} + ${ssw}` }[miss];
      return {
        scenario: `For the following ANOVA table answer the questions. ${c.intro} ${b(word(k))} ${c.lv} were used, with ${b(n)} ${c.unit} per level. Assume all assumptions are met and α = 0.05.`,
        tables: [{ head: ['Source', 'SS', 'df', 'MS', 'F'], rows: [['Between', ssCell('b', ssb), 'B', 'E', 'G'], ['Within', ssCell('w', ssw), 'C', 'F', ''], ['Total', ssCell('t', sst), 'D', '', '']] }],
        parts: [
          NP('How many groups were analysed in this experiment?', k, 0, { tol: 0, sol: `${b(k)} groups (${c.lv}).` }),
          NP('What is the total sample size (N)?', N, 0, { tol: 0, hints: ['N = groups (k) × replicates per group (n).'], sol: `N = ${k} × ${n} = ${b(N)}` }),
          NP(`What is the value of A (SS ${missName})?`, missVal, 2, { abs: 0.01, hints: ['SS<sub>total</sub> = SS<sub>between</sub> + SS<sub>within</sub>. Rearrange for the missing one.'], sol: `${howA} = ${b(missVal)}` }),
          NP('What is the value of B (df between)?', dfb, 0, { tol: 0, hints: ['df<sub>between</sub> = k − 1 (groups minus one).'], sol: `df<sub>between</sub> = ${k} − 1 = ${b(dfb)}` }),
          NP('What is the value of C (df within)?', dfw, 0, { tol: 0, hints: ['df<sub>within</sub> = N − k (or k × (n − 1)).'], sol: `df<sub>within</sub> = ${N} − ${k} = ${b(dfw)}` }),
          NP('What is the value of D (df total)?', dft, 0, { tol: 0, hints: ['df<sub>total</sub> = N − 1. Check: B + C = D.'], sol: `df<sub>total</sub> = ${N} − 1 = ${b(dft)}` }),
          NP('What is the value of E (MS between)? (0.00)', msb, 2, { hints: ['Mean square (MS) = SS ÷ df for that row.'], sol: `MS<sub>between</sub> = ${ssb} ÷ ${dfb} = ${b(f(msb, 2))}` }),
          NP('What is the value of F (MS within)? (0.00)', msw, 2, { sol: `MS<sub>within</sub> = ${ssw} ÷ ${dfw} = ${b(f(msw, 2))}` }),
          NP('What is the value of G (the F ratio)? (0.00)', F, 2, { hints: ['F ratio = MS<sub>between</sub> ÷ MS<sub>within</sub> (E ÷ F). Not SS!'], sol: `F = ${f(msb, 2)} ÷ ${f(msw, 2)} = ${b(f(F, 2))}` }),
          NP('What is the F<sub>table</sub> value for this ANOVA table? (0.00)', Ft.v, 2, { tol: 0.004, alts: Ft.alts, hints: ['F table: df1 (columns, across the top) = df between; df2 (rows, down the side) = df within.', `df1 = ${dfb}, df2 = ${dfw}.`], sol: `F table at df1 = ${dfb}, df2 = ${dfw} → ${b(Ft.v)}${Ft.exact ? '' : ' (that exact row is not printed; use the closest lower df row)'}` }),
          C('Do you reject the null hypothesis for this ANOVA result?', ['Yes', 'No', "Can't tell with this data"], rej ? 0 : 1, { keep: true, sol: `F<sub>calc</sub> = ${f(F, 2)} ${rej ? '&gt;' : '&lt;'} F<sub>table</sub> = ${Ft.v} → ${b(rej ? 'Yes, reject: at least one mean differs' : 'No')}` }),
          NP('What is the effect size (η² = SS<sub>between</sub> ÷ SS<sub>total</sub>) as a percentage? (0.00)', eta, 2, { pct: true, unit: '%', hints: ['Effect size uses SS total in the denominator (Midterm 1, Q26: neither SS among nor SS within alone).'], sol: `η² = ${ssb} ÷ ${sst} × 100 = ${b(f(eta, 2))}%` })]
      };
    }
  };

  const AN2 = [
    { y: 'Daphnia growth rate', A: 'Temperature', al: ['10 °C', '20 °C', '30 °C'], B: 'Food level', bl: ['Low', 'High'] },
    { y: 'algal biomass', A: 'Nitrogen', al: ['Low', 'High'], B: 'Phosphorus', bl: ['Low', 'Medium', 'High'] },
    { y: 'body mass of meadow voles', A: 'Sex', al: ['Male', 'Female'], B: 'Habitat', bl: ['Forest', 'Field', 'Wetland'] },
    { y: 'seedling height', A: 'Light', al: ['Shade', 'Sun'], B: 'Watering', bl: ['Dry', 'Wet'] },
    { y: 'tadpole growth', A: 'Predator cue', al: ['Absent', 'Present'], B: 'Density', bl: ['Low', 'Medium', 'High'] }];
  Q.anova2 = {
    name: 'Two-way ANOVA table', group: 'ANOVA', formula: 'anova2', tables: ['f'],
    make() { const c = pick(AN2), a = c.al.length, bb = c.bl.length; let n; do { n = ri(3, 6); } while (!S.FR.includes(a * bb * (n - 1)));
      const dfw = a * bb * (n - 1), msw = ri(4, 30), mk = df => { const fc = S.fTab(df, dfw).v; return r((Math.random() < 0.55 ? fc * rf(1.3, 5, 2) : fc * rf(0.2, 0.9, 2)) * msw * df, 0); };
      return { c, n, ssA: mk(a - 1), ssB: mk(bb - 1), ssAB: mk((a - 1) * (bb - 1)), ssW: r(msw * dfw, 0), miss: pick(['A', 'B', 'AB', 'W', 'T']) }; },
    build(st) {
      const { c, n, ssA, ssB, ssAB, ssW, miss } = st, a = c.al.length, bb = c.bl.length, N = a * bb * n, ssT = ssA + ssB + ssAB + ssW;
      const df = { A: a - 1, B: bb - 1, AB: (a - 1) * (bb - 1), W: N - a * bb, T: N - 1 }, SSv = { A: ssA, B: ssB, AB: ssAB, W: ssW, T: ssT };
      const MS = k => SSv[k] / df[k], Fv = k => MS(k) / MS('W'), Ft = k => S.fTab(df[k], df.W);
      const L = 'ABCDEFGHIJKLMNOP'.split(''); let li = 0; const lt = {}; const letter = key => (lt[key] = L[li++]);
      const ss = k => k === miss ? letter('ss') : SSv[k];
      const rows = [[`${c.A} (A)`, ss('A'), letter('dfA'), letter('msA'), letter('fA')], [`${c.B} (B)`, ss('B'), letter('dfB'), letter('msB'), letter('fB')], ['A × B interaction', ss('AB'), letter('dfAB'), letter('msAB'), letter('fAB')], ['Within (error)', ss('W'), letter('dfW'), letter('msW'), ''], ['Total', ss('T'), letter('dfT'), '', '']];
      const nm = { A: c.A, B: c.B, AB: 'the interaction' };
      const others = { A: `${ssT} − ${ssB} − ${ssAB} − ${ssW}`, B: `${ssT} − ${ssA} − ${ssAB} − ${ssW}`, AB: `${ssT} − ${ssA} − ${ssB} − ${ssW}`, W: `${ssT} − ${ssA} − ${ssB} − ${ssAB}`, T: `${ssA} + ${ssB} + ${ssAB} + ${ssW}` }[miss];
      const parts = [NP(`What is the value of ${lt.ss} (the missing sums of squares)?`, SSv[miss], 0, { tol: 0, abs: 0.6, hints: ['SS<sub>total</sub> = SS<sub>A</sub> + SS<sub>B</sub> + SS<sub>A×B</sub> + SS<sub>within</sub>'], sol: `${others} = ${b(SSv[miss])}` }),
        NP(`What is ${lt.dfA} (df for ${c.A})?`, df.A, 0, { tol: 0, hints: ['df = levels of that factor − 1.'], sol: `${a} levels − 1 = ${b(df.A)}` }),
        NP(`What is ${lt.dfB} (df for ${c.B})?`, df.B, 0, { tol: 0, sol: `${bb} − 1 = ${b(df.B)}` }),
        NP(`What is ${lt.dfAB} (df for the interaction)?`, df.AB, 0, { tol: 0, hints: ['df<sub>A×B</sub> = df<sub>A</sub> × df<sub>B</sub>'], sol: `${df.A} × ${df.B} = ${b(df.AB)}` }),
        NP(`What is ${lt.dfW} (df within)?`, df.W, 0, { tol: 0, hints: ['df<sub>within</sub> = N − (number of cells) = a × b × (n − 1).', `There are ${a} × ${bb} = ${a * bb} cells with n = ${n} in each.`], sol: `${a} × ${bb} × (${n} − 1) = ${b(df.W)}` }),
        NP(`What is ${lt.dfT} (df total)?`, df.T, 0, { tol: 0, sol: `N − 1 = ${N} − 1 = ${b(df.T)}` }),
        ...['A', 'B', 'AB', 'W'].map(k => NP(`What is ${lt['ms' + k]} (MS ${k === 'W' ? 'within' : 'for ' + nm[k]})? (0.00)`, MS(k), 2, { hints: ['MS = SS ÷ df'], sol: `${SSv[k]} ÷ ${df[k]} = ${b(f(MS(k), 2))}` })),
        ...['A', 'B', 'AB'].map(k => NP(`What is ${lt['f' + k]} (F for ${nm[k]})? (0.00)`, Fv(k), 2, { hints: ['Each F = that row\'s MS ÷ MS within.'], sol: `${f(MS(k), 2)} ÷ ${f(MS('W'), 2)} = ${b(f(Fv(k), 2))}` }))];
      const crits = [...new Set(['A', 'B', 'AB'].map(k => df[k]))];
      crits.forEach(d => { const T = S.fTab(d, df.W); parts.push(NP(`What is the F<sub>table</sub> value for df1 = ${d}, df2 = ${df.W}? (0.00)`, T.v, 2, { tol: 0.004, alts: T.alts, sol: `F table (0.05), df1 = ${d}, df2 = ${df.W} → ${b(T.v)}` })); });
      ['A', 'B', 'AB'].forEach(k => { const sig = Fv(k) > Ft(k).v; parts.push(YN(`Is the effect of ${nm[k]} significant?`, sig, { sol: `F = ${f(Fv(k), 2)} ${sig ? '&gt;' : '&lt;'} ${Ft(k).v} → ${b(sig ? 'significant' : 'not significant')}` })); });
      parts.push(C('What would a significant A × B interaction mean?', [`The effect of ${c.A.toLowerCase()} on ${c.y} depends on the level of ${c.B.toLowerCase()}`, `${c.A} and ${c.B} both have significant main effects`, `${c.A} and ${c.B} are correlated with each other`, 'The data are not normal'], 0, { sol: 'An interaction means the effect of one factor changes depending on the level of the other (lines on an interaction plot are not parallel).' }));
      return {
        scenario: `A two-way ANOVA tested the effects of ${b(c.A.toLowerCase())} (${c.al.join(', ')}) and ${b(c.B.toLowerCase())} (${c.bl.join(', ')}) on ${c.y}, with ${b(n)} replicates in every combination. Assume all assumptions are met; α = 0.05. Fill in the lettered cells.`,
        tables: [{ head: ['Source', 'SS', 'df', 'MS', 'F'], rows }], parts
      };
    }
  };

  /* ===================================================== REGRESSION & CORRELATION */
  const REG = [
    { x: 'activity level', xu: 'unit', y: 'heart rate', yu: 'bpm', xs: [0, 10], a: [55, 70], b: [1.5, 4], noise: 2 },
    { x: 'tannin concentration', xu: '%', y: 'caterpillar growth', yu: 'mg', xs: [0, 8], a: [10, 13], b: [-1.5, -0.8], noise: 1.2 },
    { x: 'water temperature', xu: '°C', y: 'trout oxygen consumption', yu: 'mg/h', xs: [4, 20], a: [5, 15], b: [0.8, 2], noise: 2 },
    { x: 'stream depth', xu: 'cm', y: 'mayfly density', yu: 'per m²', xs: [5, 40], a: [80, 120], b: [-2, -0.8], noise: 8 }];
  const regData = (c, n) => { const a = rf(c.a[0], c.a[1], 1), bb = rf(c.b[0], c.b[1], 2), xs = S.distinct(n, c.xs[0], c.xs[1], 0).sort((p, q) => p - q);
    return { x: xs, y: xs.map(x => r(a + bb * x + rnorm(0, c.noise * pick([0.5, 1, 2])), 1)) }; };
  const regStats = (x, y) => { const n = x.length, mx = mean(x), my = mean(y), SSx = ss(x), SSy = ss(y), SP = sum(x.map((v, i) => (v - mx) * (y[i] - my)));
    const bb = SP / SSx, a = my - bb * mx, SSr = bb * SP, SSe = SSy - SSr; return { n, mx, my, SSx, SSy, SP, b: bb, a, SSr, SSe }; };
  Q.reg = {
    name: 'Linear regression by hand', group: 'Regression', formula: 'reg', tables: ['f'],
    make() { const c = pick(REG), n = ri(6, 10); return { c, d: regData(c, n), x0: null }; },
    build(st) {
      const { c } = st, x = st.d.x, y = st.d.y, n = x.length;
      const mx = r(mean(x), 3), my = r(mean(y), 3), SSx = r(ss(x), 3), SSy = r(ss(y), 3), SP = r(sum(x.map((v, i) => (v - mean(x)) * (y[i] - mean(y)))), 3);
      const bb = SP / SSx, a = my - bb * mx, SSr = SP * SP / SSx, SSe = SSy - SSr, dfe = n - 2, MSe = SSe / dfe, F = SSr / MSe, Ft = S.fTab(1, dfe), r2 = SSr / SSy * 100;
      if (st.x0 == null) st.x0 = r(rf(Math.min(...x), Math.max(...x), 0), 0); const x0 = st.x0, yhat = a + bb * x0;
      const rows = x.map((v, i) => [i + 1, { v, set: q => { x[i] = q; } }, { v: y[i], set: q => { y[i] = q; } }]);
      return {
        scenario: `A research group looked at the effect of ${c.x} (x, ${c.xu}) on ${c.y} (y, ${c.yu}). Residuals are normal. Use the summary values below (calculated from the data) for your calculations; α = 0.05.`,
        tables: [{ head: ['#', `x: ${c.x}`, `y: ${c.y}`], rows, editable: true },
          { head: ['Summary', 'Value'], rows: [['n', n], ['Mean of x (x̄)', f(mx, 3)], ['Mean of y (ȳ)', f(my, 3)], ['Sums of squares of x (SS<sub>x</sub>)', f(SSx, 3)], ['Sums of squares of y (SS<sub>y</sub> = SS<sub>total</sub>)', f(SSy, 3)], ['Sum of products (SP = Σ(x − x̄)(y − ȳ))', f(SP, 3)]] }],
        parts: [
          NP('What is the slope (b)? (0.0000)', bb, 4, { hints: ['Slope (b) = sum of products (SP) ÷ sums of squares of x (SS<sub>x</sub>).'], sol: `b = ${f(SP, 3)} ÷ ${f(SSx, 3)} = ${b(f(bb, 4))}` }),
          NP('What is the intercept (a)? (0.000)', a, 3, { tol: 0.01, abs: 0.01, hints: ['Intercept (a) = ȳ − b × x̄ (the line passes through the two means).'], sol: `a = ${f(my, 3)} − ${f(bb, 4)} × ${f(mx, 3)} = ${b(f(a, 3))}` }),
          NP('What is SS<sub>regression</sub> (SS model)? (0.000)', SSr, 3, { hints: ['SS<sub>regression</sub> = SP² ÷ SS<sub>x</sub> (same as b × SP).'], sol: `${f(SP, 3)}² ÷ ${f(SSx, 3)} = ${b(f(SSr, 3))}` }),
          NP('What is SS<sub>residual</sub> (SS error)? (0.000)', SSe, 3, { tol: 0.015, abs: 0.01, hints: ['SS<sub>residual</sub> = SS<sub>total</sub> − SS<sub>regression</sub>'], sol: `${f(SSy, 3)} − ${f(SSr, 3)} = ${b(f(SSe, 3))}` }),
          NP('What are the residual degrees of freedom?', dfe, 0, { tol: 0, hints: ['Regression: df<sub>regression</sub> = 1, df<sub>residual</sub> = n − 2.'], sol: `n − 2 = ${n} − 2 = ${b(dfe)}` }),
          NP('What is the F ratio? (0.00)', F, 2, { tol: 0.015, hints: ['F = MS<sub>regression</sub> ÷ MS<sub>residual</sub>; MS<sub>regression</sub> = SS<sub>regression</sub> ÷ 1.'], sol: `MS<sub>residual</sub> = ${f(SSe, 3)} ÷ ${dfe} = ${f(MSe, 3)}; F = ${f(SSr, 3)} ÷ ${f(MSe, 3)} = ${b(f(F, 2))}` }),
          NP('What is the F<sub>table</sub> value? (0.00)', Ft.v, 2, { tol: 0.004, alts: Ft.alts, hints: [`df1 = 1, df2 = ${dfe}.`], sol: `F(1, ${dfe}) → ${b(Ft.v)}` }),
          YN('Is the slope significantly different from 0?', F > Ft.v, { sol: `F ${F > Ft.v ? '&gt;' : '&lt;'} F<sub>table</sub> → ${b(F > Ft.v ? 'yes' : 'no')}` }),
          NP('How much variance is explained by the model (r², %)? (0.00)', r2, 2, { pct: true, unit: '%', hints: ['r² = SS<sub>regression</sub> ÷ SS<sub>total</sub>. Give it as a % (× 100).'], sol: `${f(SSr, 3)} ÷ ${f(SSy, 3)} × 100 = ${b(f(r2, 2))}%` }),
          NP(`What ${c.y} does the model predict at ${c.x} = ${x0}? (0.00)`, yhat, 2, { tol: 0.01, hints: ['ŷ = a + b × x'], sol: `ŷ = ${f(a, 3)} + ${f(bb, 4)} × ${x0} = ${b(f(yhat, 2))} ${c.yu}` })]
      };
    }
  };

  const CORR = [
    { x: 'adverts watched', y: 'packets bought', who: 'participants' },
    { x: 'wing length (mm)', y: 'tail length (mm)', who: 'tree swallows' },
    { x: 'canopy cover (%)', y: 'soil moisture (%)', who: 'forest plots' },
    { x: 'water temperature (°C)', y: 'dissolved oxygen (mg/L)', who: 'lake samples' }];
  Q.corr = {
    name: 'Correlation', group: 'Regression', formula: 'corr', tables: ['t'],
    make() { const c = pick(CORR), n = pick([5, 8, 10, 12, 15, 20, 22, 25, 30, 32]), rr = (Math.random() < .5 ? -1 : 1) * pick([rf(0.12, 0.28, 2), rf(0.32, 0.48, 2), rf(0.52, 0.95, 2)]), sx = rf(1, 12, 2), sy = rf(1, 12, 2);
      return { c, n, sx, sy, cov: r(rr * sx * sy, 3) }; },
    build(st) {
      const { c, n, sx, sy, cov } = st, rr = cov / (sx * sy), a = Math.abs(rr), size = a >= 0.5 ? 2 : a >= 0.3 ? 1 : a >= 0.1 ? 0 : 3, df = n - 2;
      const t = rr * Math.sqrt(df) / Math.sqrt(1 - rr * rr), T = S.tTab(df, 0.05, 2), sig = Math.abs(t) > T.v;
      return {
        scenario: `A researcher measured ${c.x} and ${c.y} on ${b(n)} ${c.who}. Covariance (cov<sub>xy</sub>) = ${b(cov)}, standard deviation of x (s<sub>x</sub>) = ${b(sx)}, standard deviation of y (s<sub>y</sub>) = ${b(sy)}. α = 0.05.`,
        parts: [
          NP('What is the correlation coefficient (r)? (0.000)', rr, 3, { tol: 0.005, abs: 0.002, hints: ['r = covariance (cov<sub>xy</sub>) ÷ (s<sub>x</sub> × s<sub>y</sub>)'], sol: `r = ${cov} ÷ (${sx} × ${sy}) = ${b(f(rr, 3))}` }),
          C('Describe the direction of the relationship.', ['Positive: as x goes up, y goes up', 'Negative: as x goes up, y goes down', 'No relationship'], rr > 0 ? 0 : 1, { keep: true, sol: `r is ${rr > 0 ? 'positive' : 'negative'}.` }),
          C('How big is this effect?', ['Small (around ±0.1)', 'Medium (around ±0.3)', 'Large (±0.5 or more)', 'No effect (≈ 0)'], size, { keep: true, sol: `|r| = ${f(a, 3)} → ${['small', 'medium', 'large', 'no effect'][size]} (cut-offs 0.1, 0.3, 0.5).` }),
          NP('What percent of the variance in one variable is shared with the other (r², %)? (0.00)', rr * rr * 100, 2, { pct: true, sol: `r² = ${f(rr, 3)}² × 100 = ${b(f(rr * rr * 100, 2))}%` }),
          NP('What is t for testing r? t = r√(n − 2) ÷ √(1 − r²) (0.000)', t, 3, { anySign: true, tol: 0.01, sol: `t = ${f(rr, 3)} × ${sq(df)} ÷ ${sq(`1 − ${f(rr * rr, 4)}`)} = ${b(f(t, 3))}` }),
          NP('What is the t table value (two-tailed, df = n − 2)?', T.v, 3, { tol: 0.002, alts: T.alts, sol: `df = ${df} → ${b(T.v)}` }),
          YN('Is the correlation significant?', sig, { sol: `|t| = ${f(Math.abs(t), 3)} ${sig ? '&gt;' : '&lt;'} ${T.v} → ${b(sig ? 'significant' : 'not significant')}. Remember: correlation never shows causation.` })]
      };
    }
  };

  Q.nl = {
    name: 'Non-linear regression (back-transforming)', group: 'Regression', formula: 'nl', tables: ['t'],
    make() { const type = pick(['exp', 'pow']); if (type === 'exp') return { type, int: rf(2.5, 5, 4), slope: -rf(0.03, 0.25, 4), x0: ri(3, 25), what: pick([['mercury concentration', 'time to clear (days)', 'µg/g'], ['radioactive tracer activity', 'time (h)', 'counts'], ['bacterial density', 'time (h)', 'cells/mL']]) };
      const bb = rf(2.6, 3.4, 3); return { type, int: -rf(1.6, 2.4, 3), slope: bb, se: rf(0.04, 0.2, 3), dfr: ri(15, 30), x0: ri(15, 60), what: pick([['body mass (g)', 'body length (cm)', 'brook trout'], ['body mass (g)', 'shell length (mm)', 'periwinkles'], ['body mass (g)', 'snout-vent length (mm)', 'green frogs']]) }; },
    build(st) {
      if (st.type === 'exp') { const { int, slope, x0, what } = st, a = Math.exp(int), y0 = a * Math.exp(slope * x0), decay = slope < 0;
        return { scenario: `You are looking at the relationship between ${what[0]} (y, ${what[2]}) and ${what[1]} (x). The researchers ran <code>lm(log(y) ~ x)</code> (natural log of y). The output gave an intercept of ${b(int)} and a slope of ${b(slope)}.`,
          parts: [
            C('What type of relationship/model is this?', [`Exponential ${decay ? 'decay' : 'growth'}: y = a·e<sup>bx</sup>`, 'Power function: y = a·x<sup>b</sup>', 'Straight line: y = a + bx', 'y = a + e<sup>bx</sup>'], 0, { sol: 'Taking ln of y only, then fitting a straight line, gives an exponential model: ln(y) = ln(a) + bx  →  y = a·e<sup>bx</sup>.' }),
            NP('What is a in y = a·e<sup>bx</sup>? (0.00)', a, 2, { tol: 0.005, hints: ['The intercept is ln(a), so a = e<sup>intercept</sup>.'], sol: `a = e<sup>${int}</sup> = ${b(f(a, 2))}` }),
            NP('What is b?', slope, 4, { tol: 0.001, hints: ['The slope goes straight in as b (no back-transform).'], sol: `b = slope = ${b(slope)}` }),
            NP(`Use your equation to predict y at x = ${x0}. (0.00)`, y0, 2, { tol: 0.01, hints: ['y = a × e<sup>(b × x)</sup>'], sol: `y = ${f(a, 2)} × e<sup>(${slope} × ${x0})</sup> = ${b(f(y0, 2))}` })] }; }
      const { int, slope, se, dfr, x0, what } = st, a = 10 ** int, tt = S.tTab(dfr, 0.05, 2).v, lo = slope - tt * se, hi = slope + tt * se, iso = lo <= 3 && hi >= 3, w0 = a * x0 ** slope;
      return { scenario: `The relationship between ${what[0]} (W) and ${what[1]} (L) of ${what[2]} was modelled with <code>lm(log10(W) ~ log10(L))</code>. Intercept = ${b(int)}, slope = ${b(slope)}, standard error of the slope = ${b(se)}, residual df = ${b(dfr)}.`,
        parts: [
          C('What model does this create?', ['Power function: W = a·L<sup>b</sup>', 'Exponential: W = a·e<sup>bL</sup>', 'Straight line: W = a + bL'], 0, { sol: 'log10 of BOTH variables → power function W = a·L<sup>b</sup>.' }),
          NP('What is a? (0.0000)', a, 4, { tol: 0.006, hints: ['The intercept is log10(a), so a = 10<sup>intercept</sup>.'], sol: `a = 10<sup>${int}</sup> = ${b(f(a, 4))}` }),
          NP(`Predict W for L = ${x0}. (0.00)`, w0, 2, { tol: 0.015, hints: ['W = a × L<sup>b</sup>'], sol: `W = ${f(a, 4)} × ${x0}<sup>${slope}</sup> = ${b(f(w0, 2))}` }),
          NP('What is the t table value for a 95% CI of the slope (two-tailed, residual df)?', tt, 3, { tol: 0.002, sol: `df = ${dfr} → ${b(tt)}` }),
          NP('What is the upper 95% confidence limit of the slope? (0.000)', hi, 3, { tol: 0.002, hints: ['CI = b ± t × SE<sub>b</sub>'], sol: `${slope} + ${tt} × ${se} = ${b(f(hi, 3))} (lower = ${f(lo, 3)})` }),
          C('Is this relationship isometric or allometric?', ['Isometric (b = 3: shape stays the same as they grow)', 'Allometric (b ≠ 3: shape changes as they grow)'], iso ? 0 : 1, { keep: true, hints: ['For weight vs length, isometry means b = 3. Does the 95% CI include 3?'], sol: `CI = ${f(lo, 3)} to ${f(hi, 3)}. ${iso ? 'It includes 3 → isometric.' : 'It does not include 3 → allometric.'}` })] };
    }
  };

  /* ===================================================== R OUTPUT */
  const pre = lines => lines.join('\n');
  const AOV_CTX = [
    { q: 'Does oxygen concentration affect amphibian survival?', y: 'survival', f: 'oxygen', df: 'amphibian', lv: ['High', 'Low', 'Medium'], yl: 'percent survival of amphibians in tanks with controlled oxygen levels', base: [45, 80], sd: [3, 6] },
    { q: 'Does diet affect weight gain in mice?', y: 'gain', f: 'diet', df: 'mice', lv: ['Control', 'HighFat', 'HighProtein', 'LowFat'], yl: 'weight gain (g) of mice on four diets', base: [10, 25], sd: [2, 4] },
    { q: 'Does stream site affect invertebrate density?', y: 'density', f: 'site', df: 'stream', lv: ['Downstream', 'Midstream', 'Upstream'], yl: 'invertebrate density (per m²) at three sites', base: [100, 180], sd: [10, 20] }];
  Q.r_aov = {
    name: 'R output: one-way ANOVA', group: 'R output', formula: 'anova', tables: ['f'],
    make() { const c = pick(AOV_CTX), k = c.lv.length, n = ri(5, 8), sd = rf(c.sd[0], c.sd[1], 2), sep = Math.random() < 0.75;
      const means = c.lv.map(() => rf(c.base[0], c.base[1], 1)); if (!sep) means.forEach((_, i) => means[i] = means[0] + rnorm(0, sd * 0.3));
      const data = means.map(m => Array.from({ length: n }, () => r(rnorm(m, sd), 1))); return { c, n, data, W: rf(0.9, 0.985, 5), sp: Math.random() < 0.85 ? rf(0.08, 0.9, 4) : rf(0.005, 0.045, 4) }; },
    build(st) {
      const { c, n, data, W, sp } = st, k = data.length, N = k * n, all = data.flat(), gm = mean(all), ms = data.map(mean);
      const ssb = sum(ms.map(m => n * (m - gm) ** 2)), ssw = sum(data.map(ss)), dfb = k - 1, dfw = N - k, msb = ssb / dfb, msw = ssw / dfw, F = msb / msw, p = 1 - S.pf(F, dfb, dfw), Ft = S.fTab(dfb, dfw);
      // Bartlett
      const vs = data.map(S.variance), sp2 = sum(vs.map(v => (n - 1) * v)) / dfw, K = (dfw * Math.log(sp2) - sum(vs.map(v => (n - 1) * Math.log(v)))) / (1 + (k / (n - 1) - 1 / dfw) / (3 * (k - 1))), bp = 1 - S.pchisq(K, k - 1);
      const q = S.qtukey(0.95, k, dfw), se = Math.sqrt(msw / n), tk = [];
      for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) { const d = ms[j] - ms[i]; tk.push({ nm: `${c.lv[j]}-${c.lv[i]}`, d, lo: d - q * se, hi: d + q * se, p: Math.max(1e-7, 1 - S.ptukey(Math.abs(d) / se, k, dfw)), i, j }); }
      const top = ms.indexOf(Math.max(...ms)), topSig = tk.filter(t => t.i === top || t.j === top).every(t => t.p < 0.05);
      const w = Math.max(...tk.map(t => t.nm.length)) + 2, sigP = p < 0.05;
      const lines = [`${c.f} <- factor(rep(c(${c.lv.map(l => `"${l}"`).join(',')}), each = ${n}))`, `${c.df} <- data.frame(${c.f}, ${c.y})`, '', `model <- aov(${c.y} ~ ${c.f}, data = ${c.df})`, 'summary(model)',
        `##             Df Sum Sq Mean Sq F value Pr(>F)`, `## ${S.pad(c.f, 11, 1)}${S.pad(dfb, 3)} ${S.pad(f(ssb, 1), 6)}       A       C      D`, `## Residuals  ${S.pad(dfw, 3)} ${S.pad(f(ssw, 1), 6)}       B`, '## ---', "## Signif. codes:  0 '***' 0.001 '**' 0.01 '*' 0.05 '.' 0.1 ' ' 1", '',
        'shapiro.test(residuals(model))', '##', '##  Shapiro-Wilk normality test', '##', '## data:  residuals(model)', `## W = ${f(W, 5)}, p-value = ${S.sig(sp, 4)}`, '',
        `bartlett.test(${c.y} ~ ${c.f}, data = ${c.df})`, '##', '##  Bartlett test of homogeneity of variances', '##', `## data:  ${c.y} by ${c.f}`, `## Bartlett's K-squared = ${S.sig(K, 4)}, df = ${k - 1}, p-value = ${S.rp(bp)}`, '',
        'TukeyHSD(model)', '##   Tukey multiple comparisons of means', '##     95% family-wise confidence level', '##', `## Fit: aov(formula = ${c.y} ~ ${c.f}, data = ${c.df})`, '##', `## $${c.f}`,
        `## ${' '.repeat(w)}      diff        lwr        upr     p adj`, ...tk.map(t => `## ${S.pad(t.nm, w, 1)}${S.pad(f(t.d, 4), 10)} ${S.pad(f(t.lo, 6), 10)} ${S.pad(f(t.hi, 6), 10)} ${f(t.p, 7)}`)];
      return {
        scenario: `${c.q} The following output is from an experiment on ${c.yl}. Use the R output to answer the questions for this scenario.`,
        rout: pre(lines), means: c.lv.map((l, i) => [l, f(ms[i], 2)]),
        parts: [
          YN(`Are the variances homogeneous? (Bartlett p = ${S.rp(bp)})`, bp > 0.05, { hints: ['Bartlett\'s test: p &gt; 0.05 → variances are homogeneous (equal).'], sol: `p = ${S.rp(bp)} ${bp > 0.05 ? '&gt;' : '&lt;'} 0.05 → ${b(bp > 0.05 ? 'yes, homogeneous' : 'no')}` }),
          YN('Are the data (residuals) normal?', sp > 0.05, { hints: ['Shapiro-Wilk: p &gt; 0.05 → normal.'], sol: `p = ${S.sig(sp, 4)} → ${b(sp > 0.05 ? 'normal' : 'not normal (in a real analysis you would transform or use Kruskal-Wallis)')}` }),
          NP('What is the total sample size (N)?', N, 0, { tol: 0, hints: ['N = df<sub>total</sub> + 1 = (df<sub>factor</sub> + df<sub>residuals</sub>) + 1. Or count from the rep(..., each = n) line.'], sol: `${dfb} + ${dfw} + 1 = ${b(N)}` }),
          NP('What is A (Mean Sq for the factor)? (0.0)', msb, 1, { hints: ['Mean Sq = Sum Sq ÷ Df on the same row.'], sol: `${f(ssb, 1)} ÷ ${dfb} = ${b(f(msb, 1))}` }),
          NP('What is B (Mean Sq residuals)? (0.000)', msw, 3, { sol: `${f(ssw, 1)} ÷ ${dfw} = ${b(f(msw, 3))}` }),
          NP('What is C (F value)? (0.00)', F, 2, { tol: 0.01, hints: ['F = A ÷ B'], sol: `${f(msb, 1)} ÷ ${f(msw, 3)} = ${b(f(F, 2))}` }),
          C('What can you say about D (Pr(&gt;F))?', ['D &lt; 0.05', 'D &gt; 0.05'], sigP ? 0 : 1, { keep: true, hints: ['Compare your F with the F table value: if F &gt; F<sub>table</sub>, then p &lt; 0.05.'], sol: `F = ${f(F, 2)} ${sigP ? '&gt;' : '&lt;'} F<sub>table</sub> = ${Ft.v} → D ${sigP ? '&lt;' : '&gt;'} 0.05 (actual p = ${S.rp(p)})` }),
          NP('What is the F table value for this test? (0.00)', Ft.v, 2, { tol: 0.004, alts: Ft.alts, sol: `df1 = ${dfb}, df2 = ${dfw} → ${b(Ft.v)}` }),
          YN(`Is there a significant effect of ${c.f} on ${c.y}?`, sigP, { sol: sigP ? 'Yes: F &gt; F table (p &lt; 0.05).' : 'No.' }),
          C('Which level has the highest mean? (Use the Tukey "diff" column: positive diff = first level is bigger.)', c.lv, top, { keep: true, hints: ['In "Low-High  −25.0", Low is 25 smaller than High.'], sol: `${b(c.lv[top])}. Means: ${c.lv.map((l, i) => `${l} ${f(ms[i], 1)}`).join(', ')}` }),
          YN(`Was ${c.lv[top]} significantly higher than every other level?`, topSig, { hints: ['Look at every Tukey row involving that level: all p adj &lt; 0.05?'], sol: tk.filter(t => t.i === top || t.j === top).map(t => `${t.nm}: p adj = ${f(t.p, 7)}`).join('<br>') + `<br>→ ${b(topSig ? 'yes' : 'no')}` }),
          NP('How much variance was explained by the model (%)? (0.00)', ssb / (ssb + ssw) * 100, 2, { pct: true, unit: '%', hints: ['R² = SS<sub>factor</sub> ÷ (SS<sub>factor</sub> + SS<sub>residuals</sub>) × 100. Give it as a percent!'], sol: `${f(ssb, 1)} ÷ (${f(ssb, 1)} + ${f(ssw, 1)}) × 100 = ${b(f(ssb / (ssb + ssw) * 100, 2))}% (Midterm 2 lost the mark for writing 0.8148 instead of 81.48%)` })]
      };
    }
  };

  const lmOut = (x, y, xn, yn, dn, blankR2) => {
    const st = regStats(x, y), n = st.n, dfe = n - 2, MSe = st.SSe / dfe, F = st.SSr / MSe, pF = 1 - S.pf(F, 1, dfe), seB = Math.sqrt(MSe / st.SSx), seA = Math.sqrt(MSe * (1 / n + st.mx ** 2 / st.SSx));
    const tA = st.a / seA, tB = st.b / seB, pA = 2 * (1 - S.pt(Math.abs(tA), dfe)), pB = 2 * (1 - S.pt(Math.abs(tB), dfe)), res = y.map((v, i) => v - (st.a + st.b * x[i]));
    const q = [0, .25, .5, .75, 1].map(p => S.quantile(res, p)), R2 = st.SSr / st.SSy, aR2 = 1 - (1 - R2) * (n - 1) / dfe;
    const sig = v => S.sig(v, 4);
    const lines = [`model <- lm(${yn} ~ ${xn}, data = ${dn})`, 'summary.aov(model)', '##             Df Sum Sq Mean Sq F value   Pr(>F)',
      `## ${S.pad(xn, 11, 1)}${S.pad(1, 3)} ${S.pad(sig(st.SSr), 7)} ${S.pad(sig(st.SSr), 7)} ${S.pad(sig(F), 7)} ${S.rp(pF)} ${S.stars(pF)}`, `## Residuals  ${S.pad(dfe, 3)} ${S.pad(sig(st.SSe), 7)} ${S.pad(sig(MSe), 7)}`, '## ---', "## Signif. codes:  0 '***' 0.001 '**' 0.01 '*' 0.05 '.' 0.1 ' ' 1", '',
      'summary(model)', '## Call:', `## lm(formula = ${yn} ~ ${xn}, data = ${dn})`, '##', '## Residuals:', '##      Min       1Q   Median       3Q      Max', '## ' + q.map(v => S.pad(f(v, 4), 8)).join(' '), '##', '## Coefficients:',
      '##             Estimate Std. Error t value Pr(>|t|)', `## (Intercept) ${S.pad(f(st.a, 4), 8)} ${S.pad(f(seA, 4), 10)} ${S.pad(f(tA, 2), 7)} ${S.rp(pA, 1)} ${S.stars(pA)}`, `## ${S.pad(xn, 11, 1)} ${S.pad(f(st.b, 4), 8)} ${S.pad(f(seB, 4), 10)} ${S.pad(f(tB, 2), 7)} ${S.rp(pB, 1)} ${S.stars(pB)}`,
      '## ---', "## Signif. codes:  0 '***' 0.001 '**' 0.01 '*' 0.05 '.' 0.1 ' ' 1", '##', `## Residual standard error: ${S.sig(Math.sqrt(MSe), 4)} on ${dfe} degrees of freedom`,
      `## Multiple R-squared:  ${blankR2 ? 'xxxxx' : S.sig(R2, 4)},  Adjusted R-squared:  ${blankR2 ? 'xxxxx' : S.sig(aR2, 4)}`, `## F-statistic: ${S.sig(F, 4)} on 1 and ${dfe} DF,  p-value: ${S.rp(pF)}`];
    return { st, n, dfe, MSe, F, pF, pA, pB, R2, lines };
  };
  Q.r_lm = {
    name: 'R output: linear regression', group: 'R output', formula: 'reg', tables: ['f'],
    make() { const c = pick(REG), n = ri(8, 24); return { c, d: regData(c, n), W: rf(0.9, 0.99, 5), sp: rf(0.1, 0.9, 4), x0: null }; },
    build(st) {
      const { c, W, sp } = st, xn = c.x.split(' ')[0].replace(/\W/g, ''), yn = c.y.replace(/\s+/g, '_'), o = lmOut(st.d.x, st.d.y, xn, yn, 'dat', true), s = o.st;
      if (st.x0 == null) st.x0 = ri(Math.ceil(Math.min(...st.d.x)), Math.floor(Math.max(...st.d.x)));
      const lines = ['## Fit regression', ...o.lines.slice(0, 7), '', 'shapiro.test(resid(model))', '##  Shapiro-Wilk normality test', '## data:  resid(model)', `## W = ${f(W, 5)}, p-value = ${S.sig(sp, 4)}`, '', ...o.lines.slice(8)];
      const Ft = S.fTab(1, o.dfe), up = s.b > 0;
      return {
        scenario: `A research group was interested in the impact of ${c.x} (${c.xu}) on ${c.y} (${c.yu}). They ran a regression and had the following output.`, rout: pre(lines),
        parts: [
          NP('What is the sample size?', o.n, 0, { tol: 0, hints: ['Not the residual df! For regression, df<sub>residual</sub> = n − 2, so n = df<sub>residual</sub> + 2.'], sol: `n = ${o.dfe} + 2 = ${b(o.n)} (Midterm 2 lost marks using the df)` }),
          C('Are the data normal and how can you tell?', [`Yes: Shapiro-Wilk on the residuals p = ${S.sig(sp, 4)} &gt; 0.05`, `No: Shapiro-Wilk p = ${S.sig(sp, 4)} is not significant`, 'Yes: the F test p-value is &lt; 0.05', 'Cannot tell from this output'], 0, { sol: 'Shapiro-Wilk on the residuals: p &gt; 0.05 → normal.' }),
          C('Interpret the slope biologically.', [`For every 1 ${c.xu} increase in ${c.x}, ${c.y} ${up ? 'increases' : 'decreases'} by ${f(Math.abs(s.b), 4)} ${c.yu}`, `${c.y} is ${f(s.b, 4)} ${c.yu} when ${c.x} is 0`, `For every 1 ${c.yu} increase in ${c.y}, ${c.x} changes by ${f(s.b, 4)}`, `${f(Math.abs(s.b) * 100, 2)}% of variation in ${c.y} is explained by ${c.x}`], 0, { sol: 'The slope is the change in y for each 1-unit increase in x. The intercept is y when x = 0.' }),
          NP(`What is ${c.y} when ${c.x} = 0 (the intercept)?`, s.a, 4, { tol: 0.001, sol: `The intercept estimate: ${b(f(s.a, 4))} ${c.yu}` }),
          NP('What is the R² value (%)? (0.00)', o.R2 * 100, 2, { pct: true, unit: '%', hints: ['R² = SS<sub>' + xn + '</sub> ÷ (SS<sub>' + xn + '</sub> + SS<sub>Residuals</sub>) from the summary.aov table.'], sol: `${S.sig(s.SSr, 4)} ÷ (${S.sig(s.SSr, 4)} + ${S.sig(s.SSe, 4)}) × 100 = ${b(f(o.R2 * 100, 2))}% → ${o.R2 > 0.7 ? 'a strong' : o.R2 > 0.4 ? 'a moderate' : 'a weak'} relationship` }),
          NP('What is the F<sub>table</sub> value for the ANOVA? (0.00)', Ft.v, 2, { tol: 0.004, alts: Ft.alts, sol: `df1 = 1, df2 = ${o.dfe} → ${b(Ft.v)}` }),
          YN('Is the slope significantly different from 0?', o.pB < 0.05, { sol: `Pr(&gt;|t|) for ${xn} = ${S.rp(o.pB, 1)} ${o.pB < 0.05 ? '&lt;' : '&gt;'} 0.05` }),
          NP(`Predict ${c.y} at ${c.x} = ${st.x0}. (0.00)`, s.a + s.b * st.x0, 2, { tol: 0.01, sol: `ŷ = ${f(s.a, 4)} + ${f(s.b, 4)} × ${st.x0} = ${b(f(s.a + s.b * st.x0, 2))}` })]
      };
    }
  };

  Q.r_nl = {
    name: 'R output: non-linear (log-transformed) regression', group: 'R output', formula: 'nl', tables: ['f', 't'],
    make() { const type = pick(['exp', 'pow']), n = ri(12, 28);
      if (type === 'exp') { const a = rf(40, 150, 1), bb = -rf(0.04, 0.15, 3), x = S.distinct(n, 1, 30, 0).sort((p, q) => p - q); return { type, x, y: x.map(t => r(a * Math.exp(bb * t + rnorm(0, 0.1)), 2)), x0: ri(5, 25), W: rf(0.95, 0.99, 4), sp: rf(0.2, 0.95, 4) }; }
      const bb = rf(2.6, 3.4, 2), a = rf(0.005, 0.02, 4), x = S.distinct(n, 8, 40, 1).sort((p, q) => p - q); return { type, x, y: x.map(L => r(a * L ** bb * Math.exp(rnorm(0, 0.08)), 2)), x0: ri(10, 35), W: rf(0.95, 0.99, 4), sp: rf(0.2, 0.95, 4) }; },
    build(st) {
      const exp = st.type === 'exp', tx = exp ? st.x : st.x.map(Math.log10), ty = exp ? st.y.map(Math.log) : st.y.map(Math.log10);
      const xn = exp ? 'time' : 'log_length', yn = exp ? 'log_conc' : 'log_weight', o = lmOut(tx, ty, xn, yn, 'data', true), s = o.st, Ft = S.fTab(1, o.dfe);
      const head = exp ? ['data <- data.frame(time, conc)', '# Apply natural log transformation', 'log_conc <- log(conc)', '# Fit linear regression model'] : ['data <- data.frame(length, weight)', '# log10 transform both variables', 'log_weight <- log10(weight)', 'log_length <- log10(length)'];
      const lines = [...head, ...o.lines.map(l => l.replace(', data = data', ''))];
      const a = exp ? Math.exp(s.a) : 10 ** s.a, pred = exp ? a * Math.exp(s.b * st.x0) : a * st.x0 ** s.b, seB = Math.sqrt(o.MSe / s.SSx), tt = S.tTab(o.dfe, 0.05, 2), hi = s.b + tt.v * seB, lo = s.b - tt.v * seB;
      lines.push('', 'shapiro.test(resid(model))', '##  Shapiro-Wilk normality test', '## data:  resid(model)', `## W = ${st.W}, p-value = ${st.sp}`);
      const parts = [
        C('What type of relationship/model is this? (Hint: what does this transform let you build?)', exp ? ['Exponential decay: y = a·e<sup>bx</sup>', 'Power function: y = a·x<sup>b</sup>', 'Linear: y = a + bx', 'Exponential: y = a + e<sup>bx</sup>'] : ['Power function (allometry): W = a·L<sup>b</sup>', 'Exponential decay: W = a·e<sup>bL</sup>', 'Linear: W = a + bL'], 0, { sol: exp ? 'Natural log of y only → exponential model y = a·e<sup>bx</sup>; negative slope = decay. ("Non-linear regression" alone only got half marks on Midterm 2.)' : 'log10 of both x and y → power function W = a·L<sup>b</sup>.' }),
        NP('What is the sample size?', o.n, 0, { tol: 0, hints: ['n = residual df + 2 (not the df itself!).'], sol: `${o.dfe} + 2 = ${b(o.n)}` }),
        NP('What is the F<sub>table</sub> value for the ANOVA? (0.00)', Ft.v, 2, { tol: 0.004, alts: Ft.alts, sol: `df1 = 1, df2 = ${o.dfe} → ${b(Ft.v)}` }),
        YN('Is the slope significantly different from 0?', o.pB < 0.05, { sol: `p = ${S.rp(o.pB, 1)}` }),
        YN('Is the intercept significantly different from 0?', o.pA < 0.05, { sol: `p = ${S.rp(o.pA, 1)}` }),
        NP('How much variance is explained (r²)? Give a proportion or %. (0.000)', o.R2, 3, { pct: true, tol: 0.005, hints: ['r² = SS<sub>' + xn + '</sub> ÷ SS<sub>total</sub> from the summary.aov table.'], sol: `${S.sig(s.SSr, 4)} ÷ (${S.sig(s.SSr, 4)} + ${S.sig(s.SSe, 4)}) = ${b(f(o.R2, 3))}` }),
        NP(exp ? 'What is a in y = a·e<sup>bx</sup>? (0.00)' : 'What is a in W = a·L<sup>b</sup>? (0.0000)', a, exp ? 2 : 4, { tol: 0.01, hints: [exp ? 'Intercept = ln(a), so a = e<sup>intercept</sup>.' : 'Intercept = log10(a), so a = 10<sup>intercept</sup>.'], sol: exp ? `a = e<sup>${f(s.a, 6)}</sup> = ${b(f(a, 2))}. Equation: y = ${f(a, 2)}·e<sup>(${f(s.b, 6)}·x)</sup>` : `a = 10<sup>${f(s.a, 4)}</sup> = ${b(f(a, 4))}. Equation: W = ${f(a, 4)}·L<sup>${f(s.b, 4)}</sup>` }),
        NP(`Use your equation to predict ${exp ? 'concentration at time' : 'weight at length'} = ${st.x0}. (0.00)`, pred, 2, { tol: 0.02, sol: exp ? `${f(a, 2)} × e<sup>(${f(s.b, 6)} × ${st.x0})</sup> = ${b(f(pred, 2))}` : `${f(a, 4)} × ${st.x0}<sup>${f(s.b, 4)}</sup> = ${b(f(pred, 2))}` })];
      if (!exp) parts.push(C('Using the 95% CI of the slope (b ± t × Std. Error), is growth isometric (b = 3)?', ['Isometric (CI includes 3)', 'Allometric (CI excludes 3)'], (lo <= 3 && hi >= 3) ? 0 : 1, { keep: true, sol: `t(df = ${o.dfe}) = ${tt.v}; CI = ${f(s.b, 4)} ± ${tt.v} × ${f(seB, 4)} = ${f(lo, 3)} to ${f(hi, 3)}` }));
      return { scenario: exp ? 'You are looking at the relationship between mercury concentration (conc) and time to clear the substance from an organism (depurate: to remove impurities). Examine the following output.' : 'Researchers modelled the weight–length relationship of brook trout. Examine the following output.', rout: pre(lines), parts };
    }
  };

  Q.r_t = {
    name: 'R output: t-tests', group: 'R output', formula: 't2', tables: ['t'],
    make() { const type = pick(['welch', 'pooled', 'paired']), c = pick(T2_CTX); let n1 = ri(6, 12), n2 = type === 'paired' ? n1 : ri(6, 12);
      const sd = rf(c.sd[0], c.sd[1], 2), m = rf(c.lo, c.hi, 1), e = pick([0.3, 0.8, 1.3, 2]) * pick([-1, 1]);
      if (type === 'paired') { const A = [], B = []; for (let i = 0; i < n1; i++) { const base = rnorm(m, sd * 2); A.push(r(base, 1)); B.push(r(base + e * sd * 0.5 + rnorm(0, sd * 0.5), 1)); } return { type, c, A, B }; }
      const s2 = type === 'welch' ? sd * rf(2.2, 3, 2) : sd; return { type, c, A: Array.from({ length: n1 }, () => r(rnorm(m, sd), 1)), B: Array.from({ length: n2 }, () => r(rnorm(m + e * sd, s2), 1)) }; },
    build(st) {
      const { type, A, B } = st, c = type === 'paired' ? { a: 'Before', b: 'After', what: 'lab rats on a new diet', m: 'body mass', u: 'g' } : st.c, gA = c.a.replace(/\s/g, ''), gB = c.b.replace(/\s/g, ''), mA = mean(A), mB = mean(B), vA = S.variance(A), vB = S.variance(B), nA = A.length, nB = B.length;
      let t, df, se, md, title, code;
      if (type === 'paired') { const d = A.map((x, i) => x - B[i]); md = mean(d); se = Math.sqrt(S.variance(d) / nA); t = md / se; df = nA - 1; title = 'Paired t-test'; code = `t.test(dat$${gA}, dat$${gB}, paired = TRUE)`; }
      else if (type === 'pooled') { const sp = ((nA - 1) * vA + (nB - 1) * vB) / (nA + nB - 2); se = Math.sqrt(sp / nA + sp / nB); md = mA - mB; t = md / se; df = nA + nB - 2; title = ' Two Sample t-test'; code = `t.test(${c.m.replace(/\W/g, '')} ~ group, data = dat, var.equal = TRUE)`; }
      else { const a = vA / nA, bb = vB / nB; se = Math.sqrt(a + bb); md = mA - mB; t = md / se; df = (a + bb) ** 2 / (a * a / (nA - 1) + bb * bb / (nB - 1)); title = 'Welch Two Sample t-test'; code = `t.test(${c.m.replace(/\W/g, '')} ~ group, data = dat)`; }
      const p = 2 * (1 - S.pt(Math.abs(t), df)), q = S.qt(0.975, df), lo = md - q * se, hi = md + q * se, blankDf = type !== 'welch';
      const bt = (() => { const k = 2, N = nA + nB, sp2 = ((nA - 1) * vA + (nB - 1) * vB) / (N - 2); const K = ((N - 2) * Math.log(sp2) - (nA - 1) * Math.log(vA) - (nB - 1) * Math.log(vB)) / (1 + (1 / (nA - 1) + 1 / (nB - 1) - 1 / (N - 2)) / 3); return { K, p: 1 - S.pchisq(K, 1) }; })();
      const lines = [];
      if (type !== 'paired') lines.push(`bartlett.test(${c.m.replace(/\W/g, '')} ~ group, data = dat)`, '##  Bartlett test of homogeneity of variances', `## Bartlett's K-squared = ${S.sig(bt.K, 4)}, df = 1, p-value = ${S.rp(bt.p)}`, '');
      lines.push(code, '##', `## \t${title.trim()}`, '##', `## data:  ${type === 'paired' ? `dat$${gA} and dat$${gB}` : `${c.m.replace(/\W/g, '')} by group`}`, `## t = ${S.sig(t, 5)}, df = ${blankDf ? 'A' : S.sig(df, 4)}, p-value = ${S.rp(p)}`,
        `## alternative hypothesis: true ${type === 'paired' ? 'mean difference' : `difference in means between group ${gA} and group ${gB}`} is not equal to 0`, '## 95 percent confidence interval:', `##  ${S.sig(lo, 6)}  ${S.sig(hi, 6)}`, '## sample estimates:',
        type === 'paired' ? `## mean difference \n## ${S.pad(S.sig(md, 6), 15)} ` : `## mean in group ${gA} mean in group ${gB} \n## ${S.pad(S.sig(mA, 6), 14 + gA.length)} ${S.pad(S.sig(mB, 6), 14 + gB.length)} `);
      const which = { welch: 1, pooled: 0, paired: 2 }[type], sig = p < 0.05, inc0 = lo < 0 && hi > 0;
      const parts = [C('Which t-test was run?', ['Two-sample t-test with equal (pooled) variances', 'Welch two-sample t-test (unequal variances)', 'Paired t-test'], which, { keep: true, hints: ['R runs Welch by default. var.equal = TRUE → pooled. paired = TRUE → paired.'], sol: `The code ${type === 'welch' ? 'has no var.equal, so R uses Welch' : type === 'pooled' ? 'says var.equal = TRUE → pooled' : 'says paired = TRUE'}.` })];
      if (type !== 'paired') parts.push(YN(`Was that the right choice of test, based on Bartlett's test (p = ${S.rp(bt.p)})?`, (bt.p > 0.05) === (type === 'pooled'), { sol: `Bartlett p ${bt.p > 0.05 ? '&gt; 0.05 → equal variances → pooled test is right' : '&lt; 0.05 → unequal variances → Welch is right'}. This test ${(bt.p > 0.05) === (type === 'pooled') ? 'matches' : 'does not match'}.` }));
      if (blankDf) parts.push(NP('What is A (the degrees of freedom)?', df, 0, { tol: 0, hints: [type === 'paired' ? 'Paired: df = number of pairs − 1.' : 'Pooled: df = n₁ + n₂ − 2. Count the observations from the data size.'], sol: `${type === 'paired' ? `${nA} − 1` : `${nA} + ${nB} − 2`} = ${b(df)}` }));
      parts.push(
        NP('What is the t table value you would compare t with (two-tailed, α = 0.05)?', S.tTab(df, 0.05, 2).v, 3, { tol: 0.002, alts: S.tTab(df, 0.05, 2).alts.concat(S.tTab(Math.round(df), 0.05, 2).v), sol: `df = ${Math.floor(df)} → ${b(S.tTab(df, 0.05, 2).v)}` }),
        YN('Is the difference significant?', sig, { sol: `p-value = ${S.rp(p)} ${sig ? '&lt;' : '&gt;'} 0.05` }),
        YN('Does the 95% confidence interval include 0?', inc0, { sol: `CI = ${S.sig(lo, 6)} to ${S.sig(hi, 6)}. ${inc0 ? 'Contains 0 → no significant difference.' : 'Does not contain 0 → significant difference (matches p &lt; 0.05).'}` }),
        NP(type === 'paired' ? 'What is the mean difference? (0.00)' : `What is the difference in means (${gA} − ${gB})? (0.00)`, md, 2, { anySign: false, tol: 0.01, abs: 0.01, sol: `${b(f(md, 2))}` }));
      return { scenario: `${c.what[0].toUpperCase() + c.what.slice(1)}: ${c.m} (${c.u}) was compared between ${c.a} and ${c.b}${type === 'paired' ? ' (both measured on the same individuals)' : ''}. Use the R output to answer the questions.`, rout: pre(lines), parts };
    }
  };

  Q.r_chi = {
    name: 'R output: chi-square', group: 'R output', formula: 'cont', tables: ['chi'],
    make() { const c = pick(CONT), o = c.rows.map(() => c.cols.map(() => ri(10, 70))); if (Math.random() < .6) o[0][0] += ri(20, 50); return { c, o }; },
    build(st) {
      const { c, o } = st, R = o.map(row => sum(row)), Cc = c.cols.map((_, j) => sum(o.map(row => row[j]))), G = sum(R), E = o.map((row, i) => row.map((_, j) => R[i] * Cc[j] / G));
      const chi = sum(o.flatMap((row, i) => row.map((x, j) => (x - E[i][j]) ** 2 / E[i][j]))), df = (o.length - 1) * (c.cols.length - 1), p = 1 - S.pchisq(chi, df), tab = S.chiTab(df);
      const w = Math.max(...c.rows.map(x => x.length)) + 1, cw = c.cols.map(x => Math.max(x.length, 9) + 1), nm = s => s.replace(/\s/g, '');
      const mat = rows => rows.map((row, i) => `## ${S.pad(nm(c.rows[i]), w, 1)}${row.map((v, j) => S.pad(v, cw[j])).join('')}`);
      const lines = [`chi.data <- matrix(c(${o.flat().join(', ')}), ${o.length}, ${c.cols.length},`, `           byrow = TRUE, dimnames = list(c(${c.rows.map(x => `"${nm(x)}"`).join(', ')}),`, `                                     c(${c.cols.map(x => `"${nm(x)}"`).join(', ')})))`, 'chi.data',
        `## ${' '.repeat(w)}${c.cols.map((x, j) => S.pad(nm(x), cw[j])).join('')}`, ...mat(o), '', 'my.chi <- chisq.test(chi.data, correct = FALSE)', 'my.chi', '##', "## \tPearson's Chi-squared test", '##', '## data:  chi.data', `## X-squared = A, df = B, p-value = ${S.rp(p)}`, '', 'my.chi$expected',
        `## ${' '.repeat(w)}${c.cols.map((x, j) => S.pad(nm(x), cw[j])).join('')}`, ...mat(E.map((row, i) => row.map((v, j) => (i === 0 && j === 0) ? 'C' : f(v, 5))))];
      const sig = p < 0.05;
      return {
        scenario: `${c.ctx} The analysis was run in R (Yates correction turned off with <code>correct = FALSE</code> so it matches hand calculations).`, rout: pre(lines),
        parts: [
          NP('What is C (the expected count in the top-left cell)? (0.00)', E[0][0], 2, { hints: ['Expected = row total × column total ÷ grand total.'], sol: `(${R[0]} × ${Cc[0]}) ÷ ${G} = ${b(f(E[0][0], 2))}` }),
          NP('What is B (df)?', df, 0, { tol: 0, sol: `(${o.length} − 1)(${c.cols.length} − 1) = ${b(df)}` }),
          NP('What is A (X-squared)? (0.00)', chi, 2, { tol: 0.01, hints: ['Σ (O − E)² ÷ E over every cell. Use the expected table R printed.'], sol: o.flatMap((row, i) => row.map((x, j) => `(${x} − ${f(E[i][j], 2)})²/${f(E[i][j], 2)}`)).join(' + ') + ` = ${b(f(chi, 2))}` }),
          NP('What is the χ² table value? ', tab, 3, { tol: 0.002, sol: `df = ${df}, 0.05 → ${b(tab)}` }),
          YN(`Are ${c.a} and ${c.b} associated (reject independence)?`, sig, { sol: `p = ${S.rp(p)} ${sig ? '&lt;' : '&gt;'} 0.05` }),
          YN('If you used chisq.test(chi.data) with the default settings on a 2×2 table, would R apply the Yates continuity correction?', true, { sol: 'Yes — for 2×2 tables the default is correct = TRUE, so the X-squared will be a bit smaller than your hand calculation.' })]
      };
    }
  };

  Q.r_aov2 = {
    name: 'R output: two-way ANOVA', group: 'R output', formula: 'anova2', tables: ['f'],
    make() { const c = pick(AN2), a = c.al.length, bb = c.bl.length, n = ri(3, 6), dfw = a * bb * (n - 1), msw = rf(2, 30, 2);
      const mk = df => { const fc = S.fTab(df, dfw).v; return (Math.random() < 0.55 ? fc * rf(1.4, 6, 2) : fc * rf(0.1, 0.8, 2)) * msw * df; };
      return { c, n, ss: [mk(a - 1), mk(bb - 1), mk((a - 1) * (bb - 1)), msw * dfw] }; },
    build(st) {
      const { c, n, ss: SSv } = st, a = c.al.length, bb = c.bl.length, dfs = [a - 1, bb - 1, (a - 1) * (bb - 1), a * bb * (n - 1)], MS = SSv.map((s, i) => s / dfs[i]), F = MS.slice(0, 3).map(m => m / MS[3]), p = F.map((x, i) => 1 - S.pf(x, dfs[i], dfs[3]));
      const A = c.A.replace(/\s/g, ''), B = c.B.replace(/\s/g, ''), labs = [A, B, `${A}:${B}`, 'Residuals'], w = Math.max(...labs.map(x => x.length)) + 1, sig = x => S.sig(x, 4);
      const lines = [`model <- aov(y ~ ${A} * ${B}, data = dat)`, 'summary(model)', `## ${' '.repeat(w)} Df Sum Sq Mean Sq F value   Pr(>F)`,
        `## ${S.pad(labs[0], w, 1)}${S.pad(dfs[0], 3)} ${S.pad(sig(SSv[0]), 6)} ${S.pad('A', 7)} ${S.pad('B', 7)} ${S.rp(p[0])} ${S.stars(p[0])}`,
        `## ${S.pad(labs[1], w, 1)}${S.pad(dfs[1], 3)} ${S.pad(sig(SSv[1]), 6)} ${S.pad(sig(MS[1]), 7)} ${S.pad(sig(F[1]), 7)} ${S.rp(p[1])} ${S.stars(p[1])}`,
        `## ${S.pad(labs[2], w, 1)}${S.pad('C', 3)} ${S.pad(sig(SSv[2]), 6)} ${S.pad(sig(MS[2]), 7)} ${S.pad(sig(F[2]), 7)} ${S.rp(p[2])} ${S.stars(p[2])}`,
        `## ${S.pad(labs[3], w, 1)}${S.pad('D', 3)} ${S.pad(sig(SSv[3]), 6)} ${S.pad(sig(MS[3]), 7)}`, '## ---', "## Signif. codes:  0 '***' 0.001 '**' 0.01 '*' 0.05 '.' 0.1 ' ' 1"];
      const N = a * bb * n;
      return {
        scenario: `A two-way ANOVA tested the effects of ${c.A.toLowerCase()} (${c.al.join(', ')}) and ${c.B.toLowerCase()} (${c.bl.join(', ')}) on ${c.y}, with ${b(n)} replicates per combination. Fill in the lettered blanks and interpret.`, rout: pre(lines),
        parts: [
          NP('What is A (Mean Sq for ' + c.A + ')? (0.00)', MS[0], 2, { tol: 0.01, hints: ['Mean Sq = Sum Sq ÷ Df'], sol: `${sig(SSv[0])} ÷ ${dfs[0]} = ${b(f(MS[0], 2))}` }),
          NP('What is B (F value for ' + c.A + ')? (0.00)', F[0], 2, { tol: 0.01, hints: ['F = Mean Sq ÷ Residual Mean Sq'], sol: `${f(MS[0], 2)} ÷ ${sig(MS[3])} = ${b(f(F[0], 2))}` }),
          NP('What is C (df for the interaction)?', dfs[2], 0, { tol: 0, sol: `${dfs[0]} × ${dfs[1]} = ${b(dfs[2])}` }),
          NP('What is D (residual df)?', dfs[3], 0, { tol: 0, hints: ['a × b × (n − 1)'], sol: `${a} × ${bb} × ${n - 1} = ${b(dfs[3])}` }),
          NP('What is the total sample size?', N, 0, { tol: 0, sol: `${a} × ${bb} × ${n} = ${b(N)}` }),
          ...[0, 1, 2].map(i => YN(`Is the ${i === 2 ? 'interaction' : (i ? c.B : c.A).toLowerCase() + ' main effect'} significant?`, p[i] < 0.05, { sol: `Pr(&gt;F) = ${S.rp(p[i])}` })),
          C('If the interaction is significant, what should you be careful about?', ['Interpreting the main effects on their own, because the effect of one factor depends on the other', 'Nothing — main effects are always fine to interpret', 'The residuals are not normal', 'The sample size is too small'], 0, { sol: 'A significant interaction means main effects can be misleading on their own: look at an interaction plot.' })]
      };
    }
  };

  Q.r_kw = {
    name: 'R output: Kruskal-Wallis', group: 'R output', formula: 'kw', tables: ['chi'],
    make() { const k = ri(3, 5), H = rf(2, 16, 4), c = pick(KW_CTX); return { k, H, c }; },
    build(st) {
      const { k, H, c } = st, df = k - 1, p = 1 - S.pchisq(H, df), tab = S.chiTab(df);
      const lines = [`shapiro.test(residuals(aov(score ~ group, data = dat)))`, `## W = 0.88412, p-value = ${S.sig(rf(0.001, 0.03, 4), 3)}`, '', 'kruskal.test(score ~ group, data = dat)', '##', '## \tKruskal-Wallis rank sum test', '##', '## data:  score by group', `## Kruskal-Wallis chi-squared = ${H}, df = A, p-value = ${S.rp(p)}`];
      return { scenario: `Researchers compared ${c.f} among ${b(k)} groups.`, rout: pre(lines),
        parts: [
          C('Why was a Kruskal-Wallis test used instead of a one-way ANOVA?', ['The residuals were not normal (Shapiro-Wilk p &lt; 0.05)', 'There were only two groups', 'The variances were equal', 'The data were counts in categories'], 0, { sol: 'Kruskal-Wallis is the non-parametric (rank-based) version of one-way ANOVA, used when normality fails.' }),
          NP('What is A (df)?', df, 0, { tol: 0, sol: `k − 1 = ${b(df)}` }),
          NP('What table value is H compared with?', tab, 3, { tol: 0.002, hints: ['H follows a chi-square distribution with k − 1 df.'], sol: `χ² table, df = ${df} → ${b(tab)}` }),
          YN('Is there a significant difference among groups?', H > tab, { sol: `H = ${H} ${H > tab ? '&gt;' : '&lt;'} ${tab} (p = ${S.rp(p)})` }),
          C('Which R package/function from lecture runs the follow-up (a posteriori) test?', ['kruskalmc() in pgirmess', 'TukeyHSD()', 'bartlett.test()', 'pairwise.t.test()'], 0, { sol: 'kruskalmc(Move ~ Temp, data) from the pgirmess package.' })] };
    }
  };

  /* ===================================================== ALLOMETRY & ISOMETRY */
  const ALLO = [
    { beta: 3, sp: 'brook trout', x: 'fork length', xu: 'cm', y: 'body weight', yu: 'g', xv: 'length', yv: 'weight', L: [8, 40], a: 0.0105, sx: 'L', sy: 'W',
      pos: 'get heavier for their length (stouter) as they grow', neg: 'get lighter for their length (slimmer) as they grow', iso: 'keep the same body shape as they grow' },
    { beta: 3, sp: 'green frogs', x: 'snout-vent length', xu: 'mm', y: 'body mass', yu: 'g', xv: 'svl', yv: 'mass', L: [30, 95], a: 0.00006, sx: 'L', sy: 'W',
      pos: 'get heavier for their length (bulkier) as they grow', neg: 'get relatively slimmer as they grow', iso: 'keep the same body shape as they grow' },
    { beta: 3, sp: 'American lobsters', x: 'carapace length', xu: 'mm', y: 'body weight', yu: 'g', xv: 'carapace', yv: 'weight', L: [50, 120], a: 0.0009, sx: 'L', sy: 'W',
      pos: 'get heavier for their length as they grow', neg: 'get relatively lighter for their length as they grow', iso: 'keep the same body shape as they grow' },
    { beta: 1, sp: 'green crabs', x: 'carapace width', xu: 'mm', y: 'claw length', yu: 'mm', xv: 'width', yv: 'claw', L: [20, 80], a: 0.45, sx: 'CW', sy: 'CL',
      pos: 'have relatively bigger claws as they get bigger (claws grow faster than the body)', neg: 'have relatively smaller claws as they get bigger', iso: 'keep claws in the same proportion to body size' },
    { beta: 1, sp: 'red-backed salamanders', x: 'snout-vent length', xu: 'mm', y: 'tail length', yu: 'mm', xv: 'svl', yv: 'tail', L: [18, 50], a: 0.9, sx: 'SVL', sy: 'TL',
      pos: 'have relatively longer tails as they grow', neg: 'have relatively shorter tails as they grow', iso: 'keep the tail in the same proportion to body length' },
    { beta: 2, sp: 'dragonflies', x: 'wing length', xu: 'mm', y: 'wing surface area', yu: 'mm²', xv: 'wing_len', yv: 'wing_area', L: [20, 55], a: 0.28, sx: 'L', sy: 'SA',
      pos: 'have relatively larger wing area as wings get longer (area grows faster than length²)', neg: 'have relatively smaller wing area as wings get longer (narrower wings)', iso: 'keep the same wing shape as wings get longer' },
    { beta: 2, plant: true, sp: 'sugar maple leaves', x: 'leaf length', xu: 'cm', y: 'leaf surface area', yu: 'cm²', xv: 'leaf_len', yv: 'leaf_area', L: [4, 18], a: 0.75, sx: 'L', sy: 'SA',
      pos: 'gain relatively more area as they get longer (wider leaves)', neg: 'gain relatively less area as they get longer (narrower leaves)', iso: 'keep the same leaf shape as they get longer' }];
  const ALLO_TYPES = b0 => [`Isometric (b = ${b0}: shape stays the same)`, `Positive allometry (b > ${b0})`, `Negative allometry (b < ${b0})`];
  const alloData = (c, n, bTrue) => { const xs = S.distinct(n, c.L[0], c.L[1], c.L[1] > 30 ? 0 : 1).sort((p, q) => p - q), mid = (c.L[0] + c.L[1]) / 2, aEff = c.a * mid ** (c.beta - bTrue), sd = rf(0.05, 0.16, 3);
    return { L: xs, W: xs.map(l => { const v = aEff * l ** bTrue * Math.exp(rnorm(0, sd)); return r(v, v < 10 ? 3 : v < 100 ? 2 : 1); }) }; };
  const alloTrue = c => { const roll = Math.random(), d = c.beta === 3 ? rf(0.2, 0.6, 2) : c.beta === 2 ? rf(0.15, 0.45, 2) : rf(0.1, 0.3, 2);
    return roll < 0.34 ? c.beta + rf(-0.03, 0.03, 3) : roll < 0.67 ? c.beta + d : c.beta - d; };
  // shared parts: test the slope against beta
  const alloTest = (c, bb, se, df, tag) => {
    const b0 = c.beta, t = (bb - b0) / se, T = S.tTab(df, 0.05, 2), sig = Math.abs(t) > T.v, kind = !sig ? 0 : t > 0 ? 1 : 2, who = tag ? ` for ${tag}` : '';
    return { t, sig, kind, parts: [
      NP(`What is t<sub>calc</sub>${who} for testing whether the slope equals ${b0}? (0.000)`, t, 3, { tol: 0.015, abs: 0.02, hints: [`t<sub>calc</sub> = (slope (b) − hypothesised slope (β)) ÷ standard error of the slope (SE<sub>b</sub>)`, `Here β = ${b0}. It is NOT tested against 0.`], sol: `t = (${f(bb, 4)} − ${b0}) ÷ ${f(se, 4)} = ${b(f(t, 3))}` }),
      NP(`What are the degrees of freedom${who}?`, df, 0, { tol: 0, hints: ['Regression slope: df = n − 2.'], sol: `df = n − 2 = ${b(df)}` }),
      NP(`What is the t table value${who} (two-tailed, α = 0.05)?`, T.v, 3, { tol: 0.002, alts: T.alts, hints: ['"Is the slope different from β" has no direction → two-tails 0.05 column.'], sol: `df = ${df} → ${b(T.v)}` }),
      C(`Is the slope${who} significantly different from ${b0}?`, ['Yes: reject H₀ (b = β)', 'No: fail to reject H₀ (b = β)'], sig ? 0 : 1, { keep: true, sol: `|t<sub>calc</sub>| = ${f(Math.abs(t), 3)} ${sig ? '&gt;' : '&lt;'} ${T.v} → ${b(sig ? 'reject: the slope differs from ' + b0 : 'fail to reject: the slope is not different from ' + b0)}` }),
      C(`So the relationship${who} is:`, ALLO_TYPES(b0), kind, { keep: true, hints: ['Not significant → isometric. Significant and b bigger than β → positive allometry. Significant and b smaller → negative allometry.'], sol: `${sig ? `Significant and b ${bb > b0 ? '&gt;' : '&lt;'} ${b0}` : 'Not significantly different'} → ${b(ALLO_TYPES(b0)[kind].split(' (')[0])}` })] };
  };
  const meaning = (c, kind, tag) => C(`What does this mean biologically${tag ? ` for ${tag}` : ''}?`, [`The ${c.sp} ${[c.iso, c.pos, c.neg][kind]}`, `The ${c.sp} ${[c.iso, c.pos, c.neg][(kind + 1) % 3]}`, `The ${c.sp} ${[c.iso, c.pos, c.neg][(kind + 2) % 3]}`, `${c.y[0].toUpperCase() + c.y.slice(1)} does not depend on ${c.x}`], 0, { sol: `${ALLO_TYPES(c.beta)[kind].split(' (')[0]} → the ${c.sp} ${[c.iso, c.pos, c.neg][kind]}.` });
  const betaPart = c => C(`What slope (β) would show isometry for ${c.y} vs ${c.x}?`, ['1', '2', '3', '0'], [1, 2, 3].indexOf(c.beta), { keep: true, hints: ['Compare the dimensions: length vs length = 1, area (length²) vs length = 2, weight/volume (length³) vs length = 3.'], sol: `${c.y} is ${{ 1: 'a length (1 dimension)', 2: 'an area (length², 2 dimensions)', 3: 'a weight, which scales with volume (length³)' }[c.beta]} → β = ${b(c.beta)}` });
  const fem = (c, mb) => { const fb = Math.random() < 0.5 ? mb + rf(-0.04, 0.04, 3) : alloTrue(c), n = ri(12, 30); return { fb: r(fb + rnorm(0, 0.03), 4), fse: rf(0.04, 0.14, 4), fn: n, fint: r(Math.log10(c.a) + rf(-0.12, 0.12, 3), 4) }; };
  const compare = (c, mk, fk, mInt, fInt) => {
    const same = mk === fk, parts = [C('Do males and females show the same type of growth?', ['Yes', 'No'], same ? 0 : 1, { keep: true, sol: `Males: ${ALLO_TYPES(c.beta)[mk].split(' (')[0]}. Females: ${ALLO_TYPES(c.beta)[fk].split(' (')[0]}. → ${b(same ? 'same' : 'different')}` })];
    if (mk === 0 && fk === 0) parts.push(C(`Both sexes are isometric, but the ${mInt > fInt ? 'males' : 'females'} have the higher intercept. What does that mean?`, [`At the same ${c.x}, ${mInt > fInt ? 'males' : 'females'} have a larger ${c.y}`, `${mInt > fInt ? 'Males' : 'Females'} grow faster in ${c.x}`, 'Their shapes change differently as they grow', 'Nothing: intercepts are never compared'], 0, { sol: 'Same slope = same shape change with growth. A higher intercept means a bigger y at any given x (like the marsupial vs placental mammal example in lecture).' }));
    return parts;
  };

  Q.allo = {
    name: 'Allometry & isometry', group: 'Allometry', formula: 'allo', tables: ['t', 'f'],
    modes: [['mix', 'Mixed'], ['hand', 'By hand'], ['r', 'R output']],
    make(mode = 'mix') {
      const c = pick(ALLO), style = mode === 'r' ? 'r' : mode === 'hand' ? pick(['sums', 'sums', 'raw', 'quick']) : pick(['sums', 'sums', 'raw', 'quick', 'r', 'r']);
      const bTrue = alloTrue(c), cmp = !c.plant && Math.random() < 0.35;
      if (style === 'quick') { const n = ri(10, 30), se = rf(0.04, 0.16, 4); return { c, style, n, b: r(bTrue + rnorm(0, se * 0.4), 4), se, int: r(Math.log10(c.a), 4), cmp, F: cmp ? fem(c, bTrue) : null }; }
      const n = style === 'raw' ? ri(5, 6) : style === 'sums' ? ri(8, 18) : ri(15, 35);
      return { c, style, d: alloData(c, n, bTrue), cmp: style !== 'raw' && cmp, F: cmp ? fem(c, bTrue) : null, x0: r(rf(c.L[0], c.L[1], 0), 0) };
    },
    build(st) {
      const { c, style } = st, who = st.cmp ? 'males' : '', sexIntro = st.cmp ? ` Data are for <b>males</b>; results for females are given for comparison.` : '';
      let scenario, parts = [], tables, rout, mb, mse, mdf, mInt;
      if (style === 'quick') {
        mb = st.b; mse = st.se; mdf = st.n - 2; mInt = st.int;
        scenario = `Researchers regressed log10(${c.y}) on log10(${c.x}) for ${b(st.n)} ${c.sp}${st.cmp ? ' (males)' : ''}. The slope (b) was ${b(f(mb, 4))} with a standard error (SE<sub>b</sub>) of ${b(f(mse, 4))}. α = 0.05.`;
        parts.push(betaPart(c));
        const T = alloTest(c, mb, mse, mdf, who); parts.push(...T.parts, meaning(c, T.kind, who));
        const tt = S.tTab(mdf, 0.05, 2).v, lo = mb - tt * mse, hi = mb + tt * mse;
        parts.push(NP(`What is the upper 95% confidence limit of the slope? (0.000)`, hi, 3, { tol: 0.002, hints: ['CI of slope = b ± t<sub>tab</sub> × SE<sub>b</sub>'], sol: `${f(mb, 4)} + ${tt} × ${f(mse, 4)} = ${b(f(hi, 3))} (lower limit ${f(lo, 3)})` }),
          YN(`Does the 95% CI of the slope include ${c.beta}?`, lo <= c.beta && hi >= c.beta, { sol: `CI = ${f(lo, 3)} to ${f(hi, 3)}. ${lo <= c.beta && hi >= c.beta ? 'Includes β → isometric' : 'Excludes β → allometric'}; this always agrees with the t-test.` }));
        st._mk = T.kind;
      } else if (style === 'sums' || style === 'raw') {
        const lx = st.d.L.map(Math.log10), ly = st.d.W.map(Math.log10), n = lx.length;
        const LX = lx.map(v => r(v, 4)), LY = ly.map(v => r(v, 4));
        const mx = r(mean(LX), 5), my = r(mean(LY), 5), SSx = r(ss(LX), 5), SSy = r(ss(LY), 5), SP = r(sum(LX.map((v, i) => (v - mean(LX)) * (LY[i] - mean(LY)))), 5);
        const bb = SP / SSx, lint = my - bb * mx, aa = 10 ** lint, SSr = SP * SP / SSx, SSe = SSy - SSr, df = n - 2, MSe = SSe / df, se = Math.sqrt(MSe / SSx);
        mb = bb; mse = se; mdf = df; mInt = lint;
        const sumT = { head: ['Summary of the log10 values', 'Value'], rows: [['n', n], [`Mean of log10(${c.sx}) (x̄)`, f(mx, 5)], [`Mean of log10(${c.sy}) (ȳ)`, f(my, 5)], ['Sums of squares of x (SS<sub>x</sub>)', f(SSx, 5)], ['Sums of squares of y (SS<sub>y</sub>)', f(SSy, 5)], ['Sum of products (SP)', f(SP, 5)]] };
        if (style === 'raw') {
          tables = [{ head: ['#', `${c.x} (${c.xu})`, `${c.y} (${c.yu})`, `log10(${c.sx})`, `log10(${c.sy})`], rows: st.d.L.map((l, i) => [i + 1, l, st.d.W[i], i === 0 ? 'X' : f(LX[i], 4), i === 0 ? 'Y' : f(LY[i], 4)]) }, sumT];
          parts.push(NP(`What is X, log10 of the first ${c.x} (${st.d.L[0]})? (0.0000)`, LX[0], 4, { tol: 0, abs: 0.00015, hints: ['Use the LOG button (base 10) on your calculator, not LN.'], sol: `log10(${st.d.L[0]}) = ${b(f(LX[0], 4))}` }),
            NP(`What is Y, log10 of the first ${c.y} (${st.d.W[0]})? (0.0000)`, LY[0], 4, { tol: 0, abs: 0.00015, sol: `log10(${st.d.W[0]}) = ${b(f(LY[0], 4))}` }));
        } else tables = [sumT];
        scenario = `${c.sp[0].toUpperCase() + c.sp.slice(1)} were measured to test whether ${c.y} (${c.sy}) scales isometrically with ${c.x} (${c.sx}). Both variables were log10-transformed and a linear regression of log10(${c.sy}) on log10(${c.sx}) was run${style === 'raw' ? ' on these ' + n + ' individuals' : ''}. Residuals are normal. α = 0.05.${sexIntro}`;
        parts.push(betaPart(c),
          NP('What is the slope (b)? (0.0000)', bb, 4, { tol: 0.004, hints: ['Slope (b) = sum of products (SP) ÷ sums of squares of x (SS<sub>x</sub>). Use the log values!'], sol: `b = ${f(SP, 5)} ÷ ${f(SSx, 5)} = ${b(f(bb, 4))}` }),
          NP('What is the intercept (log10 a)? (0.0000)', lint, 4, { tol: 0.01, abs: 0.002, hints: ['Intercept = ȳ − b × x̄ (means of the LOG values).'], sol: `${f(my, 5)} − ${f(bb, 4)} × ${f(mx, 5)} = ${b(f(lint, 4))}` }),
          NP(`What is a in ${c.sy} = a·${c.sx}<sup>b</sup>? (4 decimals)`, aa, 4, { tol: 0.02, abs: 0.00006, hints: ['Back-transform the intercept: a = 10<sup>intercept</sup>.'], sol: `a = 10<sup>${f(lint, 4)}</sup> = ${b(S.sig(aa, 4))}` }),
          NP('What is SS<sub>residual</sub>? (0.00000)', SSe, 5, { tol: 0.03, abs: 0.00003, hints: ['SS<sub>regression</sub> = SP² ÷ SS<sub>x</sub>, then SS<sub>residual</sub> = SS<sub>y</sub> − SS<sub>regression</sub>.'], sol: `SS<sub>reg</sub> = ${f(SP, 5)}² ÷ ${f(SSx, 5)} = ${f(SSr, 5)}; SS<sub>res</sub> = ${f(SSy, 5)} − ${f(SSr, 5)} = ${b(f(SSe, 5))}` }),
          NP('What is the residual mean square (MSE = s²)? (0.000000)', MSe, 6, { tol: 0.03, abs: 0.000003, hints: ['MSE = SS<sub>residual</sub> ÷ (n − 2)'], sol: `${f(SSe, 5)} ÷ ${df} = ${b(f(MSe, 6))}` }),
          NP('What is the standard error of the slope (SE<sub>b</sub>)? (0.0000)', se, 4, { tol: 0.02, hints: ['SE<sub>b</sub> = √(MSE ÷ SS<sub>x</sub>)'], sol: `√(${f(MSe, 6)} ÷ ${f(SSx, 5)}) = ${b(f(se, 4))}` }));
        const T = alloTest(c, bb, se, df, who); parts.push(...T.parts, meaning(c, T.kind, who)); st._mk = T.kind;
        const x0 = st.x0, y0 = aa * x0 ** bb;
        parts.push(NP(`Use your equation to predict ${c.y} at ${c.x} = ${x0} ${c.xu}. (0.00)`, y0, 2, { tol: 0.02, hints: [`${c.sy} = a × ${c.sx}<sup>b</sup>`], sol: `${S.sig(aa, 4)} × ${x0}<sup>${f(bb, 4)}</sup> = ${b(f(y0, 2))} ${c.yu}` }));
      } else {
        const tx = st.d.L.map(Math.log10), ty = st.d.W.map(Math.log10), xn = `log_${c.xv}`, yn = `log_${c.yv}`;
        const o = lmOut(tx, ty, xn, yn, 'data', true), s = o.st, Ft = S.fTab(1, o.dfe), seB = r(Math.sqrt(o.MSe / s.SSx), 4), bP = r(s.b, 4), iP = r(s.a, 4);
        mb = bP; mse = seB; mdf = o.dfe; mInt = iP;
        const head = [`data <- data.frame(${c.xv}, ${c.yv})${st.cmp ? '   # males only' : ''}`, `# log10 transform both variables`, `${yn} <- log10(${c.yv})`, `${xn} <- log10(${c.xv})`];
        rout = [...head, ...o.lines.map(l => l.replace(', data = data', '')), '', 'shapiro.test(resid(model))', '##  Shapiro-Wilk normality test', '## data:  resid(model)', `## W = ${rf(0.94, 0.99, 4)}, p-value = ${rf(0.15, 0.95, 4)}`].join('\n');
        scenario = `Researchers studied how ${c.y} (${c.yu}) of ${c.sp} scales with ${c.x} (${c.xu}). Examine the following output.${sexIntro}`;
        const a = 10 ** iP, x0 = st.x0, y0 = a * x0 ** bP;
        parts.push(
          C('What type of relationship/model is this?', [`Power function: ${c.sy} = a·${c.sx}<sup>b</sup> (allometry)`, `Exponential: ${c.sy} = a·e<sup>b·${c.sx}</sup>`, `Linear: ${c.sy} = a + b·${c.sx}`], 0, { sol: 'Both variables are log10-transformed → power function. The slope is the allometric coefficient b.' }),
          NP('What is the sample size?', o.n, 0, { tol: 0, hints: ['n = residual df + 2.'], sol: `${o.dfe} + 2 = ${b(o.n)}` }),
          NP('What is the F<sub>table</sub> value for the ANOVA? (0.00)', Ft.v, 2, { tol: 0.004, alts: Ft.alts, sol: `df1 = 1, df2 = ${o.dfe} → ${b(Ft.v)}` }),
          NP('How much variance is explained (r²)? Give a proportion or %. (0.000)', o.R2, 3, { pct: true, tol: 0.005, hints: [`r² = SS<sub>${xn}</sub> ÷ (SS<sub>${xn}</sub> + SS<sub>Residuals</sub>)`], sol: `${S.sig(s.SSr, 4)} ÷ (${S.sig(s.SSr, 4)} + ${S.sig(s.SSe, 4)}) = ${b(f(o.R2, 3))}` }),
          NP(`What is a in ${c.sy} = a·${c.sx}<sup>b</sup>? (4 decimals)`, a, 4, { tol: 0.01, abs: 0.00006, hints: ['a = 10<sup>intercept</sup> (log10 was used, not ln).'], sol: `10<sup>${f(iP, 4)}</sup> = ${b(S.sig(a, 4))} → ${c.sy} = ${S.sig(a, 4)}·${c.sx}<sup>${f(bP, 4)}</sup>` }),
          betaPart(c),
          C(`The Pr(>|t|) for ${xn} tests whether the slope equals:`, ['0', String(c.beta), '1', 'The intercept'], 0, { keep: true, sol: `R always tests against 0. To test isometry you calculate your own t against β = ${c.beta}, using the Estimate and Std. Error.` }));
        const T = alloTest(c, bP, seB, o.dfe, who); parts.push(...T.parts, meaning(c, T.kind, who)); st._mk = T.kind;
        parts.push(NP(`Predict ${c.y} at ${c.x} = ${x0} ${c.xu}. (0.00)`, y0, 2, { tol: 0.02, sol: `${S.sig(a, 4)} × ${x0}<sup>${f(bP, 4)}</sup> = ${b(f(y0, 2))}` }));
      }
      if (st.cmp && st.F) {
        const F = st.F, fdf = F.fn - 2;
        if (style === 'r') rout += ['', '', 'females <- subset(dat, sex == "F")', `model_f <- lm(log10(${c.yv}) ~ log10(${c.xv}), data = females)`, 'summary(model_f)$coefficients', '##                    Estimate Std. Error t value Pr(>|t|)',
          `## ${S.pad('(Intercept)', 17, 1)} ${S.pad(f(F.fint, 4), 8)} ${S.pad(f(F.fse * 1.4, 4), 10)} ${S.pad(f(F.fint / (F.fse * 1.4), 2), 7)} ${S.rp(2 * (1 - S.pt(Math.abs(F.fint / (F.fse * 1.4)), fdf)), 1)}`,
          `## ${S.pad(`log10(${c.xv})`, 17, 1)} ${S.pad(f(F.fb, 4), 8)} ${S.pad(f(F.fse, 4), 10)} ${S.pad(f(F.fb / F.fse, 2), 7)} ${S.rp(2 * (1 - S.pt(F.fb / F.fse, fdf)), 1)}`, `## (females: n = ${F.fn})`].join('\n');
        else scenario += ` <br><b>Females</b> (n = ${F.fn}): slope = ${f(F.fb, 4)}, SE<sub>b</sub> = ${f(F.fse, 4)}, intercept = ${f(F.fint, 4)}.`;
        const T2 = alloTest(c, F.fb, F.fse, fdf, 'females');
        parts.push(T2.parts[0], T2.parts[2], T2.parts[4], ...compare(c, st._mk, T2.kind, mInt, F.fint));
      }
      return { scenario, tables, rout, parts };
    }
  };

  /* ===================================================== SKILLS */
  const ALL_TESTS = ['One-sample t-test', 'Two-sample t-test (equal variances)', 'Welch t-test (unequal variances)', 'Paired t-test', 'Mann-Whitney U test', 'Chi-square goodness of fit', 'Chi-square test of independence', 'One-way ANOVA', 'Kruskal-Wallis test', 'Two-way ANOVA', 'Linear regression', 'Correlation', 'Log-transform, then linear regression'];
  const WHICH = [
    ['Body mass of 10 male and 10 female voles is compared. Shapiro-Wilk p &gt; 0.05 for both; Bartlett p = 0.42.', 1, 'Two independent groups, normal, equal variances.'],
    ['Wing length of 12 urban and 15 rural sparrows. Shapiro p &gt; 0.05; Bartlett p = 0.003.', 2, 'Two groups, normal, but variances unequal → Welch.'],
    ['Resting heart rate of 12 volunteers before and after drinking coffee.', 3, 'Same individuals measured twice → paired.'],
    ['Counts of red, pink and white snapdragons compared with an expected 1:2:1 ratio.', 5, 'One categorical variable vs an expected ratio → goodness of fit.'],
    ['Numbers of infected and uninfected frogs in ponds, streams and lakes.', 6, 'Two categorical variables in a table → test of independence.'],
    ['Plant biomass under four fertilizer types. Residuals normal, Bartlett p = 0.31.', 7, 'More than two groups, assumptions met → one-way ANOVA.'],
    ['Plant biomass under four fertilizer types. Shapiro-Wilk on residuals p = 0.002, even after transforming.', 8, 'More than two groups, not normal → Kruskal-Wallis.'],
    ['Home range size of 8 males and 7 females. Both groups strongly skewed (Shapiro p &lt; 0.01) and transforms don\'t help.', 4, 'Two groups, not normal → Mann-Whitney U.'],
    ['Growth of Daphnia at three temperatures and two food levels (and whether the temperature effect depends on food).', 9, 'Two factors + interaction → two-way ANOVA.'],
    ['Predicting caterpillar growth (mg) from tannin concentration (%) in the diet.', 10, 'One variable predicts another → regression.'],
    ['Is there an association between wing length and tail length in tree swallows? Neither causes the other.', 11, 'Strength of association, no cause/prediction → correlation.'],
    ['The mean body temperature of 15 chickadees is compared with the published value of 41 °C.', 0, 'One sample vs a known value → one-sample t-test.'],
    ['Length of the left and right claws measured on the same 9 green crabs.', 3, 'Two measures on the same individual → paired.'],
    ['Sex ratio of 200 sea turtle hatchlings compared with an expected 1:1.', 5, 'Goodness of fit to 1:1.'],
    ['Mercury concentration in fish tissue falls quickly then levels off over time (curved decay).', 12, 'Exponential decay: ln(y) then lm → non-linear regression model.'],
    ['Seeds germinated (yes/no) for treated vs control seeds.', 6, '2×2 contingency table → test of independence.'],
    ['Reaction time of 8 students with a helmet turned on and off.', 3, 'Same students, two conditions → paired.'],
    ['Weight vs length of brook trout to test whether b = 3 (isometry).', 12, 'Power function: log10 both, regression, test the slope.'],
    ['Percent survival of amphibians in high, medium and low oxygen tanks. Bartlett p = 0.097, Shapiro p = 0.27.', 7, 'Three groups, assumptions met → one-way ANOVA.'],
    ['Body mass of voles for two sexes across three habitats.', 9, 'Two factors → two-way ANOVA.']];
  Q.which = {
    name: '"Which test?" drill', group: 'Skills', formula: 'which', tables: [],
    make() { return { items: shuffle(WHICH.map((_, i) => i)).slice(0, 5) }; },
    build(st) {
      return { scenario: 'For each study, pick the test you would use. Read the clues: how many groups? same individuals? categories or measurements? normal? equal variances?',
        parts: st.items.map(i => { const [q, a, why] = WHICH[i]; const opts = [ALL_TESTS[a], ...shuffle(ALL_TESTS.filter((_, j) => j !== a)).slice(0, 4)]; return C(q, opts, 0, { sol: why, hints: ['Same individuals twice → paired. Counts in categories → chi-square. 3+ groups → ANOVA family. Not normal → rank-based version.'] }); }) };
    }
  };

  Q.crit = {
    name: 'Critical values drill', group: 'Skills', formula: 'crit', tables: ['t', 'f', 'chi', 'mw', 'z'],
    make() { const tdf1 = pick([...Array(30).keys()].map(x => x + 1).concat([40, 60])), tdf2 = ri(3, 30), d1 = pick([1, 2, 3, 4, 5]), d2 = pick(S.FR.filter(x => x <= 60)), cdf = ri(1, 12), mn = ri(5, 10), mn2 = ri(4, mn);
      return { tdf1, tdf2, d1, d2, cdf, mn, mn2, kk: ri(3, 8) }; },
    build(st) {
      const { tdf1, tdf2, d1, d2, cdf, mn, mn2, kk } = st, t1 = S.tTab(tdf1, 0.05, 2).v, t2 = S.tTab(tdf2, 0.05, 1).v, F = S.fTab(d1, d2), ch = S.chiTab(cdf), mw = S.mwTab(mn, mn2), comps = kk * (kk - 1) / 2;
      return { scenario: 'Look each value up in the course tables (tap <b>Tables</b>). α = 0.05 unless stated.',
        parts: [
          NP(`t table: two-tailed, df = ${tdf1}`, t1, 3, { tol: 0.002, hints: ['Two-tailed α = 0.05 → the "two-tails 0.05" column (t.975).'], sol: b(t1) }),
          NP(`t table: one-tailed, df = ${tdf2}`, t2, 3, { tol: 0.002, hints: ['One-tailed α = 0.05 → "one-tail 0.05" column (t.95). Midterm 2 lost a mark using the two-tailed column here.'], sol: b(t2) }),
          NP(`F table: df between (df1) = ${d1}, df within (df2) = ${d2}`, F.v, 2, { tol: 0.004, alts: F.alts, hints: ['df1 runs across the top, df2 runs down the side.'], sol: b(F.v) }),
          NP(`χ² table: df = ${cdf}`, ch, 3, { tol: 0.002, hints: ['Use the 0.05 column.'], sol: b(ch) }),
          NP(`Mann-Whitney U table: n = ${mn}, n' = ${mn2} (two-tailed 0.05)`, mw, 0, { tol: 0, sol: b(mw) }),
          NP('Z value for a 95% two-tailed confidence interval', 1.96, 2, { tol: 0, abs: 0.005, sol: `${b('1.96')} (bottom "z" row of the t table, 95% column)` }),
          NP(`Bonferroni: you compare ${kk} means with all possible pairwise tests at α = 0.05. What α should each test use? (0.000)`, 0.05 / comps, 4, { tol: 0.02, abs: 0.0006, hints: ['Number of comparisons = k(k − 1)/2.', 'New α = 0.05 ÷ number of comparisons.'], sol: `${kk}(${kk - 1})/2 = ${comps} comparisons → 0.05 ÷ ${comps} = ${b(f(0.05 / comps, 4))}` })] };
    }
  };

  G.GEN = Q;
  G.GROUPS = ['Basics', 't-tests', 'Non-parametric', 'Chi-square', 'ANOVA', 'Regression', 'Allometry', 'R output', 'Skills'];
})(window);
