import { type Solve } from '../check';
import { calc, maths, must, near, sides, theOne } from '../j1-calc';

/** 「右へ 2、下へ 4 進んだ所」を、座標にする */
const walk = (s: string): [number, number] => {
  const [, h, x, v, y] = /(右|左)へ (\d+)、(上|下)へ (\d+) 進んだ所/.exec(s)!;
  return [h === '右' ? Number(x) : -Number(x), v === '上' ? Number(y) : -Number(y)];
};
type Line = { f: (x: number) => number };

export default [
  ({ fig }) => {
    const [x, y] = walk(fig.label);
    must(fig.points[0].at[0] === x && fig.points[0].at[1] === y, '点の置き場所が、説明と同じか');
    return [x, y];
  },
  ({ raw, figs }) => {
    const line = (x: number) => calc(sides(maths(raw)[0])[2], { x });
    return theOne(figs, (f) => {
      const [x, y] = /\((−?\d+), (−?\d+)\)/.exec(f.label)!.slice(1).map((v) => Number(v.replace('−', '-')));
      const curve = (f.curves as Line[])[0].f;
      must(near(curve(x), y) && near(curve(0), 0) && near(curve(2 * x), 2 * y), 'かいた線が、説明の点と原点を通るか');
      must(Math.abs(x) <= f.x[1] && Math.abs(y) <= f.y[1], '見分ける点が、図の中にあるか');
      return near(line(x), y);
    });
  },
  ({ raw }) => {
    // −6 から 6 までの整数の組を、1 つずつ式に入れて確かめる
    const f = (x: number) => calc(sides(maths(raw)[0])[2], { x });
    const all = Array.from({ length: 13 }, (_, i) => i - 6);
    const hits = all.filter((x) => x !== 0).flatMap((x) => all.filter((y) => near(f(x), y)).map((y): [number, number] => [x, y]));
    must(hits.length >= 3, '打てる点が 3 つあるか');
    return hits;
  },
  ({ fig }) => {
    const [x, y] = walk(fig.label);
    const { f } = (fig.curves as Line[])[0];
    must(fig.points[0].at[0] === x && fig.points[0].at[1] === y && near(f(x), y) && near(f(2 * x), y / 2), '曲線が点 A を通り、反比例の形か');
    must((x * y > 0) === fig.label.includes('右上と左下'), '曲線のある所が、説明と同じか');
    return x * y;
  },
  ({ ask, nums: [x0, y0, x] }) => {
    if (ask.includes('変域')) return x0 / y0; // いっぱいになるまでの時間は、水そうの大きさ ÷ 1 分に入る量
    must(ask.includes('比例'), '比例か反比例か');
    // 比例なら y ÷ x が、反比例なら x × y が、いつも同じ
    return ask.includes('反比例') ? (x0 * y0) / x : (y0 / x0) * x;
  },
] satisfies Solve[];
