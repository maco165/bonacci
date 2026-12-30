import type { Solve } from '../check';
import { maths, must, near, numbers, only, read, times, type Z } from './lib/m3c';

type P = [number, number];
const DEG = 180 / Math.PI;
const size = ([a, b]: Z) => Math.hypot(a, b);
/** 向き。0° 以上 360° 未満 */
const turn = ([a, b]: Z) => { const d = Math.atan2(b, a) * DEG; return d < -1e-9 ? d + 360 : Math.abs(d); };
const tidy = (v: number) => (near(v, Math.round(v)) ? Math.round(v) || 0 : v);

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
  ({ raw }) => { const z = read(maths(raw)[0])({}); must(Math.abs(z[1]) < 1e-9, `実数にならない: ${raw}`); return z[0]; },
] satisfies Solve[];
