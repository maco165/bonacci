import type { Asked, Solve } from '../check';

const num = (s: string) => Number(s.replace('−', '-'));
/** 「−2(x − 1)² + 3」「x² + 6x + 15」を、x の関数にする */
const rule = (s: string): ((x: number) => number) => {
  const js = s.replaceAll('−', '-').replace(/(\(x [+-] \d+\)|x)²/g, 'sq($1)').replace(/(\d)(?=x|sq)/g, '$1*');
  if (!/^[-+*\dxsq() ]+$/.test(js)) throw new Error(`読めない式: ${s}`);
  const f = Function('x', 'sq', `return ${js}`);
  return (x) => f(x, (v: number) => v * v);
};
/** 式を y = ax² + bx + c に直して、軸の x を求める */
const vertex = (f: (x: number) => number) => {
  const [a, b] = [(f(1) + f(-1)) / 2 - f(0), (f(1) - f(-1)) / 2];
  const x = -b / (2 * a);
  return { a, x: x || 0, y: f(x) };
};
/** 図の説明と、その図の曲線が、式 f のグラフと同じか */
const fits = (fig: Asked['fig'], f: (x: number) => number) => {
  const [p, q] = /\((−?\d+), (−?\d+)\)/.exec(fig.label)!.slice(1).map(num);
  const step = /頂点から横へ 1 進むと、(上|下)へ (\d+) 動く/.exec(fig.label)!;
  const move = (step[1] === '上' ? 1 : -1) * Number(step[2]);
  if (fig.label.includes('上に開いた') !== move > 0) throw new Error(`開く向きが合わない: ${fig.label}`);
  const drawn = fig.curves[0].f as (x: number) => number;
  if (![p - 1, p, p + 1, p + 2].every((x) => Math.abs(drawn(x) - (q + move * (x - p) ** 2)) < 1e-9)) throw new Error(`曲線と説明が合わない: ${fig.label}`);
  return [p - 2, p - 1, p, p + 1, p + 2].every((x) => f(x) === q + move * (x - p) ** 2);
};
const only = (list: boolean[]) => { if (list.filter(Boolean).length !== 1) throw new Error(`合う選択肢が ${list.filter(Boolean).length} つ`); return list.indexOf(true); };
/** 問いの文の「y = … 」の式 */
const asked = (ask: string) => rule(/y = (.+?)(?= のグラフ| \(−?\d+ ≤| の最)/.exec(ask)![1]);

export default [
  ({ ask, figs }) => { const f = asked(ask); return only(figs.map((g) => fits(g, f))); },
  ({ fig, opts }) => only(opts.map((o) => fits(fig, rule(o.replace('y = ', ''))))),
  // 頂点なら [x, y]、最大値か最小値なら [値, x]
  ({ ask }) => {
    const { a, x, y } = vertex(asked(ask));
    if (ask.includes('頂点')) return [x, y];
    if (ask.includes('最小値') !== a > 0) throw new Error(`その値は無い: ${ask}`);
    return [y, x];
  },
  ({ ask }) => {
    const f = asked(ask);
    const { x } = vertex(f);
    const points = [x - 1, x, x + 1].map((v): [number, number] => [v, f(v)]);
    if (points.flat().some((v) => Math.abs(v) > 5)) throw new Error(`点が図の外に出る: ${ask}`);
    return points;
  },
  // 範囲の中を 1/8 ずつ調べて、いちばん大きい値と小さい値
  ({ ask, fig }) => {
    const f = asked(ask);
    if (!fits(fig, f)) throw new Error(`図と式が合わない: ${ask}`);
    const [from, to] = /\((−?\d+) ≤ x ≤ (−?\d+)\)/.exec(ask)!.slice(1).map(num);
    const all = Array.from({ length: (to - from) * 8 + 1 }, (_, i) => f(from + i / 8));
    return [Math.max(...all), Math.min(...all)];
  },
] satisfies Solve[];
