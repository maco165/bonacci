import type { Shown } from '../asked';
import type { Solve } from '../check';
import { maths, must, near, numbers, only, read, times, words, type Z } from './lib/m3c';

type P = [number, number];
const DEG = 180 / Math.PI;
const size = ([a, b]: Z) => Math.hypot(a, b);
/** 向き。0° 以上 360° 未満 */
const turn = ([a, b]: Z) => { const d = Math.atan2(b, a) * DEG; return d < -1e-9 ? d + 360 : Math.abs(d); };
const tidy = (v: number) => (near(v, Math.round(v)) ? Math.round(v) || 0 : v);
/** z を by で割った数。実部と虚部が整数の数を端から試し、by を掛けると z に戻るものをさがす */
const divided = (z: Z, by: Z) => {
  const all = Array.from({ length: 41 * 41 }, (_, k): Z => [(k % 41) - 20, Math.floor(k / 41) - 20]);
  const hit = all.filter((w) => times(w, by).every((v, k) => near(v, z[k])));
  must(hit.length === 1, `割った数が ${hit.length} つある: ${z} ÷ ${by}`);
  return hit[0];
};
/** 図の点が、z^n = 1 となる z の全部か。n 乗すると 1 になる数が、重ならずに n 個あればよい */
const roots = (g: Shown, n: number) => {
  const at: Z[] = g.points.map((p: { at: Z }) => p.at);
  const apart = ([a, b]: Z, [c, d]: Z) => Math.hypot(a - c, b - d);
  const [, many, first] = /^半径 1 の円の上に、同じ間隔で並ぶ (\d+) 個の点。1 つは、x 軸の正の向きから (\d+)° の所にある$/.exec(g.label)!.map(Number);
  const said = Array.from({ length: many }, (_, k) => (first + (360 * k) / many) / DEG).map((t): Z => [Math.cos(t), Math.sin(t)]);
  must(at.length === many && said.every((p) => at.filter((z) => apart(p, z) < 1e-9).length === 1), `点が、説明の所に無い: ${g.label}`);
  const [{ p: circle, t }] = g.curves;
  must(near(t[1] - t[0], 2 * Math.PI) && [0, 1, 2, 3, 4, 5, 6].every((s) => near(size(circle(s)), 1)), `円の半径が 1 ではない: ${g.label}`);
  const [one] = words(g);
  must(one.s === '1' && apart(one.at as Z, [1, 0]) < 0.5, `1 の字が、点 (1, 0) のそばに無い: ${g.label}`);
  const powers = at.map((z) => Array.from({ length: n }).reduce<Z>((w) => times(w, z), [1, 0]));
  return at.length === n && at.every((z, j) => at.every((w, k) => j === k || apart(z, w) > 1e-3)) && powers.every((w) => apart(w, [1, 0]) < 1e-9);
};

export default [
  ({ raw }) => {
    const all = maths(raw);
    const z = read(all[0].replace(/^z = /, ''))({});
    // 共役は、虚部の符号を変えた数
    return [(raw.includes('共役') ? [z[0], -z[1]] : z).map(tidy) as P];
  },
  ({ raw, fig }) => {
    const m = /実軸の (−?\d+)、虚軸の (−?\d+) の所/.exec(fig.label)!;
    const z = m.slice(1).map((v) => numbers(v)[0]) as Z;
    must(fig.points[0].at.join() === z.join(), `図と説明が合わない: ${fig.label}`);
    // 90° 回すと、右へ a・上へ b の点は、左へ b・上へ a の点になる
    if (raw.includes('回した')) return [-z[1], z[0]].map(tidy);
    const under = /^\{z\|(.+)\}$/.exec(maths(raw)[1]);
    if (under) return divided(z, read(under[1])({}));
    const by = maths(raw)[1].replace(/z$/, '');
    return times(read(by === '−i' ? '−1i' : by)({}), z).map(tidy);
  },
  ({ raw }) => { const z = read(maths(raw)[0])({}); return [size(z), turn(z)]; },
  // 掛けると、長さは掛けた数の倍、向きは掛けた数の角だけ左まわりに回る
  ({ raw, figs }) => {
    const by = read(maths(raw)[0])({});
    return only(figs.map((g) => {
      const [, way, deg, scale] = /z から(左|右)まわりに (\d+)° 回った向きにあり、原点からの長さは z の ([\d.]+) 倍/.exec(g.label)!;
      const [z, w] = g.points.map((p: { at: Z }) => p.at) as [Z, Z];
      const said = times(z, [Number(scale) * Math.cos(Number(deg) / DEG), (way === '左' ? 1 : -1) * Number(scale) * Math.sin(Number(deg) / DEG)]);
      must(near(said[0], w[0]) && near(said[1], w[1]), `図と説明が合わない: ${g.label}`);
      const right = times(by, z);
      return near(right[0], w[0]) && near(right[1], w[1]);
    }));
  },
  ({ raw, figs }) => {
    const n = /^z\^(\d+) = 1$/.exec(maths(raw)[0])?.[1];
    if (n) return only(figs.map((g) => roots(g, Number(n))));
    const z = read(maths(raw)[0])({});
    must(Math.abs(z[1]) < 1e-9, `実数にならない: ${raw}`);
    return z[0];
  },
] satisfies Solve[];
