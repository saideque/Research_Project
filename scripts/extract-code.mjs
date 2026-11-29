// Extracts the first code block from each raw model response in data/raw/*.md
// and writes it unchanged to data/code/<id>.tsx. No other processing is done.
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const rawDir = join(root, 'data', 'raw');
const codeDir = join(root, 'data', 'code');
mkdirSync(codeDir, { recursive: true });

const fence = /```(tsx|jsx|typescript|ts|javascript|js)?[^\n]*\n([\s\S]*?)```/;
const report = [];

for (const file of readdirSync(rawDir).filter((f) => f.endsWith('.md')).sort()) {
  const id = file.replace(/\.md$/, '');
  const raw = readFileSync(join(rawDir, file), 'utf8');
  const m = raw.match(fence);
  if (!m) {
    report.push({ id, extracted: false, reason: 'no code block' });
    continue;
  }
  writeFileSync(join(codeDir, id + '.tsx'), m[2]);
  report.push({ id, extracted: true, language: m[1] ?? '(none)', lines: m[2].split('\n').length });
}

writeFileSync(join(root, 'data', 'extraction-log.json'), JSON.stringify(report, null, 2) + '\n');
const ok = report.filter((r) => r.extracted).length;
console.log(`Extracted ${ok}/${report.length} code blocks`);
for (const r of report.filter((r) => !r.extracted)) console.log('  missing:', r.id, r.reason);
