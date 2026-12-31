// グラフの部品。棒の端の高さや線の位置が、目もりの値と合っているか。読み上げの説明が、描いた値と同じか
import type { VNode } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';
import { Bars, contour, plane, Plane, type P2 } from '../src/lib/charts';

/** 棒ごとの、色と、始まりと終わりの値。描いた線の高さから、目もりの値に戻す */
const read = (node: VNode, min: number, max: number) => {
  const html = renderToString(node);
  const value = (y: number) => min + ((192 - y) / 170) * (max - min);
  const bars = [...html.matchAll(/<path d="M[\d.]+ ([\d.]+)V([\d.]+)q0 (-?[\d.]+) [^"]*z" fill="var\(--(\w+)\)"/g)].map(([, y0, y1, d, c]) => ({ c, from: value(+y0), to: value(+y1 + +d) }));
  return { html, bars, label: /aria-label="([^"]*)"/.exec(html)![1] };
};
const near = (a: number, b: number) => expect(Math.abs(a - b), `${a} と ${b}`).toBeLessThan(0.02);

it('0 から上に伸びる棒', () => {
  const { bars, label } = read(<Bars data={[['犬', 12], ['猫', 8]]} max={15} step={5} minor={1} unit="人" hi={1} />, 0, 15);
  expect(bars.map((b) => b.c)).toEqual(['c1', 'c2']);
  [[0, 12], [0, 8]].forEach(([from, to], i) => { near(bars[i].from, from); near(bars[i].to, to); });
  expect(label).toBe('棒グラフ。縦の目もりは 0 から 15 人、1 目もり 1 人。犬 12、猫 8。赤い棒は 猫');
});
it('積み上げは、下の棒の上から始まる', () => {
  const { bars, label } = read(<Bars data={[['1 年目', 10, 3], ['2 年目', 5, 0]]} names={['元の額', '利息']} stack max={15} step={5} unit="万円" />, 0, 15);
  expect(bars.map((b) => b.c)).toEqual(['c1', 'c2', 'c1']);
  near(bars[0].to, 10);
  // 境目は 2 だけ (目もりにして 0.18) あく。上の端は、2 つの和
  expect(bars[1].from - 10).toBeGreaterThan(0.1);
  expect(bars[1].from - 10).toBeLessThan(0.2);
  near(bars[1].to, 13);
  near(bars[2].to, 5);
  expect(label).toBe('積み上げ棒グラフ。縦の目もりは 0 から 15 万円、1 目もり 5 万円。1 年目 元の額 0 から 10・利息 10 から 13、2 年目 元の額 0 から 5・利息 なし');
});
it('負の値は、0 の線から下へ伸びて赤くなる', () => {
  const { html, bars, label } = read(<Bars data={[['A', 4], ['B', -3]]} min={-5} max={5} step={5} minor={1} />, -5, 5);
  expect(bars.map((b) => b.c)).toEqual(['c1', 'c2']);
  [[0, 4], [0, -3]].forEach(([from, to], i) => { near(bars[i].from, from); near(bars[i].to, to); });
  expect(html).toContain('V192M38 107H332'); // 横の軸は、0 の高さ
  expect(label).toBe('棒グラフ。縦の目もりは −5 から 5、1 目もり 1。A 4、B −3');
});
it('2 本ずつ並べる棒と、2 本より多い赤い棒', () => {
  const pair = read(<Bars data={[['犬', 12, 9]]} names={['1 組', '2 組']} max={15} step={5} />, 0, 15);
  expect(pair.bars.map((b) => b.c)).toEqual(['c1', 'c2']);
  near(pair.bars[1].from, 0);
  near(pair.bars[1].to, 9);
  expect(pair.label).toContain('犬 1 組 12・2 組 9');
  const tail = read(<Bars data={[0, 1, 2, 3].map((k): [string, number] => [`${k} 回`, k + 1])} hi={[0, 3]} max={5} step={1} />, 0, 5);
  expect(tail.bars.map((b) => b.c)).toEqual(['c2', 'c1', 'c1', 'c2']);
  expect(tail.label).toContain('。赤い棒は 0 回・3 回');
});

const VIEW: { x: P2; y: P2 } = { x: [-4, 4], y: [-3, 3] };
const { X, Y } = plane(VIEW);
/** 図の中の位置を、座標に戻す */
const back = ([a, b]: string[]): P2 => [-4 + ((+a - X(-4)) / (X(4) - X(-4))) * 8, -3 + ((+b - Y(-3)) / (Y(3) - Y(-3))) * 6];
/** 線ごとの、点の並び */
const linesIn = (d: string) => d.split('M').slice(1).map((s) => s.split('L').map((p) => back(p.split(' '))));

describe('行列で動かしたます目', () => {
  /** [軸だった線, ほかの線] */
  const drawn = (warp: [P2, P2]) => [...renderToString(<Plane {...VIEW} label="" warp={warp} />).matchAll(/ d="([^"]*)" fill="none" stroke="var\(--c1\)" stroke-width="[\d.]+" opacity="(0\.\d+)"/g)].map((m) => linesIn(m[1]));
  it.each<[P2, P2]>([[[2, 1], [0, 1]], [[1, -1], [1, 1]], [[0.5, 0], [0, 3]]])('%j・%j', (r1, r2) => {
    const [[a, b], [c, d]] = [r1, r2];
    const det = a * d - b * c;
    const all = drawn([r1, r2]);
    // 逆に戻すと、x か y が同じ整数の線になる。軸だった線は、その整数が 0
    all.forEach((lines, k) => lines.forEach((line) => {
      const [p, q] = line.map(([u, v]) => [(d * u - b * v) / det, (a * v - c * u) / det]);
      const same = [0, 1].filter((i) => Math.abs(p[i] - q[i]) < 0.1 && Math.abs(p[i] - Math.round(p[i])) < 0.1).map((i) => Math.round(p[i]));
      expect(same.some((v) => (v === 0) === (k === 0)), JSON.stringify(line)).toBe(true);
      for (const [u, v] of line) expect(Math.abs(u) < 4.05 && Math.abs(v) < 3.05).toBe(true);
    }));
    // 図の中を通る線は、1 本も抜けない。細かく刻んだ点で数え直す (角に 1 点だけ触れる線は、数えない)
    const passes = (k: number, across: boolean) => Array.from({ length: 4001 }, (_, i) => -20 + i / 100).filter((t) => { const [p, q] = across ? [k, t] : [t, k]; return Math.abs(a * p + b * q) < 4 + 1e-9 && Math.abs(c * p + d * q) < 3 + 1e-9; }).length > 1;
    const count = Array.from({ length: 41 }, (_, i) => i - 20).reduce((n, k) => n + Number(passes(k, true)) + Number(passes(k, false)), 0);
    expect(all.flat().length).toBe(count);
  });
  // [行列, 重なった線の、図の端]
  it.each<[[P2, P2], P2]>([[[[2, 1], [2, 1]], [3, 3]], [[[0.5, 0], [0.5, 0]], [3, 3]], [[[0, 1], [0, 0]], [4, 0]], [[[1, -2], [-1, 2]], [3, -3]]])('つぶれる行列 %j では、全部の線が 1 本に重なり、図の端まで届く', (warp, [p, q]) => {
    const dots = drawn(warp).flat(2);
    expect(dots.length).toBeGreaterThan(0);
    // 原点を通る直線の上にある
    for (const [u, v] of dots) expect(Math.abs(u * q - v * p) / Math.hypot(p, q)).toBeLessThan(0.05);
    const along = dots.map(([u, v]) => (u * p + v * q) / (p * p + q * q));
    near(Math.min(...along), -1);
    near(Math.max(...along), 1);
  });
});

describe('等高線', () => {
  it('円は 1 周して閉じ、どの点も同じ高さ', () => {
    const lines = contour((x, y) => x * x + y * y, 4, [-4, 4], [-3, 3], 60);
    expect(lines.length).toBe(1);
    expect(lines[0][0]).toEqual(lines[0].at(-1));
    for (const [x, y] of lines[0]) near(Math.hypot(x, y), 2);
    // 1 周の長さは、円周と同じ
    near(lines[0].slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - lines[0][i][0], p[1] - lines[0][i][1]), 0) / (4 * Math.PI), 1);
  });
  it('図の端で切れる線は、端から端まで 1 本', () => {
    const [line, ...rest] = contour((x, y) => x * y, 6, [0, 4], [0, 3], 60);
    expect(rest).toEqual([]);
    for (const [x, y] of line) near((x * y) / 6, 1);
    expect([line[0], line.at(-1)!].map(([x, y]) => [x, y].map((v) => +v.toFixed(2))).sort((p, q) => p[0] - q[0])).toEqual([[2, 3], [4, 1.5]]);
  });
  it('峠の近くでも、となりの線につながらない', () => {
    // 峠の点が、ますのまん中に来る
    for (const z of [0.0004, -0.0004]) {
      const lines = contour((x, y) => (x - 0.05) * (y - 0.05), z, [-3, 3], [-3, 3], 60);
      expect(lines.length).toBe(2);
      for (const line of lines) expect(new Set(line.map(([x]) => x > 0.05)).size).toBe(1);
    }
  });
  it('字は、言われた所に、線の高さを書く', () => {
    const html = renderToString(<Plane {...VIEW} num={0} label="" levels={{ f: (x, y) => x * x + y * y, at: [1, 4], name: (z) => [Math.sqrt(z), 0] }} />);
    // 字は、縁取りと本体の 2 回描く
    expect(new Set([...html.matchAll(/ x="([\d.]+)"[^>]*><tspan>(\d)</g)].map((m) => `${m[1]} に ${m[2]}`))).toEqual(new Set([`${X(1)} に 1`, `${X(2)} に 4`]));
  });
});
