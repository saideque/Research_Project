// Collects project status and results into preview/index.html (the progress page).
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const spec = read('prompts/components.json');
const status = read('preview/status.json');

const listJson = (dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((f) => f.endsWith('.json')) : []);
const rawIds = existsSync(join(root, 'data/raw')) ? readdirSync(join(root, 'data/raw')).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)) : [];

const audit = {};
for (const f of listJson('results/audit')) {
  const j = read('results/audit/' + f);
  audit[j.id] = {
    render: j.render?.status ?? 'n/a',
    rules: j.axe?.rules?.map((r) => r.id) ?? null,
    nodes: j.axe?.rules?.reduce((a, r) => a + r.nodes, 0) ?? null,
    kb: j.keyboard?.score ?? null,
  };
}

const validation = listJson('results/validation').map((f) => {
  const j = read('results/validation/' + f);
  return { id: j.id, rules: j.axe?.rules?.length ?? null, kb: j.keyboard?.score ?? null };
});

const analysis = existsSync(join(root, 'results/analysis.json')) ? read('results/analysis.json') : null;

const data = {
  builtAt: new Date().toISOString(),
  stages: status.stages,
  log: status.log,
  components: spec.components.map((c) => c.id),
  models: spec.models,
  generated: rawIds,
  audit,
  validation,
  analysis,
};

const tpl = readFileSync(join(root, 'preview/template.html'), 'utf8');
writeFileSync(join(root, 'preview/index.html'), tpl.replace('/*__DATA__*/null', JSON.stringify(data)));
console.log(`preview/index.html built: ${rawIds.length} generated, ${Object.keys(audit).length} audited`);
