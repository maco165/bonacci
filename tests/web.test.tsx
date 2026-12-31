// 点と線の図。枠からはみ出さないか、線が点の縁で止まるか、読み上げの説明が線と同じか
import { renderToString } from 'preact-render-to-string';
import { expect, it } from 'vitest';
import { polar } from '../src/lib/shapes';
import { wide } from '../src/lib/svg';
import { Web, type Dot, type Link } from '../src/lib/web';
import { askedOf } from './solve/asked';

const ring = (n: number): Dot[] => Array.from({ length: n }, (_, i) => ({ name: `${i + 1}`, at: polar([0, 0], 1, 90 - (i * 360) / n) }));
/** 1 から p − 1 までを、a 倍して p で割った余りへつなぐ */
const turns = (a: number, p: number): Link[] => ring(p - 1).map((_, i) => ({ a: i, b: (((i + 1) * a) % p) - 1 }));
const sky: Dot[] = [{ name: '晴れ', at: [0, 0], c: 'blue' }, { name: '雨', at: [1, 0] }];
const odds: Link[] = [{ a: 0, b: 0, name: '0.8' }, { a: 0, b: 1, name: '0.2' }, { a: 1, b: 0, name: '0.4' }, { a: 1, b: 1, name: '0.6' }];
const towns: Dot[] = [{ name: 'S', at: [0, 0], sub: '0 分' }, { name: 'A', at: [2, 1], sub: '3 分' }, { name: 'B', at: [2, -1] }];
const roads: Link[] = [{ a: 0, b: 1, name: '4' }, { a: 0, b: 2, name: '2' }, { a: 2, b: 1 }];

/** 図の高さ・説明と、描いた丸・線の通り道・字 */
const read = (html: string) => {
  const all = (re: RegExp) => [...html.matchAll(re)].map((m) => m.slice(1));
  const line = (d: string) => {
    const p = d.match(/-?[\d.]+/g)!.map(Number);
    const at = Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], p[2 * i + 1]]);
    // ベジエ曲線を、20 に刻んで点にする
    return Array.from({ length: 21 }, (_, i) => { let q = at; while (q.length > 1) q = q.slice(1).map(([x, y], j) => [q[j][0] + ((x - q[j][0]) * i) / 20, q[j][1] + ((y - q[j][1]) * i) / 20]); return q[0]; });
  };
  return {
    h: Number(/viewBox="0 0 340 ([\d.]+)"/.exec(html)![1]),
    label: /aria-label="([^"]*)"/.exec(html)![1],
    dots: all(/<circle cx="(-?[\d.]+)" cy="(-?[\d.]+)" r="([\d.]+)"/g).map((m) => m.map(Number)),
    lines: all(/<path d="(M[^"L]*)" fill="none"/g).map(([d]) => line(d)),
    texts: all(/<text [^>]*x="(-?[\d.]+)" y="(-?[\d.]+)"[^>]*>(.*?)<\/text>/g).map(([x, y, s]) => ({ x: +x, y: +y, s: s.replace(/<[^>]*>/g, '') }))
      // 縁取りのある字は、同じ所に 2 回描かれる
      .filter((t, i, list) => list.findIndex((q) => q.x === t.x && q.y === t.y && q.s === t.s) === i),
  };
};

it.each([
  ['道', <Web dots={towns} links={roads} label="" />],
  ['2 つの状態', <Web arrow dots={sky} links={odds} label="" />],
  ['3 倍の輪', <Web arrow dots={ring(6)} links={turns(3, 7)} label="" />],
  ['行きと帰り', <Web arrow dots={ring(6)} links={turns(6, 7)} label="" />],
  ['自分へ戻る輪', <Web arrow dots={ring(6)} links={turns(1, 7)} label="" />],
  ['10 個の輪', <Web arrow dots={ring(10)} links={turns(2, 11)} label="" />],
])('%s は、枠に収まり、線は点の縁で止まる', (_, node) => {
  const { h, dots, lines, texts } = read(renderToString(node));
  expect([dots.length > 1, lines.length > 1, texts.length >= dots.length, texts.every(({ s }) => s)]).toEqual([true, true, true, true]);
  expect(h).toBeLessThanOrEqual(241);
  for (const [x, y] of [...lines.flat(), ...dots.flatMap(([x, y, r]) => [[x - r, y - r], [x + r, y + r]]), ...texts.flatMap(({ x, y, s }) => [[x - wide(s) / 2, y - 12], [x + wide(s) / 2, y + 2]])]) {
    expect([x >= 0, x <= 340, y >= 0, y <= h], `(${x}, ${y})、高さ ${h}`).toEqual([true, true, true, true]);
  }
  // 字どうしは重ならない
  texts.forEach((p, i) => texts.slice(0, i).forEach((q) => expect(Math.abs(p.x - q.x) >= (wide(p.s) + wide(q.s)) / 2 || Math.abs(p.y - q.y) >= 14, `${p.s} と ${q.s}`).toBe(true)));
  /** いちばん近い点の縁までの間。点の中なら負 */
  const gap = ([x, y]: number[]) => Math.min(...dots.map(([a, b, r]) => Math.hypot(x - a, y - b) - r));
  for (const line of lines) {
    expect(Math.min(...line.map(gap)), '点の中を通る').toBeGreaterThan(-0.2);
    // 矢印の線は、先の三角の根もとまで
    expect([gap(line[0]) < 0.2, gap(line[20]) < 10.2]).toEqual([true, true]);
  }
});

it('解き直しに渡す説明にも、線と字が入る', () => {
  const { fig } = askedOf({ t: 'num', ask: '', why: '', ans: [3], fig: <Web dots={towns} links={roads} label="駅" /> });
  expect(fig.label).toBe('駅。線は、S と A が 4、S と B が 2、B と A。点の横の字は、S が 0 分、A が 3 分');
  expect(fig.links).toBe(roads);
});
it('読み上げの説明に、線と字が入る', () => {
  expect(read(renderToString(<Web dots={towns} links={roads} label="駅と、乗る時間 (分)" />)).label).toBe('駅と、乗る時間 (分)。線は、S と A が 4、S と B が 2、B と A。点の横の字は、S が 0 分、A が 3 分');
  expect(read(renderToString(<Web arrow dots={sky} links={odds} label="天気" />)).label).toBe('天気。矢印は、晴れから晴れへ 0.8、晴れから雨へ 0.2、雨から晴れへ 0.4、雨から雨へ 0.6');
  expect(read(renderToString(<Web dots={towns.slice(0, 1)} links={[]} label="駅" />)).label).toBe('駅。点の横の字は、S が 0 分');
});
