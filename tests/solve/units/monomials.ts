import { numbers, type Solve } from '../check';
import { calc, maths, must, near, sides, theOne } from '../j1-calc';

/** 文字に入れて確かめる数の組。式が同じなら、どの組でも同じ値になる */
const TRIES = [[2, 3], [3, 5], [5, 2], [7, 4]];

export default [
  // x だけ 1、y だけ 1 を入れると、まとめた式の係数が出る
  ({ raw }) => {
    const f = (x: number, y: number) => calc(maths(raw)[0], { x, y });
    must(near(f(0, 0), 0) && near(f(2, 3), 2 * f(1, 0) + 3 * f(0, 1)), 'x と y の項だけの式か');
    return [f(1, 0), f(0, 1)];
  },
  // たて × 横 = 面積 になる横
  ({ raw, rawOpts }) => {
    const [area, tall] = maths(raw);
    const names = [...new Set(area.match(/[a-z]/g))];
    return theOne(rawOpts, (o) => TRIES.every((vs) => {
      const at = Object.fromEntries(names.map((name, i) => [name, vs[i]]));
      return near(calc(tall, at) * calc(maths(o)[0], at), calc(area, at));
    }));
  },
  // 2 つの数の和と同じ値で、しかも「倍数 × (整数)」の形
  ({ raw, rawOpts, nums }) => {
    const [, , p, q] = maths(raw);
    const k = nums.at(-1)!;
    return theOne(rawOpts, (o) => maths(o)[0].startsWith(`${k}(`) && maths(o)[0].endsWith(')') && TRIES.every(([m, n]) => near(calc(p, { m }) + calc(q, { n }), calc(maths(o)[0], { m, n }))));
  },
  // ax + by = c なら y = −(a/b)x + c/b
  ({ raw }) => {
    const [l, , r] = sides(maths(raw)[0]);
    const [a, b] = [calc(l, { x: 1, y: 0 }), calc(l, { x: 0, y: 1 })];
    return [-a / b, calc(r) / b];
  },
  // 2π(r + d) − 2πr = 2πd
  ({ nums: [d], fig }) => { must(numbers(fig.label)[0] === d, '図の幅が、問いと同じか'); return 2 * d; },
] satisfies Solve[];
