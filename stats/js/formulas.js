/* formulas.js — formula sheets per section. Every variable written in words with its symbol. */
(function (G) {
  'use strict';
  const fr = G.fr, sq = G.sq;
  const row = (name, f, note) => `<div class="fm"><div class="fm-n">${name}</div><div class="fm-f">${f}</div>${note ? `<div class="fm-x">${note}</div>` : ''}</div>`;
  const dec = (...l) => `<div class="fm-dec"><b>Decision</b><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  const F = {};
  F.desc = [
    row('Mean (x̄)', `x̄ = ${fr('Σx', 'n')}`),
    row('Sums of squares (SS)', 'SS = Σ(x − x̄)²'),
    row('Variance (s²)', `s² = ${fr('SS', 'n − 1')}`),
    row('Standard deviation (s)', `s = ${sq('s²')}`),
    row('Standard error of the mean (SE)', `SE = ${fr('s', sq('n'))}`),
    row('Degrees of freedom (df)', 'df = n − 1'),
    row('Coefficient of variation (CV)', `CV = ${fr('s', 'x̄')} × 100`, 'Uses the standard deviation, not the variance.'),
    row('95% confidence limits (CL)', 'CL = x̄ ± t<sub>tab</sub> × SE', 't<sub>tab</sub>: two-tails 0.05 column (t.975), row df = n − 1. UCL = add, LCL = subtract.')].join('');
  F.z = [
    row('z score (z)', `z = ${fr('value − population mean (μ)', 'population standard deviation (σ)')}`),
    row('Area to the LEFT (smaller than)', 'P(X &lt; value) = table value at z', 'The Z table gives the cumulative area from −∞ up to z.'),
    row('Area to the RIGHT (larger than)', 'P(X &gt; value) = 1 − table value'),
    row('Area BETWEEN two values', 'P = table(z<sub>upper</sub>) − table(z<sub>lower</sub>)'),
    row('Negative z', 'table(−z) = 1 − table(z)'),
    row('Percent', 'multiply the probability by 100')].join('');
  F.t1 = [
    row('Standard error (SE)', `SE = ${fr('standard deviation (s)', sq('n'))}`),
    row('t calculated (t<sub>calc</sub>)', `t = ${fr('sample mean (x̄) − hypothesised mean (μ)', 'SE')}`),
    row('Degrees of freedom (df)', 'df = n − 1'),
    dec('Two-tailed: use the two-tails 0.05 column; reject if |t<sub>calc</sub>| &gt; t<sub>tab</sub>.', 'One-tailed: use the one-tail 0.05 column; reject only if t<sub>calc</sub> is past t<sub>tab</sub> <b>in the predicted direction</b>.', 'The null (H₀) always holds the equals sign (=, ≤ or ≥).')].join('');
  F.t2 = [
    row('Sums of squares (SS)', 'SS = Σ(x − x̄)² = s² × (n − 1)'),
    row('Pooled variance (s²<sub>p</sub>)', `s²<sub>p</sub> = ${fr('SS₁ + SS₂', '(n₁ − 1) + (n₂ − 1)')}`),
    row('t calculated (t<sub>calc</sub>)', `t = ${fr('x̄₁ − x̄₂', sq(`${fr('s²<sub>p</sub>', 'n₁')} + ${fr('s²<sub>p</sub>', 'n₂')}`))}`),
    row('Degrees of freedom (df)', 'df = (n₁ − 1) + (n₂ − 1) = n₁ + n₂ − 2'),
    dec('Use when: two separate groups, normal (Shapiro-Wilk p &gt; 0.05), equal variances (Bartlett p &gt; 0.05).', 'Reject H₀ if |t<sub>calc</sub>| &gt; t<sub>tab</sub>. The critical value is the table number, not 0.05.')].join('');
  F.welch = [
    row('t calculated (t<sub>calc</sub>)', `t = ${fr('x̄₁ − x̄₂', sq(`${fr('s₁²', 'n₁')} + ${fr('s₂²', 'n₂')}`))}`),
    row("Welch degrees of freedom (df')", `df' = ${fr(`(${fr('s₁²', 'n₁')} + ${fr('s₂²', 'n₂')})²`, `${fr(`(s₁²/n₁)²`, 'n₁ − 1')} + ${fr(`(s₂²/n₂)²`, 'n₂ − 1')}`)}`, 'Always smaller than n₁ + n₂ − 2. Round down for the t table.'),
    dec('Use when: two separate groups, normal, but Bartlett p &lt; 0.05 (variances NOT equal).', "R's t.test() runs Welch by default; var.equal = TRUE gives the pooled test.")].join('');
  F.paired = [
    row('Difference (d)', 'd = condition B − condition A for each individual'),
    row('Mean difference (d̄)', `d̄ = ${fr('Σd', 'n')}`),
    row('Standard error of the mean difference (s<sub>d̄</sub>)', `s<sub>d̄</sub> = ${fr('standard deviation of the differences (s<sub>d</sub>)', sq('n'))}`),
    row('t calculated (t<sub>calc</sub>)', `t = ${fr('d̄', 's<sub>d̄</sub>')}`),
    row('Degrees of freedom (df)', 'df = number of pairs − 1'),
    dec('Same individuals measured twice → paired.', 'One-tailed ("improve", "increase", "lower"): one-tail 0.05 column, and d̄ must be in the predicted direction.', 'Null for one-tailed: no change OR change in the opposite direction.')].join('');
  F.mw = [
    row('Rank', 'Rank all values together. Lecture gives rank 1 to the largest. Ties get the average rank.'),
    row('U', `U = n₁n₂ + ${fr('n₁(n₁ + 1)', '2')} − R₁`, 'R₁ = sum of ranks of group 1, n₁ = its sample size.'),
    row("U'", "U' = n₁n₂ − U"),
    row('Check', `R₁ + R₂ = ${fr('N(N + 1)', '2')}`),
    dec("Compare the LARGER of U and U' (U<sub>s</sub>) with the table: n = larger sample, n' = smaller, 0.05 column.", 'Reject H₀ if U<sub>s</sub> ≥ table value.', 'Use when: two groups, data not normal.')].join('');
  F.kw = [
    row('Kruskal-Wallis statistic (H)', `H = ${fr('12', 'N(N + 1)')} × Σ ${fr('R<sub>i</sub>²', 'n<sub>i</sub>')} − 3(N + 1)`, 'R<sub>i</sub> = sum of ranks in group i, n<sub>i</sub> = group size, N = total. (Your slide prints N(N − 1); the standard formula and R use N(N + 1). Use whatever the exam gives you.)'),
    row('Degrees of freedom (df)', 'df = number of groups (k) − 1'),
    dec('Compare H with the chi-square table (0.05 column, df = k − 1). Reject if H &gt; table.', 'Use when: 3+ groups, residuals not normal. Follow-up test: kruskalmc() (pgirmess).')].join('');
  F.gof = [
    row('Expected count (E)', `E = total × ${fr('ratio part', 'sum of the ratio')}`, 'e.g. 2:2:1 with 250 → 250 × 2/5 = 100'),
    row('Chi-square (χ²)', `χ² = Σ ${fr('(observed (O) − expected (E))²', 'E')}`),
    row('Degrees of freedom (df)', 'df = number of categories − 1'),
    dec('H₀: the data FOLLOW the expected ratio.', 'Reject if χ²<sub>calc</sub> &gt; χ²<sub>table</sub> → does NOT follow the ratio.', 'Fail to reject → "Yes, it follows the ratio".')].join('');
  F.cont = [
    row('Expected count (E)', `E = ${fr('row total (R) × column total (C)', 'grand total (G)')}`),
    row('Chi-square (χ²)', `χ² = Σ ${fr('(O − E)²', 'E')}`, 'One term for every cell, then add them all.'),
    row('Degrees of freedom (df)', 'df = (rows − 1) × (columns − 1)', 'Do not count the totals. A 2 × 2 table has df = 1 (χ² table 3.841).'),
    dec('H₀: the two variables are independent (no association).', 'Reject if χ²<sub>calc</sub> &gt; χ²<sub>table</sub>.', 'R: chisq.test() uses the Yates correction on 2 × 2 tables unless correct = FALSE.')].join('');
  F.anova = [
    row('Sums of squares (SS)', 'SS<sub>total</sub> = SS<sub>between</sub> + SS<sub>within</sub>'),
    row('Degrees of freedom (df)', 'df<sub>between</sub> = k − 1 &nbsp; df<sub>within</sub> = N − k &nbsp; df<sub>total</sub> = N − 1', 'k = number of groups, n = per group, N = k × n'),
    row('Mean square (MS)', `MS = ${fr('SS', 'df')}`, 'Only for between and within rows.'),
    row('F ratio (F)', `F = ${fr('MS<sub>between</sub>', 'MS<sub>within</sub>')}`),
    row('Effect size (η² or R²)', `η² = ${fr('SS<sub>between</sub>', 'SS<sub>total</sub>')} × 100%`),
    row('Bonferroni', `α' = ${fr('α', 'number of comparisons')}`, 'all pairwise comparisons = k(k − 1)/2'),
    dec('F table: df1 (across the top) = df between; df2 (down the side) = df within.', 'Reject H₀ if F<sub>calc</sub> &gt; F<sub>table</sub> → at least one mean differs; use Tukey to find which.')].join('');
  F.anova2 = [
    row('Sums of squares (SS)', 'SS<sub>total</sub> = SS<sub>A</sub> + SS<sub>B</sub> + SS<sub>A×B</sub> + SS<sub>within</sub>'),
    row('Degrees of freedom (df)', 'df<sub>A</sub> = a − 1 &nbsp; df<sub>B</sub> = b − 1 &nbsp; df<sub>A×B</sub> = (a − 1)(b − 1)', 'a, b = number of levels of each factor'),
    row('', 'df<sub>within</sub> = a × b × (n − 1) &nbsp; df<sub>total</sub> = N − 1', 'n = replicates per cell, N = a × b × n'),
    row('Mean square (MS)', `MS = ${fr('SS', 'df')}`),
    row('F ratios', `F<sub>A</sub> = ${fr('MS<sub>A</sub>', 'MS<sub>within</sub>')} &nbsp; F<sub>B</sub> = ${fr('MS<sub>B</sub>', 'MS<sub>within</sub>')} &nbsp; F<sub>A×B</sub> = ${fr('MS<sub>A×B</sub>', 'MS<sub>within</sub>')}`),
    dec('Each F gets its own F table value: df1 = that effect\'s df, df2 = df within.', 'Significant interaction → the effect of A depends on the level of B.')].join('');
  F.reg = [
    row('Sums of squares of x (SS<sub>x</sub>)', 'SS<sub>x</sub> = Σ(x − x̄)²'),
    row('Sum of products (SP)', 'SP = Σ(x − x̄)(y − ȳ)'),
    row('Slope (b)', `b = ${fr('SP', 'SS<sub>x</sub>')}`),
    row('Intercept (a)', 'a = ȳ − b × x̄', 'The value of y when x = 0.'),
    row('Line', 'ŷ = a + b × x'),
    row('SS regression (model)', `SS<sub>reg</sub> = ${fr('SP²', 'SS<sub>x</sub>')}`),
    row('SS residual (error)', 'SS<sub>res</sub> = SS<sub>total</sub> − SS<sub>reg</sub> &nbsp; (SS<sub>total</sub> = SS<sub>y</sub>)'),
    row('Degrees of freedom (df)', 'df<sub>reg</sub> = 1 &nbsp; df<sub>res</sub> = n − 2 &nbsp; → sample size n = df<sub>res</sub> + 2'),
    row('F ratio (F)', `F = ${fr('MS<sub>reg</sub>', 'MS<sub>res</sub>')}`),
    row('Coefficient of determination (r²)', `r² = ${fr('SS<sub>reg</sub>', 'SS<sub>total</sub>')}`),
    row('Standard error of slope (SE<sub>b</sub>)', `SE<sub>b</sub> = ${sq(fr('MS<sub>res</sub>', 'SS<sub>x</sub>'))}`, 'CI of b = b ± t (two-tailed, df = n − 2) × SE<sub>b</sub>')].join('');
  F.corr = [
    row('Covariance (cov<sub>xy</sub>)', `cov = ${fr('Σ(x − x̄)(y − ȳ)', 'n − 1')}`),
    row('Correlation coefficient (r)', `r = ${fr('cov<sub>xy</sub>', 's<sub>x</sub> × s<sub>y</sub>')}`, 'Between −1 and +1.'),
    row('Effect size', '|r| ≈ 0.1 small, 0.3 medium, 0.5 large'),
    row('Shared variance (r²)', 'r² × 100 = % of variance shared'),
    row('t for testing r', `t = ${fr(`r ${sq('n − 2')}`, sq('1 − r²'))}`, 'df = n − 2, two-tailed'),
    dec('Correlation never proves causation (third-variable problem, direction of causality).')].join('');
  F.nl = [
    row('Exponential model', 'y = a·e<sup>bx</sup> &nbsp;→&nbsp; ln(y) = ln(a) + b·x', 'Fit lm(log(y) ~ x). a = e<sup>intercept</sup>, b = slope. Negative b = decay.'),
    row('Power model (allometry)', 'W = a·L<sup>b</sup> &nbsp;→&nbsp; log10(W) = log10(a) + b·log10(L)', 'Fit lm(log10(W) ~ log10(L)). a = 10<sup>intercept</sup>, b = slope (not transformed).'),
    row('Isometry', 'weight vs length: isometric if b = 3', 'b ≠ 3 (CI excludes 3) → allometric.'),
    row('Sample size from R', 'n = residual df + 2')].join('');
  F.allo = [
    row('Power model', 'y = a·x<sup>b</sup> &nbsp;→&nbsp; log10(y) = log10(a) + b·log10(x)', 'Log10-transform BOTH variables, then run a linear regression on the logs.'),
    row('Slope (b)', `b = ${fr('SP', 'SS<sub>x</sub>')}`, 'SP and SS<sub>x</sub> of the LOG values. The slope is the allometric coefficient, used as-is.'),
    row('Intercept', 'log10(a) = ȳ − b·x̄ &nbsp;→&nbsp; a = 10<sup>intercept</sup>'),
    row('SS residual', `SS<sub>res</sub> = SS<sub>y</sub> − ${fr('SP²', 'SS<sub>x</sub>')}`),
    row('Residual mean square (MSE, s²)', `MSE = ${fr('SS<sub>res</sub>', 'n − 2')}`),
    row('Standard error of the slope (SE<sub>b</sub>)', `SE<sub>b</sub> = ${sq(fr('MSE', 'SS<sub>x</sub>'))}`),
    row('Isometric slope (β)', 'length vs length: β = 1 &nbsp; area vs length: β = 2 &nbsp; weight vs length: β = 3'),
    row('t calculated (t<sub>calc</sub>)', `t = ${fr('slope (b) − hypothesised slope (β)', 'SE<sub>b</sub>')}`, 'df = n − 2, two-tailed, α = 0.05. R\'s own t value tests against 0, not β!'),
    row('95% CI of the slope', 'b ± t<sub>tab</sub> × SE<sub>b</sub>', 'CI includes β → isometric.'),
    dec('|t<sub>calc</sub>| &lt; t<sub>tab</sub> → fail to reject → <b>isometric</b> (shape stays the same).', '|t<sub>calc</sub>| &gt; t<sub>tab</sub> and b &gt; β → <b>positive allometry</b>.', '|t<sub>calc</sub>| &gt; t<sub>tab</sub> and b &lt; β → <b>negative allometry</b>.', 'Males vs females: test each sex against β. Same slope but different intercepts → same shape change, but one sex is bigger in y at any given x.')].join('');
  F.rread = `<div class="fm-dec"><b>Reading R output</b><ul>
    <li><b>Df</b>: factor = k − 1, Residuals = N − k. Total sample size N = sum of Df + 1 (regression: residual Df + 2).</li>
    <li><b>Mean Sq</b> = Sum Sq ÷ Df. <b>F value</b> = factor Mean Sq ÷ Residuals Mean Sq.</li>
    <li><b>Pr(&gt;F)</b> or <b>p-value</b> &lt; 0.05 → significant.</li>
    <li><b>Shapiro-Wilk</b> p &gt; 0.05 → normal. <b>Bartlett</b> p &gt; 0.05 → equal (homogeneous) variances.</li>
    <li><b>Tukey</b> "Low-High −25" = Low is 25 below High. p adj &lt; 0.05 → that pair differs. Interval not containing 0 → differs.</li>
    <li><b>R² (%)</b> = SS<sub>model</sub> ÷ (SS<sub>model</sub> + SS<sub>residuals</sub>) × 100.</li>
    <li><b>Estimate</b> (Intercept) = y when x = 0; slope = change in y per 1-unit increase in x.</li>
    <li><b>2.33e-12</b> means 2.33 × 10⁻¹² (tiny → significant).</li></ul></div>`;
  F.which = `<div class="fm-dec"><b>Choosing a test</b><ul>
    <li>Counts in categories? → <b>Chi-square</b>: one variable vs a ratio = goodness of fit; two variables in a table = independence.</li>
    <li>One sample vs a known value → <b>one-sample t</b>.</li>
    <li>Same individuals measured twice → <b>paired t</b>.</li>
    <li>Two separate groups → normal + equal variances: <b>t (equal)</b>; normal + unequal: <b>Welch</b>; not normal: <b>Mann-Whitney U</b>.</li>
    <li>3+ groups, one factor → normal: <b>one-way ANOVA</b>; not normal: <b>Kruskal-Wallis</b>.</li>
    <li>Two factors (+ interaction) → <b>two-way ANOVA</b>.</li>
    <li>Predict y from x → <b>regression</b> (curved: transform then regression). Just association → <b>correlation</b>.</li></ul></div>`;
  F.crit = `<div class="fm-dec"><b>Reading the tables</b><ul>
    <li><b>t</b>: pick the column by tails. Two-tailed α 0.05 → "two-tails 0.05" (t.975). One-tailed α 0.05 → "one-tail 0.05" (t.95). Row = df. df missing? Use the next lower row.</li>
    <li><b>F</b> (P = 0.05 table): df1 across the top (between/effect), df2 down the side (within/residual).</li>
    <li><b>χ²</b>: row = df, 0.05 column.</li>
    <li><b>Mann-Whitney</b>: n = larger group, n' = smaller, 0.05 column, bold number.</li>
    <li><b>Z</b>: area to the left of z. 95% two-tailed z = 1.96.</li></ul></div>`;
  G.FORM = F;
})(window);
