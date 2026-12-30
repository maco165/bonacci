import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
/** a/b + c/d、a/b − c/d。分母を b × d にそろえて、分子だけを計算する */
const plus = ([a, b, c, d]: number[]) => (a * d + c * b) / (b * d);
const minus = ([a, b, c, d]: number[]) => (a * d - c * b) / (b * d);

export default [
  ({ ask, nums, fig }) => {
    const [, b, a, d, c] = numbers(fig.label);
    if (nums.join() !== [a, b, c, d].join()) throw new Error(`問いと図がちがう: ${ask} ${fig.label}`);
    return plus(nums);
  },
  ({ ask, nums }) => { if (!/(使いました|飲みました)。残りは/.test(ask)) throw new Error(ask); return minus(nums); },
  ({ ask, nums }) => (ask.includes('+') ? plus : minus)(nums),
  // 帯分数は、整数の部分もふくめて仮分数に直す
  ({ raw }) => {
    const [[w, a, b], [v, c, d]] = [...raw.matchAll(/(\d+)\{(\d+)\|(\d+)\}/g)].map((m) => m.slice(1).map(Number));
    if (!raw.includes('−')) throw new Error(raw);
    return minus([w * b + a, b, v * d + c, d]);
  },
  // 足したのに、足す前より小さいことはありえない。1 より小さいことや、分子が 2 なことは、正しい答えでもありえる
  ({ ask, nums: [a, b, c, d, p, q], opts }) => {
    if (p !== a + c || q !== b + d) throw new Error(`分母どうし、分子どうしを足した答えではない: ${ask}`);
    if (plus([a, b, c, d]) >= 1) throw new Error(`正しい答えが 1 以上なので、「1 より小さいから」も理由になる: ${ask}`);
    return only(ask, opts.map((o) => {
      if (o === '答えが 1 より小さいから' || o === '分子が 2 になっているから') return false;
      const [n, m] = numbers(o);
      if (!/^足す前の .+ より、小さくなっているから$/.test(o) || !((n === a && m === b) || (n === c && m === d))) throw new Error(`知らない選択肢: ${o}`);
      return p * m < n * q;
    }));
  },
] satisfies Solve[];
