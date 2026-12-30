import type { Solve } from '../check';

const sum = (v: number[]) => v.reduce((s, n) => s + n, 0);

export default [
  ({ ask, fig }) => {
    const days = [...fig.label.matchAll(/([月火水木金]) (\d+)/g)].map((m) => [m[1], Number(m[2])] as const);
    const want = '月火水木金'.slice(0, '月火水木金'.indexOf(/^月曜から(.)曜まで/.exec(ask)![1]) + 1);
    if (days.map((d) => d[0]).join('') !== want) throw new Error(`問いと図の曜日がちがう: ${ask} ${fig.label}`);
    return sum(days.map((d) => d[1])) / days.length;
  },
  // 0 の回も、1 回と数える
  ({ ask, nums: [times, ...rest] }) => {
    const [one, ...values] = [rest.at(-1), ...rest.slice(0, -1)];
    if (one !== 1 || values.length !== times) throw new Error(`回数と数の個数がちがう: ${ask}`);
    return sum(values as number[]) / times;
  },
  ({ ask, nums: [one, mean, other] }) => {
    if (one !== 1) throw new Error(ask);
    if (/^みかん .+、全部で .+ g あります。みかんは何個/.test(ask)) return other / mean;
    if (/^たまご .+ 個の重さは、何 g と|^本を、.+ 日間では、何ページ/.test(ask)) return mean * other;
    throw new Error(ask);
  },
  // 10 歩の長さの平均を出してから、1 歩の分にする。0.1 m を 1 として数える
  ({ ask, fig }) => {
    const far = [...fig.label.matchAll(/回目 ([\d.]+) m/g)].map((m) => Math.round(Number(m[1]) * 10));
    if (far.length !== 3 || !ask.startsWith('10 歩の長さを、3 回') || !fig.label.startsWith('10 歩の長さ。')) throw new Error(`問いと図がちがう: ${ask} ${fig.label}`);
    return sum(far) / 3 / 100;
  },
  // 平均ではなく、合計どうしで考える
  ({ ask, nums }) => {
    if (ask.startsWith('漢字テスト')) {
      const [n, mean, next, goal, last] = nums;
      if (next !== n + 1 || last !== next) throw new Error(ask);
      return next * goal - n * mean;
    }
    const [, menA, a, , menB, b, all] = nums;
    if (menA + menB !== all) throw new Error(`人数が合わない: ${ask}`);
    return (menA * a + menB * b) / all;
  },
] satisfies Solve[];
