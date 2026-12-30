import { type Solve } from '../check';
import { calc, maths, must, near, sides, theOne } from '../j1-calc';

/** 二元一次方程式を ax + by = c の [a, b, c] にする。左 − 右 に 0 と 1 を入れて、係数を取り出す */
const line = (s: string): [number, number, number] => {
  const [l, , r] = sides(s);
  const f = (x: number, y: number) => calc(l, { x, y }) - calc(r, { x, y });
  const c = -f(0, 0);
  return [f(1, 0) + c, f(0, 1) + c, c];
};
/** 2 つの式の、両方に合う組 */
const solve = (p: string, q: string): [number, number] => {
  const [[a, b, c], [d, e, f]] = [line(p), line(q)];
  const k = a * e - b * d;
  must(!near(k, 0), '組が 1 つに決まるか');
  return [(c * e - b * f) / k, (a * f - c * d) / k];
};
const fits = (s: string, x: number, y: number) => { const [a, b, c] = line(s); return near(a * x + b * y, c); };

export default [
  ({ raw, rawOpts, fig }) => {
    const [p, q] = maths(raw);
    const xs = fig.head.slice(1) as number[];
    const rows = fig.rows as (string | number)[][];
    must(rows.length === 2 && [p, q].every((s, i) => String(rows[i][0]).includes(s) && xs.every((x, k) => fits(s, x, Number(rows[i][k + 1])))), '表の数が、式に合うか');
    must(xs.filter((_, k) => rows[0][k + 1] === rows[1][k + 1]).length === 1, '表の中で、そろう所が 1 つか');
    return theOne(rawOpts, (o) => { const [x, y] = maths(o).map((s) => calc(sides(s)[2])); return fits(p, x, y) && fits(q, x, y); });
  },
  ({ raw }) => { const [p, q] = maths(raw); return solve(p, q); },
  ({ raw }) => { const [p, q] = maths(raw); return solve(p, q); },
  ({ raw, fig }) => {
    const [p, q] = maths(raw);
    const [x, y] = solve(p, q);
    // 図の説明の 4 点が、1 本目と 2 本目の式に合うか。交わる点が、図の中のます目の角にあるか
    const said = [...fig.label.matchAll(/\((−?\d+), (−?\d+)\)/g)].map((m) => [m[1], m[2]].map((v) => Number(v.replace('−', '-'))));
    must(said.length === 4 && said.every(([a, b], i) => fits(i < 2 ? p : q, a, b)), '図の説明が、式に合うか');
    must((fig.curves as { f: (x: number) => number }[]).every((c, i) => [0, 3].every((a) => fits(i ? q : p, a, c.f(a)))), 'かいた線が、式に合うか');
    must([x, y].every(Number.isInteger) && x >= fig.x[0] && x <= fig.x[1] && y >= fig.y[0] && y <= fig.y[1], '交わる点が、読み取れる所か');
    return [x, y];
  },
  // 1 つ目を a 個とすると、2 つ目は (全部 − a) 個
  ({ nums: [one, p, two, q, count, yen] }) => {
    must(one === 1 && two === 1, '1 つあたりの値段か');
    const a = (yen - q * count) / (p - q);
    must(Number.isInteger(a) && a > 0 && a < count, '個数が、1 以上の整数か');
    return [a, count - a];
  },
] satisfies Solve[];
