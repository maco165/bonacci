import type { Solve } from '../check';
import { maths, must, near, numbers, only, pair, real } from './lib/m3c';

type P = [number, number];
/** 「~a − ~b」のような式を、成分ごとに計算する */
const mix = (s: string, vs: Record<string, number[]>) => [0, 1].map((k) => real(s, Object.fromEntries(Object.entries(vs).map(([name, v]) => [name, v[k]]))));
/** 「~a = (3, −2)」の成分を、名前ごとに */
const given = (raw: string) => Object.fromEntries(maths(raw).flatMap((s) => { const m = /^~([a-c]) = (\(.+\))$/.exec(s); return m ? [[m[1], pair(m[2])]] : []; }));
const step = (p: P, q: P): P => [q[0] - p[0], q[1] - p[1]];

export default [
  // 矢印の先から、根もとを引く
  ({ raw, fig }) => {
    const [a0, a1, a2, a3, b0, b1, b2, b3] = numbers(fig.label).slice(1);
    must(fig.segs.map((s: { a: P; b: P }) => [...s.a, ...s.b]).flat().join() === [a0, a1, a2, a3, b0, b1, b2, b3].join(), `図と説明が合わない: ${fig.label}`);
    return mix(maths(raw)[2], { a: step([a0, a1], [a2, a3]), b: step([b0, b1], [b2, b3]) });
  },
  ({ raw, figs }) => {
    const want = maths(raw)[2];
    return only(figs.map((g) => {
      const [ax, ay, bx, by, px, py, qx, qy] = numbers(g.label);
      const drawn = g.segs.filter((s: { arrow?: boolean }) => s.arrow).map((s: { a: P; b: P }) => [...s.a, ...s.b].join());
      must(drawn.join(' ') === [[0, 0, ax, ay], [0, 0, bx, by], [px, py, qx, qy]].map((v) => v.join()).join(' '), `図と説明が合わない: ${g.label}`);
      return mix(want, { a: [ax, ay], b: [bx, by] }).join() === step([px, py], [qx, qy]).join();
    }));
  },
  // 平行なら、x 成分と y 成分の比が同じ
  ({ raw }) => {
    if (!raw.includes('平行')) return mix(maths(raw)[2], given(raw));
    const [ax, ay] = pair(maths(raw)[0]);
    const bx = real(/^~b = \((.+), t\)$/.exec(maths(raw)[1])![1]);
    return (bx / ax) * ay;
  },
  ({ raw, nums }) => { if (raw.includes('船')) return Math.hypot(nums[0], nums[1]); const [x, y] = mix(maths(raw)[2].replaceAll('¦', ''), given(raw)); return Math.hypot(x, y); },
  ({ raw }) => {
    const at = Object.fromEntries([...raw.matchAll(/([ABC])\$(\([^$]+\))\$/g)].map((m) => [m[1].toLowerCase(), pair(m[2])]));
    const p = mix(maths(raw).at(-1)!.split(' = ')[1], at);
    must(p.every((v) => near(v, Math.round(v)) && Math.abs(v) <= 6), `打てない点: ${raw}`);
    return [p.map((v) => Math.round(v) || 0) as P];
  },
] satisfies Solve[];
