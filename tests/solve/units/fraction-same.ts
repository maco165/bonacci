import type { Asked, Solve } from '../check';

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** 問いの中の分数を、{ 整数の部分, 分子, 分母 } で前から順に取る */
const fracs = ({ raw }: Asked) => [...raw.matchAll(/(\d+)?\{(\d+)\|(\d+)\}/g)].map((m) => ({ whole: Number(m[1] ?? 0), top: Number(m[2]), under: Number(m[3]) }));
/** 約分は小学 5 年なので、分子と分母に共通の約数がある答えは、まだ書けない */
const simple = (a: number, b: number, ask: string) => { if (gcd(a, b) !== 1) throw new Error(`答えの ${a}/${b} に約分が要る: ${ask}`); return a / b; };

export default [
  // 1/b が (a + c) 個。「仮分数で」とことわる問いなので、1 以上になるはず
  (q) => {
    const [p, r] = fracs(q);
    const top = p.top + r.top;
    if (p.under !== r.under || p.top >= p.under || r.top >= r.under || top <= p.under) throw new Error(`仮分数にならない: ${q.ask}`);
    return simple(top, p.under, q.ask);
  },
  (q) => {
    const [{ top, under }] = fracs(q);
    if (top <= under || top % under === 0) throw new Error(`帯分数にならない: ${q.ask}`);
    // 約分できる形だと、10/4 = 2と2/4 = 2と1/2 のように、分子が 2 通りに書けてしまう
    simple(top, under, q.ask);
    return [Math.floor(top / under), top % under];
  },
  // 上の帯の 1 つ分が、下の帯の何個分かを数える
  (q) => {
    const [{ top, under }] = fracs(q);
    const fine = q.nums[2];
    if (fine % under) throw new Error(`ちょうど重ならない: ${q.ask}`);
    return top * (fine / under);
  },
  // 帯分数を、1/b の個数に直して引く
  (q) => {
    const [p, r] = fracs(q);
    const top = (p.whole * p.under + p.top) - (r.whole * r.under + r.top);
    if (p.under !== r.under || top <= 0) throw new Error(`引けない: ${q.ask}`);
    if (top > p.under) throw new Error(`答えが 1 より大きいのに、帯分数か仮分数か決まっていない: ${q.ask}`);
    return simple(top, p.under, q.ask);
  },
  // 足したのに小さくなるのは、おかしい。ほかの 3 つは、その分数について本当でも、まちがいの理由にはならない
  (q) => {
    const [p, r, said] = fracs(q);
    if (said.top !== p.top + r.top || said.under !== p.under + r.under) throw new Error(q.ask);
    const value = (f: { top: number; under: number }) => f.top / f.under;
    const right = q.rawOpts.flatMap((o, i) => {
      const than = /^足したのに、\$\{(\d+)\|(\d+)\}\$ より小さい$/.exec(o);
      if (than) {
        const part = { top: Number(than[1]), under: Number(than[2]) };
        if (![p, r].some((f) => f.top === part.top && f.under === part.under)) throw new Error(`足した分数ではない: ${o}`);
        return value(said) < value(part) ? [i] : [];
      }
      if (!['分子が、足す前より大きい', '分子どうしを、掛けていない', '答えが、1 より小さい'].includes(o)) throw new Error(`知らない選択肢: ${o}`);
      return [];
    });
    if (right.length !== 1) throw new Error(`正しい選択肢が ${right.length} 個: ${q.ask}`);
    return right[0];
  },
] satisfies Solve[];
