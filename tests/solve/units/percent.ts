import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};

export default [
  // 全体を 100 と見たときの数。どの場面も、全体が先に書いてある
  ({ ask, nums: [all, part] }) => { if (part > all || !/^(くじが|シュートを|定員)/.test(ask)) throw new Error(ask); return (part * 100) / all; },
  // 打った数をそろえて比べる
  ({ ask, fig, opts }) => {
    const [, shotA, inA, shotB, inB] = [0, ...numbers(fig.label)];
    const [a, b] = [inA * shotB, inB * shotA];
    if (inA > shotA || inB > shotB) throw new Error(`打った数より多く入っている: ${fig.label}`);
    return only(ask, opts.map((o) => { if (!['A さん', 'B さん', 'どちらも同じ'].includes(o)) throw new Error(o); return o === (a > b ? 'A さん' : a < b ? 'B さん' : 'どちらも同じ'); }));
  },
  ({ ask, nums: [all], fig }) => {
    const parts = new Map([...fig.label.replace('帯グラフ。', '').matchAll(/([^、]+) (\d+)%/g)].map((m) => [m[1], Number(m[2])]));
    if ([...parts.values()].reduce((s, v) => s + v, 0) !== 100) throw new Error(`合わせて 100% にならない: ${fig.label}`);
    return (all * parts.get(/。(.+)と答えた人は何人？$/.exec(ask)![1])!) / 100;
  },
  // 1 割ずつ、元の値段から引いていく
  ({ nums: [price, off] }) => { let left = price; for (let k = 0; k < off; k++) left -= price / 10; return left; },
  // 1% に当たる数を出して、100 倍する
  ({ ask, nums, fig }) => {
    const [, rate, part, one] = numbers(fig.label);
    const percent = Number(/(\d+)%/.exec(ask)![1]);
    if (one !== 1 || Math.round(rate * 100) !== percent || !nums.includes(part)) throw new Error(`問いと図がちがう: ${ask} ${fig.label}`);
    return (part * 100) / percent;
  },
] satisfies Solve[];
