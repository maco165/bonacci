// 読み物の一覧の絵 (src/art.ts)。大きさと、ブラウザーで読めるかは scripts/e2e/arts.mjs が見る
import { describe, expect, it } from 'vitest';
import { arts, fileOf } from '../src/art';
import { ARTS } from '../src/content/arts';
import { OLDER, READS } from '../src/content/open';
import { PLAYS } from '../src/islands';
import { render } from '../src/render';
import css from '../src/styles/site.css?raw';

const files = new Map(arts());
const list = render('readings/', { css: 'site.css', js: 'client.js', islands: {}, data: () => [] })!;
const [ink, night] = /--ink:light-dark\((#\w+),(#\w+)\)/.exec(css)!.slice(1);

it('一覧のどの読み物にも、絵がある', () => {
  const tiles = [...list.matchAll(/<li><span class="art">(.*?)<\/span><a href="\.\.\/readings\/([\w-]+)\/"/g)].map(([, images, id]) => ({ id, images: [...images.matchAll(/<img class="(\w+)" src="\.\.\/([^"]+)"/g)].map((m) => [m[1], m[2]]) }));
  expect(tiles.map(({ id }) => id).sort()).toEqual([...READS].sort());
  for (const { id, images } of tiles) expect(images).toEqual([['day', fileOf(id, false)], ['night', fileOf(id, true)]]);
  expect(tiles.flatMap(({ images }) => images.map(([, file]) => file)).sort()).toEqual([...files.keys()].sort());
  // 先に作った 3 本は、大きい表紙
  expect([...list.matchAll(/<li><div class="cover (?:(?!<li>).)*?<a href="\.\.\/readings\/([\w-]+)\/"/gs)].map((m) => m[1]).sort()).toEqual([...OLDER].sort());
});

it('明るい画面用と暗い画面用で、色がちがう', () => {
  expect([files.get('art/column.svg'), files.get('art/column-dark.svg')].map((svg) => [ink, night].map((c) => svg!.includes(c)))).toEqual([[true, false], [false, true]]);
  for (const id of READS) expect(files.get(fileOf(id, true)), id).not.toBe(files.get(fileOf(id, false)));
});

describe.each([...files])('%s', (_, svg) => {
  it('ページの CSS が無くても、同じに描ける', () => {
    // 画像の中からは、ページの色の名前も、文字の決まりも見えない。残っていると、黒や別の書体になる
    expect(/.{0,40}(var\(|light-dark|currentColor|inherit|undefined|NaN)/.exec(svg)?.[0]).toBeUndefined();
    const [, style] = /<style>(.*?)<\/style>/.exec(svg)!;
    for (const [, names] of svg.matchAll(/ class="([^"]*)"/g)) for (const name of names.split(' ').filter((n) => n !== 'tx')) expect(style).toContain(`.${name}{`);
    for (const [, tag, inside] of svg.matchAll(/<text([^>]*)>(.*?)<\/text>/gs)) if (!tag.includes(' fill="')) expect(inside.replace(/<tspan[^>]* fill="[^>]*>[^<]*<\/tspan>/g, ''), '色の無い字').toBe('');
  });
  it('重すぎない', () => expect(svg.length).toBeLessThan(30_000));
});

it.each(Object.entries(ARTS))('ここで決めた形 %s が、動く図に合う', (id, { v = {}, box }) => {
  expect(READS).toContain(id);
  const { sliders = [], switches = [] } = PLAYS[`./plays/${id}.tsx`]!.default;
  for (const [key, value] of Object.entries(v)) {
    const slider = sliders.find((s) => s.key === key);
    const most = slider?.max ?? switches.find((s) => s.key === key)!.opts.length - 1;
    expect(value, key).toBeGreaterThanOrEqual(slider?.min ?? 0);
    expect(value, key).toBeLessThanOrEqual(most);
    expect(value, `${key} は、始めの値と同じ`).not.toBe(slider?.start ?? 0);
  }
  if (box) expect(files.get(fileOf(id, false))).toContain(` viewBox="${box.join(' ')}"`);
});
