// 全部のページを書き出して、つながりと検索向けの書き方を確かめる
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SOURCES } from '../src/content/sources';
import { STORIES } from '../src/content/stories';
import { BONE, BONE_TOTAL, CLOCK, CLOCK_SECONDS, ERAS, since, SPANS } from '../src/content/tally';
import { STAGES } from '../src/content/themes';
import { NOT_FOUND, PAGES } from '../src/pages';
import { render, sitemap } from '../src/render';
import { MENU, SITE } from '../src/site';
import { RABBITS } from '../src/views/readings/Fibonacci';
import { count, signs } from './again';

const assets = { css: 'assets/site.css', js: 'assets/client.js', islands: { Sheep: ['assets/Sheep.js', 'assets/client.js'] } };
const html = Object.fromEntries(PAGES.map((p) => [p.path, render(p.path, assets)!]));
const ids = (s: string) => [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
const plain = (s: string) => s.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '').replaceAll('\u00a0', ' ').replaceAll('\u2060', '');

describe.each(PAGES.map((p) => [p.path || '(ホーム)', p] as const))('%s', (_, page) => {
  const doc = html[page.path];
  const here = new URL(SITE.origin + SITE.base + page.path);

  it('題と説明の長さ、見出し', () => {
    expect(page.title.length).toBeLessThanOrEqual(60);
    expect(page.description.length).toBeGreaterThanOrEqual(45);
    expect(page.description.length).toBeLessThanOrEqual(120);
    expect(count(doc, /<h1[ >]/g)).toBe(1);
    expect(doc).toContain(`<link rel="canonical" href="${here}">`);
    expect(doc).not.toMatch(/window\.claude|claude:|undefined|NaN|\[object/);
  });
  it('見出しの段が飛ばない', () => {
    const levels = [...doc.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
    expect(levels.filter((v, i) => v - (levels[i - 1] ?? 0) > 1)).toEqual([]);
  });
  it('id が重ならず、リンクと # の行き先がある', () => {
    const own = ids(doc);
    expect(own.filter((id, i) => own.indexOf(id) !== i)).toEqual([]);
    for (const [, href] of doc.matchAll(/<a [^>]*?href="([^"]+)"/g)) {
      const to = new URL(href.replaceAll('&amp;', '&'), here);
      if (to.origin !== SITE.origin) continue;
      const path = to.pathname.slice(SITE.base.length);
      expect(Object.keys(html), href).toContain(path);
      if (to.hash) expect(ids(html[path]), href).toContain(to.hash.slice(1));
    }
  });
  it('部品と画像への道が、このページから見て正しい', () => {
    for (const file of [assets.css, assets.js, 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png']) {
      if (file === assets.js && !doc.includes('data-island')) continue;
      const links = [...doc.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => new URL(m[1], here).pathname);
      expect(links).toContain(SITE.base + file);
    }
  });
  it('選ばれているメニューは 1 つ', () => {
    const nav = /<nav aria-label="メニュー">([\s\S]*?)<\/nav>/.exec(doc)![1];
    expect(count(nav, /<a /g)).toBe(MENU.length);
    expect([...nav.matchAll(/<a [^>]*aria-current="page"[^>]*>(?:<svg[\s\S]*?<\/svg>)?([^<]+)/g)].map((m) => m[1])).toEqual([MENU.find(([to]) => to === page.menu)![1]]);
  });
  it('絵には、読み上げの名前があるか、飾りの印がある', () => {
    for (const [tag] of doc.matchAll(/<svg[^>]*>/g)) expect(tag).toMatch(/aria-hidden="true"|role="img" aria-label="[^"]+"/);
    for (const [tag] of doc.matchAll(/<[^>]*role="img"[^>]*>/g)) expect(tag).toMatch(/aria-label="[^"]+"/);
  });
  it('出典の番号と一覧が合う', () => {
    const cited = new Set([...doc.matchAll(/href="#s(\d+)"/g)].map((m) => Number(m[1])));
    const listed = ids(doc).filter((id) => /^s\d+$/.test(id)).map((id) => Number(id.slice(1)));
    expect([...cited].sort((a, b) => a - b)).toEqual(listed);
    if (page.article || page.path === 'themes/tally/') expect(listed.length).toBeGreaterThanOrEqual(3);
  });
});

describe('サイト全体', () => {
  it('題と説明が、ページごとに違う', () => {
    for (const key of ['path', 'title', 'description'] as const) expect(new Set(PAGES.map((p) => p[key])).size).toBe(PAGES.length);
  });
  it('数の図鑑の話に、行き先がある', () => {
    // 開くまで HTML に出ないので、ページごとのリンクの検査では見えない
    for (const [n, { to }] of Object.entries(STORIES)) {
      if (!to) continue;
      const [path, hash] = to.split('#');
      expect(Object.keys(html), n).toContain(path);
      if (hash) expect(ids(html[path]), n).toContain(hash);
    }
  });
  it('使っていない出典が無い', () => {
    const all = Object.values(html).join('');
    for (const [id, s] of Object.entries(SOURCES)) expect(all.includes(`<a href="${s.url}">`), id).toBe(true);
  });
  it('共有用の画像と、タブの印のファイルがある', () => {
    for (const [, file] of html[''].matchAll(/(?:content|href)="[^"]*?([\w-]+\.(?:png|svg))"/g)) expect(existsSync(`public/${file}`), file).toBe(true);
    expect(html['']).toContain(`${SITE.origin}${SITE.base}og.png`);
  });
  it('タブの印は、上の帯のロゴの 1 と 3 と同じ形', () => {
    const shapes = (s: string) => [...s.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
    const logo = shapes(/ class="logo">([\s\S]*?)<\/a>/.exec(html[''])![1]);
    expect(logo.length).toBe(3);
    expect(shapes(readFileSync('public/favicon.svg', 'utf-8'))).toEqual(logo.slice(0, 2));
  });
  it('sitemap に全部のページがある', () => {
    expect([...sitemap().matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])).toEqual(PAGES.map((p) => SITE.origin + SITE.base + p.path));
  });
  it('404 は、どの深さからでも同じ所を指し、検索に出ない', () => {
    const doc = render(NOT_FOUND.path, assets)!;
    expect(doc).toContain('<meta name="robots" content="noindex">');
    const inside = [...doc.matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1]).filter((to) => !to.startsWith('https://'));
    expect(inside.length).toBeGreaterThan(5);
    expect(inside.every((to) => to.startsWith(SITE.base))).toBe(true);
    expect(render('nothing/', assets)).toBeNull();
  });
  it('開けるテーマには、ページがある', () => {
    const open = STAGES.flatMap((s) => s.themes).flatMap((t) => (t.path ? [t.path] : []));
    expect(open.every((p) => p in html)).toBe(true);
    expect(PAGES.filter((p) => /^themes\/.+/.test(p.path)).map((p) => p.path)).toEqual(open);
    const themes = plain(html['themes/']);
    expect(themes).toContain(`${STAGES.reduce((n, s) => n + s.themes.length, 0)} のテーマのうち、いま開けるのは ${open.length} つ`);
    expect(count(html['themes/'], /stroke="#(?:e0391c|8a734b)"/g)).toBe(STAGES.reduce((n, s) => n + s.themes.length, 0));
    expect(count(html['themes/'], /stroke="#e0391c"/g)).toBe(open.length);
  });
});

describe('歴史と読み物の数', () => {
  it('骨の 3 列 (OEIS A100000)', () => {
    expect(BONE).toEqual([[3, 6, 4, 8, 10, 5, 5, 7], [11, 13, 17, 19], [11, 21, 19, 9]]);
    expect(BONE_TOTAL).toBe(168);
    const fig = /<svg viewBox="0 0 300 160"[\s\S]*?<\/svg>/.exec(html['themes/tally/'])![0];
    expect([count(fig, /v22/g), [...fig.matchAll(/>(\d+)<\/text>/g)].map((m) => Number(m[1]))]).toEqual([168, BONE.flat()]);
  });
  it('年表の線の始まり', () => {
    expect(SPANS.map(([, y]) => Number(since(y).toFixed(2)))).toEqual([0, 49.87, 74.87, 81.37, 93.12]);
    // 数字が使われたのは、右の 4 分の 1
    expect(Math.round(100 - since(-3000))).toBe(25);
  });
  it('時計の例', () => {
    expect(CLOCK).toEqual([1, 30, 15]);
    expect(CLOCK_SECONDS).toBe(3600 + 30 * 60 + 15);
    expect(ERAS.find((e) => e.id === 'era-place')!.caption).toContain('1 時間 30 分 15 秒を秒で数えると 5415 秒');
  });
  it('エジプトの 276', () => {
    const [h, t, o] = signs(276);
    expect(ERAS.find((e) => e.id === 'era-egypt')!.label).toContain(`うずまき ${h} 個、門の形 ${t} 個、棒 ${o} 個`);
  });
  it('粘土板の 33 は、7 つの印で書ける', () => expect(signs(33)[1] + signs(33)[2] + 1).toBe(7));
  it('60 と 100 を分けた表', () => {
    const cells = [...html['readings/clock-60/'].matchAll(/<td class="num( no)?">([^<]+)<\/td>/g)].map((m) => [m[2], Boolean(m[1])]);
    expect(cells).toEqual([['30', false], ['20', false], ['15', false], ['12', false], ['10', false], ['50', false], ['33.3…', true], ['25', false], ['20', false], ['16.6…', true]]);
  });
  it('10 時間の時計は、上が 10、下が 5', () => {
    const at = (n: number) => new RegExp(`x="(\\d+)" y="(\\d+)"[^>]*>${n}</text>`).exec(html['readings/clock-60/'].split('class="dial"')[1])!.slice(1, 3).map(Number);
    expect([at(10), at(5)]).toEqual([[100, 37], [100, 181]]);
  });
  it('ウサギは 13 個の数で、12 か月目が 377', () => {
    expect(RABBITS).toEqual([1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377]);
    expect(plain(html['readings/fibonacci/'])).toContain('答えは 377 組です');
    expect(plain(html['readings/fibonacci/'])).toContain('この 13 個の数');
  });
  it('4 拍のリズムは、3 通りと 2 通り', () => {
    const lists = [...html['readings/fibonacci/'].matchAll(/<ul class="beats">([\s\S]*?)<\/ul>/g)].map((m) => [...m[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((li) => plain(li[1])));
    expect(lists).toEqual([['短短短短', '短長短', '長短短'], ['短短長', '長長']]);
  });
});
