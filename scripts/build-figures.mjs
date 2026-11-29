// Builds the data figures for the paper as SVG from results/ (no manual numbers).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const csv = readFileSync(join(root, 'results/data.csv'), 'utf8').trim().split('\n');
const head = csv[0].split(',');
const rows = csv.slice(1).map((line) => {
  const vals = JSON.parse('[' + line + ']');
  return Object.fromEntries(head.map((h, i) => [h, vals[i]]));
});
const MODELS = [['haiku', 'Haiku 5.5'], ['sonnet', 'Sonnet 5.5'], ['opus', 'Opus 5.5']];
const COMPS = ['login-form', 'modal', 'dropdown-menu', 'tabs', 'accordion', 'data-table'];
const get = (m, c, comp) => rows.find((r) => r.model === m && r.condition === c && r.component === comp);
const FONT = 'font-family="Helvetica, Arial, sans-serif"';

// ---------- Figure 2: result matrix ----------
{
  const cw = 92, ch = 40, left = 150, top = 46;
  const W = left + cw * COMPS.length + 20, H = top + ch * 6 + 64;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ${FONT} font-size="11">`;
  s += `<rect width="${W}" height="${H}" fill="#fff"/>`;
  COMPS.forEach((c, j) => (s += `<text x="${left + j * cw + cw / 2}" y="${top - 12}" text-anchor="middle" font-weight="bold">${c}</text>`));
  const fill = { 3: '#d7efe0', 2: '#f7e4bd', 1: '#f4c6c6', 0: '#e8a0a0' };
  let i = 0;
  for (const [m, label] of MODELS)
    for (const cond of ['A', 'B']) {
      const y = top + i * ch;
      s += `<text x="${left - 10}" y="${y + ch / 2 + 4}" text-anchor="end">${label} · ${cond}</text>`;
      COMPS.forEach((comp, j) => {
        const r = get(m, cond, comp);
        const x = left + j * cw;
        s += `<rect x="${x + 2}" y="${y + 2}" width="${cw - 4}" height="${ch - 4}" rx="4" fill="${fill[r.extended]}" stroke="#bbb"/>`;
        s += `<text x="${x + cw / 2}" y="${y + 17}" text-anchor="middle" font-size="10">axe ${r.axeRules} · kb ${r.keyboard}/4</text>`;
        s += `<text x="${x + cw / 2}" y="${y + 31}" text-anchor="middle" font-size="10" font-weight="bold">APG ${r.extended}/3</text>`;
      });
      if (cond === 'B' && i < 5) s += `<line x1="20" x2="${W - 10}" y1="${y + ch}" y2="${y + ch}" stroke="#888"/>`;
      i++;
    }
  const ly = top + ch * 6 + 22;
  s += `<text x="${left}" y="${ly}" font-size="10">Cell colour = exploratory APG score:</text>`;
  [[3, '3/3'], [2, '2/3'], [1, '1/3']].forEach(([k, t], n) => {
    const x = left + 190 + n * 70;
    s += `<rect x="${x}" y="${ly - 10}" width="14" height="14" fill="${fill[k]}" stroke="#bbb"/><text x="${x + 20}" y="${ly + 1}" font-size="10">${t}</text>`;
  });
  s += `<text x="${left}" y="${ly + 22}" font-size="10">axe = distinct axe-core rules violated (S0+S1); kb = keyboard checks passed.</text>`;
  s += '</svg>';
  writeFileSync(join(root, 'paper/figures/fig2-matrix.svg'), s);
}

// ---------- Figure 3: paired lines of code (slope chart) ----------
{
  const W = 520, H = 300, padL = 60, padR = 150, padT = 24, padB = 40;
  const pairs = [];
  for (const [m] of MODELS) for (const comp of COMPS) pairs.push({ m, comp, a: get(m, 'A', comp).linesOfCode, b: get(m, 'B', comp).linesOfCode });
  const maxV = Math.ceil(Math.max(...pairs.flatMap((p) => [p.a, p.b])) / 100) * 100;
  const y = (v) => padT + (H - padT - padB) * (1 - v / maxV);
  const xA = padL + 40, xB = W - padR - 40;
  const color = { haiku: '#3a7bd5', sonnet: '#d08a1e', opus: '#7b3fb5' };
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ${FONT} font-size="11">`;
  s += `<rect width="${W}" height="${H}" fill="#fff"/>`;
  for (let v = 0; v <= maxV; v += 100) {
    s += `<line x1="${padL}" x2="${W - padR}" y1="${y(v)}" y2="${y(v)}" stroke="#eee"/>`;
    s += `<text x="${padL - 8}" y="${y(v) + 4}" text-anchor="end" font-size="10">${v}</text>`;
  }
  s += `<text x="16" y="${H / 2}" transform="rotate(-90 16 ${H / 2})" text-anchor="middle" font-size="10">lines of code</text>`;
  s += `<text x="${xA}" y="${H - 14}" text-anchor="middle" font-weight="bold">A (baseline)</text>`;
  s += `<text x="${xB}" y="${H - 14}" text-anchor="middle" font-weight="bold">B (accessibility)</text>`;
  for (const p of pairs) {
    s += `<line x1="${xA}" y1="${y(p.a)}" x2="${xB}" y2="${y(p.b)}" stroke="${color[p.m]}" stroke-width="1.4" opacity="0.8"/>`;
    s += `<circle cx="${xA}" cy="${y(p.a)}" r="3" fill="${color[p.m]}"/><circle cx="${xB}" cy="${y(p.b)}" r="3" fill="${color[p.m]}"/>`;
  }
  MODELS.forEach(([m, label], n) => {
    const ly = padT + 10 + n * 18;
    s += `<line x1="${W - padR + 20}" x2="${W - padR + 40}" y1="${ly}" y2="${ly}" stroke="${color[m]}" stroke-width="2"/><text x="${W - padR + 46}" y="${ly + 4}">${label}</text>`;
  });
  s += '</svg>';
  writeFileSync(join(root, 'paper/figures/fig3-loc.svg'), s);
}
console.log('figures written');
