import {copyFileSync, mkdirSync} from 'node:fs';
const here = name => new URL(name, import.meta.url);
mkdirSync(here('public/lookup/'), { recursive: true });
for (const name of ['data.mjs','index.mjs']) {
  copyFileSync(here('lookup/' + name), here('public/lookup/' + name));
}
copyFileSync(here('../plugins/aeo-inspector/assets/aeo.png'),here('public/aeo.png'));
