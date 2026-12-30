import { numbers, type Solve } from '../check';

/** 「9 + 4」「9 − 4」のような、数 2 つの式の値 */
const value = (s: string) => { const [a, b] = numbers(s); return s.includes('+') ? a + b : a - b; };

export default [
  // 式の数と、箱に入っている数が同じことも確かめる
  ({ nums: [a, b], fig }) => {
    const [, , left, right] = numbers(fig.label);
    if (left !== a || right !== b) throw new Error(`図の数が式とちがう: ${fig.label}`);
    return left + right;
  },
  ({ nums: [a, b], fig }) => {
    const [, , left, right] = numbers(fig.label);
    if (left + right !== a) throw new Error(`図の数が式とちがう: ${fig.label}`);
    return a - b;
  },
  // 場面から答えを出し、同じ値になる式をさがす
  ({ ask, nums: [a, b], opts }) => {
    const more = /もらいました。全部|合わせた数/.test(ask);
    const less = /使いました。残り|数のちがい/.test(ask);
    if (more === less) throw new Error(`場面が読み取れない: ${ask}`);
    const want = more ? a + b : Math.max(a, b) - Math.min(a, b);
    const hits = opts.flatMap((o, i) => (value(o) === want ? [i] : []));
    if (hits.length !== 1) throw new Error(`合う式が ${hits.length} 個: ${ask}`);
    return hits[0];
  },
  ({ ask }) => value(ask),
  // 前から a 番目までに a 人 (本人も入る)。後ろの人数を足す
  ({ nums: [upTo, behind] }) => upTo + behind,
] satisfies Solve[];
