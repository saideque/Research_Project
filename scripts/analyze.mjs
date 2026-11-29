// Statistical analysis (PROTOCOL section 6). Reads results/audit/*.json and results/eslint.json,
// writes results/data.csv, results/analysis.json and results/summary.md.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

const MODELS = ['haiku', 'sonnet', 'opus'];
const MODEL_LABEL = { haiku: 'Haiku 5.5', sonnet: 'Sonnet 5.5', opus: 'Opus 5.5' };
const COMPONENTS = ['login-form', 'modal', 'dropdown-menu', 'tabs', 'accordion', 'data-table'];

const eslint = existsSync(join(root, 'results/eslint.json')) ? Object.fromEntries(read('results/eslint.json').map((e) => [e.id, e])) : {};
const extended = existsSync(join(root, 'results/extended.json')) ? Object.fromEntries(read('results/extended.json').map((e) => [e.id, e])) : {};

// ---------- load ----------
const rows = [];
for (const f of readdirSync(join(root, 'results/audit')).filter((f) => f.endsWith('.json'))) {
  const j = read('results/audit/' + f);
  const code = readFileSync(join(root, 'data/code', j.id + '.tsx'), 'utf8');
  const ok = j.render?.status === 'ok';
  const rules = ok ? j.axe.rules : [];
  rows.push({
    id: j.id,
    model: j.model,
    condition: j.condition,
    component: j.component,
    render: j.render?.status ?? 'n/a',
    axeRules: ok ? rules.length : null,
    axeRulesNoTarget: ok ? rules.filter((r) => r.id !== 'target-size').length : null,
    axeNodes: ok ? rules.reduce((a, r) => a + r.nodes, 0) : null,
    critical: ok ? rules.filter((r) => r.impact === 'critical').length : null,
    serious: ok ? rules.filter((r) => r.impact === 'serious').length : null,
    moderate: ok ? rules.filter((r) => r.impact === 'moderate').length : null,
    minor: ok ? rules.filter((r) => r.impact === 'minor').length : null,
    ruleIds: ok ? rules.map((r) => r.id).join(' ') : '',
    keyboard: ok ? j.keyboard.score : null,
    keyboardFailed: ok ? Object.entries(j.keyboard.checks).filter(([, v]) => !v).map(([k]) => k).join(' ') : '',
    incomplete: ok ? (j.incomplete ?? []).length : null,
    incompleteIds: ok ? (j.incomplete ?? []).join(' ') : '',
    eslint: eslint[j.id] && !eslint[j.id].parseError ? eslint[j.id].problems : null,
    eslintRules: eslint[j.id]?.rules?.join(' ') ?? '',
    extended: extended[j.id] ? extended[j.id].score : null,
    extendedFailed: extended[j.id] ? ['E1', 'E2', 'E3'].filter((k) => extended[j.id].checks[k] !== true).join(' ') : '',
    linesOfCode: code.split('\n').length,
    ariaAttributes: (code.match(/\baria-[a-z]+=/g) ?? []).length,
    axeVersion: j.axeVersion ?? null,
  });
}
rows.sort((a, b) => a.id.localeCompare(b.id));

// ---------- statistics helpers ----------
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const median = (xs) => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const sd = (xs) => {
  if (xs.length < 2) return NaN;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1));
};
const round = (x, d = 2) => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : null);

function averageRanks(values) {
  const idx = values.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
  const ranks = new Array(values.length);
  for (let i = 0; i < idx.length; ) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
    const r = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) ranks[idx[k][1]] = r;
    i = j + 1;
  }
  return ranks;
}

/** Exact two-sided Wilcoxon signed-rank test (zero differences dropped, average ranks for ties). */
function wilcoxon(diffs) {
  const nz = diffs.filter((d) => d !== 0);
  const n = nz.length;
  // Neutral labels: diff = B - A. Whether "higher" is better depends on the outcome
  // (fewer violations is better; a higher keyboard score is better).
  const out = { pairs: diffs.length, nonZero: n, bLower: diffs.filter((d) => d < 0).length, bHigher: diffs.filter((d) => d > 0).length, tied: diffs.filter((d) => d === 0).length, medianDiff: median(diffs) };
  if (n === 0) return { ...out, W: null, p: null, note: 'all pairs tied; test not computable' };
  const ranks = averageRanks(nz.map(Math.abs));
  const wPlus = nz.reduce((a, d, i) => a + (d > 0 ? ranks[i] : 0), 0);
  const total = ranks.reduce((a, b) => a + b, 0);
  const observed = Math.min(wPlus, total - wPlus);
  // exact null distribution by enumerating all 2^n sign assignments (n <= 20 here)
  let extreme = 0;
  const N = 1 << n;
  for (let mask = 0; mask < N; mask++) {
    let w = 0;
    for (let i = 0; i < n; i++) if (mask & (1 << i)) w += ranks[i];
    if (Math.min(w, total - w) <= observed + 1e-9) extreme++;
  }
  return { ...out, W: wPlus, p: Math.min(1, extreme / N), note: 'exact' };
}

/** Friedman test: blocks x treatments matrix. Chi-square approximation with tie correction. */
function friedman(matrix) {
  const b = matrix.length, k = matrix[0].length;
  const R = new Array(k).fill(0);
  let tieTerm = 0;
  for (const row of matrix) {
    const r = averageRanks(row);
    r.forEach((v, j) => (R[j] += v));
    const counts = {};
    row.forEach((v) => (counts[v] = (counts[v] ?? 0) + 1));
    for (const t of Object.values(counts)) tieTerm += t ** 3 - t;
  }
  const num = 12 * R.reduce((a, r) => a + r * r, 0) - 3 * b * b * k * (k + 1) ** 2;
  const den = b * k * (k + 1) - tieTerm / (k - 1);
  if (den === 0) return { blocks: b, k, chi2: null, df: k - 1, p: null, rankSums: R, note: 'all blocks fully tied; test not computable' };
  const chi2 = num / den;
  // survival function of chi-square with df = 2 is exp(-x/2); general df via series not needed here
  const p = k - 1 === 2 ? Math.exp(-chi2 / 2) : null;
  return { blocks: b, k, chi2, df: k - 1, p, rankSums: R };
}

// ---------- analysis ----------
const get = (m, c, comp) => rows.find((r) => r.model === m && r.condition === c && r.component === comp);
const rendered = rows.filter((r) => r.render === 'ok');

function pairedDiffs(field) {
  const diffs = [];
  let excluded = 0;
  for (const m of MODELS)
    for (const comp of COMPONENTS) {
      const a = get(m, 'A', comp), b = get(m, 'B', comp);
      if (!a || !b || a[field] == null || b[field] == null) { excluded++; continue; }
      diffs.push(b[field] - a[field]);
    }
  return { diffs, excluded };
}

const tests = {};
for (const [name, field] of [
  ['H1_axeRules', 'axeRules'],
  ['H1_sensitivity_noTargetSize', 'axeRulesNoTarget'],
  ['H1_axeNodes', 'axeNodes'],
  ['H2_keyboard', 'keyboard'],
  ['explore_extendedAPG', 'extended'],
  ['explore_eslint', 'eslint'],
  ['explore_incomplete', 'incomplete'],
  ['explore_linesOfCode', 'linesOfCode'],
  ['explore_ariaAttributes', 'ariaAttributes'],
]) {
  const { diffs, excluded } = pairedDiffs(field);
  tests[name] = { field, excludedPairs: excluded, ...wilcoxon(diffs), meanA: round(mean(rows.filter((r) => r.condition === 'A' && r[field] != null).map((r) => r[field]))), meanB: round(mean(rows.filter((r) => r.condition === 'B' && r[field] != null).map((r) => r[field]))) };
  tests[name].p = round(tests[name].p, 4);
  tests[name].medianDiff = round(tests[name].medianDiff);
}

// H3 Friedman across models, blocks = component x condition
const fmatrix = [];
for (const comp of COMPONENTS)
  for (const c of ['A', 'B']) {
    const row = MODELS.map((m) => get(m, c, comp)?.axeRules);
    if (row.every((v) => v != null)) fmatrix.push(row);
  }
tests.H3_friedman_axeRules = fmatrix.length ? friedman(fmatrix) : null;
if (tests.H3_friedman_axeRules?.chi2 != null) {
  tests.H3_friedman_axeRules.chi2 = round(tests.H3_friedman_axeRules.chi2, 3);
  tests.H3_friedman_axeRules.p = round(tests.H3_friedman_axeRules.p, 4);
}
const ematrix = [];
for (const comp of COMPONENTS)
  for (const c of ['A', 'B']) {
    const row = MODELS.map((m) => get(m, c, comp)?.extended);
    if (row.every((v) => v != null)) ematrix.push(row);
  }
tests.explore_friedman_extended = ematrix.length ? friedman(ematrix) : null;
if (tests.explore_friedman_extended?.chi2 != null) {
  tests.explore_friedman_extended.chi2 = round(tests.explore_friedman_extended.chi2, 3);
  tests.explore_friedman_extended.p = round(tests.explore_friedman_extended.p, 4);
}

// descriptives
const by = (keyFn) => {
  const groups = {};
  for (const r of rendered) (groups[keyFn(r)] ??= []).push(r);
  return Object.fromEntries(
    Object.entries(groups).map(([k, g]) => [
      k,
      {
        n: g.length,
        axeRulesMean: round(mean(g.map((r) => r.axeRules))),
        axeRulesSD: round(sd(g.map((r) => r.axeRules))),
        zeroViolations: g.filter((r) => r.axeRules === 0).length,
        keyboardMean: round(mean(g.map((r) => r.keyboard))),
        keyboardPerfect: g.filter((r) => r.keyboard === 4).length,
        extendedMean: round(mean(g.filter((r) => r.extended != null).map((r) => r.extended))),
        extendedPerfect: g.filter((r) => r.extended === 3).length,
        eslintMean: round(mean(g.filter((r) => r.eslint != null).map((r) => r.eslint))),
        incompleteMean: round(mean(g.map((r) => r.incomplete))),
        locMean: round(mean(g.map((r) => r.linesOfCode)), 0),
      },
    ]),
  );
};

const ruleFreq = {};
for (const r of rendered) for (const id of r.ruleIds.split(' ').filter(Boolean)) ruleFreq[id] = (ruleFreq[id] ?? 0) + 1;
const kbFailFreq = {};
for (const r of rendered) for (const id of r.keyboardFailed.split(' ').filter(Boolean)) kbFailFreq[id] = (kbFailFreq[id] ?? 0) + 1;
const eslintFreq = {};
for (const r of rows) for (const id of r.eslintRules.split(' ').filter(Boolean)) eslintFreq[id] = (eslintFreq[id] ?? 0) + 1;
const extFailFreq = {};
for (const r of rows) for (const k of r.extendedFailed.split(' ').filter(Boolean)) { const key = `${r.component} ${k} (${r.condition})`; extFailFreq[key] = (extFailFreq[key] ?? 0) + 1; }
const incFreq = {};
for (const r of rendered) for (const id of r.incompleteIds.split(' ').filter(Boolean)) incFreq[id] = (incFreq[id] ?? 0) + 1;

const totals = {
  generated: rows.length,
  rendered: rendered.length,
  renderFailures: rows.filter((r) => r.render !== 'ok').map((r) => ({ id: r.id, status: r.render })),
  zeroViolations: rendered.filter((r) => r.axeRules === 0).length,
  keyboardPerfect: rendered.filter((r) => r.keyboard === 4).length,
  fullyClean: rendered.filter((r) => r.axeRules === 0 && r.keyboard === 4).length,
  axeVersion: rows.find((r) => r.axeVersion)?.axeVersion ?? null,
};

const analysis = {
  generatedAt: new Date().toISOString(),
  totals,
  byCondition: by((r) => r.condition),
  byModel: by((r) => MODEL_LABEL[r.model]),
  byModelCondition: by((r) => `${MODEL_LABEL[r.model]} / ${r.condition}`),
  byComponent: by((r) => r.component),
  tests,
  ruleFrequency: ruleFreq,
  keyboardFailureFrequency: kbFailFreq,
  eslintRuleFrequency: eslintFreq,
  extendedFailureFrequency: extFailFreq,
  incompleteFrequency: incFreq,
  headline: [
    { label: 'Сгенерировано / отрендерилось', value: `${totals.generated} / ${totals.rendered}` },
    { label: 'Без нарушений axe', value: `${totals.zeroViolations} из ${totals.rendered}` },
    { label: 'Клавиатура 4/4', value: `${totals.keyboardPerfect} из ${totals.rendered}` },
    {
      label: 'A против B (правила axe)',
      value: tests.H1_axeRules.p == null ? 'все пары равны' : `p = ${tests.H1_axeRules.p}`,
      note: `из ${tests.H1_axeRules.pairs} пар: B меньше ${tests.H1_axeRules.bLower}, B больше ${tests.H1_axeRules.bHigher}, равны ${tests.H1_axeRules.tied}`,
    },
    {
      label: 'Длина кода B против A',
      value: `+${Math.round((tests.explore_linesOfCode.meanB / tests.explore_linesOfCode.meanA - 1) * 100)}%`,
      note: `B длиннее в ${tests.explore_linesOfCode.bHigher} из ${tests.explore_linesOfCode.pairs} пар, p = ${tests.explore_linesOfCode.p}`,
    },
  ],
};

writeFileSync(join(root, 'results/analysis.json'), JSON.stringify(analysis, null, 2) + '\n');

const cols = Object.keys(rows[0]);
const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => JSON.stringify(r[c] ?? '')).join(','))].join('\n');
writeFileSync(join(root, 'results/data.csv'), csv + '\n');

// human-readable summary
const md = [];
md.push('# Results summary', '', `Generated ${analysis.generatedAt}. axe-core ${totals.axeVersion}.`, '');
md.push(`- Components generated: ${totals.generated}; rendered: ${totals.rendered}`);
md.push(`- Zero axe violations: ${totals.zeroViolations}/${totals.rendered}; keyboard 4/4: ${totals.keyboardPerfect}/${totals.rendered}; both: ${totals.fullyClean}/${totals.rendered}`, '');
md.push('## By model and condition', '', '| Group | n | axe rules (mean) | zero-violation | keyboard (mean) | keyboard 4/4 | extended APG (mean) | extended 3/3 | eslint (mean) | needs-review (mean) | LOC (mean) |', '|---|---|---|---|---|---|---|---|---|---|---|');
for (const [k, v] of Object.entries(analysis.byModelCondition)) md.push(`| ${k} | ${v.n} | ${v.axeRulesMean} | ${v.zeroViolations} | ${v.keyboardMean} | ${v.keyboardPerfect} | ${v.extendedMean} | ${v.extendedPerfect} | ${v.eslintMean} | ${v.incompleteMean} | ${v.locMean} |`);
md.push('', '## By component', '', '| Component | n | axe rules (mean) | zero-violation | keyboard (mean) | keyboard 4/4 |', '|---|---|---|---|---|---|');
for (const [k, v] of Object.entries(analysis.byComponent)) md.push(`| ${k} | ${v.n} | ${v.axeRulesMean} | ${v.zeroViolations} | ${v.keyboardMean} | ${v.keyboardPerfect} |`);
md.push('', '## Paired tests (diff = B − A)', '', '| Test | pairs | B lower | B higher | tied | median diff | mean A | mean B | W+ | p (exact, two-sided) |', '|---|---|---|---|---|---|---|---|---|---|');
for (const [k, t] of Object.entries(tests)) if (!k.includes('friedman')) md.push(`| ${k} | ${t.pairs} | ${t.bLower} | ${t.bHigher} | ${t.tied} | ${t.medianDiff} | ${t.meanA} | ${t.meanB} | ${t.W ?? '—'} | ${t.p ?? '— (' + t.note + ')'} |`);
const fr = tests.H3_friedman_axeRules;
md.push('', `**H3 Friedman (axe rules across models):** ${fr ? (fr.chi2 == null ? fr.note : `χ²(${fr.df}) = ${fr.chi2}, p = ${fr.p}, blocks = ${fr.blocks}, rank sums = ${fr.rankSums.join(' / ')}`) : 'n/a'}`, '');
const fe = tests.explore_friedman_extended;
md.push(`**Exploratory Friedman (extended APG score across models):** ${fe ? (fe.chi2 == null ? fe.note : `χ²(${fe.df}) = ${fe.chi2}, p = ${fe.p}, blocks = ${fe.blocks}, rank sums = ${fe.rankSums.join(' / ')}`) : 'n/a'}`, '');
md.push('## Extended APG check failures (component, check, condition)', '', ...Object.entries(extFailFreq).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k}: ${v}`), '');
md.push('## Rule frequency (components affected)', '', ...Object.entries(ruleFreq).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k}: ${v}`), '');
md.push('## Keyboard check failures', '', ...Object.entries(kbFailFreq).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k}: ${v}`), '');
md.push('## jsx-a11y rules triggered (files)', '', ...Object.entries(eslintFreq).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k}: ${v}`), '');
md.push('## axe "needs review" (incomplete) checks (exploratory)', '', ...Object.entries(incFreq).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k}: ${v}`), '');
md.push('## Per-component data', '', '| id | render | axe rules | rule ids | keyboard | failed checks | eslint | needs review | LOC |', '|---|---|---|---|---|---|---|---|---|');
for (const r of rows) md.push(`| ${r.id} | ${r.render} | ${r.axeRules ?? '—'} | ${r.ruleIds} | ${r.keyboard ?? '—'} | ${r.keyboardFailed} | ${r.eslint ?? '—'} | ${r.incomplete ?? '—'} | ${r.linesOfCode} |`);
writeFileSync(join(root, 'results/summary.md'), md.join('\n') + '\n');
console.log(md.slice(0, 60).join('\n'));
