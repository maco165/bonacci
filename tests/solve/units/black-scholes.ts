import type { Asked, Solve } from '../check';
import { must, near, only } from './lib/calc';
import { area } from './lib/m3c';
import { border, round } from './lib/money';
import { num } from './lib/moves';
import { leftOf, optionWorth, treeWorth } from './lib/prices';

/** 釣り鐘の曲線の高さ */
const bell = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
/** 端から端までの和。真ん中で 2 つに分けると、細かく足せる */
const whole = (f: (z: number) => number, from = -12, to = 12) => area(f, from, 0) + area(f, 0, to);
/** 同じ数の組は、1 度だけ計算する */
const keep = <T>(f: (...a: number[]) => T) => { const all = new Map<string, T>(); return (...a: number[]) => { const key = a.join(); if (!all.has(key)) all.set(key, f(...a)); return all.get(key)!; }; };
/** 1 年後の株価。釣り鐘の上の場所 z ごとに決まる。平均が、いまの株価 s と同じになるように、真ん中をずらす */
const later = (s: number, sigma: number) => (z: number) => s * Math.exp((sigma / 100) * z - (sigma / 100) ** 2 / 2);
/** 1 年後の株価が k 円より高い所だけを足したもの。chance は面積、stock は株価の平均の分 (いまの株価を 1 とする) */
const above = keep((s: number, k: number, sigma: number) => {
  const price = later(s, sigma);
  const from = border((z) => price(z) >= k, -12, 12);
  return { chance: whole(bell, from), stock: whole((z) => price(z) * bell(z), from) / s };
});
/** 満期の値打ちの平均。株価 s 円、行使価格 k 円、1 年 */
const worth = keep((s: number, k: number, sigma: number) => optionWorth(s, k, sigma, 1));
/** 小数第 1 位まで。四捨五入の境目のすぐそばなら、答えが決まらないので止める */
const tenth = (v: number) => { must(Math.abs(((v * 10) % 1) - 0.5) > 0.01, `${v} は、四捨五入の境目に近い`); return round(v, 1); };
/** 釣り鐘の図の、色の部分。説明の言葉と、図に渡した範囲と、曲線の高さを照らして、面積を足す */
const colored = (fig: Asked['fig']) => {
  const { label } = fig;
  const [{ f, from, to }, ...others] = fig.fill;
  must(others.length === 0 && fig.curves.length === 1 && [-3, -1.2, 0, 0.4, 2.5].every((z) => near(fig.curves[0].f(z), bell(z)) && near(f(z), bell(z))), `${label} の曲線が、釣り鐘ではない`);
  const [, left, right, a, b] = /^釣り鐘の曲線。(?:(−?[\d.]+) より左|(−?[\d.]+) より右|(−?[\d.]+) から (−?[\d.]+) まで)に色がある$/.exec(label)!;
  const [low, high] = fig.x;
  const said = left ? [low, num(left)] : right ? [num(right), high] : [num(a), num(b)];
  must(from === said[0] && to === said[1] && said.every((v) => v === low || v === high || fig.xt.some(([x]: [number]) => x === v)), `${label} と、図の範囲 ${from} から ${to}`);
  // 図の外 (とても小さい) も、色の続きとして足す
  return whole(f, from === low ? -12 : from, to === high ? 12 : to);
};

export default [
  // 揺れを 5% から 1% ずつ動かして、表の 2 つの面積になるものをさがす。その揺れでの、満期の値打ちの平均とも照らす
  ({ ask, fig }) => {
    const [, k] = /^1 年後に (\d+) 円で買う権利の値段 S N\(d₁\) − K N\(d₂\) は何円？ 表の数で計算し、小数第 1 位までの概数で答えます。揺れは変わらず、利息も手数料も配当も無いとします。$/.exec(ask)!.map(Number);
    const { s, a, b } = fig;
    must(fig.name === 'Parts' && fig.k === k, `${ask} 表は ${fig.k} 円`);
    const sigmas = Array.from({ length: 56 }, (_, i) => i + 5).filter((v) => { const { stock, chance } = above(s, k, v); return round(stock, 4) === a && round(chance, 4) === b; });
    must(sigmas.length === 1, `株価 ${s} 円、行使価格 ${k} 円で、${a} と ${b} になる揺れ: ${sigmas}`);
    const [told, exact] = [s * a - k * b, worth(s, k, sigmas[0])];
    must(tenth(told) === tenth(exact), `${ask} 表の数では ${told} 円、くわしくは ${exact} 円`);
    return tenth(told);
  },
  // 色の部分の面積を足して、N の値とくらべる
  ({ ask, fig, figs }) => {
    const one = /^N\(d\) は、釣り鐘の曲線で d より左の面積です。図の色の部分は N\((−?[\d.]+)\) = (0\.\d{4}) です。曲線は左右対称で、全体の面積は 1 です。N\((−?[\d.]+)\) は？$/.exec(ask);
    if (one) {
      const [d, share, other] = one.slice(1).map(num);
      must(other === -d && near(colored(fig), leftOf(d)) && round(leftOf(d), 4) === share, `${ask} 色の部分は ${colored(fig)}`);
      const rest = round(leftOf(other), 4);
      must(near(rest, 1 - share), `${ask} 計算では ${rest}`);
      return rest;
    }
    const [, d] = /^N\(d\) は、釣り鐘の曲線で d より左の面積です。N\((−?[\d.]+)\) を表す図は？$/.exec(ask)!.map(num);
    return only(figs.map((f) => near(colored(f), leftOf(d))));
  },
  // 満期の値打ちの平均から曲線を作り直し、いちばん近い目もりを読む
  ({ ask, fig }) => {
    const [, first, rest] = /^グラフは、株価も行使価格も (\d+) 円、満期まで 1 年で、利息も配当も無いときの、買う権利の値段です。(.+)$/.exec(ask)!;
    const s = Number(first);
    const { label } = fig;
    const [across, up] = fig.grid;
    const price = (sigma: number) => worth(s, s, sigma);
    /** いちばん近い目もり。目もりの線から、間の 1/6 より遠ければ、読み方で答えが変わるので止める */
    const line = (v: number, step: number) => { const at = Math.round(v / step) * step; must(Math.abs(v - at) < step / 6, `${v} は、目もりの線から遠い (${step} ごと)`); return at; };
    must(/^横が 1 年の揺れ \(%\)、縦が権利の値段 \(円\) のグラフ。原点から、ほぼまっすぐ右上がり(。|、)(揺れ \d+% で約 \d+ 円、?){4}$/.test(label), label);
    const told = [...label.matchAll(/揺れ (\d+)% で約 (\d+) 円/g)].map((m) => [Number(m[1]), Number(m[2])]);
    must(told.map(([x]) => x).join() === '10,20,30,40' && told.every(([x, y]) => line(price(x), up) === y && Math.abs(price(x) - (price(40) * x) / 40) < up / 6), `${label} 計算では ${told.map(([x]) => price(x))}`);
    must(fig.curves.length === 1 && [2, 10, 15, 25, 40].every((x) => Math.abs(fig.curves[0].f(x) - price(x)) < up / 1000), `${label} と、図の曲線`);
    const at = /^揺れが (\d+)% のとき、値段は約何円？ いちばん近い目もりで答えます。$/.exec(rest);
    if (at) return line(price(Number(at[1])), up);
    const back = /^値段が約 (\d+) 円のとき、揺れは約何 %？ いちばん近い目もりで答えます。$/.exec(rest);
    if (back) return line(border((x) => price(x) >= Number(back[1]), 1, fig.x[1]), across);
    const [, before, after, way] = /^揺れが (\d+)% から (\d+)% に変わると、値段は約何円(高|低)くなる？ いちばん近い目もりで読みます。$/.exec(rest)!;
    const change = line(price(Number(after)), up) - line(price(Number(before)), up);
    must((change > 0) === (way === '高') && line(price(Number(after)) - price(Number(before)), up) === change, `${ask} ${change}`);
    return Math.abs(change);
  },
  // 3 か月ごとに、揺れの 2 乗を足していき、√ で揺れに戻す。満期の値打ちの平均とのずれも見る
  ({ ask }) => {
    const [, s, sigma, years] = /^株価と行使価格が同じ S 円で、利息も配当も無く、揺れが変わらないなら、買う権利の値段は約 0.4Sσ√T 円です。S = (\d+)、1 年の揺れ σ = ([\d.]+)、満期までの年数 T = ([\d.]+) なら、約何円？$/.exec(ask)!.map(Number);
    let [spread, t] = [0, 0];
    for (; t < years; t += 0.25) spread += sigma ** 2 / 4;
    const v = 0.4 * s * Math.sqrt(spread);
    must(t === years && Math.abs(optionWorth(s, s, sigma * 100, years) - v) < v * 0.03, `${ask} 計算では、くわしくは ${optionWorth(s, s, sigma * 100, years)} 円`);
    return v;
  },
  ({ ask, opts }) => {
    const two = /^いま (\d+) 円の株 A と B があり、1 年後に A は (\d+) 円か (\d+) 円、B は (\d+) 円か (\d+) 円です。利息が無ければ、上と下の重みは半分ずつです。(\d+) 円で買う権利の値段は、B のほうが何円高い？$/.exec(ask);
    if (two) {
      // 株とお金の組を、下がったときに合うようにお金を決めながらさがし、組を作る額をくらべる。重みで混ぜた値段とも照らす
      const [now, upA, downA, upB, downB, k] = two.slice(1).map(Number);
      const [a, b] = [[upA, downA], [upB, downB]].map(([up, down]) => {
        const pay = (v: number) => Math.max(v - k, 0);
        const cash = (x: number) => pay(down) - x * down;
        const x = border((v) => v * up + cash(v) >= pay(up), -1, 2);
        const cost = x * now + cash(x);
        must(near((up + down) / 2, now) && near(cost, treeWorth(now, up / now, down / now, 1, pay)) && near(cost, (pay(up) + pay(down)) / 2), `${ask} 組を作る額は ${cost} 円`);
        return cost;
      });
      return b - a;
    }
    // 揺れを変えて、株価の平均・上がる重み・下がったときの値打ちを、足して確かめる
    const [, small, big] = /^いまの株価は同じで、1 年の揺れだけが (\d+)% から (\d+)% に大きくなると、買う権利の値段は高くなります。なぜ？$/.exec(ask)!.map(Number);
    const [before, after] = [small, big].map((v) => ({ price: worth(100, 100, v), mean: whole((z) => later(100, v)(z) * bell(z)), up: above(100, 100, v).chance }));
    must(after.price > before.price, ask);
    const down = border((z) => later(100, big)(z) >= 100, -12, 12);
    const lost = area((z) => Math.max(later(100, big)(z) - 100, 0) * bell(z), -12, down);
    const reasons: Record<string, boolean> = {
      // 0 で止めずに、損もそのまま足すと、平均は株価の平均と行使価格の差で、揺れを変えても動かない。だから、高くなるのは、0 で止まるため
      '値打ちは、上には増えるが、0 円より下がらないから': near(after.mean, before.mean),
      '揺れが大きいほど、株価の平均が上がっていくから': after.mean > before.mean && !near(after.mean, before.mean),
      '株価が下がったときの損も、値打ちに足されるから': !near(lost, 0),
      '揺れが大きいほど、上がる重みが増えていくから': after.up > before.up,
    };
    must(opts.length === 4 && opts.every((o) => o in reasons), opts.join(' / '));
    return only(opts.map((o) => reasons[o]));
  },
] satisfies Solve[];
