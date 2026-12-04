import { cpSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { basename, relative, sep } from 'node:path';

const source = fileURLToPath(new URL('../site/', import.meta.url));
const output = fileURLToPath(new URL('../dist/', import.meta.url));
const excluded = new Set(['archive', 'old content', 'CONSULTS']);

cpSync(source, output, {
  recursive: true,
  filter(path) {
    const [topLevel] = relative(source, path).split(sep);
    return !excluded.has(topLevel) && !basename(path).startsWith('.') && !/\.mov$/i.test(path);
  },
});
