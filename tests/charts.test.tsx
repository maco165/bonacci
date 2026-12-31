// 棒グラフの部品。棒の端の高さが、目もりの値と合っているか。読み上げの説明が、描いた値と同じか
import type { VNode } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { expect, it } from 'vitest';
import { Bars } from '../src/lib/charts';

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
