import { numbers, type Solve } from '../check';

/** 「七角形」の角の数。十二角形まで */
const corners = (name: string) => { const [, ten, one] = /(十?)([一二三四五六七八九]?)角形/.exec(name)!; const n = (ten ? 10 : 0) + (one ? '一二三四五六七八九'.indexOf(one) + 1 : 0); if (n < 3) throw new Error(name); return n; };
/** 1 つの頂点から引いた対角線で、n − 2 個の三角形に分かれる */
const total = (n: number) => { let sum = 180; for (let k = 4; k <= n; k++) sum += 180; return sum; };
const rest = (all: number, known: number[], label: string) => { const v = all - known.reduce((s, d) => s + d, 0); if (v <= 0) throw new Error(`残りの角が無い: ${label}`); return v; };

export default [
  ({ fig }) => { const [, a, b] = numbers(fig.label); return rest(total(3), [a, b], fig.label); },
  // 等しい辺は、左と右。だから、下の 2 つの角が等しい
  ({ fig }) => {
    if (!fig.label.startsWith('二等辺三角形。左の辺と右の辺の長さが等しい。')) throw new Error(fig.label);
    const [known] = numbers(fig.label);
    if (/左下の角が \d+ 度、上の角が □/.test(fig.label)) return rest(180, [known, known], fig.label);
    if (/上の角が \d+ 度、左下の角が □/.test(fig.label)) return rest(180, [known], fig.label) / 2;
    throw new Error(fig.label);
  },
  ({ fig }) => { const [, ...known] = numbers(fig.label); if (known.length !== 3) throw new Error(fig.label); return rest(total(4), known, fig.label); },
  ({ ask, nums, fig }) => {
    if (!ask.includes('何角形')) { if (corners(fig.label) !== corners(ask)) throw new Error(`問いと図がちがう: ${ask}`); return total(corners(ask)); }
    let n = 3;
    while (total(n) < nums[0]) n++;
    if (total(n) !== nums[0]) throw new Error(`そうなる多角形が無い: ${ask}`);
    return n;
  },
  // 三角形の残りの角を出し、一直線の 180 度から引く
  ({ fig }) => { const [a, b] = numbers(fig.label); return 180 - rest(180, [a, b], fig.label); },
] satisfies Solve[];
