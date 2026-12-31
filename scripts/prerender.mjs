// vite build のあとに、全部のページを HTML にして dist に書く (npm run build の最後の段)
import { mkdir, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'vite';

const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const manifestFile = path.join(dist, '.vite/manifest.json');
const manifest = JSON.parse(await readFile(manifestFile, 'utf8'));

/** そのファイルと、そこから読まれるファイル */
const files = (key) => [manifest[key].file, ...(manifest[key].imports ?? []).flatMap(files)];
const islands = Object.fromEntries(
  Object.keys(manifest).flatMap((key) => {
    const name = /^src\/islands\/(\w+)\.tsx$/.exec(key)?.[1];
    return name ? [[name, [...new Set(files(key))]]] : [];
  }),
);
const data = (key) => [...new Set(files(`src/${key}.tsx`))];
const assets = { css: manifest['src/styles/site.css'].file, js: manifest['src/client.ts'].file, islands, data };

const server = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const { render, sitemap } = await server.ssrLoadModule('/src/render.tsx');
  const { PAGES } = await server.ssrLoadModule('/src/pages.tsx');
  for (const { path: to } of PAGES) {
    await mkdir(path.join(dist, to), { recursive: true });
    await writeFile(path.join(dist, to, 'index.html'), render(to, assets));
  }
  const { arts } = await server.ssrLoadModule('/src/art.ts');
  await mkdir(path.join(dist, 'art'));
  const drawn = arts();
  for (const [to, svg] of drawn) await writeFile(path.join(dist, to), svg);
  await writeFile(path.join(dist, '404.html'), render('404.html', assets));
  await writeFile(path.join(dist, 'sitemap.xml'), sitemap());
  await unlink(manifestFile); // 公開には要らない
  await rmdir(path.dirname(manifestFile));
  console.log(`${PAGES.length} ページと 404.html・sitemap.xml、絵 ${drawn.length} 枚を書きました`);
} finally {
  await server.close();
}
