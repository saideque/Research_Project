// Debug helper: screenshots the paper (as print media) in A4-width chunks into .cache/shots/.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const { chromium } = await import('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, '.cache/shots');
mkdirSync(out, { recursive: true });
const html = readFileSync(join(root, 'paper/paper.html'), 'utf8').replace(/\{\{(\w+)\}\}/g, '<span class="placeholder">[$1]</span>');
const built = join(root, 'paper/_shot.html');
writeFileSync(built, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 720, height: 1000 }, deviceScaleFactor: 1 });
await page.emulateMedia({ media: 'print' });
await page.goto(pathToFileURL(built).href);
const h = await page.evaluate(() => document.body.scrollHeight);
const chunk = 1000;
let n = 0;
for (let y = 0; y < h; y += chunk) {
  await page.screenshot({ path: join(out, `p${++n}.png`), clip: { x: 0, y, width: 720, height: Math.min(chunk, h - y) }, fullPage: true });
}
await browser.close();
rmSync(built);
console.log(`${n} screenshots`);
