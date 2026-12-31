/// <reference types="vitest/config" />
import { globSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** 開発中も、公開するのと同じ HTML を開くたびに作って返す (公開用は scripts/prerender.mjs) */
const pages: Plugin = {
  name: 'bonacci-pages',
  configureServer(server) {
    return () => {
      server.middlewares.use(async (req, res, next) => {
        try {
          const url = req.originalUrl ?? '/';
          const path = url.replace(/[?#].*$/, '').replace(/^\//, '').replace(/index\.html$/, '');
          if (path.startsWith('art/')) {
            const { arts } = await server.ssrLoadModule('/src/art.ts');
            const svg = new Map<string, string>(arts()).get(path);
            if (!svg) return next();
            res.setHeader('Content-Type', 'image/svg+xml');
            return res.end(svg);
          }
          const { render } = await server.ssrLoadModule('/src/render.tsx');
          const html = render(path, { css: '/src/styles/site.css', js: '/src/client.ts', islands: {}, data: (key: string) => [`/src/${key}.tsx`] });
          if (!html) return next();
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(await server.transformIndexHtml(url, html));
        } catch (e) {
          next(e);
        }
      });
    };
  },
};

export default defineConfig({
  // どこに置いても動くように、部品への道は相対にする
  base: './',
  appType: 'custom',
  plugins: [pages],
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
  build: {
    manifest: true,
    modulePreload: { polyfill: false },
    rolldownOptions: {
      // 問題と動く図は、名前 (default) のまま、ページから 1 つずつ読む
      input: ['src/client.ts', 'src/styles/site.css', ...globSync('src/{drills,plays}/*.tsx')],
      preserveEntrySignatures: 'exports-only',
    },
  },
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    testTimeout: 30_000, // 全部の数を試すテストが、混んだ機械で時間切れにならない長さ
    css: { include: /\.css\?raw$/ }, // 文字として読む CSS (src/art.ts) を、空にしない
  },
});
