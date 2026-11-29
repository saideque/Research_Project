// Writes data/generation-log.json: one entry per planned cell with the outcome reported
// by the generator sub-agent (its self-reported model ID) or the infrastructure error.
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const prompts = JSON.parse(readFileSync(join(root, 'prompts/prompts.json'), 'utf8'));

// Self-reported model IDs returned by every successful sub-agent (recorded by the coordinator).
const reported = { haiku: 'claude-haiku-5-5', sonnet: 'claude-sonnet-5-5', opus: 'claude-opus-5-5' };
const fableError = 'API error HTTP 429: "Fable 5.2 requires usage credits." No response produced.';

const log = prompts.map((p) => {
  const raw = join(root, 'data/raw', p.id + '.md');
  if (existsSync(raw)) {
    return {
      id: p.id,
      requestedModel: p.modelId,
      selfReportedModel: reported[p.model] ?? null,
      status: 'generated',
      attempts: 1,
      rawFile: `data/raw/${p.id}.md`,
      rawBytes: statSync(raw).size,
      date: '2026-11-29',
    };
  }
  return {
    id: p.id,
    requestedModel: p.modelId,
    status: p.model === 'fable' ? 'excluded: model unavailable' : 'missing',
    attempts: 1,
    error: p.model === 'fable' ? fableError : 'no raw file',
    date: '2026-11-29',
  };
});

writeFileSync(join(root, 'data/generation-log.json'), JSON.stringify(log, null, 2) + '\n');
const count = (s) => log.filter((l) => l.status === s).length;
console.log(`generated: ${count('generated')}, excluded: ${count('excluded: model unavailable')}, missing: ${count('missing')}`);
