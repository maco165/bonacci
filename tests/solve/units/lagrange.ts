import type { Shown } from '../asked';
import type { Solve } from '../check';
import { lowest, points, polygon } from './lib/arrows';
import { crossings, must, near, only, read, real, slope } from './lib/m3c';

type Hill = (x: number, y: number) => number;
const hill = (src: string): Hill => { const f = read(src.split(' = ').at(-1)!); return (x, y) => f({ x, y })[0]; };
/** 直線の式 2x + y = 12 を、x を決めると y が出る関数に。x が cross のとき、y は 0 */
const lineOf = (src: string) => {
  const [left, right] = src.split(' = ');
  const [a, b, c] = [real(left, { x: 1, y: 0 }), real(left, { x: 0, y: 1 }), real(right)];
  must(a > 0 && b > 0 && c > 0 && near(real(left, { x: 1.7, y: -2.3 }), 1.7 * a - 2.3 * b), src);
  return { on: (x: number) => (c - a * x) / b, cross: c / a };
};
/** a から b までを総当たりして、g がいちばん大きい所。粗い目 (200 等分) で場所をしぼり、そのすぐそばだけを細かく見て、上りから下りに変わる所まで寄せる。端が答えなら、おかしい */
const peak = (g: (t: number) => number, a: number, b: number) => {
  const [rough, w] = [lowest((t) => -g(t), a, b, 200), (b - a) / 500];
  must(rough - w > a && rough + w < b, `端が、いちばん大きい: ${rough}`);
  const turns = crossings((t) => slope(g, t), rough - w, rough + w, 7);
  must(turns.length === 1, `山が 1 つではない: ${turns}`);
  return turns[0];
};
/** 直線の上を歩いて、f がいちばん大きくなる点。plus なら x > 0、y > 0 の所だけを、そうでなければ直線の全部を見る */
const best = (f: Hill, src: string, plus: boolean) => {
  const { on, cross } = lineOf(src);
  const x = plus ? peak((t) => f(t, on(t)), 0, cross) : peak((t) => f(t, on(t)), -200, 200);
  return [x, on(x)];
};

/** 説明の文と、図に渡した値が、問いと同じことを言っているか。点 P があれば、その場所を返す */
const scene = (fig: Shown, height: string, line: string) => {
  const { label } = fig; // 読むたびに作り直されるので、1 回だけ読む
  const [, told, count, list, road, at] = /^高さ (.+?) の等高線が (\d) 本あり、高さは (.+?)。赤い線は、直線 ([^。]+)(?:。点 P(\(.+?\)) は、その直線の上にある)?$/.exec(label)!;
  const [f, heights, spots] = [hill(height), list.split(', ').map(Number), at ? points(at) : []];
  const { on } = lineOf(line);
  must(told.replaceAll('²', '^2') === height.split(' = ').at(-1) && road === line && Number(count) === heights.length, `説明が、問いとちがう: ${label}`);
  const { f: drawn, at: levels, name } = fig.levels as { f: Hill; at: number[]; name: (z: number) => number[] };
  must(levels.join() === heights.join() && [[0.7, 1.3], [2.1, 0.4], [3.2, 2.9]].every(([x, y]) => near(drawn(x, y), f(x, y))), `等高線が、説明とちがう: ${label}`);
  must(fig.curves.length === 1 && fig.curves[0].c === 'red' && fig.levels.c === 'blue' && [0, 1.3, 4.9].every((x) => near(fig.curves[0].f(x), on(x))), `赤い線が、説明とちがう: ${label}`);
  must(fig.points.map((p: { at: number[] }) => p.at.join()).join(' ') === spots.map((p) => p.join()).join(' ') && spots.every(([x, y]) => near(on(x), y)), `点が、説明とちがうか、直線の上に無い: ${label}`);
  must(heights.every((z) => near(f(...(name(z) as [number, number])), z) && name(z).every((v, i) => { const [low, top] = [fig.x, fig.y][i]; return low < v && v < top; })), `高さの字が、線の上に無い: ${label}`);
  return { f, on, heights, spot: spots[0], label };
};

/** 選ぶ式が、その点で成り立つか。λ のある式は、横とたてで同じ λ になるか */
const holds = (src: string, x: number, y: number) => {
  const at = (s: string) => real(s, { x, y });
  const pair = /^\((.+), (.+)\) = (λ?)\((\d+), (\d+)\)$/.exec(src);
  if (!pair) { const [left, right] = src.split(' = ').map(at); return near(left, right, 1e-5); }
  const [p, q, a, b] = [pair[1], pair[2], pair[4], pair[5]].map(at);
  return pair[3] ? near(p / a, q / b, 1e-5) : near(p, a, 1e-5) && near(q, b, 1e-5);
};

export default [
  // 柵の付く 3 つの辺の長さの和が、ちょうど柵の長さになる深さを探し、角の座標から面積を出す
  ({ ask, nums: [all, ...wides], fig }) => {
    must(/^壁ぎわに、\d+ m の柵で長方形の花だんを作ります。壁の側に、柵は要りません。横を \d+ m にしたときと、\d+ m にしたときの、面積は？$/.test(ask), ask);
    const { label } = fig;
    must(label === '壁ぎわの、長方形の花だん。壁と平行な辺が横で、壁から出る 2 つの辺がたて。柵は、横 1 つとたて 2 つに付ける', label);
    return wides.map((w) => {
      const corners = (d: number) => [[0, 0], [0, d], [w, d], [w, 0]];
      const fence = (d: number) => [1, 2, 3].reduce((s, i) => { const [p, q] = [corners(d)[i - 1], corners(d)[i]]; return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
      const [deep] = crossings((d) => fence(d) - all, 0.001, all, 40);
      return Math.abs(polygon(corners(deep)));
    });
  },
  // 赤い直線の上を、図の外まで歩く。いちばん大きい所で、かいてある等高線のどれかに触れているか
  ({ raw, fig }) => {
    const [, height, line] = /^青い線は \$([^$]+)\$ の等高線で、数字は高さです。赤い直線 \$([^$]+)\$ の上で、\$\1\$ がいちばん大きくなる点は？$/.exec(raw)!;
    const { f, heights, spot, label } = scene(fig, height, line);
    const [x, y] = best(f, line, false);
    must(!spot && heights.filter((z) => near(z, f(x, y))).length === 1, `触れる線が、かいてない: ${raw} ${label}`);
    must(x > fig.x[0] && x < fig.x[1] && y > fig.y[0] && y < fig.y[1], `答えの点が、図の外にある: ${raw}`);
    return [x, y];
  },
  // いちばん大きい (小さい) 点を総当たりで見つけてから、選ぶ式を 1 つずつ、その点で計算する
  ({ raw, rawOpts }) => {
    const [, line, src, way] = /^\$x > 0\$、\$y > 0\$ の範囲で、直線 \$([^$]+)\$ の上の \$([^$]+)\$ を、いちばん(大き|小さ)くします。直線が等高線に触れる点で、成り立つ式は？ \$λ\$ は、ある数です。$/.exec(raw)!;
    const f = hill(src);
    const [x, y] = best(way === '大き' ? f : (u, v) => -f(u, v), line, true);
    return only(rawOpts.map((o) => holds(o.replaceAll('$', ''), x, y)));
  },
  ({ raw }) => {
    const close = /^直線 \$([^$]+)\$ の上で、原点にいちばん近い点は？$/.exec(raw);
    if (close) return best((x, y) => -Math.hypot(x, y), close[1], false);
    const [, line, src] = /^\$x > 0\$、\$y > 0\$ で、\$([^$]+)\$ です。\$([^$]+)\$ がいちばん大きくなる点は？$/.exec(raw)!;
    return best(hill(src), line, true);
  },
  // 点 P から、直線の上を両がわへ、近くは細かく、遠くは粗く、200 先まで歩いて、P より高い所と低い所があるかを見る。図の中だけで見ても、同じか
  ({ raw, fig }) => {
    const [, height, line] = /^青い線は、高さ \$(f = [^$]+)\$ の等高線です。赤い直線 \$([^$]+)\$ の上だけで見ると、点 P はどんな所？$/.exec(raw)!;
    const { f, on, heights, spot: [px, py], label } = scene(fig, height, line);
    const own = f(px, py);
    must(heights.some((z) => near(z, own)), `P を通る線が、かいてない: ${raw} ${label}`);
    const all = Array.from({ length: 140 }, (_, k) => (k < 120 ? (k + 1) / 20 : (k - 119) * 10)).flatMap((d) => [px - d, px + d]);
    const seen = all.filter((x) => x >= fig.x[0] && x <= fig.x[1] && on(x) >= fig.y[0] && on(x) <= fig.y[1]);
    const kind = (xs: number[]) => {
      const rise = xs.map((x) => f(x, on(x)) - own);
      return rise.every((v) => v < 0) ? 'いちばん高い所' : rise.every((v) => v > 0) ? 'いちばん低い所' : 'どちらでもない';
    };
    const [far, close] = [kind(all), kind(seen)];
    must(seen.length > 20 && far === close, `図の中だけで見ると、答えがちがう: ${raw} ${label} ${far} / ${close}`);
    return far;
  },
] satisfies Solve[];
