// Static accessibility analysis (PROTOCOL 5.3): eslint-plugin-jsx-a11y, recommended rules.
// Usage: node scripts/run-eslint.mjs          (study data in data/code)
//        AUDIT_SET=validation node scripts/run-eslint.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, basename } from 'node:path';
import { ESLint } from 'eslint';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import tseslint from 'typescript-eslint';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const validation = process.env.AUDIT_SET === 'validation';
const pattern = validation ? 'validation/*.tsx' : 'data/code/*.tsx';
const outFile = join(root, 'results', validation ? 'eslint-validation.json' : 'eslint.json');
mkdirSync(join(root, 'results'), { recursive: true });

const eslint = new ESLint({
  cwd: root,
  overrideConfigFile: true,
  overrideConfig: [
    {
      files: ['**/*.tsx'],
      languageOptions: { parser: tseslint.parser, parserOptions: { ecmaFeatures: { jsx: true } } },
      plugins: { 'jsx-a11y': jsxA11y },
      rules: jsxA11y.flatConfigs.recommended.rules,
    },
  ],
});

const results = await eslint.lintFiles([pattern]);
const out = results.map((r) => ({
  id: basename(r.filePath, '.tsx'),
  parseError: r.messages.some((m) => m.fatal),
  problems: r.messages.filter((m) => !m.fatal).length,
  rules: [...new Set(r.messages.filter((m) => !m.fatal).map((m) => m.ruleId))],
}));
writeFileSync(outFile, JSON.stringify(out, null, 2) + '\n');
for (const r of out) console.log(`${r.id}: ${r.parseError ? 'PARSE ERROR' : r.problems + ' problems'} ${r.rules.join(', ')}`);
