import type { Solve } from '../check';
import { calc, must, near, only } from './lib/calc';
import { crossing, peak } from './lib/trials';

/** その並びが出る確率 (尤度)。1 が表、0 が裏。1 回ずつの確率を、順に掛けていく */
const chance = (throws: number[], p: number) => throws.reduce((v, t) => v * (t ? p : 1 - p), 1);
/** n 回のうち、k 回が表の並び。掛ける順番を変えても積は同じなので、表を先に並べる */
const row = (n: number, k: number) => Array.from({ length: n }, (_, i) => (i < k ? 1 : 0));
const known = new Map<string, unknown>();
const once = <T>(key: string, make: () => T) => { if (!known.has(key)) known.set(key, make()); return known.get(key) as T; };
/** n 回中 k 回が表のとき、尤度がいちばん高い p */
const top = (n: number, k: number) => once(`${n}/${k}`, () => { const v = peak((p) => chance(row(n, k), p), 0, 1); must(Math.abs(v - k / n) < 1e-6, `${n} 回中 ${k} 回の頂上が ${v}`); return v; });
const round = (v: number, digits: number) => Number(v.toFixed(digits));
/** 頂上を 1 とした高さ */
const share = (throws: number[], at: number, p: number) => chance(throws, p) / chance(throws, at);
/** f が、n 回中 k 回が表のときの尤度と、同じ形の曲線か (高さのそろえかたは問わない) */
const fits = (f: (p: number) => number, n: number, k: number, name: string) => once(`形 ${name} ${n}/${k}`, () => {
  const throws = row(n, k);
  return [0.05, 0.13, 0.22, 0.31, 0.44, 0.5, 0.58, 0.67, 0.76, 0.85, 0.93].every((p) => Math.abs(f(p) / f(k / n) - share(throws, k / n, p)) < 1e-9);
});
/** 山の頂上と、頂上の半分の高さになる 2 つの p */
const shape = (f: (p: number) => number) => {
  const at = peak(f, 0, 1);
  return [at, 1 - crossing((x) => f(1 - x), f(at) / 2, 1 - at, 1), crossing(f, f(at) / 2, at, 1)];
};

export default [
  ({ ask }) => {
    const [, n, order, a, b] = /^コインを (\d+) 回投げると、([表裏、]+)の順に出ました。どの回も表の確率は p で、1 回ごとに関係は無いとします。この並びが出る確率は、p = ([\d.]+) と p = ([\d.]+) で、それぞれいくつ？$/.exec(ask)!;
    const throws = order.split('、').map((s) => { must(s === '表' || s === '裏', order); return s === '表' ? 1 : 0; });
    must(throws.length === Number(n) && a !== b, ask);
    return [a, b].map((p) => Math.round(chance(throws, Number(p)) * 1e9) / 1e9);
  },
  // 曲線のいちばん高い所を探す。その割合で表が出たときの尤度と、曲線の形が同じかも見る
  ({ ask, fig }) => {
    const n = Number(/^コインを (\d+) 回投げた結果から、p ごとの尤度 \(ゆうど\) をグラフにしました。最尤 \(さいゆう\) 推定の p と、表の回数は？$/.exec(ask)![1]);
    const { f } = fig.curves[0];
    const p = round(once(`2/${fig.label}/${n}`, () => peak(f, 0, 1)), 6);
    const k = Math.round(p * n);
    must(near(k, p * n) && fits(f, n, k, `2/${fig.label}/${n}`) && fig.label === `表の出る確率 p と、尤度のグラフ。山が 1 つあり、いちばん高いのは、p が ${p} の所`, `${ask} ${fig.label} 頂上は ${p}`);
    // 頂上は、数字の付いたます目の線の上にある
    must(fig.xt.some(([v, s]: [number, string]) => near(v, p) && s === String(p)), fig.label);
    return [p, k];
  },
  // 4 つの曲線のうち、n 回分の確率を掛けた積と同じ形のもの。読み上げの数も、曲線から出し直して照らす
  ({ ask, figs }) => {
    const [n, k, few, many] = /^コインを (\d+) 回投げて、表が (\d+) 回出ました。表の確率 p ごとの尤度のグラフは？ (\d+) 回のときと (\d+) 回のときの山が混ざっていて、高さはそろえてあります。$/.exec(ask)!.slice(1).map(Number);
    must([few, many].includes(n) && few < many, ask);
    const [at, low, high] = once(`山 ${n}/${k}`, () => shape((p) => chance(row(n, k), p)).map((v) => round(v, 2)));
    const ways = figs.map((g) => {
      const { f } = g.curves[0];
      const [p, a, b] = once(`3/${g.label}`, () => shape(f)).map((v) => round(v, 2));
      must(g.label === `p ごとの尤度のグラフ。山の頂上は p が ${p} の所。高さが頂上の半分より高いのは、およそ p が ${a} から ${b} の間` && near(f(p), 1), `${g.label} 曲線からは ${p} ${a} ${b}`);
      // 4 つのどれも、問いに書いた 2 つの回数のどちらかの山
      must([few, many].some((size) => fits(f, size, Math.round(p * size), g.label)), `${g.label} は、${few} 回の山でも ${many} 回の山でもない`);
      const told = p === at && a === low && b === high;
      must(told === fits(f, n, k, g.label), `${g.label} は、読み上げで選んだときと、曲線で選んだときの答えがちがう`);
      return told;
    });
    return only(ways);
  },
  // 1 回ずつ掛けた積がいちばん大きい所をさがす。問いの式の値も、そこから左右のどちらへ動いても小さくなるか見る
  ({ ask, raw }) => {
    const [n, k] = /^(?:コイン|くじ|紙コップ)を (\d+) 回(?:投げて|引いて)、(?:表|当たり|立ったの)は (\d+) 回でした。/.exec(ask)!.slice(1).map(Number);
    const src = /\$log_e L\(p\) = (.+)\$ が、いちばん大きくなる \$p\$ は？$/.exec(raw)![1];
    const [at, value] = [top(n, k), (p: number) => calc(src, { p, e: Math.E })];
    must(once(src, () => [0.0001, 0.01, 0.1].every((d) => value(at) > value(at - d) && value(at) > value(at + d))), `${ask} 式の頂上が ${at} ではない`);
    return at;
  },
  // 選択肢の文が、数で本当になるかを 1 つずつ見る
  ({ ask, opts }) => {
    /** はじめの見当を変えても、p = a のほうが p = b より確からしいと言えるか。尤度だけで決まるなら、いつでも言える */
    const surer = (la: number, lb: number) => [0.5, 0.1, 0.01, 0.001].every((w) => w * la > (1 - w) * lb);
    const same = /^同じデータの尤度を計算すると、p = ([\d.]+) で ([\d.]+)、p = ([\d.]+) で ([\d.]+) でした。言えることは？$/.exec(ask);
    if (same) {
      const [a, la, b, lb] = same.slice(1).map(Number);
      // 2 つの尤度が、同じ 1 つの並びから出る数か
      const from = [2, 3, 4, 5, 6].flatMap((n) => Array.from({ length: n + 1 }, (_, k) => row(n, k))).filter((t) => near(chance(t, a), la) && near(chance(t, b), lb));
      must(from.length === 1, `${ask} に合う並びが ${from.length} 通り`);
      const like = (p: string) => chance(from[0], Number(p));
      return only(opts.map((o) => {
        const easy = /^このデータは、p = ([\d.]+) のときのほうが出やすい$/.exec(o);
        if (easy) return near(like(easy[1]), Math.max(la, lb));
        const sure = /^p = ([\d.]+) である確率が、p = ([\d.]+) である確率より高い$/.exec(o);
        if (sure) return surer(like(sure[1]), like(sure[2]));
        return like(/^p = ([\d.]+) は、もうありえない$/.exec(o)![1]) === 0;
      }));
    }
    const all = /^コインを (\d+) 回投げると、全部表でした。最尤推定は p = 1 です。この値の読み方は？$/.exec(ask);
    if (all) {
      const throws = row(Number(all[1]), Number(all[1]));
      return only(opts.map((o) => {
        if (o === 'このデータにいちばん合う値が 1、というだけ') return peak((p) => chance(throws, p), 0, 1) > 1 - 1e-6;
        if (o === 'このコインは、裏が出ないと分かった') return [0.5, 0.9, 0.99].every((p) => chance(throws, p) === 0); // 裏の出るコインでも、全部表になる
        must(o === 'p が 1 である確率は、100% だ', o);
        return surer(chance(throws, 1), chance(throws, 0.9));
      }));
    }
    const two = /^(\d+) 回中 (\d+) 回が表でも、(\d+) 回中 (\d+) 回が表でも、最尤推定は p = ([\d.]+) です。ちがうのは？$/.exec(ask);
    if (two) {
      const [n, k, m, j, p] = two.slice(1).map(Number);
      must(near(k / n, p) && near(j / m, p) && n !== m, ask);
      // 頂上から左右に 0.05 と 0.15 離れた所の、頂上と比べた高さ
      const falls = (size: number, heads: number) => [-0.15, -0.05, 0.05, 0.15].map((d) => share(row(size, heads), p, p + d));
      const [one, other] = [falls(n, k), falls(m, j)];
      return only(opts.map((o) => {
        if (o === 'ちがいは無く、どちらも同じくらい確かだ') return one.every((v, i) => near(v, other[i]));
        const [, who, at] = /^(\d+) 回のほうが、([\d.]+) から離れた p の尤度が、早く小さくなる$/.exec(o)!;
        must(Number(at) === p && [n, m].includes(Number(who)), o);
        const [mine, rest] = Number(who) === n ? [one, other] : [other, one];
        return mine.every((v, i) => v < rest[i]);
      }));
    }
    const [n, k, p] = /^コインを (\d+) 回投げて、表が (\d+) 回出ました。このデータの尤度 L\(([\d.]+)\) が表すのは？$/.exec(ask)!.slice(1).map(Number);
    const throws = row(n, k);
    // p の確率 (の密度) なら、0 から 1 まで足すと 1 になるはず
    const total = Array.from({ length: 1000 }, (_, i) => chance(throws, (i + 0.5) / 1000) / 1000).reduce((s, v) => s + v, 0);
    return only(opts.map((o) => {
      if (o === `p = ${p} のときに、このデータが出る確率`) return true;
      if (o === `p が ${p} である確率` || o === 'このコインが公平である確率') return near(total, 1);
      must(o === '次に投げたとき、表が出る確率', o);
      return near(chance(throws, p), p);
    }));
  },
] satisfies Solve[];
