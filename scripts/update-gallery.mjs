import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const imageExtension = /\.(?:avif|gif|jpe?g|png|webp)$/i;
const gallery = /(<div class="photo-grid">)\s*[\s\S]*?(\s*<\/div>)/;
const projectFolders = ['new-art-site', 'deformative-signal'];
let updated = 0;

for (const folder of projectFolders) {
  const page = new URL(`../site/${folder}/index.html`, import.meta.url);
  if (!existsSync(page)) continue;

  const html = readFileSync(page, 'utf8');
  const current = html.match(gallery);
  if (!current) throw new Error(`Gallery markup missing in ${folder}`);

  const existing = new Map(
    Array.from(current[0].matchAll(/<a href="([^"]+)"><img [^\n]+<\/a>/g),
      ([markup, href]) => [href, markup]),
  );
  const images = readdirSync(new URL('pics/', page), { withFileTypes: true })
    .filter(file => file.isFile() && !file.name.startsWith('.') && imageExtension.test(file.name))
    .map(file => `pics/${encodeURIComponent(file.name)}`)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

  const imagePaths = new Set(images);
  const ordered = [
    ...Array.from(existing.keys()).filter(src => imagePaths.has(src)),
    ...images.filter(src => !existing.has(src)),
  ];
  const entries = ordered.map(src => existing.get(src) ??
    `<a href="${src}"><img src="${src}" alt="Deformative Signal project documentation" loading="lazy"></a>`);
  const markup = [current[1], ...entries.map(entry => `        ${entry}`), '      </div>'].join('\n');
  const result = html.replace(gallery, () => markup);
  if (result !== html) writeFileSync(page, result);
  console.log(`${folder}: ${entries.length} gallery photos`);
  updated++;
}

if (!updated) throw new Error('No Deformative Signal page found');
