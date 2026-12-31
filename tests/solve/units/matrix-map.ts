import type { Shown } from '../asked';
import type { Solve } from '../check';
import { maths, must, numbers, only } from './lib/m3c';

type Grid = number[][];
/** 「[2 1; 0 1]」を、行の並びにする。式の中の全部の行列を、出てきた順に */
const grids = (s: string): Grid[] => [...s.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1].split('; ').map((row) => row.split(' ').map((v) => numbers(v)[0])));
const product = (a: Grid, b: Grid): Grid => a.map((row) => b[0].map((_, k) => row.reduce((s, v, j) => s + v * b[j][k], 0)));
/** 「(3, −1)」の並びを、点の並びにする */
const points = (s: string) => [...s.matchAll(/\(([^()]+), ([^()]+)\)/g)].map((m) => [numbers(m[1])[0], numbers(m[2])[0]]);
/** 図の説明にある、青と赤の矢印の先。描いた矢印とます目も、説明と同じか */
const heads = (fig: Shown) => {
  const [, blue, red] = /青い矢印が (\([^()]+\)) へ、赤い矢印が (\([^()]+\)) へ/.exec(fig.label)!;
  const [p, q] = points(blue + red);
  must(['blue', 'red'].map((c) => fig.segs.find((s: { c: string }) => s.c === c).b).join(' / ') === `${p} / ${q}`, `説明とちがう矢印: ${fig.label}`);
  must(`${fig.warp}` === `${[[p[0], q[0]], [p[1], q[1]]]}`, `説明とちがうます目: ${fig.label}`);
  return [p, q];
};
/** 言葉で言った動きを、角や折り目から計算する */
const move = (name: string, [x, y]: number[]) => {
  const turn = (deg: number) => { const t = (deg * Math.PI) / 180; return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]; };
  const [, side, deg] = /(左まわりに |右まわりに |)(\d+)° 回す/.exec(name) ?? [];
  if (deg) return turn(side === '右まわりに ' ? -deg : +deg);
  // 折り目の向きの角の 2 倍から、点の角を引いた所へ動く
  const line = /x 軸/.test(name) ? 0 : /y 軸/.test(name) ? 90 : /y = x/.test(name) ? 45 : NaN;
  must(!Number.isNaN(line), `読めない動き: ${name}`);
  const [size, to] = [Math.hypot(x, y), (2 * line * Math.PI) / 180 - Math.atan2(y, x)];
  return [size * Math.cos(to), size * Math.sin(to)];
};

export default [
  ({ raw }) => { const [m, v] = grids(raw); return product(m, v).flat(); },
  ({ fig }) => { const [p, q] = heads(fig); return [p[0], q[0], p[1], q[1]]; },
  ({ raw, figs }) => { const [m] = grids(raw); return only(figs.map((f) => { const [p, q] = heads(f); return `${[p, q]}` === `${[[m[0][0], m[1][0]], [m[0][1], m[1][1]]]}`; })); },
  // 続けて動かした行き先から、列を作る
  ({ raw }) => {
    const [a, b] = grids(raw);
    const [p, q] = [[[1], [0]], [[0], [1]]].map((e) => product(a, product(b, e)).flat());
    return [p[0], q[0], p[1], q[1]];
  },
  ({ ask, raw, rawOpts }) => {
    if (!rawOpts.length) {
      const [, p, , q, v] = points(ask);
      return [0, 1].map((i) => v[0] * p[i] + v[1] * q[i]);
    }
    const [, name] = /^図形を、(.+)行列は？$/.exec(ask)!;
    must(maths(raw).length < 3, raw);
    return only(rawOpts.map((o) => { const [m] = grids(o); return [[1, 0], [0, 1], [2, 1]].every((e) => { const [want, got] = [move(name, e), product(m, e.map((c) => [c])).flat()]; return want.every((c, i) => Math.abs(c - got[i]) < 1e-9); }); }));
  },
] satisfies Solve[];
