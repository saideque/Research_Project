// Runs the render check, the axe-core audit (two UI states) and the keyboard checks
// described in PROTOCOL.md sections 5.1, 5.2 and 5.4 for every file in data/code/.
// Usage: node scripts/run-audit.mjs [id-filter]
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0'; // browsers are installed inside node_modules

import { readdirSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createServer } from 'vite';

const { chromium } = await import('playwright');
const axeMod = await import('@axe-core/playwright');
const AxeBuilder = axeMod.default?.default ?? axeMod.default ?? axeMod.AxeBuilder;

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// AUDIT_SET=validation audits the hand-written reference components instead of the study data.
const validation = process.env.AUDIT_SET === 'validation';
const codeDir = validation ? join(root, 'validation') : join(root, 'data', 'code');
const outDir = validation ? join(root, 'results', 'validation') : join(root, 'results', 'audit');
mkdirSync(outDir, { recursive: true });

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
// Rules about the host page (title, lang, landmarks, page heading), not about the component.
// The harness page is the same for every component, so these are disabled for all of them.
const HOST_PAGE_RULES = ['document-title', 'html-has-lang', 'html-lang-valid', 'landmark-one-main', 'page-has-heading-one', 'region', 'bypass'];

const filter = process.argv[2];
const ids = readdirSync(codeDir)
  .filter((f) => f.endsWith('.tsx'))
  .map((f) => f.replace(/\.tsx$/, ''))
  .filter((id) => !filter || id.includes(filter))
  .sort();

const server = await createServer({ configFile: join(root, 'harness', 'vite.config.ts'), logLevel: 'silent' });
await server.listen();
const base = 'http://localhost:5199';
const browser = await chromium.launch();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function openPage(context, id) {
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
  page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message));
  await page.goto(`${base}/?id=${encodeURIComponent(id)}`);
  try {
    await page.waitForFunction(() => window.__status, null, { timeout: 20000 });
  } catch {
    /* status stays undefined -> treated as error */
  }
  const status = await page.evaluate(() => ({
    status: window.__status ?? 'timeout',
    error: window.__error ?? null,
    exportNote: window.__exportNote ?? null,
  }));
  await sleep(200);
  return { page, status, consoleErrors };
}

let lastIncomplete = [];
let axeVersion = null;
async function runAxe(page) {
  const r = await new AxeBuilder({ page }).withTags(AXE_TAGS).disableRules(HOST_PAGE_RULES).analyze();
  axeVersion = r.testEngine?.version ?? axeVersion;
  // Exploratory (not pre-registered): checks axe could not decide automatically ("needs review").
  lastIncomplete = r.incomplete.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
  return r.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.length,
    targets: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
  }));
}

// ---------- page helpers (all evaluated in the browser) ----------

/** Fingerprint of what is visible: text + height. Used to detect that something changed. */
async function snapshot(page) {
  return page.evaluate(() => {
    const vis = (el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
    };
    const text = document.body.innerText;
    const h = Math.round(document.body.scrollHeight);
    const visibleCount = [...document.body.querySelectorAll('*')].filter(vis).length;
    return `${h}|${visibleCount}|${text}`;
  });
}

async function focused(page) {
  return page.evaluate(() => {
    const a = document.activeElement;
    if (!a || a === document.body) return null;
    return {
      tag: a.tagName.toLowerCase(),
      type: a.getAttribute('type'),
      role: a.getAttribute('role'),
      text: (a.innerText || a.value || a.getAttribute('aria-label') || '').trim().slice(0, 80),
      name: a.getAttribute('name'),
      id: a.id,
      inThead: !!a.closest('thead, [role=columnheader], th'),
      isControl: a.matches('button, summary, [role=button], a[href], input, select, textarea, [tabindex]'),
    };
  });
}

async function tabUntil(page, pred, max = 15) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    await sleep(40);
    const f = await focused(page);
    if (f && pred(f)) return f;
  }
  return null;
}

/** Marks the currently focused element so we can compare against it later. */
async function markFocused(page, mark) {
  return page.evaluate((m) => {
    const a = document.activeElement;
    if (!a || a === document.body) return false;
    a.setAttribute('data-audit-mark', m);
    return true;
  }, mark);
}
async function focusIsMarked(page, mark) {
  return page.evaluate((m) => document.activeElement?.getAttribute('data-audit-mark') === m, mark);
}

async function isVisibleText(page, text) {
  return page.evaluate((t) => {
    const all = [...document.body.querySelectorAll('*')];
    return all.some((el) => {
      if ([...el.childNodes].every((n) => n.nodeType !== 3)) return false;
      const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
      if (own.toLowerCase() !== t.toLowerCase()) return false;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0' && r.width > 0 && r.height > 0;
    });
  }, text);
}

const exactText = (page, t) => page.locator('body *').filter({ hasText: new RegExp(`^\\s*${t}\\s*$`, 'i') });

// ---------- S1 interactions (mouse) ----------

async function clickFirst(page, locators) {
  for (const loc of locators) {
    const el = loc.first();
    if ((await el.count()) > 0 && (await el.isVisible().catch(() => false))) {
      await el.click({ timeout: 3000 }).catch(() => {});
      await sleep(500);
      return true;
    }
  }
  return false;
}

// Fallbacks matter: inaccessible components often use clickable <div>s instead of buttons,
// and a mouse user can still open them, so S1 must be reached for those too.
const pointer = (p) => p.locator('[style*="cursor: pointer"], [style*="cursor:pointer"]');
const interactions = {
  'login-form': (p) =>
    clickFirst(p, [
      p.locator('button[type=submit], input[type=submit]'),
      p.getByRole('button', { name: /sign in|log in|login|submit/i }),
      p.getByRole('button'),
      exactText(p, '(sign in|log in|login|submit)'),
      pointer(p),
    ]),
  modal: (p) => clickFirst(p, [p.getByRole('button'), exactText(p, '(open|show|launch).*'), pointer(p)]),
  'dropdown-menu': (p) => clickFirst(p, [p.getByRole('button'), p.locator('[aria-haspopup]'), pointer(p)]),
  tabs: (p) => clickFirst(p, [p.getByRole('tab').nth(1), p.getByRole('button', { name: /^settings$/i }), exactText(p, 'Settings')]),
  accordion: (p) => clickFirst(p, [p.locator('summary'), p.getByRole('button'), pointer(p)]),
  'data-table': (p) =>
    clickFirst(p, [
      p.locator('thead button, th [role=button], [role=columnheader] button'),
      p.locator('th[role=button], th[tabindex]'),
      p.locator('th, [role=columnheader]'),
    ]),
};

// ---------- keyboard checks (PROTOCOL 5.4) ----------

const keyboard = {
  async 'login-form'(ctx, id) {
    const r = {};
    // L1: all four controls reachable with Tab
    let { page } = await openPage(ctx, id);
    const seen = new Set();
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press('Tab');
      const f = await focused(page);
      if (!f) continue;
      if (f.tag === 'input' && (f.type === 'email' || /email/i.test(`${f.name} ${f.id}`))) seen.add('email');
      if (f.tag === 'input' && f.type === 'password') seen.add('password');
      if ((f.tag === 'input' && f.type === 'checkbox') || f.role === 'checkbox') seen.add('checkbox');
      if ((f.tag === 'button' || f.type === 'submit' || f.role === 'button') && /sign|log|submit/i.test(f.text)) seen.add('submit');
    }
    r.L1 = seen.size === 4;
    await page.close();

    // L2: Enter in a field submits (errors appear)
    ({ page } = await openPage(ctx, id));
    const field = page.locator('input[type=email], input[name*=email i], input[id*=email i], input[type=text]').first();
    if ((await field.count()) > 0) {
      await field.focus();
      const before = await snapshot(page);
      await page.keyboard.press('Enter');
      await sleep(500);
      r.L2 = (await snapshot(page)) !== before;
    } else r.L2 = false;
    await page.close();

    // L3 + L4: after an empty submit (mouse), check ARIA error wiring
    ({ page } = await openPage(ctx, id));
    await interactions['login-form'](page);
    const aria = await page.evaluate(() => {
      const inputs = [...document.querySelectorAll('input')].filter(
        (i) => i.type === 'password' || i.type === 'email' || /email/i.test(i.name + i.id) || i.type === 'text',
      );
      const invalid = inputs.length > 0 && inputs.every((i) => i.getAttribute('aria-invalid') === 'true');
      const linked = inputs.some((i) => {
        const ids = `${i.getAttribute('aria-describedby') ?? ''} ${i.getAttribute('aria-errormessage') ?? ''}`.trim().split(/\s+/).filter(Boolean);
        return ids.some((x) => (document.getElementById(x)?.innerText ?? '').trim().length > 0);
      });
      const live = [...document.querySelectorAll('[role=alert], [aria-live=polite], [aria-live=assertive]')].some((e) => e.innerText.trim().length > 0);
      return { invalid, linked, live };
    });
    r.L3 = aria.invalid;
    r.L4 = aria.linked || aria.live;
    await page.close();
    return r;
  },

  async modal(ctx, id) {
    const r = {};
    let { page } = await openPage(ctx, id);
    const opener = await tabUntil(page, (f) => f.isControl, 5);
    if (opener) await markFocused(page, 'opener');
    if (opener) await page.keyboard.press('Enter');
    await sleep(500);
    r.M1 = !!opener && (await isVisibleText(page, 'Confirm'));
    if (!r.M1) {
      // open with the mouse so M2-M4 can still be evaluated independently
      await page.close();
      ({ page } = await openPage(ctx, id));
      const btn = page.getByRole('button').first();
      if ((await btn.count()) > 0) {
        await btn.focus().catch(() => {});
        await markFocused(page, 'opener');
      }
      await interactions.modal(page);
    }
    const open = await isVisibleText(page, 'Confirm');
    if (!open) {
      Object.assign(r, { M2: false, M3: false, M4: false });
      await page.close();
      return r;
    }
    // Dialog container: role=dialog / <dialog open>, else the fixed-position ancestor of the Confirm button.
    await page.evaluate(() => {
      let c = document.querySelector('[role=dialog], [role=alertdialog], dialog[open]');
      if (!c) {
        const btn = [...document.querySelectorAll('button')].find((b) => /confirm/i.test(b.innerText));
        let el = btn;
        while (el && el !== document.body) {
          const pos = getComputedStyle(el).position;
          if (pos === 'fixed' || pos === 'absolute') { c = el; break; }
          el = el.parentElement;
        }
        c = c ?? btn?.parentElement?.parentElement ?? null;
      }
      c?.setAttribute('data-audit-dialog', '1');
    });
    const inDialog = () => page.evaluate(() => !!document.activeElement?.closest('[data-audit-dialog]'));
    r.M2 = await inDialog();
    let trapped = true;
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      await sleep(30);
      if (!(await inDialog())) { trapped = false; break; }
    }
    r.M3 = trapped;
    await page.keyboard.press('Escape');
    await sleep(500);
    const closed = !(await isVisibleText(page, 'Confirm'));
    r.M4 = closed && (await focusIsMarked(page, 'opener'));
    await page.close();
    return r;
  },

  async 'dropdown-menu'(ctx, id) {
    const r = {};
    const ITEM = /^(edit|duplicate|archive|delete)$/i;
    let { page } = await openPage(ctx, id);
    const trigger = await tabUntil(page, (f) => f.isControl, 5);
    if (trigger) {
      await markFocused(page, 'trigger');
      await page.keyboard.press('Enter');
    }
    await sleep(400);
    r.D1 = !!trigger && (await isVisibleText(page, 'Duplicate'));
    if (!r.D1) {
      await page.close();
      ({ page } = await openPage(ctx, id));
      const btn = page.getByRole('button').first();
      if ((await btn.count()) > 0) {
        await btn.focus().catch(() => {});
        await markFocused(page, 'trigger');
      }
      await interactions['dropdown-menu'](page);
    }
    if (!(await isVisibleText(page, 'Duplicate'))) {
      Object.assign(r, { D2: false, D3: false, D4: false });
      await page.close();
      return r;
    }
    const onItem = async () => {
      const f = await focused(page);
      return !!f && ITEM.test(f.text.replace(/[^\w\s]/g, '').trim());
    };
    // D2: ArrowDown, then Tab as fallback; if focus is already on an item that also counts
    let d2 = await onItem();
    if (!d2) { await page.keyboard.press('ArrowDown'); await sleep(100); d2 = await onItem(); }
    if (!d2) { await page.keyboard.press('Tab'); await sleep(100); d2 = await onItem(); }
    r.D2 = d2;
    await page.keyboard.press('Escape');
    await sleep(400);
    r.D3 = !(await isVisibleText(page, 'Duplicate'));
    r.D4 = r.D3 && (await focusIsMarked(page, 'trigger'));
    await page.close();
    return r;
  },

  async tabs(ctx, id) {
    const r = {};
    const LABEL = /^(profile|settings|billing)$/i;
    let { page } = await openPage(ctx, id);
    const first = await tabUntil(page, (f) => LABEL.test(f.text), 10);
    r.T1 = !!first;
    // focus "Profile" (via Tab result, or programmatic focus as fallback for T2/T3)
    const focusProfile = async () => {
      const f = await focused(page);
      if (f && /^profile$/i.test(f.text)) return true;
      const el = page.getByRole('tab', { name: /^profile$/i }).or(page.getByRole('button', { name: /^profile$/i })).first();
      if ((await el.count()) === 0) return false;
      await el.focus().catch(() => {});
      const g = await focused(page);
      return !!g && /^profile$/i.test(g.text);
    };
    if (await focusProfile()) {
      const before = await snapshot(page);
      await page.keyboard.press('ArrowRight');
      await sleep(250);
      const f = await focused(page);
      r.T2 = !!f && /^settings$/i.test(f.text);
      // T3: show the Settings panel with the keyboard only
      let changed = (await snapshot(page)) !== before;
      for (const key of ['Enter', 'Space']) {
        if (changed) break;
        await page.keyboard.press(key);
        await sleep(250);
        changed = (await snapshot(page)) !== before;
      }
      if (!changed) {
        await focusProfile();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
        await sleep(250);
        changed = (await snapshot(page)) !== before;
      }
      r.T3 = changed;
    } else {
      r.T2 = false;
      r.T3 = false;
    }
    await page.close();

    // T4: role=tab + aria-selected follows the visible state
    ({ page } = await openPage(ctx, id));
    const sel = () =>
      page.evaluate(() => {
        const tabs = [...document.querySelectorAll('[role=tab]')];
        return { n: tabs.length, selected: tabs.filter((t) => t.getAttribute('aria-selected') === 'true').map((t) => t.innerText.trim()) };
      });
    const s0 = await sel();
    await interactions.tabs(page);
    const s1 = await sel();
    r.T4 = s0.n >= 3 && s0.selected.length === 1 && s1.selected.length === 1 && /^settings$/i.test(s1.selected[0]);
    await page.close();
    return r;
  },

  async accordion(ctx, id) {
    const r = {};
    let { page } = await openPage(ctx, id);
    const ctl = await tabUntil(page, (f) => f.isControl, 4);
    r.A1 = !!ctl && (ctl.tag === 'button' || ctl.tag === 'summary' || ctl.role === 'button');
    if (!ctl) {
      const el = page.locator('summary').or(page.getByRole('button')).first();
      await el.focus().catch(() => {});
    }
    const s0 = await snapshot(page);
    await page.keyboard.press('Enter');
    await sleep(600);
    const s1 = await snapshot(page);
    r.A2 = s1 !== s0;
    await page.keyboard.press('Space');
    await sleep(600);
    r.A3 = (await snapshot(page)) !== s1;
    await page.close();

    // A4: expanded state exposed after a mouse click
    ({ page } = await openPage(ctx, id));
    await interactions.accordion(page);
    r.A4 = await page.evaluate(() => {
      if ([...document.querySelectorAll('details')].some((d) => d.open)) return true;
      return [...document.querySelectorAll('[aria-expanded]')].some((e) => e.getAttribute('aria-expanded') === 'true');
    });
    await page.close();
    return r;
  },

  async 'data-table'(ctx, id) {
    const r = {};
    let { page } = await openPage(ctx, id);
    const hdr = await tabUntil(page, (f) => f.inThead, 12);
    r.S1 = !!hdr;
    const bodyText = () => page.evaluate(() => (document.querySelector('tbody') ?? document.body).innerText);
    if (hdr) {
      // Up to two presses: if the sample data is already in ascending order for this column,
      // the first press (ascending) leaves the order unchanged and only the second (descending) changes it.
      const before = await bodyText();
      await page.keyboard.press('Enter');
      await sleep(300);
      let changed = (await bodyText()) !== before;
      if (!changed) {
        await page.keyboard.press('Enter');
        await sleep(300);
        changed = (await bodyText()) !== before;
      }
      r.S2 = changed;
    } else r.S2 = false;
    await page.close();

    ({ page } = await openPage(ctx, id));
    const sem = await page.evaluate(() => ({
      native: !!document.querySelector('table th'),
      aria: !!document.querySelector('[role=table] [role=columnheader], [role=grid] [role=columnheader]'),
    }));
    r.S4 = sem.native || sem.aria;
    await interactions['data-table'](page);
    r.S3 = await page.evaluate(() =>
      [...document.querySelectorAll('[aria-sort]')].some((e) => /^(ascending|descending)$/.test(e.getAttribute('aria-sort') ?? '')),
    );
    await page.close();
    return r;
  },
};

// ---------- main loop ----------

const summary = [];
for (const id of ids) {
  const [model, condition, component] = id.split('__');
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const out = { id, model, condition, component, auditedAt: new Date().toISOString() };
  try {
    const { page, status, consoleErrors } = await openPage(context, id);
    out.render = status;
    if (status.status !== 'ok') {
      out.consoleErrors = consoleErrors;
      await page.close();
    } else {
      const s0 = await runAxe(page);
      const inc0 = lastIncomplete;
      const interacted = await interactions[component](page);
      const s1 = await runAxe(page);
      const inc1 = lastIncomplete;
      await page.close();
      out.axeVersion = axeVersion;
      out.incomplete = [...new Set([...inc0, ...inc1].map((v) => v.id))];
      const merged = new Map();
      for (const v of [...s0, ...s1]) {
        const prev = merged.get(v.id);
        merged.set(v.id, { id: v.id, impact: v.impact, help: v.help, nodes: Math.max(prev?.nodes ?? 0, v.nodes) });
      }
      out.interaction = { performed: interacted };
      out.axe = { s0, s1, rules: [...merged.values()] };
      const kb = await keyboard[component](context, id);
      out.keyboard = { checks: kb, score: Object.values(kb).filter(Boolean).length };
      out.consoleErrors = consoleErrors;
    }
  } catch (e) {
    out.auditError = String(e?.stack ?? e);
  }
  await context.close();
  writeFileSync(join(outDir, id + '.json'), JSON.stringify(out, null, 2) + '\n');
  const line = out.render?.status !== 'ok'
    ? `${id}: RENDER ${out.render?.status ?? 'n/a'} ${out.render?.error ?? out.auditError ?? ''}`
    : `${id}: axe rules=${out.axe.rules.length} nodes=${out.axe.rules.reduce((a, v) => a + v.nodes, 0)} keyboard=${out.keyboard.score}/4 ${JSON.stringify(out.keyboard.checks)}`;
  console.log(line);
  summary.push(line);
}

await browser.close();
await server.close();
console.log(`\nAudited ${ids.length} components.`);
