import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
/** 小数を 1000 倍して、整数にする。小数のまま計算したときの誤差を入れない */
const whole = (n: number) => { const k = Math.round(n * 1000); if (Math.abs(k - n * 1000) > 1e-6) throw new Error(`小数第 3 位より細かい: ${n}`); return k; };
const times = (a: number, b: number) => (whole(a) * whole(b)) / 1e6;

export default [
  ({ nums: [a, b] }) => times(a, b),
  // 4 つの式を、全部計算して比べる
  ({ ask, nums: [n], opts }) => {
    const more = ask.includes('より大きくなる');
    if (more === ask.includes('より小さくなる')) throw new Error(ask);
    return only(ask, opts.map((o) => {
      const [a, b] = numbers(o);
      if (a !== n) throw new Error(`もとの数がちがう: ${o}`);
      const v = o.includes('×') ? times(a, b) : whole(a) / whole(b);
      return more ? v > n : v < n;
    }));
  },
  // 1 m の重さ × 長さ = 重さ。長さで割って戻す
  ({ ask, nums: [len, kg, one], fig }) => {
    if (numbers(fig.label).slice(1, 4).join() !== [len, kg, one].join() || one !== 1) throw new Error(`問いと図がちがう: ${ask} ${fig.label}`);
    return whole(kg) / whole(len);
  },
  // 掛け算を先に計算して、足す
  ({ ask, nums }) => {
    const [a, b, c, d] = nums.map(whole);
    return ask.includes('+') ? (a * b + c * d) / 1e6 : (a * b * c) / 1e9;
  },
  // 1 本ずつ取っていき、取れなくなったら終わり
  ({ ask, nums: [all, each, again] }) => {
    if (each !== again) throw new Error(ask);
    let [left, bottles] = [whole(all), 0];
    while (left >= whole(each)) { left -= whole(each); bottles++; }
    if (left === 0) throw new Error(`あまりが出ないのに、あまりを聞いている: ${ask}`);
    return [bottles, left / 1000];
  },
] satisfies Solve[];
