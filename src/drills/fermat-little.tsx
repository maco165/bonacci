import { num, pick, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range } from '../lib/svg';
import { Web } from '../lib/web';
import { power, ring, turns } from '../plays/huge-powers';

/** a を 1 回、2 回、… と掛けて、m で割った余り。1 が出る所まで */
const cycle = (a: number, m: number) => { const out = [a % m]; while (out.at(-1) !== 1) out.push((out.at(-1)! * a) % m); return out; };
const Rests = ({ a, m }: { a: number; m: number }) => { const list = cycle(a, m); return <Tab head={['掛けた回数', ...range(1, list.length)]} rows={[['余り', ...list]]} />; };
/** [割る数, 掛ける数]。1 に戻るまでが 6 回以下の組 */
const TABLES = [[5, 2], [5, 3], [7, 3], [7, 5], [11, 3], [11, 4], [11, 5]];
/** 見ただけでは分かりにくい、素数でない奇数。どれも、2 の (n − 1) 乗を n で割った余りが 1 にならない */
const SPLIT = [77, 91, 119, 133, 143, 187, 209, 221, 247, 253, 299, 323, 377, 391];
/** 余りが 1 になる数。素数も、素数でない数もまざる */
const ONES = [101, 257, 331, 1009, 2027, 341, 1387, 1729, 2047, 2701];

export default [
  // 余りの並びがくり返すことを使う
  (r) => {
    const [m, a] = r.pick(TABLES);
    const list = cycle(a, m);
    const L = list.length;
    const e = r.pick(range(15, 60).filter((v) => v % L));
    const k = e % L;
    return num(`表は、${a} を何回か掛けた数を、${m} で割った余りです。${L} 回目で 1 になり、次からは同じ並びをくり返します。$${a}^{${e}}$ を ${m} で割った余りは？`, list[k - 1], `$${e} = ${L} × ${Math.floor(e / L)} + ${k}$ なので、${e} 回目は ${k} 回目と同じです。表の ${k} 回目を見ると、余りは ${list[k - 1]} です。`, { fig: <Rests a={a} m={m} /> });
  },
  // 定理を使って、回数を小さくする
  (r) => {
    const [p, a, s] = r.pick([[7, 2, 4], [7, 2, 5], [7, 3, 2], [7, 3, 4], [7, 4, 3], [7, 5, 2], [7, 5, 3], [11, 2, 3], [11, 2, 5], [11, 3, 2], [11, 3, 3], [11, 4, 2], [11, 5, 2], [13, 2, 3], [13, 2, 5], [13, 3, 2], [13, 4, 2], [13, 5, 2]]);
    const k = r.int(3, 12);
    const e = (p - 1) * k + s;
    const [all, left] = [a ** s, a ** s % p];
    return num(`${p} は素数で、${a} は ${p} の倍数ではないので、$${a}^{${p - 1}} ≡ 1 (mod ${p})$ です。$${a}^{${e}}$ を ${p} で割った余りは？`, left, `$${e} = ${p - 1} × ${k} + ${s}$ です。${p - 1} 回ぶんのまとまりは 1 に置きかえられるので、$${a}^${s} = ${all}${all < p ? '$ が残り' : ` ≡ ${left} (mod ${p})$ が残り`}、余りは ${left} です。`);
  },
  // 定理をそのまま使えるのはどれか。使えない理由は 3 つ
  (r) => {
    const [p, q, s] = r.shuffle([5, 7, 11, 13, 17]);
    const a = r.pick([2, 3, 4, 6, 8, 9, 10, 12, 15, 20].filter((v) => v % p));
    const [m, b] = [r.pick([9, 15, 21, 25]), r.pick([2, 3, 5])];
    const c = r.pick([2, 3, 4, 8, 9, 12].filter((v) => v % s > 1));
    const many = q * r.int(2, 3);
    const left = (base: number, e: number, by: number) => `$${base}^{${e}}$ を ${by} で割った余り`;
    return pick('フェルマーの小定理から、1 だとすぐに言える余りはどれ？', [left(a, p - 1, p), left(b, m - 1, m), left(many, q - 1, q), left(c, s, s)], `${p} は素数で、${a} は ${p} の倍数ではないので、$${a}^{${p - 1}}$ の余りは 1 です。ほかの 3 つでは、${m} は素数でなく、${many} は ${q} の倍数で、${c} は ${s - 1} 乗ではなく ${s} 乗です。`);
  },
  // 掛けた余りは、もとの数の並べかえになる
  (r) => {
    const p = r.pick([7, 7, 11]);
    const [a, k] = [r.int(2, p - 2), r.int(1, p - 1)];
    const to = (a * k) % p;
    return num(`図の矢印は、それぞれの数に ${a} を掛けて、${p} で割った余りへ向かいます。${k} からの矢印だけが消えています。どの数へ向かう？`, to, `矢印は、どの数にも 1 本ずつ届きます。まだ届いていないのは ${to} です。計算でも、$${a} × ${k} = ${a * k}${a * k < p ? '$' : ` ≡ ${to} (mod ${p})$`} です。`, { fig: <Web arrow dots={ring(p)} links={turns(a, p).filter((l) => l.a !== k - 1)} label={`1 から ${p - 1} までの数を輪に並べ、${a} を掛けて ${p} で割った余りへ、矢印を引いた図`} /> });
  },
  // 余りが 1 でないなら、素数でない。逆は言えない
  (r) => {
    const split = r.pick([true, true, false]);
    const v = r.pick(split ? SPLIT : ONES);
    const left = power(2, v - 1, v);
    return pick(`$2^{${v - 1}}$ を ${v} で割った余りは ${left} です。この計算だけから、${v} について言えることは？`, ['素数である', '素数ではない', 'どちらとも言えない'], split
      ? `${v} が素数なら、2 は ${v} の倍数ではないので、余りは必ず 1 です。${left} になったので、${v} は素数ではありません。`
      : '素数なら余りは必ず 1 ですが、逆は言えません。$341 = 11 × 31$ は素数でないのに、$2^{340}$ を 341 で割った余りは 1 です。', { keep: split ? 1 : 2 });
  },
] satisfies Drill;
