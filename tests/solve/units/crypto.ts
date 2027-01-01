import type { Solve } from '../check';
import { must, only } from './lib/calc';

const upTo = (n: number) => Array.from({ length: n }, (_, k) => k + 1);
/** a を times 回掛けた数を、n で割った余り。1 回掛けるたびに余りに直す。近道は使わない */
const power = (a: number, times: number, n: number) => { let v = 1; for (let k = 0; k < times; k++) v = (v * a) % n; return v; };
/** 割り切れる数が 1 とその数だけなら素数 */
const prime = (n: number) => upTo(n).filter((d) => n % d === 0).length === 2;
/** 2 つのちがう素数の積に分ける。割ってさがし、分け方が 1 通りかも見る */
const split = (n: number) => {
  const all = upTo(n).map((p) => [p, n / p]).filter(([p, q]) => p < q && Number.isInteger(q) && prime(p) && prime(q));
  must(all.length === 1, `${n} を 2 つの素数に分ける分け方が ${all.length} 通り`);
  return all[0];
};
const found = new Map<string, number>();
/** lock 乗して暗号にした 0 から n − 1 までの数が、全部もとに戻る、いちばん小さい鍵。素数から作る式は使わず、1 から順に全部を開けてみる */
const opener = (n: number, lock: number) => {
  const key = `${n} と ${lock}`;
  if (!found.has(key)) {
    split(n);
    const shut = Array.from({ length: n }, (_, m) => power(m, lock, n));
    let [open, now] = [1, shut];
    while (now.some((v, m) => v !== m)) {
      now = now.map((v, m) => (v * shut[m]) % n);
      must(++open < n, `開ける鍵が無い: ${key}`);
    }
    found.set(key, open);
  }
  return found.get(key)!;
};

const PEOPLE = ['A', 'B', 'C', 'D'];
const KINDS = ['公開鍵', '秘密鍵'];
const KEYS = PEOPLE.flatMap((p) => KINDS.map((kind) => `${p} さんの${kind}`));
/** 閉めた数は、同じ人の、もう一方の鍵でだけ開く */
const partner = (key: string) => key.replace(/公開鍵|秘密鍵/, (kind) => KINDS[1 - KINDS.indexOf(kind)]);
/** 公開鍵はだれでも、秘密鍵は本人だけが使える */
const has = (person: string, key: string) => key.endsWith('公開鍵') || key.startsWith(person);

export default [
  // 鍵として使えるか (全部の数が戻る、開ける鍵がある) と、送る数が n より小さく、暗号と同じ数でないことも見る
  ({ ask }) => {
    const [n, lock, times, by, m] = /^公開鍵は (\d+) と (\d+) です。送る数を (\d+) 乗して、(\d+) で割った余りが暗号になります。(\d+) の暗号は？$/.exec(ask)!.slice(1).map(Number);
    const code = power(m, times, by);
    must(by === n && times === lock && m < n && power(code, opener(n, lock), n) === m, ask);
    must(code !== m, `暗号が、送る数と同じ: ${ask}`);
    return code;
  },
  // 閉める鍵と開ける鍵の組を全部試す。送る人が閉められて、開けられるのが受け取る人だけの組をさがす
  ({ ask, opts, fig }) => {
    const [, from, to, reader, blank] = /^公開鍵はだれにでも見せ、秘密鍵は本人だけが持ちます。図は、(.) さんから (.) さんへ、(.) さんだけが読めるように数を送る流れです。(ア|イ)に入る鍵は？$/.exec(ask)!;
    const { label } = fig; // 読むたびに図を描くので、1 度だけ読む
    must(from !== to && to === reader && [from, to].every((p) => PEOPLE.includes(p)), ask);
    must(fig.name === 'Flow' && fig.from === from && fig.to === to && label === `${from} さんは、送る数をアの鍵で閉めて暗号にし、${to} さんへ送ります。${to} さんは、届いた暗号をイの鍵で開けて、もとの数に戻します`, `${ask} ${label}`);
    must([...opts].sort().join() === KEYS.filter((key) => [from, to].includes(key[0])).sort().join(), opts.join(' / '));
    const sets = KEYS.filter((lock) => has(from, lock) && PEOPLE.filter((p) => has(p, partner(lock))).join() === to).map((lock) => ({ ア: lock, イ: partner(lock) }));
    return only(opts.map((o) => sets.some((set) => set[blank as 'ア' | 'イ'] === o)));
  },
  // 表も 1 回ずつ掛けて確かめる。答えは、0 から順に閉めてみて、同じ暗号になる数をさがしたものとも比べる
  ({ ask, fig }) => {
    const [code, a, times, n, open, b, by] = /^暗号は (\d+) です。(\d+) を (\d+) 回掛けて、(\d+) で割った余りが、もとの数です \(開ける鍵は (\d+)\)。表は、(\d+) を何回か掛けて、(\d+) で割った余りです。もとの数は？$/.exec(ask)!.slice(1).map(Number);
    must(a === code && b === code && by === n && open === times, ask);
    const list: number[] = fig.list;
    must(fig.name === 'Rests' && list.every((v, k) => v === power(code, k + 1, n)), `表の数がちがう: ${ask} ${list}`);
    must(list.length < open && upTo(list.length).some((k) => open - k >= 1 && open - k <= list.length), `表の 2 つを掛けても、${open} 回にならない: ${ask}`);
    const lock = opener(n, open); // 閉める鍵は問いに無いので、開ける鍵からさがす
    const same = Array.from({ length: n }, (_, m) => m).filter((m) => power(m, lock, n) === code);
    const m = power(code, open, n);
    must(same.length === 1 && same[0] === m && m !== code && !list.includes(m), `${ask} ${same}`);
    return m;
  },
  // 問いの条件に合う数と、0 から n − 1 までの数が本当に全部戻る鍵を、別々にさがして比べる
  ({ ask }) => {
    const [n, p, q, lock, times, p2, one, a, q2, one2, b, left] = /^(\d+) = (\d+) × (\d+) で、閉める鍵は (\d+) です。開ける鍵は、(\d+) を掛けると、(\d+) − (\d+) = (\d+) で割っても (\d+) − (\d+) = (\d+) で割っても (\d+) 余る、いちばん小さい正の数です。いくつ？$/.exec(ask)!.slice(1).map(Number);
    must(split(n).join() === `${p},${q}` && times === lock && p2 === p && q2 === q && one === 1 && one2 === 1 && a === p - 1 && b === q - 1, ask);
    const open = upTo(n).find((d) => (lock * d) % a === left && (lock * d) % b === left)!;
    must(open === opener(n, lock), `条件に合う数は ${open}、全部の数が戻る鍵は ${opener(n, lock)}: ${ask}`);
    return open;
  },
  ({ ask }) => {
    const [n, lock, again] = /^公開鍵は (\d+) と (\d+) です。開ける鍵は、(\d+) を 2 つの素数の積に分けて作ります。その 2 つの素数は？$/.exec(ask)!.slice(1).map(Number);
    must(n === again && opener(n, lock) > 0, ask);
    return split(n);
  },
] satisfies Solve[];
