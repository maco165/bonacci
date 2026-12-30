import { type Asked, type Solve } from '../check';
import { calc, maths, must, near, sides, theOne } from '../j1-calc';

const minus = (s: string) => Number(s.replace('−', '-'));
/** 図の説明にある、放物線が通る点。かいた線も、その点と原点を通り、説明の向きに開いているか */
const passes = (fig: Asked['fig']): [number, number] => {
  const [, way, x, y] = /原点を通り、(上|下)に開いた放物線。点 \((−?\d+), (−?\d+)\) を通る/.exec(fig.label)!;
  const p: [number, number] = [minus(x), minus(y)];
  const { f } = (fig.curves as { f: (x: number) => number }[])[0];
  must(near(f(p[0]), p[1]) && near(f(0), 0) && near(f(2 * p[0]), 4 * p[1]) && (way === '上') === p[1] > 0, 'かいた線が、説明と同じか');
  must(Math.abs(p[0]) <= fig.x[1] && p[1] >= fig.y[0] && p[1] <= fig.y[1], '通る点が、図の中にあるか');
  return p;
};
const right = (s: string) => sides(s)[2];
const rate = (f: (x: number) => number, p: number, q: number) => (f(q) - f(p)) / (q - p);

export default [
  ({ fig, rawOpts }) => {
    const [x, y] = passes(fig);
    must(fig.points[0].at.join() === [x, y].join(), '赤い点が、説明と同じか');
    return theOne(rawOpts, (o) => near(calc(right(maths(o)[0]), { x }), y));
  },
  ({ raw, figs }) => theOne(figs, (fig) => { const [x, y] = passes(fig); return near(calc(right(maths(raw)[0]), { x }), y); }),
  ({ raw }) => (x) => calc(right(maths(raw)[0]), { x }),
  // 両端の値と、変域に 0 が入るときは 0 を比べる
  ({ raw }) => {
    const [eq, , range] = maths(raw);
    const [, a, b] = /^(−?\d+) ≤ x ≤ (−?\d+)$/.exec(range)!;
    const [p, q] = [minus(a), minus(b)];
    must(p < q, '変域の向きか');
    const all = [p, q, ...(p <= 0 && q >= 0 ? [0] : [])].map((x) => calc(right(eq), { x }));
    return [Math.min(...all), Math.max(...all)];
  },
  // 進んだ道のり ÷ かかった時間。変化の割合も同じ計算
  ({ ask, raw }) => {
    const all = maths(raw);
    if (ask.startsWith('坂を転がる球')) {
      const [, p, q] = /(\d+) 秒後から (\d+) 秒後まで/.exec(ask)!;
      return rate((x) => calc(all[1], { x }), Number(p), Number(q));
    }
    const [, p, q] = /x が (−?\d+) から (−?\d+) まで増えるときの、変化の割合/.exec(ask)!;
    return rate((x) => calc(right(all[0]), { x }), minus(p), minus(q));
  },
] satisfies Solve[];
