import { numbers, type Solve } from '../check';
import { crossings, fnOf, maths, must, near, only, pair, slope, ticked } from './lib/m3c';

export default [
  ({ raw, fig }) => {
    const [curve, at] = maths(raw);
    const [f, [p, q]] = [fnOf(curve), pair(at)];
    must(near(f(p), q), `点が、曲線の上に無い: ${raw}`);
    must(fig.label.includes(`P(${p}, ${q})`) && fig.points[0].at.join() === `${p},${q}` && [1.3, 3.7].every((x) => near(fig.curves[0].f(x), f(x))), `図が合わない: ${fig.label}`);
    const m = slope(f, p);
    return [m, q - m * p];
  },
  // 傾きの符号が変わる所をさがす
  ({ raw }) => {
    const s = maths(raw).find((m) => m.startsWith('f(x) = '))!;
    const f = fnOf(s);
    if (raw.startsWith('$x > 0$ のとき')) {
      const all = crossings((x) => slope(f, x), 0.05, 40, 799);
      must(all.length === 1 && slope(f, all[0] - 0.01) < 0, `最小が 1 つではない: ${raw}`);
      return [all[0], f(all[0])];
    }
    const all = crossings((x) => slope(f, x), -14.03, 14, 997);
    must(all.length === 2 && slope(f, all[0] - 0.01) > 0 && slope(f, all[1] - 0.01) < 0, `極大・極小の順でない: ${raw}`);
    return all;
  },
  // f′ の符号で上がり下がり、f″ の符号で曲がり方が決まる
  ({ raw, figs }) => {
    const [range, sign] = [maths(raw)[0], maths(raw).slice(1).join()];
    const [from, , to] = range.split(' < ');
    const [up, cup] = [/f′\(x\) ([<>]) 0/, /f″\(x\) ([<>]) 0/].map((re) => re.exec(sign)![1] === '>');
    return only(figs.map((g) => {
      must(g.label.startsWith(`x = ${from} から x = ${to} まで、`), g.label);
      const [rises, bowl] = [g.label.includes('右上がり'), g.label.includes('下に凸')];
      must(rises !== g.label.includes('右下がり') && bowl !== g.label.includes('上に凸'), g.label);
      const { f, from: a, to: b } = g.curves[0];
      must(a === Number(from) && b === Number(to), '線の端が、範囲とちがう');
      for (const k of [0.05, 0.3, 0.5, 0.7, 0.95]) { const x = a + (b - a) * k; must(f(x + 0.02) > f(x) === rises && f(x + 0.02) + f(x - 0.02) > 2 * f(x) === bowl, `図と説明が合わない: ${g.label}`); }
      return rises === up && bowl === cup;
    }));
  },
  // 速度は位置の傾き、加速度は速度の傾き。平面では、横と縦の速度を合わせた長さ
  ({ raw }) => {
    const [, where, when] = maths(raw);
    const t = Number(when.split(' = ')[1]);
    if (raw.startsWith('平面')) { const [x, y] = where.slice(1, -1).split(', ').map((s) => slope(fnOf(s, 't'), t)); return Math.hypot(x, y); }
    const x = fnOf(where, 't');
    return [slope(x, t), slope((v) => slope(x, v, 0.1), t, 0.1)];
  },
  // f″ の符号が変わる所だけが、変曲点
  ({ fig }) => {
    const [touch, cross] = [/x = (−?\d+) で x 軸に接し/, /x = (−?\d+) で x 軸を横切る/].map((re) => numbers(re.exec(fig.label)![1])[0]);
    const f = fig.curves[0].f as (x: number) => number;
    must(near(f(touch), 0) && f(touch - 0.1) * f(touch + 0.1) > 0 && near(f(cross), 0) && f(cross - 0.1) * f(cross + 0.1) < 0, `図と説明が合わない: ${fig.label}`);
    must(crossings(f, -5.03, 5, 501).length === 1 && ticked(fig), 'x 軸を横切る所が 1 つではないか、数字の場所がちがう');
    return cross;
  },
] satisfies Solve[];
