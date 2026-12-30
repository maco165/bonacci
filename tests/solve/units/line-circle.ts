import type { Asked, Solve } from '../check';
import { calc, maths, must, near, only, quadratic, rule } from './lib/calc';

const n = (s: string) => Number(s.replace('−', '-'));
/** 文の中の点 A(−4, 2) を、順に */
const spots = (s: string) => [...s.matchAll(/\((−?\d+), (−?\d+)\)/g)].map((m) => [n(m[1]), n(m[2])]);
/** 式の左辺 − 右辺。0 になる点が、その図形の上の点 */
const gap = (s: string) => { const [a, b] = s.split(' = '); return (x: number, y: number) => calc(a, { x, y }) - calc(b, { x, y }); };
const drawn = (fig: Asked['fig'], [[a, b], [c, d]]: number[][]) => must(JSON.stringify(fig.points.map((p: { at: number[] }) => p.at)) === JSON.stringify([[a, b], [c, d]]), `図の点がちがう: ${fig.label}`);

export default [
  // 距離の 2 乗から、2 乗の数をくくり出す。√ の外に出る数が答え
  ({ ask, fig }) => {
    const [a, b] = spots(ask);
    drawn(fig, [a, b]);
    const square = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
    let out = 1;
    for (let k = 1; k * k <= square; k++) if (square % (k * k) === 0) out = k;
    return out;
  },
  // A から B へ向かって、内分は m/(m + n)、外分は m/(m − n) 進む
  ({ ask }) => {
    const [a, b] = spots(ask);
    const [, p, q, kind] = /(\d) : (\d) に(内分|外分)/.exec(ask)!;
    const t = kind === '内分' ? Number(p) / (Number(p) + Number(q)) : Number(p) / (Number(p) - Number(q));
    const at = [0, 1].map((i) => a[i] + t * (b[i] - a[i]));
    const [toA, toB] = [a, b].map((s) => Math.hypot(at[0] - s[0], at[1] - s[1]));
    must(near(toA * Number(q), toB * Number(p)), ask);
    return at;
  },
  ({ raw, ask }) => {
    const [[p, q]] = spots(ask);
    const line = rule(maths(raw)[1]);
    const slope = line(1) - line(0);
    const m = ask.includes('平行') ? slope : -1 / slope;
    return (x) => q + m * (x - p);
  },
  ({ raw, fig, rawOpts }) => {
    const opts = rawOpts.map((o) => gap(maths(o)[0]));
    if (fig.name) { // 説明の中心と半径から、円の上の点を 5 つ作る
      const [[p, q]] = spots(fig.label);
      const r = Number(/半径が (\d)/.exec(fig.label)![1]);
      const on = [0, 1, 2, 4, 5].map((t) => [p + r * Math.cos(t), q + r * Math.sin(t)]);
      must(on.every(([x, y], i) => { const at = fig.curves[0].p([0, 1, 2, 4, 5][i]); return near(at[0], x) && near(at[1], y); }), fig.label);
      return only(opts.map((g) => on.every(([x, y]) => Math.abs(g(x, y)) < 1e-9)));
    }
    const g = gap(maths(raw)[0]);
    return only(opts.map((o) => [[0, 0], [1, 2], [-3, 1], [2, -5]].every(([x, y]) => near(o(x, y), g(x, y)))));
  },
  ({ raw, fig }) => {
    const m = maths(raw);
    if (raw.includes('接します')) { // 原点と直線の距離が、半径に等しい
      const side = m[0].split(' = ')[0];
      const [a, b] = [calc(side, { x: 1, y: 0 }), calc(side, { x: 0, y: 1 })];
      const k = Math.sqrt(calc(m[2].split(' = ')[1])) * Math.hypot(a, b);
      must([-1, 0, 2].every((x) => near(a * x + b * fig.curves[1].f(x), k)), `図の直線がちがう: ${raw}`);
      return k;
    }
    // y を消して、x の 2 次方程式にする
    const line = rule(m[1]);
    const [a, b, c] = quadratic((x) => gap(m[0])(x, line(x)));
    must([-1, 0, 2].every((x) => near(line(x), fig.curves[1].f(x))), `図の直線がちがう: ${raw}`);
    return [-1, 1].map((s) => (-b + s * Math.sqrt(b * b - 4 * a * c)) / (2 * a));
  },
] satisfies Solve[];
