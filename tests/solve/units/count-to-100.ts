import { numbers, type Solve } from '../check';

export default [
  // 「10 の棒 7 本、1 の粒 8 個」を、まとまりの大きさ × 数で足す
  ({ fig }) => { const [ten, bars, one, dots] = numbers(fig.label); return ten * bars + one * dots; },
  // 言われた側から数えると、赤い丸の前にある数の、次の番号になる
  ({ ask, fig }) => {
    const [all, , left, right] = numbers(fig.label);
    if (left + 1 + right !== all) throw new Error(`丸の数が合わない: ${fig.label}`);
    return (ask.includes('右から') ? right : left) + 1;
  },
  // 左の端から、目もりをいくつ進んだ所か
  ({ fig }) => {
    const ticks = (fig.points[0][0] - fig.from) / fig.step;
    if (!Number.isInteger(ticks)) throw new Error('アが、目もりの上に無い');
    return fig.from + fig.step * ticks;
  },
  ({ nums: [a, b], opts }) => opts.findIndex((o) => Number(o) === a + b),
  ({ nums: [ten, tens, one, ones] }) => ten * tens + one * ones,
] satisfies Solve[];
