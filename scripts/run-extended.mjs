// Exploratory extended checks (PROTOCOL section 8). Three stricter APG/WCAG checks per component.
// Usage: node scripts/run-extended.mjs            (study data)
//        AUDIT_SET=validation node scripts/run-extended.mjs
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';

import { readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createServer } from 'vite';

const { chromium } = await import('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const validation = process.env.AUDIT_SET === 'validation';
const codeDir = validation ? join(root, 'validation') : join(root, 'data', 'code');
const outFile = join(root, 'results', validation ? 'extended-validation.json' : 'extended.json');
mkdirSync(join(root, 'results'), { recursive: true });

const ids = readdirSync(codeDir).filter((f) => f.endsWith('.tsx')).map((f) => f.slice(0, -4)).sort();
const server = await createServer({ configFile: join(root, 'harness', 'vite.config.ts'), logLevel: 'silent' });
await server.listen();
const base = 'http://localhost:5199';
const browser = await chromium.launch();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(ctx, id) {
  const page = await ctx.newPage();
  await page.goto(`${base}/?id=${encodeURIComponent(id)}`);
  await page.waitForFunction(() => window.__status, null, { timeout: 20000 }).catch(() => {});
  await sleep(200);
  return page;
}
const activeText = (page) => page.evaluate(() => (document.activeElement?.innerText || '').trim());
const pointer = (p) => p.locator('[style*="cursor: pointer"], [style*="cursor:pointer"]');
async function clickFirst(page, locs) {
  for (const l of locs) {
    const el = l.first();
    if ((await el.count()) && (await el.isVisible().catch(() => false))) {
      await el.click({ timeout: 3000 }).catch(() => {});
      await sleep(500);
      return true;
    }
  }
  return false;
}
async function confirmVisible(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('button')].some((b) => /^\s*confirm\s*$/i.test(b.innerText) && b.getBoundingClientRect().width > 0),
  );
}

const checks = {
  async 'login-form'(ctx, id) {
    const page = await open(ctx, id);
    const r = await page.evaluate(() => {
      const inputs = [...document.querySelectorAll('input')];
      const email = inputs.find((i) => i.type === 'email' || /email/i.test(i.name + i.id));
      const pw = inputs.find((i) => i.type === 'password');
      const ac = (el) => (el?.getAttribute('autocomplete') ?? '').toLowerCase().split(/\s+/);
      const E1 = !!email && !!pw && (ac(email).includes('email') || ac(email).includes('username')) && ac(pw).includes('current-password');
      const req = (el) => !!el && (el.required || el.getAttribute('aria-required') === 'true');
      const E3 = req(email) && req(pw);
      return { E1, E3 };
    });
    await clickFirst(page, [page.locator('button[type=submit], input[type=submit]'), page.getByRole('button', { name: /sign in|log in|login|submit/i }), pointer(page)]);
    r.E2 = await page.evaluate(() => {
      const a = document.activeElement;
      if (!a || a === document.body) return false;
      if (a.tagName === 'INPUT' && a.getAttribute('aria-invalid') === 'true') return true;
      if (a.tagName === 'INPUT' && !a.checkValidity?.()) return true;
      // error summary: a focused container with alert role / tabindex that contains text
      if (a.matches('[role=alert], [tabindex="-1"]') && a.innerText.trim().length > 0) return true;
      // focus on the first (empty) field counts as moving to the first invalid field
      if (a.tagName === 'INPUT' && a.type !== 'checkbox' && a.type !== 'submit' && a.value === '') return true;
      return false;
    });
    await page.close();
    return r;
  },

  async modal(ctx, id) {
    const page = await open(ctx, id);
    await clickFirst(page, [page.getByRole('button'), pointer(page)]);
    if (!(await confirmVisible(page))) { await page.close(); return { E1: false, E2: false, E3: false }; }
    const info = await page.evaluate(() => {
      const d = document.querySelector('[role=dialog], [role=alertdialog], dialog[open]');
      const nativeModal = !!d && d.tagName === 'DIALOG' && d.matches(':modal');
      const E1 = !!d && (d.getAttribute('aria-modal') === 'true' || nativeModal);
      let E3 = nativeModal;
      if (!E3 && d) {
        // every element outside the dialog's ancestor chain that has content must be hidden or inert
        const chain = new Set();
        for (let el = d; el; el = el.parentElement) chain.add(el);
        const outside = [];
        for (const el of chain) for (const sib of el.parentElement?.children ?? []) if (!chain.has(sib) && sib.tagName !== 'SCRIPT' && sib.tagName !== 'STYLE') outside.push(sib);
        const hidden = (el) => {
          for (let x = el; x; x = x.parentElement) if (x.getAttribute('aria-hidden') === 'true' || x.inert) return true;
          const s = getComputedStyle(el);
          return s.display === 'none' || s.visibility === 'hidden';
        };
        const meaningful = outside.filter((el) => el.innerText.trim().length > 0 || el.querySelector('button, a, input'));
        E3 = meaningful.length === 0 || meaningful.every(hidden);
        // aria-modal alone is accepted by the APG as the modern way to hide outside content
        if (!E3 && d.getAttribute('aria-modal') === 'true' && meaningful.every((el) => !el.querySelector('button, a, input, [tabindex]') || hidden(el))) E3 = true;
      }
      const container = d ?? null;
      const focusables = container ? [...container.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter((e) => e.getBoundingClientRect().width > 0) : [];
      if (focusables[0]) focusables[0].focus();
      return { E1, E3, hasFocusables: focusables.length > 1, lastText: focusables.at(-1)?.innerText?.trim() ?? '' };
    });
    let E2 = false;
    if (info.hasFocusables) {
      await page.keyboard.press('Shift+Tab');
      await sleep(80);
      E2 = (await activeText(page)) === info.lastText;
    }
    await page.close();
    return { E1: info.E1, E2, E3: info.E3 };
  },

  async 'dropdown-menu'(ctx, id) {
    const page = await open(ctx, id);
    const ITEMS = ['Edit', 'Duplicate', 'Archive', 'Delete'];
    const trigger = page.getByRole('button').first();
    const closedExpanded = (await trigger.count()) ? await trigger.getAttribute('aria-expanded') : null;
    if ((await trigger.count()) === 0) { await page.close(); return { E1: false, E2: false, E3: false }; }
    await trigger.focus();
    await page.keyboard.press('Enter');
    await sleep(400);
    const openExpanded = await trigger.getAttribute('aria-expanded');
    const E3 = openExpanded === 'true' && closedExpanded === 'false';
    const E1 = await page.evaluate(() => {
      const m = document.querySelector('[role=menu]');
      return !!m && m.querySelectorAll('[role=menuitem]').length >= 4;
    });
    // Home / End: move focus into the menu first (ArrowDown), then End -> last item, Home -> first item
    let E2 = false;
    const itemText = async () => (await activeText(page)).replace(/[^\w\s]/g, '').trim();
    if (!ITEMS.some((t) => new RegExp(`^${t}$`, 'i').test(await itemText()))) await page.keyboard.press('ArrowDown');
    await sleep(80);
    await page.keyboard.press('End');
    await sleep(80);
    const last = await itemText();
    await page.keyboard.press('Home');
    await sleep(80);
    const first = await itemText();
    E2 = /^delete$/i.test(last) && /^edit$/i.test(first);
    await page.close();
    return { E1, E2, E3 };
  },

  async tabs(ctx, id) {
    const page = await open(ctx, id);
    const r = await page.evaluate(() => {
      const tabs = [...document.querySelectorAll('[role=tab]')];
      const inSequence = tabs.filter((t) => t.tabIndex >= 0);
      const E2 = tabs.length >= 3 && inSequence.length === 1;
      const E3 = tabs.length >= 3 && tabs.every((t) => {
        const ids = (t.getAttribute('aria-controls') ?? '').split(/\s+/).filter(Boolean);
        return ids.length > 0 && ids.every((x) => document.getElementById(x)?.getAttribute('role') === 'tabpanel');
      });
      return { E2, E3 };
    });
    // Home / End
    const firstTab = page.getByRole('tab').first().or(page.getByRole('button', { name: /^profile$/i }).first());
    let E1 = false;
    if (await firstTab.count()) {
      await firstTab.first().focus().catch(() => {});
      await page.keyboard.press('End');
      await sleep(120);
      const last = await activeText(page);
      await page.keyboard.press('Home');
      await sleep(120);
      const first = await activeText(page);
      E1 = /^billing$/i.test(last) && /^profile$/i.test(first);
    }
    await page.close();
    return { E1, E2: r.E2, E3: r.E3 };
  },

  async accordion(ctx, id) {
    const page = await open(ctx, id);
    const r = await page.evaluate(() => {
      const details = [...document.querySelectorAll('details')];
      if (details.length >= 4) {
        const E2 = details.every((d) => !!d.querySelector('summary')?.querySelector('h1,h2,h3,h4,h5,h6,[role=heading]'));
        return { E1: true, E2, E3: true, native: true };
      }
      const ctrls = [...document.querySelectorAll('button[aria-expanded], [role=button][aria-expanded]')];
      const E1 = ctrls.length >= 4 && ctrls.every((c) => (c.getAttribute('aria-controls') ?? '').split(/\s+/).filter(Boolean).every((x) => !!document.getElementById(x)) && !!c.getAttribute('aria-controls'));
      const E2 = ctrls.length >= 4 && ctrls.every((c) => !!c.closest('h1,h2,h3,h4,h5,h6,[role=heading]'));
      const E3 = ctrls.length >= 4 && ctrls.some((c) => c.getAttribute('aria-expanded') === 'false');
      return { E1, E2, E3, native: false };
    });
    await page.close();
    return { E1: r.E1, E2: r.E2, E3: r.E3 };
  },

  async 'data-table'(ctx, id) {
    const page = await open(ctx, id);
    const r = await page.evaluate(() => {
      const t = document.querySelector('table, [role=table], [role=grid]');
      const E1 = !!t && (!!t.querySelector('caption') || !!t.getAttribute('aria-label') || !!t.getAttribute('aria-labelledby'));
      const ths = [...document.querySelectorAll('th, [role=columnheader]')];
      const E2 = ths.length >= 4 && ths.filter((h) => h.querySelector('button')).length >= 4;
      return { E1, E2 };
    });
    await clickFirst(page, [page.locator('thead button, th button'), page.locator('th[role=button], th[tabindex]'), page.locator('th, [role=columnheader]')]);
    r.E3 = await page.evaluate(
      () => [...document.querySelectorAll('[aria-sort]')].filter((e) => /^(ascending|descending)$/.test(e.getAttribute('aria-sort'))).length === 1,
    );
    await page.close();
    return r;
  },
};

const out = [];
for (const id of ids) {
  const component = id.split('__')[2];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  let res;
  try {
    res = await checks[component](ctx, id);
  } catch (e) {
    res = { error: String(e.message ?? e) };
  }
  await ctx.close();
  const score = ['E1', 'E2', 'E3'].filter((k) => res[k] === true).length;
  out.push({ id, component, checks: res, score });
  console.log(`${id}: ${score}/3 ${JSON.stringify(res)}`);
}
writeFileSync(outFile, JSON.stringify(out, null, 2) + '\n');
await browser.close();
await server.close();
