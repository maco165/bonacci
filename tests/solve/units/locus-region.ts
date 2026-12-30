import type { Solve } from '../check';
import { calc, maths, must, near, only, rule } from './lib/calc';

const n = (s: string) => Number(s.replace('−', '-'));
const spots = (s: string) => [...s.matchAll(/\((−?[\d.]+), (−?[\d.]+)\)/g)].map((m) => [n(m[1]), n(m[2])]);
/** 不等式「y > x − 1」が、点 (x, y) で成り立つか */
const holds = (s: string) => {
  const [, a, sign, b] = /^(.+) ([<>≤≥]) (.+)$/.exec(s)!;
  return (x: number, y: number) => { const d = calc(a, { x, y }) - calc(b, { x, y }); return sign === '<' ? d < -1e-9 : sign === '>' ? d > 1e-9 : sign === '≤' ? d < 1e-9 : d > -1e-9; };
};
/** 境目に乗らない点 */
const TRY = [-3.3, -1.7, -0.6, 0.45, 1.4, 2.6, 3.4].flatMap((x) => [-3.45, -2.15, -0.35, 0.75, 1.85, 3.15].map((y) => [x, y]));

export default [
  // 中点を通り、AB に垂直な直線
  ({ ask, fig }) => {
    const [a, b] = spots(ask);
    must(JSON.stringify(spots(fig.label)) === JSON.stringify([a, b]), fig.label);
    const m = -(b[0] - a[0]) / (b[1] - a[1]);
    const c = (a[1] + b[1]) / 2 - (m * (a[0] + b[0])) / 2;
    must([-2, 5].every((x) => near(Math.hypot(x - a[0], m * x + c - a[1]), Math.hypot(x - b[0], m * x + c - b[1]))), ask);
    return [m, c];
  },
  // 不等号の向きで上下、等号の有無で実線か点線か。塗った所と線も、式と比べる
  ({ raw, figs }) => {
    const s = maths(raw)[0];
    const [line, ok] = [rule(s.replace(/ [<>≤≥] /, ' = ')), holds(s)];
    const want = `直線の${/[>≥]/.test(s) ? '上' : '下'}がわに色があり、線は${/[≤≥]/.test(s) ? '実線' : '点線'}`;
    figs.forEach((f) => must([-1, 0, 2].every((x) => near(f.curves[0].f(x), line(x))) && f.curves[0].dash === f.label.includes('点線'), f.label));
    const said = only(figs.map((f) => f.label === want));
    must(said === only(figs.map((f) => TRY.every(([x, y]) => f.region(x, y) === ok(x, y)) && f.curves[0].dash === /[<>]/.test(s))), '説明と図がちがう');
    return said;
  },
  // 塗った所のどの点でも、両方の不等式が成り立つ組。説明の言葉からも選べる
  ({ fig, rawOpts }) => {
    const seen = only(rawOpts.map((o) => { const both = maths(o).map(holds); return TRY.every(([x, y]) => fig.region(x, y) === both.every((h) => h(x, y))); }));
    const [, circle, line, side, where] = /^円 (.+) と直線 (.+) で分けた平面。円の(外|中)で、直線の(上|下)に色がある$/.exec(fig.label)!;
    const said = rawOpts.indexOf(`$${circle.replaceAll('²', '^2').replace('=', side === '外' ? '>' : '<')}$, $${line.replace('=', where === '上' ? '>' : '<')}$`);
    must(seen === said, `説明と図がちがう: ${fig.label}`);
    return said;
  },
  // P(X, Y) のとき M((a + X)/2, Y/2)。M は中心 (a/2, 0)、半径が半分の円の上
  ({ raw, ask }) => {
    const [[a]] = spots(ask);
    const r = Math.sqrt(calc(maths(raw)[1].split(' = ')[1]));
    must([0, 1, 2.5, 4].every((t) => near(Math.hypot((a + r * Math.cos(t)) / 2 - a / 2, (r * Math.sin(t)) / 2), r / 2)), ask);
    return [a / 2, r / 2];
  },
  // 4 つの角で値を比べる。領域の中を細かく調べても、それより大きくならない
  ({ raw, fig }) => {
    const m = maths(raw);
    const [rules, aim] = [m.slice(0, 4).map(holds), (x: number, y: number) => calc(m[4], { x, y })];
    const corners = spots(fig.label);
    must(corners.length === 4 && corners.every(([x, y]) => rules.every((h) => h(x, y))) && JSON.stringify(corners) === JSON.stringify(fig.polys[0].at), fig.label);
    const best = Math.max(...corners.map(([x, y]) => aim(x, y)));
    for (let x = 0; x <= 8; x += 0.25) for (let y = 0; y <= 8; y += 0.25) if (rules.every((h) => h(x, y))) must(aim(x, y) <= best + 1e-9, `(${x}, ${y}) のほうが大きい`);
    return best;
  },
] satisfies Solve[];
