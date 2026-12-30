import { type Asked, type Solve } from '../check';
import { calc, maths, must, near, sides, theOne } from '../j1-calc';

type P = [number, number];
const minus = (s: string) => Number(s.replace('−', '-'));
const points = (s: string): P[] => [...s.matchAll(/\((−?\d+), (−?\d+)\)/g)].map((m) => [minus(m[1]), minus(m[2])]);
/** 2 点を通る直線の、[傾き, 切片] */
const line = ([[a, b], [c, d]]: P[]): P => { must(a !== c, 'x がちがう 2 点か'); const k = (d - b) / (c - a); return [k, b - k * a]; };
const right = (raw: string) => sides(maths(raw)[0])[2];
/** 図の説明にある 2 点から、直線を決める。かいた線も、その 2 点を通るか */
const drawn = (fig: Asked['fig']): P => {
  const two = points(fig.label);
  must(two.length === 2 && two.every(([x, y]) => near((fig.curves as { f: (x: number) => number }[])[0].f(x), y)), 'かいた線が、説明の 2 点を通るか');
  return line(two);
};
const fits = (s: string, [k, c]: P) => [0, 1, -2].every((x) => near(calc(s, { x }), k * x + c));

export default [
  ({ fig, rawOpts }) => { const at = drawn(fig); return theOne(rawOpts, (o) => fits(right(o), at)); },
  ({ raw, figs }) => theOne(figs, (fig) => fits(right(raw), drawn(fig))),
  ({ raw }) => (x) => calc(right(raw), { x }),
  // 傾きは、x が 1 増えるときの y の増え方
  ({ raw, nums }) => { const f = (x: number) => calc(right(raw), { x }); must(near(f(5) - f(4), f(1) - f(0)), '一次関数か'); return (f(1) - f(0)) * nums.at(-1)!; },
  ({ raw }) => { const two = points(raw); must(two.length === 2, '2 点か'); return line(two); },
] satisfies Solve[];
