import type { Solve } from '../check';
import { must, near, only } from './lib/calc';

/** n で割った余り。わり算の記号は使わず、n を引き続ける */
const rest = (v: number, n: number) => { let r = v; while (r >= n) r -= n; return r; };
const kept = new Map<string, number[]>();
/** a を 1 回、2 回、…、times 回掛けた数を n で割った余り。定理は使わず、1 回掛けるたびに余りに直す */
const rests = (a: number, n: number, times: number) => {
  const key = `${a}/${n}`;
  const list = kept.get(key) ?? [];
  kept.set(key, list);
  while (list.length < times) list.push(rest((list.at(-1) ?? 1) * a, n));
  return list.slice(0, times);
};
const power = (a: number, n: number, times: number) => rests(a, n, times)[times - 1];
/** 2 から順に割ってみて、割り切れる数が無ければ素数 */
const prime = (n: number) => { for (let d = 2; d < n; d++) if (rest(n, d) === 0) return false; return n > 1; };
/** 「3^{53}」「5^8」の [もとの数, 掛ける回数] */
const read = (s: string) => /^(\d+)\^\{?(\d+)\}?$/.exec(s)!.slice(1).map(Number);

/** 3 から 3000 までの奇数 n で、2^{n − 1} を n で割った余りを本当に計算し、余りが 1 の数と、1 でない数に分ける。それぞれに素数と、素数でない数があるか */
let seen: Record<'one' | 'other', Set<boolean>> | undefined;
const groups = () => {
  if (seen) return seen;
  seen = { one: new Set(), other: new Set() };
  const isPrime = Array.from({ length: 3001 }, (_, n) => n > 1);
  for (let d = 2; d <= 3000; d++) for (let v = d + d; v <= 3000; v += d) isPrime[v] = false;
  for (let n = 3; n <= 3000; n += 2) {
    let v = 1;
    for (let k = 1; k < n; k++) { v += v; if (v >= n) v -= n; }
    seen[v === 1 ? 'one' : 'other'].add(isPrime[n]);
  }
  return seen;
};

export default [
  // 問いの「何回目で 1 になる」と、表の数も、1 回ずつ掛けて確かめる
  ({ raw, fig }) => {
    const [, a, n, round, again, up, by] = /^表は、(\d+) を何回か掛けた数を、(\d+) で割った余りです。(\d+) 回目で 1 になり、次からは同じ並びをくり返します。\$(\d+)\^\{?(\d+)\}?\$ を (\d+) で割った余りは？$/.exec(raw)!.map(Number);
    must(a === again && n === by && rests(a, n, round).indexOf(1) === round - 1, raw);
    must(fig.name === 'Rests' && fig.list.join() === rests(a, n, round).join(), `表の数がちがう: ${raw} ${fig.list}`);
    return power(a, n, up);
  },
  // 前提 (素数、倍数でない) と、書いてある式が正しいかも見る
  ({ raw }) => {
    const [, p, a, by, first, p2, second, n] = /^(\d+) は素数で、(\d+) は (\d+) の倍数ではないので、\$(\S+) ≡ 1 \(mod (\d+)\)\$ です。\$(\S+)\$ を (\d+) で割った余りは？$/.exec(raw)!;
    const [m, k] = [Number(p), Number(a)];
    const [[a1, up1], [a2, up2]] = [read(first), read(second)];
    must([by, p2, n].every((s) => s === p) && a1 === k && a2 === k && up1 === m - 1, raw);
    must(prime(m) && rest(k, m) !== 0 && power(k, m, up1) === 1, `前提が正しくない: ${raw}`);
    return power(k, m, up2);
  },
  // 4 つとも本当に計算する。余りが 1 なのは 1 つだけで、それは、素数で割り、倍数でない数を「素数 − 1」回掛けたもの
  ({ ask, rawOpts }) => {
    must(ask === 'フェルマーの小定理から、1 だとすぐに言える余りはどれ？' && rawOpts.length === 4, ask);
    const list = rawOpts.map((o) => { const [, s, m] = /^\$(\S+)\$ を (\d+) で割った余り$/.exec(o)!; return [...read(s), Number(m)]; });
    const at = only(list.map(([a, up, m]) => prime(m) && rest(a, m) !== 0 && up === m - 1));
    must(only(list.map(([a, up, m]) => power(a, m, up) === 1)) === at, `定理の使えない選択肢にも、余りが 1 のものがある: ${rawOpts.join(' / ')}`);
    return at;
  },
  // 本当に掛けて余りを出す。図の矢印を 1 本ずつ計算し直し、残りの 1 つに、ほかの矢印が来ていないことも見る
  ({ ask, fig }) => {
    const [, a, n, from, again] = /^図の矢印は、それぞれの数に (\d+) を掛けて、(\d+) で割った余りへ向かいます。(\d+) からの(矢印)だけが消えています。どの数へ向かう？$/.exec(ask)!.map(Number);
    must(Number.isNaN(again), ask);
    const { label, dots, links, arrow } = fig; // 説明は、読むたびに図を描くので、1 度だけ読む
    const [head, tail] = label.split('。矢印は、');
    must(head === `1 から ${n - 1} までの数を輪に並べ、${a} を掛けて ${n} で割った余りへ、矢印を引いた図`, label);
    const told = tail.split('、').map((s) => /^(\d+) から (\d+) へ$/.exec(s)!.slice(1).map(Number));
    const names = dots.map((d: { name: string }) => Number(d.name));
    const drawn: number[][] = links.map((l: { a: number; b: number }) => [names[l.a], names[l.b]]);
    must(arrow === true && names.join() === Array.from({ length: n - 1 }, (_, k) => k + 1).join() && drawn.join(' ') === told.join(' '), `図と説明が合わない: ${label}`);
    must(told.length === n - 2 && new Set(told.map(([p]) => p)).size === n - 2 && told.every(([p, q]) => p !== from && q === rest(p * a, n)), `矢印の先がちがう: ${label}`);
    // 点は輪の上に、1 から右まわりに同じ間隔で並ぶ
    must(dots.every(({ at: [x, y] }: { at: number[] }, k: number) => near(x, Math.sin((2 * Math.PI * k) / (n - 1))) && near(y, Math.cos((2 * Math.PI * k) / (n - 1)))), '点の場所');
    const goal = rest(from * a, n);
    must(told.every(([, q]) => q !== goal), `${goal} へ、ほかの矢印が来ている: ${label}`);
    return goal;
  },
  // 同じ計算をほかの数でも行い、同じ結果になる数の中に、素数と、素数でない数の両方があるかを見る
  ({ raw, opts }) => {
    const [, s, n, r, same] = /^\$(\S+)\$ を (\d+) で割った余りは (\d+) です。この計算だけから、(\d+) について言えることは？$/.exec(raw)!;
    const [m, left] = [Number(n), Number(r)];
    const [a, up] = read(s);
    must(a === 2 && up === m - 1 && same === n && m > 2 && m <= 3000 && rest(m, 2) === 1 && power(a, m, up) === left, raw);
    must(opts.join() === '素数である,素数ではない,どちらとも言えない', opts.join());
    const kinds = groups()[left === 1 ? 'one' : 'other'];
    must(kinds.has(prime(m)), `ふるいと、割ってみた結果がちがう: ${raw}`);
    return kinds.size === 2 ? 'どちらとも言えない' : kinds.has(true) ? '素数である' : '素数ではない';
  },
] satisfies Solve[];
