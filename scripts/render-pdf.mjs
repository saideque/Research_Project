// Renders paper/paper.html to paper/paper.pdf with Chromium.
// Fills {{NAME}}, {{STUDENT_ID}}, {{REPO_URL}} from paper/meta.json; empty values become yellow placeholders.
// Also prints a word count (abstract + body text, excluding tables, captions and references).
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const { chromium } = await import('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const meta = JSON.parse(readFileSync(join(root, 'paper/meta.json'), 'utf8'));
const ph = (v, label) => (v && v.trim() ? v.trim() : `<span class="placeholder">[${label}]</span>`);

let html = readFileSync(join(root, 'paper/paper.html'), 'utf8');
html = html
  .replaceAll('{{NAME}}', ph(meta.name, 'YOUR NAME'))
  .replaceAll('{{STUDENT_ID}}', ph(meta.studentId, 'STUDENT ID'))
  .replaceAll('{{REPO_URL}}', ph(meta.repoUrl, 'REPOSITORY LINK'));

const built = join(root, 'paper/_built.html');
writeFileSync(built, html);

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(built).href, { waitUntil: 'load' });

const words = await page.evaluate(() => {
  const clone = document.body.cloneNode(true);
  clone.querySelectorAll('table, figure, .tcap, .tnote, ol.refs, h1, .subtitle, .authors, .affil').forEach((e) => e.remove());
  // stop counting at the References heading
  const text = clone.innerText.split(/\nReferences\n/)[0];
  return text.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
});

await page.pdf({
  path: join(root, 'paper/paper.pdf'),
  format: 'A4',
  printBackground: true,
  displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#555;font-family:Georgia,serif;">Does Asking for Accessibility Help? · <span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  margin: { top: '18mm', bottom: '18mm', left: '19mm', right: '19mm' },
});
const pages = (await page.pdf({ format: 'A4', margin: { top: '18mm', bottom: '18mm', left: '19mm', right: '19mm' } })).toString('latin1').match(/\/Type\s*\/Page[^s]/g)?.length;
await browser.close();
rmSync(built);

const missing = ['name', 'studentId', 'repoUrl'].filter((k) => !meta[k]?.trim());
console.log(`paper/paper.pdf written: ~${pages} pages, ${words} words (abstract + body, without tables, captions, references).`);
if (missing.length) console.log(`Placeholders still shown for: ${missing.join(', ')} (edit paper/meta.json and run "npm run pdf").`);
