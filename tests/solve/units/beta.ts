import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { num, run } from './lib/moves';
import { cov, fit, made, mean } from './lib/spread';
import { crossing } from './lib/trials';

const xs = (p: number[][]) => p.map((v) => v[0]);
const ys = (p: number[][]) => p.map((v) => v[1]);
/** 文の中の点「(−4, −2.8)」を、書いてある順に */
const dots = (s: string) => [...s.matchAll(/\((−?[\d.]+), (−?[\d.]+)\)/g)].map((m) => [num(m[1]), num(m[2])]);
/** 2 点を通る直線 */
const through = ([[x1, y1], [x2, y2]]: number[][]) => (x: number) => y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
/** 市場の、5 か月の収益率 (%) と、市場の動きでは表せない、その株だけのずれ 2 通り */
const [MARKET, OWN, OTHER] = [[-2, -1, 0, 1, 2], [1, -2, 2, -2, 1], [1.5, -3, 0, 3, -1.5]];

export default [
  // 8 か月の点から、ずれの 2 乗の和がいちばん小さい直線を探す。図の線が、その直線かどうかも見る
  ({ ask, fig }) => {
    must(ask === '図は、市場と A 社の株の、月ごとの収益率 (%) の例です。青い線は回帰直線で、この傾きをベータといいます。A 社の株のベータは？', ask);
    const [, line, points] = /^横は市場、縦は A 社の株の収益率。回帰直線は (.+?) を通る。点は (.+)$/.exec(fig.label)!;
    const [two, all] = [dots(line), dots(points)];
    const [slope, start] = fit(xs(all), ys(all));
    must(all.length === 8 && JSON.stringify(fig.points.map((p: { at: number[] }) => p.at)) === JSON.stringify(all), `${fig.label} と、図の点`);
    // 読み取りに使う 2 点は、ます目の角にある
    must(two.length === 2 && two.flat().every(Number.isInteger) && two.every(([x, y]) => near(slope * x + start, y)) && [-5, 0, 5].every((x) => near(fig.curves[0].f(x), slope * x + start)), `${fig.label}、計算した直線は y = ${slope}x + ${start}`);
    return slope;
  },
  // 問いのとおりの分散と共分散になる月ごとのデータを作り、直線を探す。書いていない株の散らばりと市場の平均は、2 通り置く
  ({ ask }) => {
    const [, vx, c, level, at] = /^市場と A 社の株の、月ごとの収益率 \(%\) の例です。市場の分散は (\d+)、2 つの共分散は (\d+) です。市場が 0% の月、株は平均 (−?\d+)% です。株のベータは？ 市場が (−?\d+)% の月、株は平均で何 % の見込み？$/.exec(ask)!.map(num);
    const [one, two] = [[1.3, 0], [3, 1.5]].map(([far, middle]) => {
      const sx = Math.sqrt(vx);
      const sy = (c / sx) * far;
      const [x, y] = made(sx, sy, c / (sx * sy)).map((v, i) => (i ? v : v.map((w) => w + middle)));
      must(near(cov(x, x), vx) && near(cov(x, y), c) && near(mean(x), middle), ask);
      // 市場が 0% の所の高さが、問いのとおりになるように、株の収益率を上下に動かす
      const low = fit(x, y)[1];
      const [a, b] = fit(x, y.map((v) => v - low + level));
      must(near(b, level), ask);
      return [a, a * at + b];
    });
    must(one.every((v, i) => Math.abs(v - two[i]) < 1e-9), ask);
    return one;
  },
  // A と B の収益率を月ごとに作り、額を分けて動かしてから、混ぜたものの直線を探す
  ({ ask }) => {
    const [, ba, bb, level, wa, wb] = /^A のベータは ([\d.]+)、B のベータは ([\d.]+) で、市場が 0% の月の平均は、どちらも (−?\d+)% です。毎月、A を (\d+)%、B を (\d+)% で混ぜます。横を市場、縦を混ぜたものの収益率 \(%\) にした回帰直線が通る点を、2 つ打ってください。$/.exec(ask)!.map(num);
    const [a, b] = [[ba, OWN], [bb, OTHER]].map(([beta, own]) => MARKET.map((m, i) => (beta as number) * m + level + (own as number[])[i]));
    must(wa + wb === 100 && [[a, ba], [b, bb]].every(([v, beta]) => { const [s, h] = fit(MARKET, v as number[]); return near(s, beta as number) && near(h, level); }), ask);
    const [slope, start] = fit(MARKET, a.map((v, i) => run(wa, [v]) + run(wb, [b[i]]) - 100));
    return (x) => slope * x + start;
  },
  // 点から直線を求め直し、傾きが問いの数で、ずれの大きさが、同じ傾きの 2 つのうち問いのとおりのものを選ぶ
  ({ ask, figs }) => {
    const [, beta, way] = /^横を市場、縦を株の収益率 \(%\) にした、4 つの株の例です。青い線は回帰直線です。ベータが ([\d.]+) で、直線からのずれが(大きい|小さい)のは？$/.exec(ask)!;
    const seen = figs.map((f) => {
      const [, line, most] = /^直線は (.+?) を通る。点の、直線からのたてのずれは、いちばん大きいもので ([\d.]+)$/.exec(f.label)!;
      const all = f.points.map((p: { at: number[] }) => p.at) as number[][];
      const [slope, start] = fit(xs(all), ys(all));
      const off = all.map(([x, y]) => y - slope * x - start);
      const far = Math.max(...off.map(Math.abs));
      must([-4, 0, 4].every((x) => near(through(dots(line))(x), slope * x + start) && near(f.curves[0].f(x), slope * x + start)) && near(far, Number(most)), `${f.label}、計算した直線は y = ${slope}x + ${start}、ずれは ${far}`);
      return { slope, sum: off.reduce((s, v) => s + v * v, 0) };
    });
    const same = seen.filter((s) => near(s.slope, Number(beta)));
    must(figs.length === 4 && same.length === 2 && Math.max(...same.map((s) => s.sum)) > 4 * Math.min(...same.map((s) => s.sum)), `${ask} 同じ傾きの 2 つで、ずれがはっきりちがうか`);
    const want = (way === '大きい' ? Math.max : Math.min)(...same.map((s) => s.sum));
    return only(seen.map((s) => near(s.slope, Number(beta)) && s.sum === want));
  },
  // ベータが b のものを、市場を b、揺れの無いものを残りだけ混ぜたもの (足りない分は借りる) と同じに見る。目標になる割合は、はさんで探す
  ({ raw }) => {
    const [, r, m, beta, target] = /^CAPM というモデルは、株に見合う収益率 \(%\) を \$r \+ β\(m − r\)\$ とします。\$β\$ はベータです。揺れの無い率 \$r\$ が (\d+)、市場の平均 \$m\$ が (\d+) のとき、ベータが ([\d.]+) なら何 %？ ([\d.]+)% になるベータは？$/.exec(raw)!.map(num);
    const blend = (b: number) => run(100 * b, [m]) + run(100 * (1 - b), [r]) - 100;
    must(m > r && near(blend(0), r) && near(blend(1), m), raw);
    const back = crossing((b) => -blend(b), -target, -1, 5);
    return [blend(beta), back];
  },
] satisfies Solve[];
