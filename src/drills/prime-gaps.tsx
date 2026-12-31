import { Plane, type P2 } from '../lib/charts';
import { num, pick, rods, type Drill } from '../lib/drill';
import { range } from '../lib/svg';
import { PRIMES, upTo } from '../plays/prime-stairs';

/** x 以下の素数の個数を、to まで描いた階段。角を順にたどる */
const stairs = (to: number) => {
  const seen = PRIMES.slice(0, upTo(to));
  const corners: P2[] = [[0, 0], ...seen.flatMap((p, i): P2[] => [[p, i], [p, i + 1]]), [to, seen.length]];
  return (
    <Plane x={[0, 60]} y={[0, 18]} h={220} grid={[5, 1]} xt={range(10, 60, 10).map((v) => [v, `${v}`])} yt={[5, 10, 15].map((v) => [v, `${v}`])} names={['$x$', '個数']} zero
      curves={[{ p: (t) => corners[Math.min(Math.round(t), corners.length - 1)], t: [0, 240] }]}
      label={`x 以下の素数の個数を、x が ${to} の所まで描いた階段のグラフ。1 段ずつ上がるのは、x が ${seen.join(', ')} の所`} />
  );
};
/** 2, 3, 5, 7 のうち、割り切る数。どれでも割り切れなければ undefined */
const divisor = (v: number) => [2, 3, 5, 7].find((p) => v % p === 0);

/** x、log_e x のおよその値、調べる個数と見積もりの組。調べる個数 ÷ log_e x が、ちょうど見積もりになる */
const NEAR: [x: number, log: number, spans: [many: number, guess: number][]][] = [
  [1000, 6.9, [[69, 10], [138, 20], [207, 30], [276, 40], [345, 50], [690, 100]]],
  [10000, 9.2, [[92, 10], [184, 20], [276, 30], [368, 40], [460, 50], [920, 100]]],
  [100000, 11.5, [[115, 10], [230, 20], [345, 30], [460, 40], [575, 50], [1150, 100], [2300, 200]]],
];
/** n! と、その値 */
const FACTORIALS = [[5, 120], [6, 720], [7, 5040]];
/** to 以下の素数で、差が 2 の組の数 */
const TWINS = [100, 1000, 2000, 5000, 10000].map((to) => [to, PRIMES.slice(1, upTo(to)).filter((p, i) => p - PRIMES[i] === 2).length]);

export default [
  // 階段のグラフを読む
  (r) => {
    if (r.int(0, 2)) {
      const a = r.int(0, 5) * 10;
      const b = r.int(a / 10 + 1, 6) * 10;
      const [low, high] = [upTo(a), upTo(b)];
      return num(`グラフの縦は、$x$ 以下の素数の個数です。${a + 1} から ${b} までの素数は、何個？`, high - low, `${a ? `${b} までに ${high} 個、${a} までに ${low} 個なので、$${high} − ${low} = ${high - low}$ 個です。` : `$x = ${b}$ の所の高さを読んで、${high} 個です。`}${PRIMES.slice(low, high).join(', ')} の所で、1 段ずつ上がっています。`, { unit: '個', fig: stairs(60) });
    }
    const k = r.int(5, 15);
    const [was, next] = [PRIMES[k], PRIMES[k + 1]];
    const to = r.int(was + 1, next - 1);
    const between = range(to + 1, next - 1);
    return num(`$x$ 以下の素数の個数のグラフを、$x = ${to}$ まで描きました。次に 1 段上がるのは、$x$ がいくつのとき？`, next, `段が上がるのは、素数の所です。${between.length ? `${between.map((v) => `${v} は ${divisor(v)}`).join('、')} で割り切れます。` : ''}${next} は $11 × 11 = 121$ より小さく、2, 3, 5, 7 のどれでも割り切れないので、素数です。`, { fig: stairs(to) });
  },
  // 10 ごとの個数を棒にする
  (r) => {
    const from = r.int(0, 16) * 10;
    const starts = range(0, 3).map((k) => from + k * 10);
    const ans = starts.map((v) => upTo(v + 10) - upTo(v));
    return rods(`${from + 1} から ${from + 40} までの素数は、${PRIMES.slice(upTo(from), upTo(from + 40)).join(', ')} です。10 ごとに区切った個数を、棒グラフにしてください。`, { names: starts.map((v) => `${v + 1}〜${v + 10}`), ans, max: 5, step: 1, unit: '個' }, `区切りごとに数えると、左から ${ans.map((v) => `${v} 個`).join('、')}です。合わせて ${upTo(from + 40) - upTo(from)} 個です。`);
  },
  // 割合から、個数を見積もる
  (r) => {
    const [x, log, spans] = r.pick(NEAR);
    const [many, guess] = r.pick(spans);
    return num(`$x$ の近くでは、およそ $log_e x$ 個に 1 個が素数です。$log_e ${x} ≒ ${log}$ とすると、${x + 1} から ${x + many} までの ${many} 個の中に、素数はおよそ何個？`, guess, `およそ ${log} 個に 1 個なので、$${many} ÷ ${log} = ${guess}$ 個と見積もれます。数えると ${upTo(x + many) - upTo(x)} 個です。`, { unit: '個' });
  },
  // 素数の無い、長いすき間
  (r) => {
    if (r.int(0, 1)) {
      const [m, all] = r.pick(FACTORIALS);
      const k = r.pick([2, 3, 5, 7].filter((p) => p <= m));
      return num(`$${m}! = ${all}$ は、2 から ${m} のどれでも割り切れます。2 から ${m} の数のうち、${all + k} を割り切る数が 1 つだけあります。いくつ？`, k, `$${all + k} = ${all} + ${k}$ です。${all} も ${k} も ${k} で割り切れるので、足した ${all + k} も ${k} で割り切れます。だから、素数ではありません。`);
    }
    const m = r.pick([10, 20, 30, 50, 100, 200, 500, 1000]);
    return num(`$n! + 2$ から $n! + n$ までの数は、どれも素数ではありません。この数が、続けて ${m - 1} 個並ぶのは、$n$ がいくつのとき？`, m, `足す数は 2 から $n$ までなので、並ぶ数は $n − 1$ 個です。$n − 1 = ${m - 1}$ なので、$n = ${m}$ です。`, { parts: [['$n =$']] });
  },
  // 計算で確かめたことから、何が言えるか
  (r) => {
    const tail = '計算で確かめました。この計算だけから言えるのは？';
    const kind = r.int(0, 3);
    if (kind === 0) {
      const to = r.pick([100, 1000, 10000, 100000]);
      const m = 2 * r.int(to / 4, to / 2 - 1);
      return pick(`4 から ${to} までの偶数は、どれも 2 つの素数の和になる (同じ素数を 2 回使ってもよい) ことを、${tail}`, [`${m} は、2 つの素数の和になる`, `${to + 2} は、2 つの素数の和になる`, '4 以上の偶数は、どれも 2 つの素数の和になる', `${to} より大きい偶数に、2 つの素数の和にならないものがある`], `${m} は、確かめた範囲に入っています。${to} より大きい偶数のことは、なるとも、ならないとも、この計算だけでは言えません。どの偶数でもと言うには、証明が要ります。`);
    }
    if (kind === 1) {
      const [to, many] = r.pick(TWINS);
      return pick(`${to} 以下の素数の中に、差が 2 の組が ${many} 組あることを、${tail}`, [`差が 2 の素数の組は、全部で ${many} 組以上ある`, `差が 2 の素数の組は、全部でちょうど ${many} 組ある`, '差が 2 の素数の組は、無限にある', `${to} より先に、差が 2 の素数の組は無い`], `${to} までに ${many} 組あるので、全部では ${many} 組以上です。${to} より先に、あるのか、無いのかは、この計算だけでは言えません。`);
    }
    if (kind === 2) {
      const to = r.pick([10, 20, 50, 100]);
      const m = r.int(4, to);
      return pick(`$n$ が 1 から ${to} までのどの整数でも、$n^2$ と $(n + 1)^2$ の間に素数があることを、${tail}`, [`${m ** 2} と ${(m + 1) ** 2} の間に、素数がある`, `${(to + 1) ** 2} と ${(to + 2) ** 2} の間に、素数がある`, 'どの正の整数 $n$ でも、$n^2$ と $(n + 1)^2$ の間に、素数がある', `$n$ が ${to} より大きいと、間に素数の無い所がある`], `$${m ** 2} = ${m}^2$、$${(m + 1) ** 2} = ${m + 1}^2$ なので、$n = ${m}$ のときのことです。確かめた範囲に入っています。$n$ が ${to} より大きいときのことは、この計算だけでは言えません。`);
    }
    const to = r.pick([10, 20, 30, 39]);
    const m = r.int(3, to);
    return pick(`$n$ が 0 から ${to} までのどの整数でも、$n^2 + n + 41$ が素数になることを、${tail}`, [`$n = ${m}$ のとき、素数になる`, `$n = ${to + 1}$ のとき、素数になる`, '0 以上のどの整数 $n$ でも、素数になる', `$n$ が ${to} より大きいと、素数にならない`], `$n = ${m}$ は、確かめた範囲に入っています。その先のことは、この計算だけでは言えません。続けて計算すると、$n = 40$ で $1681 = 41 × 41$ になり、素数ではありません。`);
  },
] satisfies Drill;
