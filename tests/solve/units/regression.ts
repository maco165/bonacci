import type { Solve } from '../check';
import { calc, maths, must, near, only, rule } from './lib/calc';
import { cov, fit, loss, made, mean } from './lib/spread';

const num = (s: string) => Number(s.replace('−', '-'));
/** 文の中の点「(−2, 4)」を、書いてある順に */
const dots = (s: string) => [...s.matchAll(/\((−?\d+), (−?\d+)\)/g)].map((m) => [num(m[1]), num(m[2])]);
const xs = (p: number[][]) => p.map((v) => v[0]);
const ys = (p: number[][]) => p.map((v) => v[1]);

export default [
  // 点 A と同じ x の所の、直線の高さと比べる
  ({ ask, raw, fig }) => {
    must(/^図の直線は y = .+? です。点 A の、直線からのたてのずれは？ 「点の y − 直線の y」で答えます。$/.test(ask), ask);
    const line = rule(maths(raw)[0]);
    const [[x, y]] = dots(/点 A は (\(.+?\)) で/.exec(fig.label)![1]);
    const points = fig.points as { at: number[]; name?: string }[];
    const [a] = points.filter((p) => p.name === 'A');
    must(points.length === Number(/そのまわりの (\d) つの点/.exec(fig.label)![1]) && a.at.join() === [x, y].join() && [0, 3, 6].every((v) => near(fig.curves[0].f(v), line(v))) && fig.label.includes(`直線 ${ask.split('は ')[1].split(' です')[0]} と`), fig.label);
    must([fig.segs[0].a, fig.segs[0].b].some((p: number[]) => p[0] === x && near(p[1], line(x))), '点線が、直線まで届いているか');
    return y - line(x);
  },
  // 2 点から直線を決めて、3 つの点とのたてのずれを 2 乗して足す
  ({ ask, fig }) => {
    must(ask === '3 つの点に、直線 A と直線 B を引きました。たてのずれの 2 乗の和は、それぞれいくつ？ 1 目もりは 1 です。', ask);
    const [all, ...lines] = /^点は (.+?)。直線 A は (.+?) を通る。直線 B は (.+?) を通る$/.exec(fig.label)!.slice(1).map(dots);
    must(all.length === 3 && fig.points.every((p: { at: number[] }, i: number) => p.at.join() === all[i].join()), fig.label);
    return lines.map(([[x1, y1], [x2, y2]], i) => {
      const a = (y2 - y1) / (x2 - x1);
      const b = y1 - a * x1;
      must(fig.curves[i].name === 'AB'[i] && [0, 2, 4].every((x) => near(fig.curves[i].f(x), a * x + b)), fig.label);
      return loss(xs(all), ys(all), a, b);
    });
  },
  // 問いのとおりのデータを作り、ずれの 2 乗の和がいちばん小さい直線を、和そのものから探す。y の散らばりは書いていないので、2 通り置く
  ({ ask }) => {
    const [, mx, my, vx, c] = /^x の平均は (−?\d+)、y の平均は (−?\d+) です。x の分散は (\d+)、x と y の共分散は (−?\d+) です。回帰直線 y = ax \+ b の a と b は？$/.exec(ask)!.map(num);
    const [one, two] = [1.2, 3].map((far) => {
      const sx = Math.sqrt(vx);
      const sy = (Math.abs(c) / sx) * far;
      const [x, y] = made(sx, sy, c / (sx * sy)).map((v, i) => v.map((w) => w + [mx, my][i]));
      must(near(mean(x), mx) && near(mean(y), my) && near(cov(x, x), vx) && near(cov(x, y), c), ask);
      return fit(x, y);
    });
    must(one.every((v, i) => Math.abs(v - two[i]) < 1e-9), ask);
    return one;
  },
  // 点から直線を求め直して、問いの傾きと同じか見る
  ({ raw }) => {
    const [, count, points, slope] = /^(\d) 点 (.+) の回帰直線は、傾きが (.+?) です。この直線が通る点を、2 つ打ってください。$/.exec(raw)!;
    const all = dots(points);
    must(all.length === Number(count), raw);
    const [a, b] = fit(xs(all), ys(all));
    must(near(a, calc(slope.replaceAll('$', ''))), `${raw} 傾きは ${a}`);
    must(!all.every(([x, y]) => near(a * x + b, y)), `${raw} 点が全部、直線の上にある`);
    return (x) => a * x + b;
  },
  ({ ask, opts }) => {
    const [, whole, rest] = /^y の、平均からのずれの 2 乗の和は (\d+) です。回帰直線からのずれの 2 乗の和は (\d+) でした。直線で減った割合 \(決定係数\) は？ 小数で答えます。$/.exec(ask)?.map(Number) ?? [];
    if (whole) return (whole - rest) / whole;
    // 決定係数は、y の散らばりのうち、直線で減らせた割合。傾きや、線の上の点の数や、原因である確率ではない
    const [, x, y, r, again] = /^(.+?)から(.+)を見積もる、回帰直線の例です。決定係数は ([\d.]+) でした。この ([\d.]+) の意味は？$/.exec(ask)!;
    const part = Math.round(Number(r) * 100);
    const FALSE = [`点の ${part}% が、直線の上にある`, `${x}が ${y}の原因である確率は ${part}%`, `${x}が${y}の原因である確率は ${part}%`, `${x}が 1 増えると、${y}は ${r} 増える`];
    return only(opts.map((o) => { const ok = o === `${y}の散らばり (分散) の ${part}% を、直線で説明できる`; must(r === again && FALSE.includes(o) !== ok, `まだ考えていない選択肢: ${o}`); return ok; }));
  },
] satisfies Solve[];
