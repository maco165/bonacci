import { numbers, type Solve } from '../check';
import { calc, maths, must, near, theOne } from '../j1-calc';

/** √n を k√m にしたときの k。m は、2 乗の約数をもう持たない */
const front = (n: number) => { for (let k = Math.floor(Math.sqrt(n)); ; k--) if (n % (k * k) === 0) return k; };

export default [
  ({ fig }) => { const [, a, b] = numbers(fig.label); return Math.sqrt(a * a + b * b); },
  // x² = 斜辺² − 残りの辺²
  ({ fig }) => { const [c, , a] = numbers(fig.label); must(c > a, '斜辺がいちばん長いか'); return front(c * c - a * a); },
  // いちばん長い辺の 2 乗が、残りの 2 乗の和になるもの
  ({ opts }) => theOne(opts, (o) => {
    const [a, b, c] = numbers(o).sort((p, q) => p - q);
    must(a + b > c, `三角形になるか: ${o}`);
    return near(a * a + b * b, c * c);
  }),
  // 横の差と縦の差を 2 辺とする、直角三角形の斜辺
  ({ raw, fig }) => {
    const [p, q] = maths(raw).map((s) => /\((.+), (.+)\)/.exec(s)!.slice(1).map((v) => calc(v)));
    must((fig.points as { at: number[] }[]).every((dot, i) => dot.at.join() === [p, q][i].join()), '図の点が、問いと同じか');
    return front((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2);
  },
  // 底面の対角線の 2 乗は 横² + 奥行き²。それと高さで、もう 1 度
  ({ fig }) => { const [a, b, h] = numbers(fig.label); return Math.sqrt(a * a + b * b + h * h); },
] satisfies Solve[];
