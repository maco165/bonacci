import { numbers, type Solve } from '../check';

export default [
  ({ nums: [a, b] }) => {
    if (a % b) throw new Error(`割り切れない: ${a} ÷ ${b}`);
    return a / b;
  },
  // 百の位を割った余りに、十の位の数字をおろす
  ({ nums: [a, b] }) => {
    const [h, t] = [...String(a)].map(Number);
    if (h < b) throw new Error(`百の位に商がたたない: ${a} ÷ ${b}`);
    const next = (h % b) * 10 + t;
    if (next < b) throw new Error(`次も割れず、どこを答えるか決まらない: ${a} ÷ ${b}`);
    return next;
  },
  ({ nums: [a, b] }) => [Math.floor(a / b), a % b],
  ({ nums: [a, b], opts }) => {
    const right = opts.filter((o) => { const [p, q] = numbers(o); return p * b === a * q; });
    if (right.length !== 1) throw new Error(`商が同じ式が ${right.length} 個: ${a} ÷ ${b} ${opts.join(' / ')}`);
    return right[0];
  },
  // わられる数 = わる数 × 商 + 余り。余りは、わる数より小さいはず
  ({ nums: [each, boxes, rest] }) => {
    if (rest >= each) throw new Error(`余り ${rest} が、わる数 ${each} 以上`);
    return each * boxes + rest;
  },
] satisfies Solve[];
