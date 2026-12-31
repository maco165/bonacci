import type { Solve } from '../check';
import { must, near, only } from './lib/calc';

const tried = new Map<number, boolean>();
/** 2 から順に割ってみて、割り切れる数が無ければ素数。1 は入れない */
const prime = (n: number) => {
  if (!tried.has(n)) {
    let yes = n > 1;
    for (let d = 2; yes && d * d <= n; d++) if (n % d === 0) yes = false;
    tried.set(n, yes);
  }
  return tried.get(n)!;
};
const range = (from: number, to: number, step = 1) => { const out: number[] = []; for (let k = from; k <= to; k += step) out.push(k); return out; };
const primes = (from: number, to: number) => range(from, to).filter(prime);

const walked = new Map<number, number[]>();
/** 階段の線を細かくたどって、x = 0, 1, 2, … での高さを読む。横に進むあいだは同じ高さで、素数の所だけ、まっすぐ 1 つ上がる線かも見る */
const stairs = (end: number, { p, t }: { p: (t: number) => [number, number]; t: [number, number] }) => {
  if (!walked.has(end)) {
    const counts = range(0, end).map((k) => primes(2, k).length); // k 以下の素数の個数
    const steps = 16 * Math.round(t[1] - t[0]);
    const path = range(0, steps).map((i) => p(t[0] + ((t[1] - t[0]) * i) / steps));
    must(near(path[0][0], 0) && near(path[0][1], 0) && near(path.at(-1)![0], end), `線の始めと終わり: ${path[0]}、${path.at(-1)}`);
    path.forEach(([x, y], i) => {
      const under = counts[Math.floor(x + 1e-9)];
      const rise = near(x, Math.round(x)) && prime(Math.round(x)); // まっすぐ上がる所
      must((rise ? y <= under + 1e-9 && y >= under - 1 - 1e-9 : near(y, under)) && (!i || (x >= path[i - 1][0] - 1e-9 && y >= path[i - 1][1] - 1e-9)), `線が階段になっていない: (${x}, ${y})`);
    });
    const height = range(0, end).map((k) => path.findLast(([x]) => x <= k + 1e-9)![1]); // その x までに上がった高さ
    must(height.every((h, k) => near(h, counts[k])), `線の高さと、素数の個数: ${height}`);
    walked.set(end, height);
  }
  return walked.get(end)!;
};

const checked = new Set<string>();
/** 問いに書いてあることを、本当に計算して確かめる。同じ計算は 1 度だけ */
const confirm = (what: string, ok: () => boolean) => { if (!checked.has(what)) { must(ok(), `問いの計算が合わない: ${what}`); checked.add(what); } };
/** n! を本当に計算して、n! + 2 から n! + n までが、順に 2 から n で割り切れ、割った数より大きいか */
const composite = (n: number) => confirm(`${n}! + 2 から ${n}! + ${n} まで`, () => {
  const all = range(2, n).reduce((v, k) => v * BigInt(k), 1n);
  return range(2, n).every((k) => (all + BigInt(k)) % BigInt(k) === 0n && all + BigInt(k) > BigInt(k));
});
const twoPrimes = (even: number) => { for (let a = 2; a <= even - a; a++) if (prime(a) && prime(even - a)) return true; return false; };
const between = (n: number) => primes(n * n + 1, (n + 1) * (n + 1) - 1).length > 0;

type World = (k: number) => boolean;
/** 確かめた last までは成り立つ。その先は計算していないので、4 通りを考える (全部成り立つ、全部成り立たない、次だけ成り立つ、次だけ成り立たない) */
const worlds = (last: number, next: number): World[] => [() => true, () => false, (k: number) => k === next, (k: number) => k !== next].map((far) => (k) => k <= last || far(k));
/** 選択肢のうち、この先がどうなっていても正しいもの */
const follows = <W>(opts: string[], all: W[], claim: (opt: string) => (w: W) => boolean) => only(opts.map((o) => all.every(claim(o))));
const number = (s: string, form: RegExp) => { const m = form.exec(s); return m ? Number(m[1]) : undefined; };
const unknown = (s: string): never => { throw new Error(`読めない選択肢: ${s}`); };

export default [
  // 線の高さの差と、説明にある「上がる所」の数と、割ってみて数えた数の 3 つが合うか
  ({ ask, fig }) => {
    const read = /^グラフの縦は、x 以下の素数の個数です。(\d+) から (\d+) までの素数は、何個？$/.exec(ask);
    const next = /^x 以下の素数の個数のグラフを、x = (\d+) まで描きました。次に 1 段上がるのは、x がいくつのとき？$/.exec(ask);
    must(!!read !== !!next, ask);
    const { label, name, curves, x, y } = fig;
    const said = /^x 以下の素数の個数を、x が (\d+) の所まで描いた階段のグラフ。1 段ずつ上がるのは、x が ([\d, ]+) の所$/.exec(label)!;
    const [end, ups] = [Number(said[1]), said[2].split(', ').map(Number)];
    must(name === 'Plane' && curves.length === 1 && ups.join() === primes(2, end).join() && end <= x[1] && ups.length <= y[1], `${ask} ${label}`);
    const height = stairs(end, curves[0]);
    if (next) {
      must(Number(next[1]) === end, `${ask} ${label}`);
      let k = end + 1;
      while (!prime(k)) k++;
      return k;
    }
    const [from, to] = read!.slice(1).map(Number);
    must(from < to && to <= end, ask);
    const rise = Math.round(height[to] - height[from - 1]);
    must(rise === ups.filter((p) => from <= p && p <= to).length && rise === primes(from, to).length, `${ask} ${label}`);
    return rise;
  },
  // 書いてある数を、10 ずつの入れ物に 1 つずつ入れる。書いてある数が、本当に素数の全部かも見る
  ({ ask }) => {
    const [, first, last, told] = /^(\d+) から (\d+) までの素数は、([\d, ]+) です。10 ごとに区切った個数を、棒グラフにしてください。$/.exec(ask)!;
    const [from, to, list] = [Number(first), Number(last), told.split(', ').map(Number)];
    must(list.join() === primes(from, to).join() && from % 10 === 1 && to % 10 === 0, ask);
    const boxes = range(from, to, 10).map(() => 0);
    for (const p of list) boxes[Math.floor((p - from) / 10)]++;
    return boxes;
  },
  // 問いの近い値でも、くわしい値でも、同じ答えになるか
  ({ ask }) => {
    const [base, log, from, to, size] = /^x の近くでは、およそ logₑ x 個に 1 個が素数です。logₑ (\d+) ≒ ([\d.]+) とすると、(\d+) から (\d+) までの (\d+) 個の中に、素数はおよそ何個？$/.exec(ask)!.slice(1).map(Number);
    must(from === base + 1 && range(from, to).length === size && Math.round(Math.log(base) * 10) / 10 === log, ask);
    const guess = Math.round(size / log);
    must(near(size / log, guess) && Math.round(size / Math.log(base)) === guess, `近い値で答えが変わる: ${ask}`);
    return guess;
  },
  ({ ask }) => {
    const one = /^(\d+)! = (\d+) は、2 から (\d+) のどれでも割り切れます。2 から (\d+) の数のうち、(\d+) を割り切る数が 1 つだけあります。いくつ？$/.exec(ask);
    if (one) {
      const [n, all, a, b, goal] = one.slice(1).map(Number);
      must(range(1, n).reduce((v, k) => v * k, 1) === all && a === n && b === n && range(2, n).every((d) => all % d === 0) && goal > all && goal <= all + n, ask);
      const fits = range(2, n).filter((d) => goal % d === 0);
      must(fits.length === 1, `割り切る数が ${fits.length} つ: ${ask}`);
      return fits[0];
    }
    // 足す数を 2 から順に書き出して、個数が合うまで n を増やす
    const goal = Number(/^n! \+ 2 から n! \+ n までの数は、どれも素数ではありません。この数が、続けて (\d+) 個並ぶのは、n がいくつのとき？$/.exec(ask)![1]);
    let n = 2;
    while (range(2, n).length < goal) n++;
    must(range(2, n).length === goal, ask);
    composite(n);
    return n;
  },
  // 問いの計算を本当に行ってから、その先がどうなっていても正しい選択肢をさがす
  ({ ask, opts }) => {
    const said = /^(.+)ことを、計算で確かめました。この計算だけから言えるのは？$/.exec(ask)![1];
    must(new Set(opts).size === 4, opts.join(' / '));
    const twins = /^(\d+) 以下の素数の中に、差が 2 の組が (\d+) 組ある$/.exec(said);
    if (twins) {
      const [last, count] = twins.slice(1).map(Number);
      confirm(said, () => primes(2, last - 2).filter((p) => prime(p + 2)).length === count);
      // この先にある組の数。無いかもしれないし、終わらないかもしれない
      return follows(opts, [0, 1, 50, Infinity], (o) => {
        const [least, exact, stop] = [number(o, /^差が 2 の素数の組は、全部で (\d+) 組以上ある$/), number(o, /^差が 2 の素数の組は、全部でちょうど (\d+) 組ある$/), number(o, /^(\d+) より先に、差が 2 の素数の組は無い$/)];
        if (least !== undefined) return (more) => count + more >= least;
        if (exact !== undefined) return (more) => count + more === exact;
        if (stop === last) return (more) => more === 0;
        return o === '差が 2 の素数の組は、無限にある' ? (more) => more === Infinity : unknown(o);
      });
    }
    const sums = /^4 から (\d+) までの偶数は、どれも 2 つの素数の和になる \(同じ素数を 2 回使ってもよい\) $/.exec(said);
    if (sums) {
      const last = Number(sums[1]);
      const evens = range(4, last + 40, 2);
      confirm(said, () => range(4, last, 2).every(twoPrimes));
      return follows(opts, worlds(last, last + 2), (o) => {
        const [one, over] = [number(o, /^(\d+) は、2 つの素数の和になる$/), number(o, /^(\d+) より大きい偶数に、2 つの素数の和にならないものがある$/)];
        if (one !== undefined) { must(evens.includes(one), o); return (w) => w(one); }
        if (over === last) return (w) => evens.some((e) => e > last && !w(e));
        return o === '4 以上の偶数は、どれも 2 つの素数の和になる' ? (w) => evens.every(w) : unknown(o);
      });
    }
    const [, first, end, square] = /^n が (0|1) から (\d+) までのどの整数でも、(?:n² \+ n \+ 41 が素数になる|(n² と \(n \+ 1\)² の間に素数がある))$/.exec(said)!;
    const [from, last] = [Number(first), Number(end)];
    const all = range(from, last + 40);
    must((from === 1) === !!square, ask);
    confirm(said, () => range(from, last).every(square ? between : (n) => prime(n * n + n + 41)));
    return follows(opts, worlds(last, last + 1), (o) => {
      if (!square) {
        const [one, over] = [number(o, /^n = (\d+) のとき、素数になる$/), number(o, /^n が (\d+) より大きいと、素数にならない$/)];
        if (one !== undefined) { must(all.includes(one), o); return (w) => w(one); }
        if (over === last) return (w) => all.every((n) => n <= last || !w(n));
        return o === '0 以上のどの整数 n でも、素数になる' ? (w) => all.every(w) : unknown(o);
      }
      const pair = /^(\d+) と (\d+) の間に、素数がある$/.exec(o);
      if (pair) { const n = Math.round(Math.sqrt(Number(pair[1]))); must(n * n === Number(pair[1]) && (n + 1) * (n + 1) === Number(pair[2]) && all.includes(n), o); return (w) => w(n); }
      if (number(o, /^n が (\d+) より大きいと、間に素数の無い所がある$/) === last) return (w) => all.some((n) => n > last && !w(n));
      return o === 'どの正の整数 n でも、n² と (n + 1)² の間に、素数がある' ? (w) => all.every(w) : unknown(o);
    });
  },
] satisfies Solve[];
