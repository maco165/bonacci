import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { num } from './lib/moves';
import { area } from './lib/m3c';
import { places } from './lib/trials';

const kept = new Map<string, Map<number, number>>();
/** 右か左へ step ずつ、times 回動いたあとの、場所ごとの確率。1 歩ずつ進めて出す (√ や組合せの式は使わない) */
const after = (step: number, times: number, start = 0) => {
  const key = `${step}/${times}/${start}`;
  if (!kept.has(key)) kept.set(key, places([[step, 1 / 2], [-step, 1 / 2]], times, start));
  return kept.get(key)!;
};
const total = (at: Map<number, number>, f: (x: number) => number) => [...at].reduce((s, [x, p]) => s + p * f(x), 0);
/** 場所の平均と標準偏差 */
const middle = (at: Map<number, number>) => { const mean = total(at, (x) => x); return [mean, Math.sqrt(total(at, (x) => (x - mean) ** 2))]; };
/** 右 (1) と左 (−1) の並びを全部書き出す */
const paths = (n: number) => Array.from({ length: 2 ** n }, (_, k) => Array.from({ length: n }, (_, i) => ((k >> i) & 1 ? 1 : -1)));
const counted = new Map<number, Map<number, number>>();
/** 0 から n 回動く並びを全部書き出し、最後の場所ごとに数える */
const ends = (n: number) => {
  if (!counted.has(n)) { const all = new Map<number, number>(); for (const way of paths(n)) { const at = way.reduce((s, v) => s + v, 0); all.set(at, (all.get(at) ?? 0) + 1); } counted.set(n, all); }
  return counted.get(n)!;
};

export default [
  // 1 回動かして、場所の 2 乗の期待値を出す
  ({ ask }) => {
    const [at, right, left] = /^数直線の (−?\d+) の所にいます。公平なコインを投げて、表なら右へ (\d+)、裏なら左へ (\d+) 動きます。動いたあとの場所を 2 乗した数の、平均 \(期待値\) は？$/.exec(ask)!.slice(1).map(num);
    must(right === left, ask);
    return total(after(right, 1, at), (x) => x * x);
  },
  ({ ask }) => {
    const [start, step, times] = /^数直線の (−?\d+) から始めて、公平なコインを投げるたびに、右か左へ (\d+) 動きます。(\d+) 回投げたあとの場所の、平均と標準偏差は？$/.exec(ask)!.slice(1).map(num);
    return middle(after(step, times, start));
  },
  // 図の道すじの数が、全部の並びを書き出して数えたものと同じか見る。最後の 1 回で着けるのは、両どなりから
  ({ ask, fig }) => {
    const [before, times, goal] = /^0 から始めて、公平なコインを投げるたびに、右か左へ 1 動きます。図は、(\d) 回動いたあとの、それぞれの場所へ着く道すじの数です。(\d) 回動いたあとに、(−?\d) にいる確率は？$/.exec(ask)!.slice(1).map(num);
    const { label } = fig; // 読むたびに図を描くので、1 度だけ読む
    const bars = label.split('。').at(-1)!.split('、').map((s) => /^(−?\d) へ (\d+)$/.exec(s)!.slice(1).map(num));
    must(times === before + 1 && bars.length === before + 1 && bars.every(([at, ways], i) => fig.data[i][0] === `${at < 0 ? '−' : ''}${Math.abs(at)} へ` && fig.data[i][1] === ways && ways === ends(before).get(at)), label);
    const ways = bars.filter(([at]) => Math.abs(at - goal) === 1).reduce((s, [, v]) => s + v, 0);
    must(near(ways / 2 ** times, after(1, times).get(goal)!) && ways === ends(times).get(goal), ask);
    return ways / 2 ** times;
  },
  // 1 歩ずつ進めた分布の、真ん中と広がりを、図の山とくらべる
  ({ ask, fig, figs }) => {
    const [step, before, times] = /^0 から始めて、公平なコインを投げるたびに、右か左へ (\d) 動きます。図は、(\d+) 回動いたあとの場所の分布を、なめらかな曲線で近似したものです。色のある所は、標準偏差 1 つ分までです。同じ目もりで、(\d+) 回動いたあとの分布は？$/.exec(ask)!.slice(1).map(num);
    /** 説明と絵が合っているかを見て、[いちばん高い所, 色の左の端, 色の右の端] を返す */
    const hill = (f: typeof fig) => {
      const [top, from, to] = /^(−?\d+) がいちばん高い山の形。色のある所は (−?\d+) から (−?\d+) まで$/.exec(f.label)!.slice(1).map(num);
      const [{ f: y }, paint] = [f.curves[0], f.fill[0]];
      must(paint.from === from && paint.to === to && [from, top, to].every((x) => near(paint.f(x), y(x))), `色: ${f.label}`);
      must([0.1, 1, to - top].every((d) => y(top + d) < y(top) && near(y(top + d), y(top - d))), `山: ${f.label}`);
      // 色のある所は、釣り鐘の形の、標準偏差 1 つ分
      const [inside, all] = [area(y, from, to), area(y, top - 8 * (to - top), top + 8 * (to - top))];
      must(Math.abs(inside / all - 0.6827) < 0.0005, `広がり: ${f.label} ${inside / all}`);
      return { top, from, to, y, all };
    };
    const fits = (h: ReturnType<typeof hill>, at: Map<number, number>) => { const [mean, sd] = middle(at); return near(h.top, mean) && near(h.from, mean - sd) && near(h.to, mean + sd); };
    /** 着ける場所は 2 歩分おきなので、確率 ÷ (2 歩分) が山の高さになる。山の中ほどで、ずれが 4% まで */
    const drawn = (h: ReturnType<typeof hill>, at: Map<number, number>) => [...at].filter(([x]) => x >= h.from && x <= h.to).every(([x, p]) => Math.abs(h.y(x) / h.all / (p / (2 * step)) - 1) < 0.04);
    const first = hill(fig);
    must(fits(first, after(step, before)) && drawn(first, after(step, before)), `もとの図: ${fig.label}`);
    const hills = figs.map(hill);
    must(hills.every((h, i) => near(h.all, first.all) && figs[i].x.join() === fig.x.join() && figs[i].y.join() === fig.y.join() && h.to <= fig.x[1] && h.from >= fig.x[0] && h.y(h.top) <= fig.y[1]), '目もりが同じか');
    const right = only(hills.map((h) => fits(h, after(step, times))));
    must(drawn(hills[right], after(step, times)), '合う図の高さ');
    return right;
  },
  ({ ask, opts }) => {
    // 右へ続いたあとの、次の 1 回。全部の並びから、はじめが全部右のものだけを集める
    const run = /^0 から始めて、公平なコインを投げるたびに、右か左へ 1 動きます。(\d) 回続けて右へ動き、いまは (\d) の所にいます。次の 1 回は？$/.exec(ask)?.slice(1).map(num);
    if (run) {
      must(run[0] === run[1], ask);
      const next = paths(run[0] + 1).filter((way) => way.slice(0, -1).every((v) => v === 1)).map((way) => way.at(-1)!);
      const right = next.filter((v) => v === 1).length / next.length;
      const TRUE: Record<string, boolean> = { '右も左も、確率は半分ずつ': right === 1 / 2, '右へ動く確率のほうが大きい': right > 1 / 2 && right < 1, '左へ動く確率のほうが大きい': right < 1 / 2 && right > 0, '必ず左へ動く': right === 0 };
      return only(opts.map((o) => { must(o in TRUE, `まだ考えていない選択肢: ${o}`); return TRUE[o]; }));
    }
    const crowd = /^大勢の人が 0 から始めて、1 人ずつ公平なコインを投げ、右か左へ 1 ずつ、(\d+) 回動きます。最後に、いちばん混み合うと考えられるのは？$/.exec(ask);
    if (crowd) {
      const at = after(1, Number(crowd[1]));
      /** 混み具合。その場所の近くの、1 か所あたりの人の割合 (「−8 と 8 のあたり」は 2 か所なので、合わせた人数では比べない) */
      const packed = (c: number) => { const here = [...at].filter(([x]) => Math.abs(x - c) <= 2).map(([, p]) => p); return here.reduce((s, p) => s + p, 0) / here.length; };
      const spots = opts.filter((o) => o !== 'どこも同じくらい').map((o) => [...o.matchAll(/−?\d+/g)].map((m) => packed(num(m[0]))));
      must(opts.length === 4 && spots.length === 3 && spots.flat().every((v) => v > 0), opts.join(' / '));
      const each = [...at.values()];
      must(Math.max(...each) > 2 * Math.min(...each), 'どこも同じくらい、ではない');
      const best = Math.max(...spots.flat());
      return only(opts.map((o) => o !== 'どこも同じくらい' && [...o.matchAll(/−?\d+/g)].every((m) => near(packed(num(m[0])), best))));
    }
    const times = Number(/^0 から始めて、公平なコインを投げるたびに、右か左へ 1 動きます。(\d+) 回動いたあとの場所について、動く前から言えることは？$/.exec(ask)![1]);
    const at = after(1, times);
    return only(opts.map((o) => {
      const range = /^−(\d+) から (\d+) まで(にいることが多い|に、必ずいる)$/.exec(o);
      if (range) { must(range[1] === range[2], o); const p = total(at, (x) => (Math.abs(x) <= Number(range[1]) ? 1 : 0)); return range[3] === 'に、必ずいる' ? near(p, 1) : p > 0.6; }
      const exact = /^ちょうど −(\d+) か (\d+) の所にいることが多い$/.exec(o);
      if (exact) { must(exact[1] === exact[2], o); return total(at, (x) => (Math.abs(x) === Number(exact[1]) ? 1 : 0)) > 0.5; }
      must(o === '1 回目が右なら、最後も 0 より右にいる', `まだ考えていない選択肢: ${o}`);
      return near(total(after(1, times - 1, 1), (x) => (x > 0 ? 1 : 0)), 1);
    }));
  },
] satisfies Solve[];
