import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

export default [
  // 1 から順に割ってみて、割り切れる数を数える
  ({ nums: [n] }) => upTo(n).filter((d) => n % d === 0).length,
  // 印は小さい方から 2 つ分。続きを、終わりの数まで数える
  ({ ask, nums: [from, to, k], fig }) => {
    if (from !== 1 || fig.to !== to || fig.points.map((p: [number]) => p[0]).join() !== [k, k * 2].join()) throw new Error(`問いと図がちがう: ${ask}`);
    return upTo(to).filter((v) => v % k === 0).length;
  },
  ({ ask, opts }) => {
    const odd = ask.startsWith('奇数');
    if (!odd && !ask.startsWith('偶数')) throw new Error(ask);
    return only(ask, opts.map((o) => Number(o) % 2 === (odd ? 1 : 0)));
  },
  // たても横も割り切る、いちばん大きい長さ
  ({ fig }) => { const [h, w] = numbers(fig.label); return Math.max(...upTo(Math.min(h, w)).filter((d) => h % d === 0 && w % d === 0)); },
  // 1 分ずつ進めて、バスも電車も出る時をさがす
  ({ nums: [bus, train] }) => { let t = 1; while (t % bus || t % train) t++; return t; },
] satisfies Solve[];
