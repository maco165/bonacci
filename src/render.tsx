import { renderToString } from 'preact-render-to-string';
import type { SourceId } from './content/sources';
import { Cites } from './lib/cite';
import { Root } from './lib/link';
import { NOT_FOUND, PAGES } from './pages';
import { SITE } from './site';
import { Frame } from './views/Frame';

/** 組み立てたあとの部品の置き場所。islands は、動く部品ごとに先に読むファイル */
export type Assets = { css: string; js: string; islands: Record<string, string[]> };

const FONTS = 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,700..900&family=Zen+Kaku+Gothic+New:wght@500;700;900&display=swap';
const text = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

/** 道のページを、まるごと HTML にする。無い道は null */
export function render(path: string, assets: Assets) {
  const page = [...PAGES, NOT_FOUND].find((p) => p.path === path);
  if (!page) return null;
  // 404 は、どの深さの道からも同じファイルが返るので、相対にできない
  const root = page === NOT_FOUND ? SITE.base : '../'.repeat(path.split('/').length - 1) || './';
  const at = (file: string) => (file.startsWith('/') ? file : root + file);
  const url = SITE.origin + SITE.base + path;
  const cites: SourceId[] = [];
  const body = renderToString(
    <Root.Provider value={root}>
      <Cites.Provider value={cites}>
        <Frame menu={page.menu}><page.Body /></Frame>
      </Cites.Provider>
    </Root.Provider>,
  );
  const names = new Set([...body.matchAll(/data-island="(\w+)"/g)].map((m) => m[1]));
  const files = new Set([...names].flatMap((name) => assets.islands[name] ?? []));
  const head = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    `<title>${text(page.title)}</title>`,
    ...(page === NOT_FOUND
      ? ['<meta name="robots" content="noindex">']
      : [
          `<meta name="description" content="${text(page.description)}">`,
          `<link rel="canonical" href="${url}">`,
          `<meta property="og:type" content="${page.article ? 'article' : 'website'}">`,
          `<meta property="og:site_name" content="${SITE.name}">`,
          `<meta property="og:title" content="${text(page.title)}">`,
          `<meta property="og:description" content="${text(page.description)}">`,
          `<meta property="og:url" content="${url}">`,
          `<meta property="og:image" content="${SITE.origin + SITE.base}og.png">`,
          '<meta property="og:locale" content="ja_JP">',
          '<meta name="twitter:card" content="summary_large_image">',
        ]),
    '<meta name="theme-color" content="#2340b8">',
    `<link rel="icon" href="${at('favicon-32.png')}" type="image/png" sizes="32x32">`,
    `<link rel="icon" href="${at('favicon.svg')}" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="${at('apple-touch-icon.png')}">`,
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    `<link rel="stylesheet" href="${text(FONTS)}">`,
    `<link rel="stylesheet" href="${at(assets.css)}">`,
    ...(names.size ? [...[...files].map((f) => `<link rel="modulepreload" href="${at(f)}">`), `<script type="module" src="${at(assets.js)}"></script>`] : []),
  ];
  return `<!DOCTYPE html>\n<html lang="ja" data-root="${root}">\n<head>\n${head.join('\n')}\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
}

/** 検索エンジンに渡す、全部のページの一覧 */
export const sitemap = () =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map((p) => `<url><loc>${SITE.origin + SITE.base + p.path}</loc></url>`).join('\n')}\n</urlset>\n`;
