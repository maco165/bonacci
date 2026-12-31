import type { Solve } from '../check';
import { arrows, grids, lowest, moved, points, polygon, type Grid } from './lib/arrows';
import { crossings, must, near, only, real } from './lib/m3c';

const int = (s: string) => Number(s.replace('−', '-'));
/** A を掛けた先が、もとの矢印の何倍か。成分ごとに比べて、倍率がそろわなければ null */
const times = (m: Grid, v: number[]) => {
  const to = moved(m, v);
  const k = v.findIndex((c) => c !== 0);
  must(k >= 0, '0 の矢印は、固有ベクトルではない');
  const rate = to[k] / v[k];
  return v.every((c, i) => near(to[i], rate * c)) ? rate : null;
};
/** A − λE が、単位の正方形をどんな面積の図形に動かすか。行き先の 4 つの角の座標から出す (裏返しなら負) */
const folded = (m: Grid) => (λ: number) => {
  const [a, b] = [[m[0][0] - λ, m[1][0]], [m[0][1], m[1][1] - λ]]; // (1, 0) と (0, 1) の行き先
  return polygon([[0, 0], a, [a[0] + b[0], a[1] + b[1]], b]);
};
/** 固有値。λ を細かく動かして、面積の符号が変わる所を全部さがす */
const values = (m: Grid) => {
  const area = folded(m);
  // 端を半端な数にする。答えが刻みの点に乗ると、crossings は 2 回数える
  const all = crossings(area, -30.013, 30.017);
  // 重なった固有値では、面積は 0 に触れるだけで、符号は変わらない。2 つのあいだで、はっきり負になれば、固有値は 2 つに分かれている
  must(all.length === 2 && all[1] - all[0] > 0.9 && area((all[0] + all[1]) / 2) < -0.2, `固有値が、2 つに分かれていない: ${JSON.stringify(m)} ${all}`);
  // 見つけた λ には、本当に λ 倍になる矢印がある
  for (const λ of all) {
    const gap = (t: number) => { const v = [Math.cos(t), Math.sin(t)]; const to = moved(m, v); return Math.hypot(to[0] - λ * v[0], to[1] - λ * v[1]); };
    must(gap(lowest(gap, -0.1, Math.PI, 200)) < 1e-6, `${λ} 倍になる矢印が無い: ${JSON.stringify(m)}`);
  }
  return all;
};

export default [
  ({ raw }) => {
    must(/^\$\[[^\]]+\]\$ は、\$A = \[[^\]]+\]\$ の固有ベクトルです。固有値 \(掛けると何倍になるか\) は？$/.test(raw), raw);
    const [v, m] = grids(raw);
    const rate = times(m, v.flat());
    must(rate !== null, `固有ベクトルではない: ${raw}`);
    return rate!;
  },
  // 4 つの青い矢印を、1 本ずつ動かしてみる
  ({ raw, figs }) => {
    must(/^\$A = \[[^\]]+\]\$ を青い矢印に掛けると、赤い矢印になります。掛けても同じ直線の上に残る、\$A\$ の固有ベクトルは？$/.test(raw), raw);
    const [m] = grids(raw);
    return only(figs.map((f) => {
      const [v, to] = points(/^原点から、青い矢印が \(.+?\) へ、赤い矢印が \(.+?\) へ伸びる$/.exec(f.label)![0]);
      const drawn = arrows(f);
      must(drawn.length === 2 && drawn.every(({ c, a, b }) => a.join() === '0,0' && b.join() === (c === 'blue' ? v : to).join()) && drawn[0].c !== drawn[1].c, `描いた矢印が、説明とちがう: ${f.label}`);
      must(moved(m, v).every((c, i) => near(c, to[i])), `赤い矢印が、動かした先ではない: ${raw} ${f.label}`);
      must(to.some((c) => c !== 0), `赤い矢印が、点になっている: ${raw} ${f.label}`);
      return times(m, v) !== null;
    }));
  },
  ({ raw }) => {
    must(/^\$A = \[[^\]]+\]\$ の固有値は、2 つあります。小さいほうと大きいほうは？$/.test(raw), raw);
    return values(grids(raw)[0]);
  },
  // 格子の点を 1 つずつ動かして、ちょうど問いの倍率になる点を残す。直線は原点も通る
  ({ raw }) => {
    const [, k] = /^\$A = \[[^\]]+\]\$ の、固有値 (−?\d+) の固有ベクトルは、原点を通る 1 本の直線の上に並びます。その直線が通る点を、2 つ打ってください。$/.exec(raw)!;
    const [m] = grids(raw);
    const side = Array.from({ length: 41 }, (_, i) => i - 20);
    const all = side.flatMap((x) => side.map((y): [number, number] => [x, y])).filter((p) => moved(m, p).every((c, i) => near(c, int(k) * p[i])));
    const turns = new Set(all.filter((p) => p.some((c) => c !== 0)).map(([x, y]) => (((Math.atan2(y, x) + Math.PI) % Math.PI) % (Math.PI - 1e-9)).toFixed(6)));
    must(turns.size === 1, `${k} 倍になる点が、1 本の直線に並ばない: ${raw}`);
    return all;
  },
  // 2 つの矢印の動き方から A を組み直して、本当に n 回掛ける
  ({ raw }) => {
    const [, p, q, start, count] = /^\$~v = \[[^\]]+\]\$ は固有値 (−?\d+)、\$~w = \[[^\]]+\]\$ は固有値 (−?\d+) の、\$A\$ の固有ベクトルです。\$(.+?)\$ に \$A\$ を (\d+) 回掛けると？$/.exec(raw)!;
    const [v, w] = grids(raw).map((g) => g.flat());
    const wide = polygon([[0, 0], v, [v[0] + w[0], v[1] + w[1]], w]);
    must(Math.abs(wide) > 0.5 && p !== q, `v と w から、A が 1 つに決まらない: ${raw}`);
    // (1, 0) と (0, 1) を、v と w の足し合わせで書くと、その行き先が A の列になる
    const cols = [[1, 0], [0, 1]].map(([x, y]) => { const [s, t] = [(x * w[1] - y * w[0]) / wide, (y * v[0] - x * v[1]) / wide]; return [0, 1].map((i) => s * int(p) * v[i] + t * int(q) * w[i]); });
    const m = [0, 1].map((i) => cols.map((c) => c[i]));
    must(near(times(m, v) ?? NaN, int(p)) && near(times(m, w) ?? NaN, int(q)), `組み直した A が、問いとちがう: ${raw}`);
    let at = [0, 1].map((i) => real(start, { v: v[i], w: w[i] }));
    for (let k = 0; k < Number(count); k++) at = moved(m, at);
    return at;
  },
] satisfies Solve[];
