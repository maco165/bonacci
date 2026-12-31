import type { Solve } from '../check';
import { lowest, slopes, surface } from './lib/arrows';
import { fnOf, must, near, only, slope } from './lib/m3c';
import { loss } from './lib/spread';

type F = (x: number) => number;
const num = (s: string) => Number(s.replace('−', '-'));
/** 1 歩。左右の値を比べて低いほうへ、差の割り算で出した傾きの大きさの rate 倍だけ進む (「x − 割合 × 傾き」の式は使わない) */
const step = (f: F, x: number, rate: number) => x + Math.sign(f(x - 1e-3) - f(x + 1e-3)) * rate * Math.abs(slope(f, x));
/** 始めの所と、そこから n 歩の行き先。1 歩ごとに、着いた所の傾きを測り直す */
const path = (f: F, x: number, rate: number, n: number) => { const all = [x]; while (all.length <= n) all.push(step(f, all.at(-1)!, rate)); return all; };
/** 1 歩ごとに、値が本当に小さくなっているか */
const falls = (f: F, all: number[]) => all.every((x, k) => k === 0 || f(x) < f(all[k - 1]) - 1e-9);

export default [
  ({ raw }) => {
    const [, src, start, each, times, once] = /^\$(f = .+?)\$ の値を小さくします。\$x = (−?\d+)\$ から、下がる向きへ、(?:その場の傾きの大きさの ([\d.]+) 倍ずつ、(\d) 歩進みます。それぞれの \$x\$ は？|傾きの大きさの ([\d.]+) 倍だけ進むと、\$x\$ は？)$/.exec(raw)!;
    const f = fnOf(src);
    const all = path(f, num(start), Number(each ?? once), Number(times ?? 1));
    must(falls(f, all), `${raw} 進んだ先は ${all}`);
    return all.slice(1);
  },
  // 図の曲線の上を、P から小さい歩幅で本当に下る。読み上げだけで解いた答え (頂上のどちらがわか) とも照らす
  ({ ask, fig }) => {
    must(ask === 'f のグラフの点 P から、下がる向きへ少しずつ進みます。1 歩の幅が十分に小さいとき、最後に着く所の x は？', ask);
    const said = /^谷が 2 つある、f のグラフ。谷底は x = ([\d.]+) と x = ([\d.]+) で、(左|右)の谷のほうが低い。あいだの山の頂上は x = ([\d.]+)。点 P は x = ([\d.]+) の所にある$/.exec(fig.label)!;
    const [left, right, , top, start] = said.slice(1).map(Number);
    const [[{ f }], [p]] = [fig.curves as { f: F }[], fig.points as { at: number[]; name: string }[]];
    const [low, high] = fig.x as number[];
    const found = [lowest(f, low, top), lowest(f, top, high), lowest((x) => -f(x), left, right)];
    must(found.every((x, k) => Math.abs(x - [left, right, top][k]) < 1e-5) && (said[3] === '左') === f(left) < f(right), `${fig.label} 図の谷底と頂上は ${found}`);
    must(fig.curves.length === 1 && fig.points.length === 1 && p.name === 'P' && near(p.at[0], start) && near(p.at[1], f(start)), `${fig.label} 図の点は ${p.at}`);
    const ends = [0.05, 0.02].map((rate) => {
      let x = p.at[0];
      for (let k = 0; k < 5000; k++) { const bottom = [left, right].find((v) => Math.abs(v - x) < 1e-3); if (bottom) return bottom; x = step(f, x, rate); }
      throw new Error(`${fig.label} 谷底に着かない: ${x}`);
    });
    must(ends.every((v) => v === (start < top ? left : right)), `${fig.label} 着いた所は ${ends}`);
    return ends[0];
  },
  // 2 つの向きの傾きを、少しずらした高さの差から出す
  ({ ask, raw, fig }) => {
    const [, src, rate] = /^青い線は、高さ \$(f = .+?)\$ の等高線です。点 P から、勾配と逆の向きへ、勾配の ([\d.]+) 倍だけ進むと、着く点は？$/.exec(raw)!;
    const [, name, list, x, y, height] = /^高さ (f = .+?) の等高線が 3 本あり、高さは内がわから順に ([\d, ]+)。点 P\((−?\d+), (−?\d+)\) は、高さ (\d+) の線の上にある$/.exec(fig.label)!;
    const f = surface(src);
    const p = [num(x), num(y)];
    const { f: drawn, at, name: where } = fig.levels as { f: typeof f; at: number[]; name: (z: number) => number[] };
    must(ask.includes(`高さ ${name} の等高線`) && [[1, 2], [-3, 0.5], [2.5, -1]].every(([u, v]) => near(drawn(u, v), f(u, v))), `${fig.label} 式が、問いか図とちがう`);
    must(at.length === 3 && at.join(', ') === list && at.every((z, k) => (k === 0 || at[k - 1] < z) && near(f(where(z)[0], where(z)[1]), z)), `${fig.label} 図の等高線は ${at}`);
    must(fig.points.length === 1 && fig.points[0].at.join() === p.join() && near(f(p[0], p[1]), Number(height)) && at.includes(Number(height)), `${fig.label} P の高さは ${f(p[0], p[1])}`);
    const to = slopes(f, p[0], p[1]).map((s, k) => p[k] - Number(rate) * s);
    must(f(to[0], to[1]) < f(p[0], p[1]), `${raw} 着いた点 ${to} のほうが高い`);
    return to;
  },
  ({ raw, figs }) => {
    const [, src, start, rate] = /^\$(f = .+?)\$ の値を小さくします。\$x = (−?\d+)\$ から、下がる向きへ、その場の傾きの大きさの ([\d.]+) 倍ずつ進みます。進んだ回数と \$x\$ のグラフは？$/.exec(raw)!;
    const mine = path(fnOf(src), num(start), Number(rate), 4);
    must(new Set(figs.map((g) => g.label)).size === 4 && figs.every((g) => `${g.x} ${g.y}` === `${figs[0].x} ${figs[0].y}`), `${raw} 同じ図があるか、目もりがちがう`);
    return only(figs.map((g) => {
      // 選ばない図も、読み上げの数・点・点を結ぶ線・目もりの字が合っているかを確かめる
      const said = /^横の軸が進んだ回数、たての軸が x のグラフ。0 回から順に、およそ (.+)$/.exec(g.label)![1].split(', ').map(num);
      const dots = g.points.map((p: { at: number[] }) => p.at) as number[][];
      must(said.length === 5 && dots.length === 5 && dots.every(([k, x], i) => k === i && Math.abs(x - said[i]) < 0.00501), `${g.label} 図の点は ${dots}`);
      must(g.segs.length === 4 && g.segs.every((s: { a: number[]; b: number[] }, k: number) => s.a.join() === dots[k].join() && s.b.join() === dots[k + 1].join()), `${g.label} 線が、となりの点を結んでいない`);
      must([...g.xt, ...g.yt].every(([v, s]: [number, string]) => num(s) === v), `${g.label} 目もりの字がちがう`);
      return dots.every(([, x], k) => near(x, mine[k]));
    }));
  },
  // ずれの 2 乗の和を、図の 2 点から作り直して、問いの式と同じか見る
  ({ raw, fig }) => {
    const [, src, start, rate] = /^図の 2 点に、直線 \$y = ax\$ を合わせます。たてのずれの 2 乗の和は \$(S = .+?)\$ です。\$a = (−?[\d.]+)\$ から、\$S\$ が減る向きへ、微分した値の大きさの ([\d.]+) 倍だけ動かすと、\$a\$ は？$/.exec(raw)!;
    const [, x1, y1, x2, y2, line] = /^点 \((\d+), (\d+)\) と点 \((\d+), (\d+)\)、いまの直線 (y = .+?)。赤い点線は、点と直線の、たてのずれ$/.exec(fig.label)!;
    const [xs, ys] = [[x1, x2].map(Number), [y1, y2].map(Number)];
    const now = num(start);
    const sum = (a: number) => loss(xs, ys, a, 0);
    must([-1, 0, 0.7, 2, 5].every((a) => near(fnOf(src, 'a')(a), sum(a))), `${raw} 図の点から作った和とちがう`);
    must([1, 2, 3].every((x) => near(fnOf(line)(x), now * x) && near(fig.curves[0].f(x), now * x)), `${fig.label} 直線が a = ${start} とちがう`);
    must(fig.points.length === 2 && fig.segs.length === 2 && xs.every((x, k) => fig.points[k].at.join() === [x, ys[k]].join() && fig.segs[k].a.join() === [x, now * x].join() && fig.segs[k].b.join() === [x, ys[k]].join()), `${fig.label} 点か、赤い点線がちがう`);
    const all = path(sum, now, Number(rate), 1);
    must(falls(sum, all), `${raw} 進んだ先は ${all}`);
    return all[1];
  },
] satisfies Solve[];
