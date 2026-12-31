import type { Solve } from '../check';
import { arrows, lowest, points } from './lib/arrows';
import { fnOf, maths, must, near, real } from './lib/m3c';
import { fit } from './lib/spread';

const dot = (a: number[], b: number[]) => a.reduce((s, v, k) => s + v * b[k], 0);
/** 向き dir の直線の上で、点 p にいちばん近いのは、dir の何倍の所か。距離の 2 乗を、細かく動かして比べる */
const reach = (dir: number[], p: number[]) => lowest((t) => p.reduce((s, v, k) => s + (v - t * dir[k]) ** 2, 0), -25.3, 25.1);
/** いちばん近い点までの、残りの矢印 */
const rest = (dir: number[], p: number[]) => { const t = reach(dir, p); return p.map((v, k) => v - t * dir[k]); };

export default [
  ({ raw }) => {
    const [, space, line, at, again] = /^(空間で、)?原点を通り、向きが \$(\(.+?\))\$ の直線があります。この直線の上で、点 \$(\(.+?\))\$ にいちばん近いのは、\$(\(.+?\))\$ を何倍した点？$/.exec(raw)!;
    const [dir, p] = points(line + at);
    must(line === again && dir.length === p.length && dir.length === (space ? 3 : 2), raw);
    return reach(dir, p);
  },
  // 直線の上を動いて、いちばん近い所をさがす。ほかの格子の点より近いことも見る
  ({ raw }) => {
    const [, at] = /^直線 \$y = .+?\$ の上の点のうち、点 \$(\(.+?\))\$ にいちばん近い点を打ってください。$/.exec(raw)!;
    const line = fnOf(maths(raw)[0]);
    const [p] = points(at);
    const far = (x: number) => Math.hypot(x - p[0], line(x) - p[1]);
    const x = lowest((v) => far(v) ** 2, -25.3, 25.1);
    const foot: [number, number] = [Math.round(x), Math.round(line(x))];
    must(Math.abs(foot[0] - x) < 1e-5 && near(line(foot[0]), foot[1]) && Array.from({ length: 41 }, (_, i) => i - 20).every((v) => v === foot[0] || far(v) > far(foot[0])), `いちばん近い点が、格子の点ではない: ${raw} (${x}, ${line(x)})`);
    return [foot];
  },
  ({ raw }) => {
    const [, data, at] = /^3 つのデータ (.+?) を、空間の矢印 \$(\(.+?\))\$ と見ます。いちばん近い \$\(t, t, t\)\$ を引いた、残りの矢印は？$/.exec(raw)!;
    must(`(${data})` === at, raw);
    return rest([1, 1, 1], points(at)[0]);
  },
  // 距離の 2 乗から、くくり出せる平方の数を外へ出す。√ の中の数は、答えの欄のうしろに書いてある
  ({ ask, fig }) => {
    must(ask === '図の青い矢印は、原点を通る直線の向きです。点 P から、この直線までの距離は？ 1 目もりは 1 です。', ask);
    const [dir, p] = points(/^原点から \(.+?\) へ伸びる青い矢印と、その矢印を延ばした直線。点 P は \(.+?\)$/.exec(fig.label)![0]);
    const [arrow, ...more] = arrows(fig);
    must(!more.length && arrow.c === 'blue' && arrow.a.join() === '0,0' && arrow.b.join() === dir.join() && fig.points.length === 1 && fig.points[0].name === 'P' && fig.points[0].at.join() === p.join() && fig.curves.length === 1 && [-3, -1, 0.5, 2].every((t) => near(fig.curves[0].f(t * dir[0]), t * dir[1])) && (fig.grid ?? 1) === 1, `図と説明が合わない: ${fig.label}`);
    const far = rest(dir, p);
    const whole = Math.round(dot(far, far));
    must(whole > 0 && Math.abs(dot(far, far) - whole) < 1e-6, `距離の 2 乗が、整数ではない: ${fig.label}`);
    let out = 1;
    for (let k = 2; k * k <= whole; k++) if (whole % (k * k) === 0) out = k;
    must(whole > out * out, `距離に √ が付かない: ${fig.label}`);
    return out;
  },
  // ずれの 2 乗の和がいちばん小さい直線をさがし、残りの矢印が 2 つの向きと直角になっているかを見る
  ({ raw }) => {
    const [, all, left, one, two] = /^3 点 (.+?) に、直線 \$y = ax \+ b\$ を合わせます。残りの矢印 \$\((.+?)\)\$ が、\$(\(.+?\))\$ とも \$(\(.+?\))\$ とも直角になる \$a\$ と \$b\$ は？$/.exec(raw)!;
    const [xs, ys] = [0, 1].map((i) => points(all).map((p) => p[i]));
    const [ones, along] = points(one + two);
    must(xs.length === 3 && ones.join() === '1,1,1' && along.join() === xs.join(), raw);
    const gap = (a: number, b: number) => left.split(', ').map((s) => real(s, { a, b }));
    must([[0, 0], [1, 0], [0, 1], [-1.7, 2.3]].every(([a, b]) => gap(a, b).every((v, i) => near(v, ys[i] - a * xs[i] - b))), `残りの矢印の式が、3 点と合わない: ${raw}`);
    const [a, b] = fit(xs, ys);
    must([ones, along].every((v) => Math.abs(dot(gap(a, b), v)) < 1e-9), `直角にならない: ${raw}`);
    return [a, b];
  },
] satisfies Solve[];
