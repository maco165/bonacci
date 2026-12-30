import { numbers, type Solve } from '../check';

/** 等しい辺の組から名前を決める。三角形にならない長さなら止まる */
const nameOf = (sides: number[]) => {
  const [a, b, c] = [...sides].sort((p, q) => p - q);
  if (a + b <= c) throw new Error(`${sides} では、三角形にならない`);
  return a === c ? '正三角形' : a === b || b === c ? '二等辺三角形' : 'どちらでもない';
};
/** 方眼の三角形の、3 つの辺の長さの 2 乗。「下の辺は 6 ます、上の頂点は左の端から 3 ます右で、5 ます上」 */
const squares = (label: string) => {
  const [base, right, up] = numbers(label);
  return [base ** 2, right ** 2 + up ** 2, (base - right) ** 2 + up ** 2];
};

export default [
  ({ nums: [three, ...sides], fig }) => {
    if (three !== 3 || [...sides].sort().join() !== numbers(fig.label).sort().join()) throw new Error('辺の長さが、問いと図で合わない');
    return nameOf(sides);
  },
  ({ ask, nums, fig }) => {
    if (ask.startsWith('正三角形')) return nums[0] / 3;
    const [a, b, ...rest] = numbers(fig.label);
    if (a !== b || rest.length) throw new Error(`等しい 2 つの辺が決まらない: ${fig.label}`);
    if (nameOf([a, b, nums[0] - a - b]) !== '二等辺三角形') throw new Error('二等辺三角形と呼ぶ形ではない');
    return nums[0] - a - b;
  },
  ({ figs }) => {
    const hits = figs.flatMap((f, i) => (new Set(squares(f.label)).size < 3 ? [i] : []));
    if (hits.length !== 1) throw new Error(`二等辺三角形が ${hits.length} 個: ${figs.map((f) => f.label)}`);
    return hits[0];
  },
  // アイもアウも半径なので同じ長さ
  ({ nums, fig }) => {
    const [r] = nums;
    const [chord, ...rest] = numbers(fig.label);
    if (nums.length !== 1 || rest.length || chord >= 2 * r) throw new Error(`この円には引けない: ${fig.label}`);
    return r + r + chord;
  },
  ({ ask, fig, figs }) => {
    if (figs.length) {
      const turns = figs.map((f) => numbers(f.label)[0]);
      if (new Set(turns).size !== turns.length) throw new Error(`同じ大きさの角がある: ${turns}`);
      return turns.indexOf(Math.max(...turns));
    }
    // 左右の辺が等しいので、下の 2 つの角が同じ。3 つの辺が等しいときは、上の角も同じになって決まらない
    const [, left, right, top] = /左下が角(.)、右下が角(.)、上が角(.)/.exec(fig.label)!;
    const [side, base] = numbers(fig.label);
    if (side === base || !fig.label.includes('左の辺と右の辺はどちらも')) throw new Error(`1 つに決まらない: ${fig.label}`);
    const asked = /角(.)と同じ/.exec(ask)![1];
    return asked === top ? 'どちらともちがう' : `角${asked === left ? right : left}`;
  },
] satisfies Solve[];
