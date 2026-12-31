import type { Asked, Solve } from '../check';
import { must, near, only } from './lib/calc';
import { slope } from './lib/m3c';
import { along, border, round } from './lib/money';
import { optionWorth } from './lib/prices';

/** 同じ数の組は、1 度だけ計算する */
const keep = <T>(f: (...a: number[]) => T) => { const all = new Map<string, T>(); return (...a: number[]) => { const key = a.join(); if (!all.has(key)) all.set(key, f(...a)); return all.get(key)!; }; };
/** 満期まで 1 年の、買う権利の値段。株価 s 円、行使価格 k 円 */
const worth = keep((s: number, k: number, sigma: number) => optionWorth(s, k, sigma, 1));
/** 株価を 1 万分の 1 だけ上げた値段と、下げた値段の差から出した、株価 1 円あたりの値段の動き */
const delta = keep((s: number, k: number, sigma: number) => { const h = s / 10000; return (worth(s + h, k, sigma) - worth(s - h, k, sigma)) / (2 * h); });
/** 問いの数が、1 年の揺れが何 % の権利のものか。5% ごとにさがす */
const sigmas = (ok: (sigma: number) => boolean) => [10, 15, 20, 25, 30, 35, 40].filter(ok);
/** p 円から始めて、同じ額ずつ steps 回足すと、ちょうど q 円に着く額 */
const each = (p: number, q: number, steps: number) => border((v) => { let now = p; for (let i = 0; i < steps; i++) now += v; return now >= q; }, 0, 1);
/** 株価が 1 円動くと d 円動く権利を n 個売ったとき、株と権利の損益を足して 0 になる、株の数 */
const cancel = (d: number, n: number) => {
  const net = (shares: number, move: number) => shares * move - n * (d * move);
  const shares = Math.round(border((v) => net(v, 1) >= 0, 0, n + 1));
  must([1, -1].every((move) => Math.abs(net(shares, move)) < 1e-6), `デルタ ${d} の権利を ${n} 個売ったとき、株の数が整数にならない`);
  return shares;
};
/** 選択肢の図の、曲線の形と、説明の言葉を照らす。top は 1 か 100、k は行使価格 */
const shape = (fig: Asked['fig'], k: number, top: number) => {
  const { label } = fig;
  const [low, high] = fig.x;
  must(fig.curves.length === 1 && low < k && k < high, label);
  const f: (x: number) => number = fig.curves[0].f;
  const v = along(f, low, high, 40);
  const step = v.slice(1).map((y, i) => y - v[i]);
  const steepest = low + ((high - low) * (step.map(Math.abs).indexOf(Math.max(...step.map(Math.abs))) + 0.5)) / 40;
  const middle = Math.abs(steepest - k) < (high - low) / 8;
  const [first, last] = [v[0] / top, v.at(-1)! / top];
  const words: Record<string, boolean> = {
    [`株価が低い所では 0 に近く、${k} 円のあたりで急に上がり、高い所では ${top} に近づく曲線`]: first < 0.1 && last > 0.9 && last < 1 && middle && step.every((d) => d > 0),
    [`株価が低い所では ${top} に近く、${k} 円のあたりで急に下がり、高い所では 0 に近づく曲線`]: first > 0.9 && first < 1 && last < 0.1 && middle && step.every((d) => d < 0),
    [`${k} 円のあたりで ${top} まで高くなり、左右へ離れるほど低くなる、山の形の曲線`]: near(f(k), top) && step.every((d, i) => d > 0 === i < 20),
    [`株価が低い所の 0 から、だんだん急に上がり、高い所では ${top} を超える曲線`]: near(first, 0) && last > 1 && step.every((d, i) => d > (step[i - 1] ?? 0)),
  };
  must(words[label] === true, `${label} と、図の曲線 ${v.map((y) => round(y, 3))}`);
  return f;
};

export default [
  // 1 円ごとに同じ額ずつ足して、2 つ目の値段に着く額をさがす。値段は、満期の値打ちの平均から作り直して照らす
  ({ ask }) => {
    const [, a, p, b, q] = /^ほかを変えずに株価だけを動かすと、ある買う権利の値段は、株価 (\d+) 円で ([\d.]+) 円、(\d+) 円で ([\d.]+) 円です。株価が 1 円上がるごとに、権利の値段は平均で何円上がる？$/.exec(ask)!.map(Number);
    const rise = each(p, q, b - a);
    const [sigma, ...others] = sigmas((v) => round(worth(a, 100, v), 2) === p && round(worth(b, 100, v), 2) === q);
    must(sigma > 0 && others.length === 0, `${ask} 値段が合う揺れが、1 つに決まらない`);
    // 小数第 2 位までの値段で割っても、くわしい値段で割っても、まん中の株価での細かい傾きでも、同じ答えになるか
    must(near(rise, round(rise, 2)) && [(worth(b, 100, sigma) - worth(a, 100, sigma)) / (b - a), delta((a + b) / 2, 100, sigma)].every((v) => round(v, 2) === round(rise, 2)), `${ask} くわしくは ${delta((a + b) / 2, 100, sigma)}`);
    return rise;
  },
  // 接線を 1 円ずつ右へ進んで、上がった額を見る。曲線の細かい傾きとも照らす
  ({ ask, fig }) => {
    must(ask === '曲線は、株価と、買う権利の値段の関係です。直線は、株価 100 円の所での接線です。デルタ (株価が 1 円上がると、権利の値段が何円上がるか) を、接線の傾きで読むと？', ask);
    const { label } = fig;
    const [, s, p, t, q] = /^横が株価、縦が権利の値段のグラフ。青い曲線は、右へ行くほど急に上がる。緑の接線が、点 \((\d+), (\d+)\) で曲線に触れ、\((\d+), (\d+)\) を通る$/.exec(label)!.map(Number);
    const [curve, line, ...others] = fig.curves;
    const [low, high] = fig.x;
    must(others.length === 0 && s === 100 && Math.abs(curve.f(s) - p) < 1e-6 && near(line.f(s), p) && near(line.f(t), q) && near(line.f((s + t) / 2), (p + q) / 2), `${label} と、図の線`);
    must(fig.points.map((v: { at: number[] }) => v.at.join()).join(' ') === `${s},${p} ${t},${q}` && [s, t].every((v) => v % fig.grid[0] === 0) && [p, q].every((v) => v % fig.grid[1] === 0), `${label} と、図の点と目もり`);
    // 買う権利の値段なら、0 より高く、右へ行くほど急になり、株価 1 円あたりの上がり方は 1 円より小さい。接線は、触れる点のほかでは曲線より下
    const step = along(curve.f, low, high, 30).map((v, i, all) => (all[i + 1] - v) / ((high - low) / 30)).slice(0, -1);
    must(curve.f(low) > 0 && step.every((v, i) => v > (step[i - 1] ?? 0) && v < 1) && [low, 80, 90, 95, 105, 110, 120, high].every((x) => curve.f(x) > line.f(x)), `${label} 曲線の上がり方 ${step}`);
    const rise = each(p, q, t - s);
    must(Math.abs(slope(curve.f, s, 0.1) - rise) < 1e-5, `${label} 曲線の傾きは ${slope(curve.f, s, 0.1)}`);
    return rise;
  },
  // 株価が 1 円上がったときと下がったときの、株と権利の損益を足して、0 になる株の数をさがす
  ({ ask }) => {
    const one = /^株価が 1 円動くと値段が ([\d.]+) 円動く \(デルタが ([\d.]+) の\) 買う権利を、(\d+) 個売りました。株価の小さい動きで損益がほとんど変わらないようにするには、もとの株を何株持つ？$/.exec(ask);
    if (one) {
      const [d, again, n] = one.slice(1).map(Number);
      must(d === again, ask);
      return cancel(d, n);
    }
    const [, n, held, from, to, way, before, after, act] = /^買う権利を (\d+) 個売り、株を (\d+) 株持っています。株価が (\d+) 円から (\d+) 円に(上がり|下がり)、デルタが ([\d.]+) から ([\d.]+) に変わりました。小さい動きをまた消し合わせるには、株を何株(買い足す|売る)？$/.exec(ask)!;
    const [count, s, t, d, e] = [n, from, to, before, after].map(Number);
    must(cancel(d, count) === Number(held) && t > s === (way === '上がり'), ask);
    const more = cancel(e, count) - Number(held);
    // 書いてあるデルタが本当の権利のもので、くわしいデルタで計算しても、直す株の数が同じになるか
    must(sigmas((v) => round(delta(s, 100, v), 2) === d && round(delta(t, 100, v), 2) === e && Math.round(count * (delta(t, 100, v) - delta(s, 100, v))) === more).length > 0, `${ask} 2 つのデルタに合う権利が無い`);
    must(more > 0 === (act === '買い足す') && more !== 0, `${ask} ${more}`);
    return Math.abs(more);
  },
  // 値段の差から、株価ごとのデルタを作り、同じ曲線をさがす
  ({ ask, figs }) => {
    const [, first, sold] = /^行使価格が (\d+) 円の(?:、買う権利のデルタを、株価ごとに表したグラフは？ 横は株価 \(円\)、縦はデルタです。|買う権利を (\d+) 個売り、値動きを消すように株を持ちます。株価ごとの、持つ株の数のグラフは？ 横は株価 \(円\)、縦は株の数です。)$/.exec(ask)!;
    const [k, top] = [Number(first), Number(sold ?? 1)];
    return only(figs.map((fig) => {
      const f = shape(fig, k, top);
      const at = along((x) => x, fig.x[0], fig.x[1], 8);
      return sigmas((v) => at.every((x) => Math.abs(f(x) / top - delta(x, k, v)) < 1e-5)).length === 1;
    }));
  },
  // 権利の損益と、株の損益を、別々に出して足す。値段と持ち株は、満期の値打ちの平均から作り直して照らす
  ({ ask }) => {
    const [, strike, sold, held, from, to, way, was, now] = /^行使価格 (\d+) 円の買う権利を (\d+) 個売り、株を (\d+) 株持っています。株価が (\d+) 円から (\d+) 円に(上がり|下がり)、権利の値段は ([\d.]+) 円から ([\d.]+) 円になりました。差し引きの損は何円？$/.exec(ask)!;
    const [k, n, shares, s, t, p, q] = [strike, sold, held, from, to, was, now].map(Number);
    /** 売った権利は、受け取った額から、いま買いもどす額を引く。株は、いまの額から、はじめの額を引く */
    const total = (before: number, after: number) => (n * before - n * after) + (shares * t - shares * s);
    const [sigma, ...others] = sigmas((v) => round(worth(s, k, v), 2) === p && round(worth(t, k, v), 2) === q);
    must(sigma > 0 && others.length === 0 && t > s === (way === '上がり'), `${ask} 値段が合う揺れが、1 つに決まらない`);
    must(Math.round(n * delta(s, k, sigma)) === shares, `${ask} 値動きを消す株の数は ${n * delta(s, k, sigma)}`);
    // 書いてある値段でも、くわしい値段でも、円の位まで同じ損になるか
    const [told, exact] = [total(p, q), total(worth(s, k, sigma), worth(t, k, sigma))];
    must(told < 0 && Math.round(told) === Math.round(exact), `${ask} くわしい値段では ${exact}`);
    return -told;
  },
] satisfies Solve[];
