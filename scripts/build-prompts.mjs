// Builds the 48 frozen prompts (6 components x 4 models x 2 conditions)
// from prompts/components.json and writes prompts/prompts.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const spec = JSON.parse(readFileSync(join(root, 'prompts', 'components.json'), 'utf8'));

const prompts = [];
for (const model of spec.models) {
  for (const cond of spec.conditions) {
    for (const comp of spec.components) {
      let text = spec.templateA.replace('{DESCRIPTION}', comp.description);
      if (cond.id === 'B') {
        // The accessibility sentence is inserted before the final output instruction,
        // so both conditions end with the same "Return only the code" instruction.
        const marker = ' Return only the code';
        const i = text.lastIndexOf(marker);
        text = text.slice(0, i) + spec.accessibilitySuffix + text.slice(i);
      }
      prompts.push({
        id: `${model.id}__${cond.id}__${comp.id}`,
        model: model.id,
        modelId: model.modelId,
        condition: cond.id,
        component: comp.id,
        prompt: text,
      });
    }
  }
}

writeFileSync(join(root, 'prompts', 'prompts.json'), JSON.stringify(prompts, null, 2) + '\n');
console.log(`Wrote ${prompts.length} prompts`);
