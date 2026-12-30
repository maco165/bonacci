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
/** 階段の形のグラフの、x の所の高さ。線の途中ならその高さ、線の端なら、中のつまった丸の高さ */
const stair = (fig: Asked['fig'], x: number) => {
  const steps = fig.curves as { f: (x: number) => number; from: number; to: number }[];
  const dots = fig.points as { at: [number, number]; open?: boolean }[];
  for (const { f, from, to } of steps) {
    must([to, (from + to) / 2].every((v) => near(f(v), f(from))), '水平な線か');
    must([from, to].every((end) => dots.filter(({ at }) => at[0] === end && near(at[1], f(end))).length === 1), '線の両端に、丸が 1 つずつあるか');
    must(from >= fig.x[0] && to <= fig.x[1] && f(from) >= fig.y[0] && f(from) <= fig.y[1], '線が、図の中にあるか');
  }
  const heights = [...steps.filter((s) => s.from < x && x < s.to).map((s) => s.f(x)), ...dots.filter((d) => d.at[0] === x && !d.open).map((d) => d.at[1])];
  must(heights.length === 1, `x = ${x} の高さが、1 つに決まるか: ${heights.join()}`);
  // 読み上げだけを聞いても、同じ高さになるか
  const told = [...fig.label.matchAll(/(\d+) 時間より長く (\d+) 時間までは (\d+) 円/g)].map((m) => m.slice(1).map(Number)).filter(([from, to]) => from < x && x <= to);
  must(told.length === 1 && told[0][2] === heights[0], '読み上げが、図と同じか');
  return heights[0];
};

export default [
  ({ fig, rawOpts }) => {
    const [x, y] = passes(fig);
    must(fig.points[0].at.join() === [x, y].join(), '赤い点が、説明と同じか');
    return theOne(rawOpts, (o) => near(calc(right(maths(o)[0]), { x }), y));
  },
  ({ raw, figs }) => theOne(figs, (fig) => { const [x, y] = passes(fig); return near(calc(right(maths(raw)[0]), { x }), y); }),
  ({ raw }) => (x) => calc(right(maths(raw)[0]), { x }),
  // 駐車場の料金は、階段の形のグラフを読む。変域の問いは、両端の値と、変域に 0 が入るときは 0 を比べる
  ({ ask, raw, nums, fig }) => {
    if (ask.startsWith('駐車場')) { must(nums.length === 1 && /(^|。)(ちょうど )?\d(\.5)? 時間とめると、何円？$/.test(ask), '時間が 1 つ書いてあるか'); return stair(fig, nums[0]); }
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
