/// <reference types="vitest/config" />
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
          const { render } = await server.ssrLoadModule('/src/render.tsx');
          const html = render(path, { css: '/src/styles/site.css', js: '/src/client.ts', islands: {} });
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
    rolldownOptions: { input: ['src/client.ts', 'src/styles/site.css'] },
  },
  test: { include: ['tests/**/*.test.{ts,tsx}'] },
});
