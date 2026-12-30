import { numbers, type Solve } from '../check';

export default [
  // 「中心から円の上までの長さは 14 cm」は半径。直径は、その 2 つ分
  ({ fig }) => {
    const [r, ...rest] = numbers(fig.label);
    if (rest.length || !fig.label.includes('中心から')) throw new Error(`半径が読めない: ${fig.label}`);
    return r + r;
  },
  // コンパスの開きも、球の半径も、直径の半分
  ({ ask, nums }) => { if (nums.length !== 1 || !ask.includes('直径')) throw new Error(ask); return nums[0] / 2; },
  // 円でも球でも、中心を通る所がいちばん長い
  ({ ask, fig, opts }) => {
    if (ask.includes('球')) return opts.filter((o) => o.includes('中心を通る')).join();
    const lines = [...fig.label.matchAll(/([アイウ])は([^、]+)/g)].map((m) => [m[1], m[2]]);
    const through = lines.filter(([, how]) => how === '中心を通る');
    if (lines.length !== 3 || through.length !== 1) throw new Error(`1 つに決まらない: ${fig.label}`);
    return through[0][0];
  },
  // 「4 個、1 列に並ぶ。箱の横の長さは 48 cm」。1 個分の横の長さが直径
  ({ fig }) => { const [count, row, wide] = numbers(fig.label); if (row !== 1) throw new Error(fig.label); return wide / count / 2; },
  // となりの中心までは、半径 1 つ分。左の端から最初の中心までと、最後の中心から右の端までも、半径 1 つ分ずつ
  ({ fig, nums }) => {
    const [r, count] = numbers(fig.label);
    if (nums.length !== 1 || nums[0] !== r) throw new Error('半径が、問いと図で合わない');
    return r + r * (count - 1) + r;
  },
] satisfies Solve[];
