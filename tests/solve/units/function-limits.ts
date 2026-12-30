import { numbers, type Solve } from '../check';
import { alike, fnOf, maths, must, near, only, real, strokes, words } from './lib/m3c';

type P = [number, number];
/** 「lim_{x→a} 式」の a と式 */
const limit = (s: string) => { const m = /^lim_\{x→(.+?)\} (.+)$/.exec(s); if (!m) throw new Error(`極限ではない: ${s}`); return [real(m[1]), fnOf(m[2])] as const; };
/** 逆関数や合成関数の式を選ぶ。選択肢に値を入れて決める (3 次までの式は、4 つの x で同じ値なら同じ式) */
const formula = (raw: string, rawOpts: string[]) => {
  const all = maths(raw);
  const ask = all.pop()!;
  const fns = Object.fromEntries(all.map((s) => [/^([fg])\(x\) = /.exec(s)![1], fnOf(s)]));
  const opts = rawOpts.map((s) => fnOf(maths(s)[0]));
  // 逆関数は、もとの関数の前に使っても後に使っても、x に戻る
  const back = /^([fg])\^\{−1\}\(x\)$/.exec(ask);
  if (back) { const f = fns[back[1]]; return only(opts.map((g) => alike((x) => f(g(x)), (x) => x) && alike((x) => g(f(x)), (x) => x))); }
  // 合成関数は、内側の関数の値を、外側の関数に入れる
  const [, outer, inner] = /^([fg])\(([fg])\(x\)\)$/.exec(ask)!;
  return only(opts.map((h) => alike(h, (x) => fns[outer](fns[inner](x)))));
};

export default [
  // 漸近線は、分母が 0 になる x と、x がとても大きいときの y。x が漸近線のすぐ右のとき、上に行けば右上と左下
  ({ raw, figs }) => {
    const f = fnOf(maths(raw)[0]);
    const step = 1e-7;
    return only(figs.map((g) => {
      const [p, q] = numbers(g.label);
      const up = g.label.includes('右上と左下に枝');
      must(up !== g.label.includes('左上と右下に枝'), g.label);
      const drawn = g.curves[0].f as (x: number) => number;
      must(near(drawn(1e9), q, 1e-6) && drawn(p + step) > 100 === up && Math.abs(drawn(p - step)) > 100, `図と説明が合わない: ${g.label}`);
      const lines = strokes(g).map((s) => (s.a[0] === s.b[0] ? ['x', s.a[0]] : ['y', s.a[1]])).flat().join();
      must(lines === `x,${p},y,${q}`, `点線が、漸近線の所に無い: ${lines}`);
      const [px, qy] = words(g).map(({ s, at }) => ({ v: Number(s.replace('−', '-')), at }));
      must(px.v === p && Math.abs(px.at[0] - p) < 1 && Math.abs(px.at[1]) < 1 && qy.v === q && Math.abs(qy.at[1] - q) < 1 && Math.abs(qy.at[0]) < 1, `数字が、漸近線と軸の交わる所のそばに無い: ${g.label}`);
      return near(f(1e9), q, 1e-6) && Math.abs(f(p + step)) > 1e6 && f(p + step) > 0 === up;
    }));
  },
  ({ raw }) => { const f = fnOf(maths(raw)[0]); return (x) => f(x); },
  // グラフの点から、逆にたどるか、2 回たどる
  ({ raw, fig, rawOpts }) => {
    if (rawOpts.length) return formula(raw, rawOpts);
    const at = [...fig.label.matchAll(/\((\d+), (\d+)\)/g)].map((m): P => [Number(m[1]), Number(m[2])]);
    const drawn = fig.curves[0].f as (x: number) => number;
    must(at.length === fig.points.length && at.length >= 3 && at.every(([x, y], k) => near(drawn(x), y) && fig.points[k].at.join() === `${x},${y}`), `図と説明が合わない: ${fig.label}`);
    const ask = maths(raw)[1];
    const [, v] = /^f\^\{−1\}\((\d+)\)$/.exec(ask) ?? [];
    if (v) { const hit = at.filter(([, y]) => y === Number(v)); must(hit.length === 1, `${ask} が、点から読めない`); return hit[0][0]; }
    const twice = /^f\(f\((\d+)\)\)$/.exec(ask)!;
    const go = (x: number) => { const hit = at.find((p) => p[0] === x); if (!hit) throw new Error(`f(${x}) が、点から読めない: ${fig.label}`); return hit[1]; };
    return go(go(Number(twice[1])));
  },
  // 0 のすぐ近くの値
  ({ raw }) => { const [a, f] = limit(maths(raw)[0]); must(a === 0, raw); return (f(1e-5) + f(-1e-5)) / 2; },
  // a の両側の、すぐ近くの値
  ({ raw }) => { const [a, f] = limit(maths(raw)[0]); must(!Number.isFinite(f(a)), `そのまま代入できる: ${raw}`); return (f(a + 1e-4) + f(a - 1e-4)) / 2; },
] satisfies Solve[];
