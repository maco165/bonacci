// 全部のページを書き出して、つながりと検索向けの書き方を確かめる
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FILES, SOURCES, type Source } from '../src/content/sources';
import { STORIES } from '../src/content/stories';
import { BONE, BONE_TOTAL, CLOCK, CLOCK_SECONDS, ERAS, since, SPANS } from '../src/content/tally';
import { DOCS, isOpen, OLDER, OPEN, titleOf, unitsOf } from '../src/content/open';
import { UNITS, type Unit } from '../src/content/units';
import { DRILLS } from '../src/islands';
import { plain as words, typed } from '../src/lib/math';
import { NOT_FOUND, PAGES } from '../src/pages';
import { render, sitemap } from '../src/render';
import { MENU, SITE } from '../src/site';
import { RABBITS } from '../src/views/readings/Fibonacci';
import { READINGS } from '../src/views/readings/older';
import { hasGraph } from '../src/views/Unit';
import { count, signs } from './again';

const assets = { css: 'assets/site.css', js: 'assets/client.js', islands: { Sheep: ['assets/Sheep.js', 'assets/client.js'] }, data: (key: string) => [`assets/${key.split('/')[1]}.js`, 'assets/lib.js'] };
const html = Object.fromEntries(PAGES.map((p) => [p.path, render(p.path, assets)!]));
const ids = (s: string) => [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
const own = new Map(Object.entries(html).map(([path, doc]) => [path, new Set(ids(doc))]));
/** そのページから開ける、サイトの中の道 */
const linksOf = (path: string) => new Set([...html[path].matchAll(/<a [^>]*?href="([^"]+)"/g)].map((m) => new URL(m[1].replaceAll('&amp;', '&'), SITE.origin + SITE.base + path)).filter((to) => to.origin === SITE.origin).map((to) => to.pathname.slice(SITE.base.length)));
const plain = (s: string) => s.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '').replaceAll('\u00a0', ' ').replaceAll('\u2060', '');

describe.each(PAGES.map((p) => [p.path || '(ホーム)', p] as const))('%s', (_, page) => {
  const doc = html[page.path];
  const here = new URL(SITE.origin + SITE.base + page.path);

  it('題と説明の長さ、見出し', () => {
    expect(page.title.length).toBeLessThanOrEqual(60);
    expect(count(doc, /<h1[ >]/g)).toBe(1);
    expect(doc).not.toMatch(/window\.claude|claude:|undefined|NaN|\[object/);
    if (page.hidden) {
      expect(doc).toContain('<meta name="robots" content="noindex">');
      return;
    }
    expect(doc).not.toContain('noindex');
    expect(page.description.length, page.description).toBeGreaterThanOrEqual(45);
    expect(page.description.length, page.description).toBeLessThanOrEqual(120);
    expect(doc).toContain(`<link rel="canonical" href="${here}">`);
  });
  it('見出しの段が飛ばない', () => {
    const levels = [...doc.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
    expect(levels.filter((v, i) => v - (levels[i - 1] ?? 0) > 1)).toEqual([]);
  });
  it('id が重ならず、リンクと # の行き先がある', () => {
    const all = ids(doc);
    expect(all.filter((id, i) => all.indexOf(id) !== i)).toEqual([]);
    for (const [, href] of doc.matchAll(/<a [^>]*?href="([^"]+)"/g)) {
      const to = new URL(href.replaceAll('&amp;', '&'), here);
      if (to.origin !== SITE.origin) continue;
      const path = to.pathname.slice(SITE.base.length);
      expect(own.has(path), href).toBe(true);
      // #graph は、グラフの問題だけにする印。そういう問題のある単元でだけ使う
      if (to.hash === '#graph') expect(hasGraph(OPEN.find((u) => path === `practice/${u.id}/`)!), href).toBe(true);
      else if (to.hash) expect(own.get(path)!.has(to.hash.slice(1)), href).toBe(true);
    }
  });
  it('部品と画像への道が、このページから見て正しい', () => {
    for (const file of [assets.css, assets.js, 'favicon.svg', 'favicon-32.png', 'apple-touch-icon.png']) {
      if (file === assets.js && !/data-(island|unit|grade)=/.test(doc)) continue;
      const links = [...doc.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => new URL(m[1], here).pathname);
      expect(links).toContain(SITE.base + file);
    }
    for (const [, file] of doc.matchAll(/data-load="([^"]+)"/g)) expect(new URL(file, here).pathname).toMatch(/^\/bonacci\/assets\/[\w-]+\.js$/);
  });
  it('選ばれているメニューは 1 つ (設定では 0)', () => {
    const nav = /<nav aria-label="メニュー">([\s\S]*?)<\/nav>/.exec(doc)![1];
    expect(count(nav, /<a /g)).toBe(MENU.length);
    expect([...nav.matchAll(/<a [^>]*aria-current="page"[^>]*>(?:<svg[\s\S]*?<\/svg>)?([^<]+)/g)].map((m) => m[1])).toEqual(page.hidden ? [] : [MENU.find(([to]) => to === page.menu)![1]]);
  });
  it('絵には、読み上げの名前があるか、飾りの印がある', () => {
    for (const [tag] of doc.matchAll(/<svg[^>]*>/g)) expect(tag).toMatch(/aria-hidden="true"|role="img" aria-label="[^"]+"/);
    for (const [tag] of doc.matchAll(/<[^>]*role="img"[^>]*>/g)) expect(tag).toMatch(/aria-label="[^"]+"/);
  });
  it('AI に渡す文は、このページのもの。長いリンクは、HTML に入れない', () => {
    expect(doc).not.toMatch(/claude\.ai|chatgpt\.com/);
    const props = [...doc.matchAll(/data-island="AskAi" data-props="([^"]+)"/g)].map((m) => JSON.parse(m[1].replaceAll('&quot;', '"').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>')) as { text: string });
    expect(props.length).toBe(/^readings\/./.test(page.path) ? 1 : 0);
    for (const { text } of props) {
      expect(text).toContain(`\n読んだページ: ${here}\n`);
      const older = READINGS.find((r) => r.path === page.path);
      expect(text).toContain(`\n題: ${older ? older.name.replaceAll('|', '') : typed(titleOf(page.path.split('/')[1]))}\n`);
      expect(text).not.toMatch(/\$|\*\*|\[\[|\[\^/);
      expect(text.length).toBeLessThanOrEqual(1500);
    }
  });
  it('出典の番号と一覧が合う', () => {
    const cited = new Set([...doc.matchAll(/href="#s(\d+)"/g)].map((m) => Number(m[1])));
    const listed = ids(doc).filter((id) => /^s\d+$/.test(id)).map((id) => Number(id.slice(1)));
    expect([...cited].sort((a, b) => a - b)).toEqual(listed);
    if (/^themes\/./.test(page.path) || READINGS.some((r) => r.path === page.path)) expect(listed.length).toBeGreaterThanOrEqual(3);
  });
});

describe('サイト全体', () => {
  it('題と説明が、ページごとに違う', () => {
    for (const key of ['path', 'title', 'description'] as const) expect(PAGES.map((p) => p[key]).filter((v, i, all) => all.indexOf(v) !== i)).toEqual([]);
  });
  it('題の数字や記号と、日本語の間が空いている', () => {
    expect(PAGES.map((p) => p.title).filter((t) => /[\w)²][ぁ-んァ-ヶ一-龥]|[ぁ-んァ-ヶ一-龥][\w(]/.test(t))).toEqual([]);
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
  it('読み物の文の中のリンクから、テーマのページへ行ける', () => {
    // 数と単位の間は、折らない空白にしてある
    for (const path of ['readings/zero-place/', 'readings/by-zero/']) expect(/<main[\s\S]*<\/main>/.exec(html[path])![0].replaceAll('\u00a0', ' '), path).toContain('<a href="../../themes/zero/">0 と位取り</a>');
  });
  it('「6 問を解く」を押すと、6 問のページが開く', () => {
    const wrong = Object.entries(html).flatMap(([path, doc]) => [...doc.matchAll(/<a [^>]*?href="([^"]+)"[^>]*>(\d+) 問を解く<\/a>/g)].map(([, href, n]) => ({ path, n, to: new URL(href, SITE.origin + SITE.base + path).pathname.slice(SITE.base.length) })))
      .filter(({ to, n }) => !plain(html[to]).includes(`${n} 問中 1 問目`));
    expect(wrong).toEqual([]);
  });
  it('使っていない出典が無い', () => {
    const all = Object.values(html).join('');
    // まだ開いていない読み物は、ページが無いので、本文の印を見る
    const marks = JSON.stringify([...DOCS.values()].map((d) => [d.lead, d.body.map((b) => (typeof b === 'object' && 'fig' in b ? b.cap : b))]));
    for (const [id, s] of Object.entries(SOURCES)) expect(all.includes(`<a href="${s.url}">`) || marks.includes(`[^${id}]`), id).toBe(true);
  });
  it('出典の名前と、行き先のアドレスが、どのファイルでも重ならない', () => {
    const list = Object.values(FILES).flatMap((file) => Object.entries(file) as [string, Source][]);
    for (const key of [list.map(([id]) => id), list.map(([, s]) => s.url)]) expect(key.filter((v, i) => key.indexOf(v) !== i)).toEqual([]);
    for (const [id, s] of list) expect([/^https:\/\//.test(s.url), s.title.length > 0, s.by.length > 0], id).toEqual([true, true, true]);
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
    expect([...sitemap().matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])).toEqual(PAGES.filter((p) => !p.hidden).map((p) => SITE.origin + SITE.base + p.path));
  });
  it('404 は、どの深さからでも同じ所を指し、検索に出ない', () => {
    const doc = render(NOT_FOUND.path, assets)!;
    expect(doc).toContain('<meta name="robots" content="noindex">');
    const inside = [...doc.matchAll(/(?:href|src)="([^"#]+)"/g)].map((m) => m[1]).filter((to) => !to.startsWith('https://'));
    expect(inside.length).toBeGreaterThan(5);
    expect(inside.every((to) => to.startsWith(SITE.base))).toBe(true);
    expect(render('nothing/', assets)).toBeNull();
  });
});

describe('練習と読み物のつながり', () => {
  it('どの単元の練習からも読み物へ、読み物からも練習へ行ける', () => {
    expect(OPEN.length).toBeGreaterThan(0);
    for (const u of OPEN) {
      const reads = u.read.filter((id) => `readings/${id}/` in html);
      expect(reads.length, u.id).toBeGreaterThan(0);
      for (const id of reads) {
        expect(linksOf(`practice/${u.id}/`), `${u.id} → ${id}`).toContain(`readings/${id}/`);
        expect(linksOf(`readings/${id}/`), `${id} → ${u.id}`).toContain(`practice/${u.id}/`);
      }
    }
  });
  it('読み物には、対応する練習が 1 つはある', () => {
    for (const id of DOCS.keys()) expect(unitsOf(id).some((u) => `./drills/${u.id}.tsx` in DRILLS), `${id}: 対応する練習のファイルが無い`).toBe(true);
  });
  it('単元が全部開いていて、README の数と合う', () => {
    const mine = UNITS.filter((u) => !u.path);
    expect(mine.filter((u) => !isOpen(u.id)).map((u) => u.id)).toEqual([]);
    expect(mine.flatMap((u) => u.read).filter((id) => !DOCS.has(id) && !OLDER.includes(id))).toEqual([]);
    expect(/の (\d+) 単元/.exec(readFileSync('README.md', 'utf-8'))![1]).toBe(`${OPEN.length}`);
  });
  it('お金の数学と、売買を例にするページには、投資をすすめるものではないと書いてある。ほかのページには無い', () => {
    const units = OPEN.filter((u) => u.grade.startsWith('f') || u.money);
    const money = new Set(units.flatMap((u) => [`practice/${u.id}/`, ...u.read.map((id) => `readings/${id}/`)]));
    const noted = Object.keys(html).filter((path) => plain(html[path]).includes('計算を学ぶためのページです。投資をすすめるものではありません。'));
    expect(noted.sort()).toEqual([...money].sort());
    // お金の数学のほかで印 (money) を付けるのは、例に売買や投資が出てくる単元だけ。毎回変わる問題の文はページに出ないので、書いたファイルを見る
    const files = (u: Unit) => [`drills/${u.id}`, ...u.read.flatMap((id) => [`content/readings/${id}`, `plays/${id}`])].map((f) => `src/${f}.tsx`).filter((f) => existsSync(f));
    const others = OPEN.filter((u) => !u.grade.startsWith('f'));
    const talks = others.filter((u) => files(u).some((f) => /売買|投資|銘柄|株価/.test(readFileSync(f, 'utf-8'))));
    expect(others.filter((u) => u.money).map((u) => u.id)).toEqual(talks.map((u) => u.id));
  });
  it('まだ開いていない単元と読み物には、ページも、リンクも無い', () => {
    const shut = UNITS.filter((u) => !isOpen(u.id) && !u.path);
    for (const u of shut) expect(`practice/${u.id}/` in html, u.id).toBe(false);
    for (const id of DOCS.keys()) if (!unitsOf(id).some((u) => isOpen(u.id))) expect(`readings/${id}/` in html, id).toBe(false);
  });
  it('練習の一覧に、開ける単元が全部ある。グラフの一覧は、グラフの問題のある単元だけ', () => {
    const units = (path: string) => [...html[path].matchAll(/<details.*?<\/details>/gs)].flatMap(([list]) => [...list.matchAll(/<a href="([^"]+)"[^>]*data-unit="([\w-]+)"/g)].map((m) => [m[2], new URL(m[1], `https://x/${path}`).pathname.slice(1)]));
    expect(units('practice/')).toEqual(UNITS.filter((u) => isOpen(u.id) || u.path).map((u) => [u.id, u.quiz ?? `practice/${u.id}/`]));
    expect(units('practice/graphs/').map(([id]) => id)).toEqual(OPEN.filter(hasGraph).map((u) => u.id));
    // はじめから開いているのは、小学 1 年だけ (先頭の「数の始まり」ではない)
    expect([...html['practice/'].matchAll(/<details class="grade" data-grade="(\w+)"[^>]* open/g)].map((m) => m[1])).toEqual(['e1']);
  });
  it('地図に、全部の単元がある。開くのは、ページのあるものだけ', () => {
    const map = html['themes/'];
    for (const u of UNITS) {
      const tag = new RegExp(`<a id="${u.id}"[^>]*>`).exec(map)?.[0];
      expect(tag, u.id).toBeDefined();
      const ready = isOpen(u.id) || (!!u.path && u.path in html);
      expect(/href="([^"]+)"/.exec(tag!)![1], u.id).toBe(ready ? `../${u.path ?? `practice/${u.id}/`}` : `#${u.id}`);
    }
  });
  it('読み物の題と、練習の一覧の問いが、全部ちがう', () => {
    const all = [...DOCS.keys()].map((id) => words(titleOf(id)));
    expect(all.filter((v, i) => all.indexOf(v) !== i)).toEqual([]);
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
