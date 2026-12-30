// 単元の問題・動く図・読み物を、1 枚の絵に並べて目で確かめる。
// npm run look -- area-triangle slope のように、単元の名前を並べる。絵は .look/ に出る。先頭に dark と書くと、暗い色で撮る
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, '.look');
const args = process.argv.slice(2);
const dark = args[0] === 'dark';
const ids = dark ? args.slice(1) : args;
const PAGE = 1500; // 1 枚の高さ
await mkdir(out, { recursive: true });
const css = await readFile(path.join(root, 'src/styles/site.css'), 'utf-8');
const server = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const browser = await chromium.launch();
try {
  const { sheet } = await server.ssrLoadModule('/src/dev/sheet.tsx');
  await Promise.all(ids.map(async (id) => {
    const page = await browser.newPage({ viewport: { width: 1500, height: PAGE }, colorScheme: dark ? 'dark' : 'light' });
    await page.setContent(`<!DOCTYPE html><html lang="ja" data-root="./"><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&family=STIX+Two+Text:ital,wght@0,500;1,500&display=swap"><style>${css}
      body{padding:10px;font-size:15px}.sheet{columns:4;column-gap:10px}.card{break-inside:avoid;border:1px solid var(--line);border-radius:4px;padding:10px;margin-bottom:10px;background:var(--card);--face:var(--card)}
      .card h1{font-size:24px}.card h2{font-size:17px;word-break:normal}.card .prose{font-size:15px;line-height:1.7}.card .prose h2{font-size:18px;margin:6px 0 0}.card p{margin:6px 0}.card>small{color:var(--soft)}.card ul{padding-left:1.2em;margin:4px 0}.looks{grid-template-columns:1fr 1fr}
    </style></head><body>${sheet(id)}</body></html>`, { waitUntil: 'networkidle' });
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let i = 0; i * PAGE < height; i++) {
      const file = path.join(out, `${id}${dark ? '-dark' : ''}-${i + 1}.png`);
      await page.screenshot({ path: file, fullPage: true, clip: { x: 0, y: i * PAGE, width: 1500, height: Math.min(PAGE, height - i * PAGE) } });
      console.log(path.relative(root, file));
    }
    await page.close();
  }));
} finally {
  await browser.close();
  await server.close();
}
