import { numbers, type Solve } from '../check';
import { calc, maths, must, near, sides } from '../j1-calc';

/** 一次方程式の解。左 − 右 は x の一次式なので、x が 1 増えるときの変わり方から、0 になる x が分かる */
const root = (s: string) => {
  const [l, , r] = sides(s);
  const f = (x: number) => calc(l, { x }) - calc(r, { x });
  const slope = f(1) - f(0);
  must(!near(slope, 0) && near(f(3) - f(2), slope), '解が 1 つの、一次方程式か');
  const x = Math.round((-f(0) / slope) * 1e6) / 1e6;
  must(near(f(x), 0), '解を入れると、左右が等しいか');
  return x;
};

export default [
  ({ fig }) => {
    const [count, extra, right] = numbers(fig.label);
    const grams = (side: { g?: number }[][]) => side.flat().filter((it) => it.g !== undefined).reduce((sum, it) => sum + it.g!, 0);
    must(fig.left.flat().filter((it: { g?: number }) => it.g === undefined).length === count && grams(fig.left) === extra && grams(fig.right) === right, '図の皿の上が、説明と同じか');
    return (right - extra) / count;
  },
  ({ raw }) => root(maths(raw)[0]),
  ({ raw }) => root(maths(raw)[0]),
  // たて : 横 が同じ。a : b = x : c
  ({ fig }) => { const [a, b, c] = numbers(fig.label); return (a / b) * c; },
  // 人数を n とすると、数えている物の数は、配り方を変えても同じ
  ({ nums: [, few, left, many, short] }) => {
    const n = (left + short) / (many - few);
    must(Number.isInteger(n) && n > 1 && few * n + left === many * n - short, '人数が、2 以上の整数か');
    return n;
  },
] satisfies Solve[];
