import { numbers, type Solve } from '../check';

/** 「 」の中 */
const quoted = (s: string) => [...s.matchAll(/「(.+?)」/g)].map((m) => m[1]);
/** 条件の文を、x (n) か x, y が合うかどうかの判定にする */
const holds = (s: string): ((x: number, y: number) => boolean) => {
  const [n, m] = numbers(s);
  if (/^n が \d+ の倍数で、\d+ の倍数でもある$/.test(s)) return (x) => x % n === 0 && x % m === 0;
  if (/^n が \d+ の倍数$/.test(s)) return (x) => x % n === 0;
  if (/^\|x\| < \d+$/.test(s)) return (x) => Math.abs(x) < n;
  if (/^−\d+ < x < \d+$/.test(s)) return (x) => n < x && x < m;
  if (/^x > −?\d+$/.test(s)) return (x) => x > n;
  if (/^x < −?\d+$/.test(s)) return (x) => x < n;
  if (/^x² = \d+$/.test(s)) return (x) => x * x === n;
  if (/^x = −?\d+$/.test(s)) return (x) => x === n;
  if (/^\d+x = \d+$/.test(s)) return (x) => n * x === m;
  if (s === 'x + y > 0') return (x, y) => x + y > 0;
  if (s === 'xy > 0') return (x, y) => x * y > 0;
  throw new Error(`読めない条件: ${s}`);
};
const TRY = Array.from({ length: 801 }, (_, i) => (i - 400) / 2);

export default [
  // 図の説明の 4 つの部分から、問われた所を足す
  ({ raw, fig }) => {
    const [, a, both, b, out] = numbers(fig.label);
    const what = /\$(.+?)\$ の要素/.exec(raw)![1];
    const sum: Record<string, number> = { A: a + both, B: b + both, '¯A': b + out, '¯B': a + out, 'A ∪ B': a + both + b, 'A ∩ B': both, '¯{A ∪ B}': out, '¯{A ∩ B}': a + b + out };
    if (!(what in sum)) throw new Error(`知らない集合: ${what}`);
    return sum[what];
  },
  ({ ask, nums }) => {
    if (ask.includes('倍数')) { const [from, to, a, b] = nums; return Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((n) => n % a === 0 || n % b === 0).length; }
    const [all, a, b, both] = nums;
    return all - (a + b - both);
  },
  // p ⇒ q と q ⇒ p を、−200 から 200 までの数で 1 つずつ試す。成り立たないときは、反例が見つかる
  ({ ask }) => {
    const [p, q] = quoted(ask).map(holds);
    const two = ask.startsWith('x, y');
    const xs = ask.startsWith('n は整数') ? TRY.filter(Number.isInteger) : TRY;
    const ys = two ? [-3, -1, -0.5, 0, 0.5, 1, 3] : [0];
    const all = xs.flatMap((x) => ys.map((y) => [p(x, y), q(x, y)]));
    const [enough, needed] = [all.every(([a, b]) => !a || b), all.every(([a, b]) => !b || a)];
    return enough ? (needed ? '必要十分条件である' : '十分条件だが、必要条件ではない') : needed ? '必要条件だが、十分条件ではない' : '必要条件でも十分条件でもない';
  },
  // 逆は入れかえ、裏は両方の否定、対偶は入れかえて両方の否定
  ({ ask }) => {
    const [p, q] = quoted(ask)[0].split('ならば、').map((s) => s.trim());
    const not = (s: string) => (s.endsWith('の倍数') ? `${s}でない` : s.includes('>') ? s.replace('>', '≤') : s.replace('=', '≠'));
    const name = /の(逆|裏|対偶)は？$/.exec(ask)![1];
    const [a, b] = name === '逆' ? [q, p] : name === '裏' ? [not(p), not(q)] : [not(q), not(p)];
    // 「n が …」と「n は …」は、前に来るか後ろに来るかで変わる
    const n = (s: string, to: 'が' | 'は') => s.replace(/^n [がは] /, `n ${to} `);
    return `${n(a, 'が')}${/[\dx]$/.test(a) ? ' ' : ''}ならば、${n(b, 'は')}`;
  },
  // 仮定に合い、結論に合わない数を、順にさがす
  ({ ask, nums }) => {
    if (ask.includes('x²')) { const [square, n] = nums; for (let x = 1000; x > -1000; x--) if (x * x > square && !(x > n)) return x; }
    const [a, b, c] = nums;
    for (let x = 1; ; x++) if (x % a === 0 && x % b === 0 && x % c !== 0) return x;
  },
] satisfies Solve[];
