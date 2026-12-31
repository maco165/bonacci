import type { Solve } from '../check';
import { lowest, points, slopes } from './lib/arrows';
import { crossings, must, near, only, read, slope } from './lib/m3c';

type Hill = (x: number, y: number) => number;
type P2 = [number, number];
const hill = (src: string): Hill => { const f = read(src.split(' = ').at(-1)!); return (x, y) => f({ x, y })[0]; };
const ROUND = 2 * Math.PI;
const toward = (angle: number) => [Math.cos(angle), Math.sin(angle)];
/** 点から、長さ 1 の矢印の向きへ少しだけ動いたときの傾き。前とうしろの高さの差から出す */
const ahead = (f: Hill, [x, y]: number[], [u, v]: number[]) => slope((t) => f(x + t * u, y + t * v), 0);
/** 1 周ぐるっと、全部の向きの傾きを出して、いちばん大きいもの */
const steepest = (f: Hill, p: number[]) => ahead(f, p, toward(lowest((a) => -ahead(f, p, toward(a)), 0, ROUND, 200)));

const O = [0, 0];
/** 原点での勾配が (p, q) の山を 2 つ作って計算する。曲がり方は問いに書いていないので、変えておき、どちらでも同じになることを見る */
const onHills = (arrow: string, find: (f: Hill) => number[]) => {
  const [p, q] = points(arrow)[0];
  const [one, two] = [[0.6, -0.9, 0.4], [-1.1, 0.5, 0.8]].map(([a, b, c]) => {
    const f: Hill = (x, y) => 9 + p * x + q * y + a * x * x + b * x * y + c * y ** 3;
    must(slopes(f, 0, 0).every((v, i) => near(v, [p, q][i])), arrow);
    return find(f);
  });
  must(one.length === two.length && one.every((v, i) => Math.abs(v - two[i]) < 1e-6), `山の曲がり方で、答えが変わる: ${arrow} ${one} / ${two}`);
  return one;
};

export default [
  // (1, 0) と (0, 1) での傾きが、x と y の係数。ほかの点でも、その式のとおりの傾きか
  ({ raw }) => {
    const [, src, still, moving, by] = /^\$(f = [^$]+)\$ です。\$([xy])\$ を止めて、\$([xy])\$ だけで微分した \$\{∂f\|∂([xy])\}\$ は？$/.exec(raw)!;
    must(moving === by && still !== by, raw);
    const f = hill(src);
    const at = (x: number, y: number) => slopes(f, x, y)['xy'.indexOf(by)];
    const [p, q] = [at(1, 0), at(0, 1)];
    must([[0, 0], [2.3, -1.1], [-0.7, 1.9], [3.1, 2.6]].every(([x, y]) => near(at(x, y), p * x + q * y)), `${raw} 傾きが ${p}x + ${q}y ではない`);
    return [p, q];
  },
  // 接線の通る 2 点から傾きを出す。切り口の線そのものの傾きも、同じか
  ({ raw, fig }) => {
    const [, cut, by] = /^高さが \$f\$ の山を、\$([xy]) = \d\$ の所で切りました。図は切り口の線で、赤い線は点 P での接線です。P での \$\{∂f\|∂([xy])\}\$ の値は？$/.exec(raw)!;
    const { label } = fig; // 読むたびに作り直されるので、1 回だけ読む
    const [, across, at, far] = /^横の軸が ([xy])、たての軸が高さのグラフ。上に凸の切り口の線と、点 P(\(.+?\)) での接線。接線は、点 (\(.+?\)) も通る$/.exec(label)!;
    must(cut !== by && across === by && fig.names.join() === `$${by}$,高さ`, `${raw} ${label}`);
    const [[x, y], [u, v]] = points(at + far);
    const tilt = (v - y) / (u - x);
    const [{ f: side, c: blue }, { f: line, c: red }, ...more] = fig.curves as { f: (t: number) => number; c: string }[];
    must(!more.length && blue === 'blue' && red === 'red' && fig.points.length === 1 && fig.points[0].at.join() === [x, y].join(), label);
    must([-1, 0, 2, 5].every((t) => near(line(t), y + tilt * (t - x))) && near(side(x), y) && near(slope(side, x), tilt), `線が、説明とちがう: ${label}`);
    must([0, 1, 2, 3, 4, 5, 6].every((t) => side(t - 0.1) + side(t + 0.1) < 2 * side(t) && side(t) <= line(t) + 1e-9), `上に凸で、接線の下にあるのでない: ${label}`);
    return tilt;
  },
  ({ raw }) => {
    const [, src, at] = /^\$(f = [^$]+)\$ の、点 \$(\(.+?\))\$ での勾配は？ 勾配は、\$\{∂f\|∂x\}\$ と \$\{∂f\|∂y\}\$ を並べた矢印です。$/.exec(raw)!;
    return slopes(hill(src), ...(points(at)[0] as P2));
  },
  // 矢印の向きに少しだけ動いたときの傾きが、全部の向きの中でいちばん大きいもの
  ({ raw, figs }) => {
    const [, src] = /^図の線は、高さ \$(f = [^$]+)\$ の等高線です。点 P から、いちばん急に上がる向きを表す矢印は？$/.exec(raw)!;
    const shown = figs.map((g) => {
      const { label } = g;
      const [, high, at, tip] = /^楕円の等高線。高さは、内がわから順に (.+?)。点 P(\(.+?\)) から出る矢印の先は (\(.+?\))$/.exec(label)!;
      const [heights, [p, q]] = [high.split(', ').map(Number), points(at + tip)];
      const { f, at: drawn, name } = g.levels as { f: Hill; at: number[]; name: (z: number) => number[] };
      const same = hill(src);
      must([[0.7, -1.3], [-2.1, 0.4], [3.2, 2.9]].every(([x, y]) => near(f(x, y), same(x, y))) && drawn.join() === heights.join(), `式か高さが、線とちがう: ${raw} ${label}`);
      must(g.points.length === 1 && g.points[0].at.join() === p.join() && g.segs.length === 1 && g.segs[0].arrow && g.segs[0].a.join() === p.join() && g.segs[0].b.join() === q.join(), `矢印が、説明とちがう: ${label}`);
      // 中心から外へ歩くと、書いた順に、1 回ずつ線をまたぐ。横とたてで、中心からの遠さがちがう
      const far = [0, 0.4, 1.1, Math.PI / 2, 2.5, 4].map((a) => heights.map((z) => { const all = crossings((r) => f(r * Math.cos(a), r * Math.sin(a)) - z, 0.01, 12, 60); must(all.length === 1, `${label} 高さ ${z} の線を、${all.length} 回またぐ`); return all[0]; }));
      must(far.every((r) => r.every((v, i) => !i || v > r[i - 1])) && far[0].every((v, i) => Math.abs(v - far[3][i]) > 0.3), `内がわから順でないか、楕円でない: ${label}`);
      must(heights.some((z) => near(z, f(p[0], p[1]))) && heights.every((z) => near(f(...(name(z) as P2)), z) && name(z).every((v, i) => { const [low, top] = [g.x, g.y][i]; return low < v && v < top; })), `P か高さの字が、線の上に無い: ${label}`);
      const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return { p, f, up: ahead(f, p, [(q[0] - p[0]) / long, (q[1] - p[1]) / long]), lines: `${p} ${heights}` };
    });
    must(shown.every((s) => s.lines === shown[0].lines), `図ごとに、点か線がちがう: ${raw}`);
    const top = steepest(shown[0].f, shown[0].p);
    must(shown.filter((s) => s.up > 0.95 * top).length === 1, `同じくらい急な矢印が 2 つある: ${raw}`);
    return only(shown.map((s) => near(s.up, top)));
  },
  ({ raw }) => {
    const [, arrow, ask] = /^なめらかな斜面の、ある点での勾配は \$(\(.+?\))\$ です。(.+)$/.exec(raw)!;
    // 勾配から分かるのは、動きを小さくしていったときに、動きの大きさに比例して残る分
    const move = /^横に ([\d.]+)、たてに ([\d.]+) だけ動くとき、高さの変化 \(動いたあと − もと\) は、勾配から見積もるといくつ？$/.exec(ask);
    if (move) { const [h, k] = move.slice(1).map(Number); return onHills(arrow, (f) => [slope((t) => f(t * h, t * k), 0)]); }
    const way = /^長さ 1 の矢印 \$(\(.+?\))\$ の向きへ進むときの、傾きは？$/.exec(ask);
    if (way) { const [u] = points(way[1]); must(near(Math.hypot(...u), 1), `長さが 1 ではない: ${raw}`); return onHills(arrow, (f) => [ahead(f, O, u)]); }
    must(ask === 'いちばん急に上がる向きの傾きと、等高線に沿った向きの傾きは？', raw);
    return onHills(arrow, (f) => {
      // すぐそばで、高さが同じ所は 2 つ。その向きが、等高線に沿った向き
      const level = crossings((a) => f(1e-7 * Math.cos(a), 1e-7 * Math.sin(a)) - f(0, 0), 0, ROUND);
      must(level.length === 2 && near(level[1] - level[0], Math.PI, 1e-5), `等高線の向きが、反対どうしの 2 つではない: ${raw}`);
      return [steepest(f, O), ahead(f, O, toward(level[0]))];
    });
  },
] satisfies Solve[];
