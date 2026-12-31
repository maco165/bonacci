import type { Asked, Solve } from '../check';
import { arrows, grids, lowest, points } from './lib/arrows';
import { must, near, only, words } from './lib/m3c';

const size = (v: number[]) => Math.hypot(...v);
/** 矢印 v から、向き dirs の分を全部引いた残り。dirs は長さ 1 で、たがいに直角 */
const rest = (v: number[], dirs: number[][]) => dirs.reduce((r, d) => { const k = r.reduce((s, c, i) => s + c * d[i], 0); return r.map((c, i) => c - k * d[i]); }, v);
/**
 * それぞれの矢印を −2 倍から 2 倍まで動かして足し、届いた先を全部並べて、広がりを測る。
 * 原点からいちばん遠い先、その直線からいちばん遠い先、その平面からいちばん遠い先、と進み、離れた先が無くなったら終わる。
 * 返すのは広がった向きで、その数が次元
 */
const ways = (list: number[][]) => {
  const tips = list.reduce<number[][]>((all, v) => all.flatMap((p) => [-2, -1, 0, 1, 2].map((k) => p.map((c, i) => c + k * v[i]))), [list[0].map(() => 0)]);
  const dirs: number[][] = [];
  for (;;) {
    const far = tips.map((p) => rest(p, dirs)).reduce((m, p) => (size(p) > size(m) ? p : m));
    if (size(far) < 1e-7) return dirs;
    dirs.push(far.map((c) => c / size(far)));
  }
};
/** 図に描いた 1 色の矢印が、原点から tip へ伸びる 1 本だけか */
const drawn = (fig: Asked['fig'], c: string, tip: number[]) => {
  const hits = arrows(fig).filter((s) => s.c === c);
  return hits.length === 1 && hits[0].a.join() === '0,0' && hits[0].b.join() === tip.join();
};
const EIGHT = Array.from({ length: 65 }, (_, i) => i / 4 - 8);

export default [
  // s と t を −8 から 8 まで、0.25 きざみで総当たり
  ({ raw, fig }) => {
    must(raw === 'ななめのます目は、青い $~a$ と緑の $~b$ で作りました。赤い矢印を $~c = s~a + t~b$ と書くと、$s$ と $t$ の値は？', raw);
    const tips = points(/^a と b で作った、ななめのます目。原点から、青い矢印 a の先は \(.+?\)、緑の矢印 b の先は \(.+?\)、赤い矢印 c の先は \(.+?\)$/.exec(fig.label)![0]);
    const [a, b, c] = tips;
    must(arrows(fig).length === 3 && drawn(fig, 'blue', a) && drawn(fig, 'green', b) && drawn(fig, 'red', c), `描いた矢印が、説明とちがう: ${fig.label}`);
    must(JSON.stringify(fig.warp) === JSON.stringify([0, 1].map((i) => [a[i], b[i]])), `ます目が、a と b で作ったものではない: ${fig.label}`);
    // 名前の字は、自分の矢印の先のすぐそばにあり、ほかの先より近い
    const names = words(fig);
    must(names.length === 3 && ['$~a$', '$~b$', '$~c$'].every((s, k) => { const at = names.find((w) => w.s === s)?.at; const far = tips.map((p) => size(p.map((v, i) => v - at![i]))); return far[k] < 0.8 && far.every((v, j) => j === k || v > far[k]); }), `名前の字が、矢印の先から離れている: ${fig.label}`);
    const hits = EIGHT.flatMap((s) => EIGHT.filter((t) => c.every((v, i) => near(s * a[i] + t * b[i], v))).map((t) => [s, t]));
    must(hits.length === 1, `合う s と t が ${hits.length} 組ある: ${fig.label}`);
    return hits[0];
  },
  // 4 つの図の全部で、行ける所の広がりを測る
  ({ raw, figs }) => {
    must(raw === '青と赤の矢印を、それぞれ何倍かして足します。平面のどの点へも行けるのは、どの図？', raw);
    return only(figs.map((f) => {
      const [, blue, none, red, gone] = /^原点から出る 2 本の矢印。青い矢印の先は (\(.+?\))( で、長さが 0)?、赤い矢印の先は (\(.+?\))( で、長さが 0)?$/.exec(f.label)!;
      const pair = points(blue + red);
      const dots: { at: number[]; c?: string }[] = f.points ?? [];
      // 長さ 0 の矢印は、原点の点で描く
      must(arrows(f).length + dots.length === 2 && [['blue', none], ['red', gone]].every(([c, zero], k) => {
        const mine = dots.filter((p) => p.c === c);
        return zero ? size(pair[k]) === 0 && mine.length === 1 && mine[0].at.join() === '0,0' : size(pair[k]) > 0 && !mine.length && drawn(f, c!, pair[k]);
      }), `描いた矢印が、説明とちがう: ${f.label}`);
      return ways(pair).length === 2;
    }));
  },
  // k を細かく動かして、最後の矢印が、ほかの矢印の直線や平面にちょうど乗る所をさがす
  ({ raw }) => {
    const [, first, last] = /^((?:\$~[ab] = \([^k()]+\)\$(?:, | と ))+)\$~[bc] = \(([^()]*k[^()]*)\)\$ は、一次独立ではありません。\$k\$ の値は？$/.exec(raw)!;
    const others = points(first);
    const at = (k: number) => last.split(', ').map((c) => (c === 'k' ? k : Number(c.replace('−', '-'))));
    const dirs = ways(others);
    // ほかの矢印だけで一次独立でなければ、k は何でもよいことになる
    must(dirs.length === others.length && others.every((v) => v.length === at(0).length), `k が 1 つに決まらない: ${raw}`);
    const gap = (k: number) => size(rest(at(k), dirs));
    const k = lowest(gap, -60.3, 60.1, 400);
    must(gap(k) < 1e-6 && [k - 1, k - 0.01, k + 0.01, k + 1].every((v) => ways([...others, at(v)]).length === others.length + 1), `一次独立でなくなる k が、1 つに決まらない: ${raw} ${k}`);
    return k;
  },
  ({ raw }) => {
    must(/^\$\[[^\]]+\]\$ の行は、空間の 3 本の矢印です。掃き出して、この 3 本で行ける範囲の次元を求めると？$/.test(raw), raw);
    const [rows] = grids(raw);
    must(rows.length === 3 && rows.every((r) => r.length === 3 && size(r) > 0), `0 の矢印か、足りない成分がある: ${raw}`);
    return ways(rows).length;
  },
  // 加える 1 本を選ぶ問題と、届く範囲を選ぶ問題
  ({ raw, rawOpts }) => {
    const pair = /^\$(\([^()]+\))\$ と \$(\([^()]+\))\$ に 1 本加えて、3 本を一次独立にします。加えるのは、どれ？$/.exec(raw);
    if (pair) {
      const two = points(pair[1] + pair[2]);
      must(two.length === 2 && ways(two).length === 2, `始めの 2 本が、一次独立ではない: ${raw}`);
      return only(rawOpts.map((o) => { const [v] = points(o); must(v.length === 3, o); return ways([...two, v]).length === 3; }));
    }
    const [, all] = /^((?:\$\([^()]+\)\$(?:, )?)+) を、それぞれ何倍かして足します。何倍にするかを自由に選ぶと、先が届く範囲は？$/.exec(raw)!;
    const list = points(all);
    const wide = ways(list).length;
    must(list.length >= 2 && wide > 0 && list.every((v) => v.length === list[0].length), `届く範囲が、原点だけ: ${raw}`);
    return ['1 本の直線', '1 つの平面', '空間全体'][wide - 1];
  },
] satisfies Solve[];
