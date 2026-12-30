import { numbers, type Solve } from '../check';
import { must } from '../j1-calc';

export default [
  // 円周角は、同じ弧に対する中心角の半分
  ({ fig }) => {
    const [deg] = numbers(fig.label);
    const given = /対する(円周角|中心角)が \d+° で、(円周角|中心角)が ∠x/.exec(fig.label)!;
    must(given[1] !== given[2], '求めるのは、もう 1 つの角か');
    return given[1] === '中心角' ? deg / 2 : deg * 2;
  },
  // 弧 AB の円周角だから ∠ACB = ∠ADB。∠AEB は △EBC の外角で、∠DBC + ∠ACB
  ({ fig }) => {
    must(/A、B、C、D が順に並ぶ。∠ADB は \d+°、∠DBC は \d+°。AC と BD の交点を E とすると、∠AEB が ∠x/.test(fig.label), '説明の形か');
    const [adb, dbc] = numbers(fig.label);
    // 円周の上に点を置いて、測った角とも比べる。弧 AB は 2∠ADB、弧 CD は 2∠DBC
    const at = (deg: number) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
    const free = (360 - 2 * adb - 2 * dbc) / 2;
    const [a, b, c, d] = [0, 2 * adb, 2 * adb + free, 2 * adb + free + 2 * dbc].map(at);
    const turn = (p: number[], q: number[]) => (Math.acos(Math.abs((p[0] * q[0] + p[1] * q[1]) / (Math.hypot(...p) * Math.hypot(...q)))) * 180) / Math.PI;
    const cross = turn([c[0] - a[0], c[1] - a[1]], [d[0] - b[0], d[1] - b[1]]);
    const x = adb + dbc;
    must(Math.abs(cross - Math.min(x, 180 - x)) < 1e-6, '置いた点で測った角と同じか');
    return x;
  },
  // 直径に対する円周角 ∠APB は 90°
  ({ fig }) => { const [deg] = numbers(fig.label); must(/AB を直径とする円/.test(fig.label), '直径か'); return 180 - 90 - deg; },
  // 弧 k 個分の中心角は 360° × k/n。円周角は、その半分
  ({ nums: [n], fig }) => { const [m, k] = numbers(fig.label); must(m === n && k < n, '図の等分が、問いと同じか'); return (360 * k) / n / 2; },
  // 同じ側で、円周角より大きければ内側、小さければ外側 (円周角の定理の逆)
  ({ nums: [p], fig, opts }) => { const [, q] = numbers(fig.label); return opts.indexOf(p > q ? '円の内側' : p < q ? '円の外側' : '円周の上'); },
] satisfies Solve[];
