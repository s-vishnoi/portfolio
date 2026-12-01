import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const imageExtension = /\.(?:avif|gif|jpe?g|png|webp)$/i;
const videoExtension = /\.(?:mp4|webm)$/i;
const gallery = /(<div class="photo-grid">)\s*[\s\S]*?(\s*<\/div>)/;
const galleries = [
  { file: 'new-art-site/index.html', folder: 'pics/', alt: 'Deformative Signal project documentation' },
  { file: 'deformative-signal/index.html', folder: 'pics/', alt: 'Deformative Signal project documentation' },
  { file: 'signal-tech.html', folder: 'signal-tech-media/', alt: 'Deformative Signal workshop documentation', silent: true },
  { file: 'vj.html', folder: 'vj/', alt: 'VJ set documentation', captions: { 'vj/IMG_9037.mp4': 'lh-schubas, chicago' } },
];
let updated = 0;

for (const { file, folder, alt, silent, captions = {} } of galleries) {
  const page = new URL(`../site/${file}`, import.meta.url);
  if (!existsSync(page)) continue;

  const html = readFileSync(page, 'utf8');
  const current = html.match(gallery);
  if (!current) throw new Error(`Gallery markup missing in ${file}`);

  const existing = new Map(
    Array.from(current[0].matchAll(/<a href="([^"]+)"><img [^\n]+<\/a>|<video src="([^"]+)"[^\n]+<\/video>/g),
      ([markup, href, video]) => [href ?? video, markup]),
  );
  const directory = new URL(folder, page);
  const files = existsSync(directory) ? readdirSync(directory, { withFileTypes: true }) : [];
  const media = files
    .filter(entry => entry.isFile() && !entry.name.startsWith('.') &&
      (imageExtension.test(entry.name) || videoExtension.test(entry.name)))
    .map(entry => `${folder}${encodeURIComponent(entry.name)}`)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

  const mediaPaths = new Set(media);
  const ordered = [
    ...Array.from(existing.keys()).filter(src => mediaPaths.has(src)),
    ...media.filter(src => !existing.has(src)),
  ];
  const entries = ordered.map(src => {
    if (!videoExtension.test(src)) {
      return existing.get(src) ?? `<a href="${src}"><img src="${src}" alt="${alt}" loading="lazy"></a>`;
    }
    const caption = captions[src];
    const video = `<video src="${src}" autoplay muted loop controls playsinline preload="metadata" data-loop-player${silent ? ' data-silent' : ''} aria-label="${caption ?? `${alt} video`}"></video>`;
    return caption ? `<figure class="media-captioned">${video}<figcaption>${caption}</figcaption></figure>` : video;
  });
  const markup = [current[1], ...entries.map(entry => `        ${entry}`), '      </div>'].join('\n');
  const result = html.replace(gallery, () => markup);
  if (result !== html) writeFileSync(page, result);
  console.log(`${file}: ${entries.length} gallery items`);
  updated++;
}

if (!updated) throw new Error('No Deformative Signal page found');
