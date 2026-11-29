// Runs the audit, lint and extended checks on the hand-written reference components in validation/.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const env = { ...process.env, AUDIT_SET: 'validation' };
for (const s of ['run-audit.mjs', 'run-eslint.mjs', 'run-extended.mjs']) {
  console.log(`\n== ${s} (validation set)`);
  const r = spawnSync(process.execPath, [join(root, 'scripts', s)], { env, stdio: 'inherit', cwd: root });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
