// 主成分分析。「a + b と a − b」「内積」「固有値の割合」の公式は使わない。
// 分散と共分散がそのとおりになる点を本当に作り、軸を回しながら、軸へ下ろした位置の散らばりを測る。軸の上の位置は、いちばん近い点をさがして出す
import type { Solve } from '../check';
import { grids, lowest, moved } from './lib/arrows';
import { must, near } from './lib/m3c';
import { cov, made, mean } from './lib/spread';

type P2 = number[];
const num = (s: string) => Number(s.replace('−', '-'));
/** 点の、角 deg の軸の上の位置。軸のほうを逆に回して横に寝かせ、横の座標を読む */
const along = ([x, y]: P2, deg: number) => { const a = (-deg * Math.PI) / 180; return x * Math.cos(a) - y * Math.sin(a); };
/** 角 deg の軸の上に下ろした位置の分散 */
const wide = (all: P2[], deg: number) => { const at = all.map((p) => along(p, deg)); return cov(at, at); };
/** 分散が a と d、共分散が b の点 */
const cloud = (a: number, d: number, b: number): P2[] => { const [x, y] = made(Math.sqrt(a), Math.sqrt(d), b / Math.sqrt(a * d)); return x.map((v, i) => [v, y[i]]); };
/** 平均からの距離の 2 乗の平均。軸をどう取っても変わらない、散らばりの合計 */
const total = (all: P2[]) => { const mid = all[0].map((_, k) => mean(all.map((p) => p[k]))); return mean(all.map((p) => p.reduce((s, v, k) => s + (v - mid[k]) ** 2, 0))); };
/** 2 つの軸の角の開き。軸に矢印の向きは無いので、0° から 90° まで */
const apart = (a: number, b: number) => { const d = Math.abs(a - b) % 180; return Math.min(d, 180 - d); };
const WAYS: [string, number][] = [['横', 0], ['右上がり', 45], ['たて', 90], ['右下がり', 135]];
const percent = (v: number, what: string) => { must(Math.abs(v - Math.round(v)) < 1e-6, `ちょうどの % にならない: ${v} ${what}`); return Math.round(v); };

export default [
  // 行列を矢印に掛けて、何倍になったかを見る。その数が、作った点を矢印の向きの軸へ下ろしたときの分散とも合うか
  ({ raw }) => {
    const [, same, both] = /^2 つの教科の点は、分散がどちらも (\d+)、共分散が (−?\d+) です。\$.+ = □\[.+\]\$ の □ に入る数は？$/.exec(raw)!.map(num);
    const [m, arrow, back] = grids(raw);
    must(m.join() === [[same, both], [both, same]].join() && arrow.join() === back.join(), `文と行列がちがう: ${raw}`);
    const v = arrow.flat();
    const [x, y] = moved(m, v);
    must(near(x / v[0], y / v[1]), `矢印の向きが変わる: ${raw}`);
    const all = cloud(same, same, both);
    must(near(cov(all.map((p) => p[0]), all.map((p) => p[1])), both) && near(wide(all, (Math.atan2(v[1], v[0]) * 180) / Math.PI), x / v[0]), `軸の上の分散とちがう: ${raw}`);
    return x / v[0];
  },
  // 4 つの赤い軸へ、8 つの点を本当に下ろして、分散を比べる。1° ずつ回した中で、いちばん散らばる向きとも比べる
  ({ raw, figs }) => {
    must(raw === '8 人の点から軸へ直角に線を下ろし、軸の上の位置だけを残します。散らばりが、いちばん多く残る赤い軸は？' && figs.length === 4, raw);
    const all = figs[0].points.map(({ at }: { at: P2 }) => at) as P2[];
    const mid = [0, 1].map((k) => mean(all.map((p) => p[k])));
    const turns = figs.map((g) => {
      const f = g.curves[0].p as (t: number) => P2;
      const [[x0, y0], [x1, y1]] = [f(g.curves[0].t[0]), f(g.curves[0].t[1])];
      const deg = ((Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI + 180) % 180;
      must(g.points.map(({ at }: { at: P2 }) => at.join()).join('/') === all.map((p) => p.join()).join('/'), '4 つの図で、点がちがう');
      must(Math.abs(along([mid[0] - x0, mid[1] - y0], deg + 90)) < 0.02, `軸が、平均の点 (${mid}) を通らない`);
      must([[x0, y0], [x1, y1], ...all].flat().every((v) => v >= 0 && v <= 10), '点か軸が、図からはみ出す');
      return deg;
    });
    const best = Array.from({ length: 180 }, (_, d) => d).reduce((a, b) => (wide(all, b) > wide(all, a) ? b : a));
    const held = turns.map((d) => wide(all, d));
    const right = held.indexOf(Math.max(...held));
    must(apart(best, turns[right]) <= 10, `いちばん散らばる向き ${best}° が、選ぶ軸 ${turns[right]}° から遠い`);
    must(held.every((v, k) => k === right || v < 0.7 * held[right]), `2 番目の軸と、差が小さい: ${held}`);
    figs.forEach((g, k) => {
      const [, long, way] = /^横が数学、たてが理科の平面。8 つの点は、(.+?)の向きに細長く並んでいる。赤い軸の向きは(.+?)で、平均の点を通る$/.exec(g.label)!;
      must(near(WAYS.find(([s]) => s === way)![1], turns[k], 1e-6) && apart(WAYS.find(([s]) => s === long)![1], best) <= 10, `図と説明がちがう: ${turns[k]}° ${best}° ${g.label}`);
    });
    return right;
  },
  // 固有値の数だけ軸のある空間に、軸ごとの分散が固有値になる点を作る。残さない軸の座標を 0 にして、散らばりを比べる
  ({ raw }) => {
    const [, kinds, list, keep] = /^(\d) 教科の点の、共分散の行列の固有値は (.+) です。大きいほうから (\d) 本の軸だけを残すと、散らばり \(分散の合計\) の何 % が残る？$/.exec(raw)!;
    const values = list.split('、').map(Number).sort((a, b) => b - a);
    must(values.length === Number(kinds) && Number(keep) < values.length && values.every((v) => v > 0), `教科の数と、固有値の数がちがう: ${raw}`);
    let all: P2[] = [[]];
    for (const v of values) all = all.flatMap((p) => [[...p, Math.sqrt(v)], [...p, -Math.sqrt(v)]]);
    return percent((100 * total(all.map((p) => p.map((v, k) => (k < Number(keep) ? v : 0))))) / total(all), raw);
  },
  // 軸の上を動かして、いちばん近い点をさがす
  ({ raw }) => {
    const [, a, up, b, over, p, q] = /^平均より、数学が (\d) 点(高|低)く、理科が (\d) 点(高|低)い人がいます。平均の点を 0 として、向き \$\((0\.\d), (0\.\d)\)\$ の軸へ直角に線を下ろすと、軸の上の位置は？ 向きの長さは 1 です。$/.exec(raw)!;
    const [x, y, u, v] = [up === '高' ? +a : -a, over === '高' ? +b : -b, Number(p), Number(q)];
    must(near(Math.hypot(u, v), 1), `向きの長さが 1 ではない: ${raw}`);
    const t = lowest((s) => (x - s * u) ** 2 + (y - s * v) ** 2, -12, 12, 240);
    return Math.round(t * 1e5) / 1e5;
  },
  // 曲線の 0°・45°・90° の高さから、その分散になる点を作る。その点で軸を回して、曲線と合うかと、いちばん大きい分散を見る
  ({ raw, fig }) => {
    must(raw === '図は、軸を回した角と、軸の上の分散です。分散がいちばん大きい軸 1 本には、散らばり (分散の合計) の何 % が残る？', raw);
    const f = fig.curves[0].f as (deg: number) => number;
    const all = cloud(f(0), f(90), f(45) - (f(0) + f(90)) / 2);
    must([10, 37, 71, 99, 120, 158, 180].every((d) => near(wide(all, d), f(d), 1e-6)), `図の曲線が、点の散らばりにならない: ${fig.label}`);
    const turns = Array.from({ length: 180 }, (_, d) => wide(all, d));
    const [top, low] = [Math.max(...turns), Math.min(...turns)];
    const [, at, high, under, deep] = /^横は軸の角で 0° から 180°、たては軸の上の分散。いちばん高いのは (\d+)° のときの (\d+)、いちばん低いのは (\d+)° のときの (\d+)$/.exec(fig.label)!.map(Number);
    must(turns.indexOf(top) === at && turns.indexOf(low) === under && near(top, high, 1e-6) && near(low, deep, 1e-6), `図と説明がちがう: ${top} ${low} ${fig.label}`);
    must(fig.points.length === 2 && [[at, high], [under, deep]].every((p, k) => fig.points[k].at.join() === p.join()) && [at, under].every((d) => fig.xt.some(([v, s]: [number, string]) => v === d && s === `${d}°`)) && [high, deep].every((h) => fig.yt.some(([v, s]: [number, string]) => v === h && s === String(h))) && fig.y[1] > high && fig.y[0] === 0, `図の点か目もりがちがう: ${fig.label}`);
    return percent((100 * top) / total(all), raw);
  },
] satisfies Solve[];
