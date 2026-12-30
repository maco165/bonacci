import { numbers, type Solve } from '../check';
import { calc, maths, must, theOne, total } from '../j1-calc';

const isPrime = (v: number) => v > 1 && Array.from({ length: v }, (_, i) => i + 1).filter((d) => v % d === 0).length === 2;
/** 素数でわり切れるだけわった、回数 */
const times = (v: number, p: number) => { let k = 0; while (v % p === 0) { v /= p; k++; } return k; };
type Tree = number | [number, Tree, Tree];
/** 木の先の数を並べる。どの段も、下の 2 つの積が上の数になっているかを見る */
const tips = (t: Tree): number[] => {
  if (typeof t === 'number') return [t];
  const top = (x: Tree) => (typeof x === 'number' ? x : x[0]);
  must(top(t[1]) * top(t[2]) === t[0], `木の積 ${t[0]}`);
  return [...tips(t[1]), ...tips(t[2])];
};
const product = (list: number[]) => list.reduce((a, b) => a * b, 1);

export default [
  ({ opts }) => theOne(opts, (o) => isPrime(Number(o))),
  ({ nums: [v, p, q], fig }) => {
    const ends = tips(fig.tree);
    must(isPrime(p) && isPrime(q) && v === p ** times(v, p) * q ** times(v, q), '2 つの素数だけの積か');
    must(ends.every(isPrime) && ends.filter((x) => x === p).length === times(v, p) && ends.length === times(v, p) + times(v, q), '図の木の先と合うか');
    return [times(v, p), times(v, q)];
  },
  ({ raw }) => calc(maths(raw)[0]),
  ({ nums: [a, b], fig }) => {
    const [left, both, right] = fig.label.replace(/^.*?図。/, '').split('、').map(numbers).map(([, ...v]: number[]) => v);
    const shared = numbers(fig.nums[1]);
    must(product(shared) * product(numbers(fig.nums[0])) === a && product(shared) * product(numbers(fig.nums[2])) === b, '図の数の積が、もとの数か');
    must(total(left) + total(right) > 0 && both.length > 0, '説明に数があるか');
    // 両方をわり切る数のうち、いちばん大きいもの
    return Math.max(...Array.from({ length: a }, (_, i) => i + 1).filter((d) => a % d === 0 && b % d === 0));
  },
  ({ nums: [v] }) => {
    let k = 1;
    while (!Number.isInteger(Math.sqrt(v * k))) k++;
    must(k > 1, '掛けなくても、もう 2 乗になっていないか');
    return k;
  },
] satisfies Solve[];
