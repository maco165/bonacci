import type { Shown } from '../asked';
import { numbers, type Solve } from '../check';
import { alike, fnOf, maths, must, near, only, real, slope } from './lib/m3c';

/** 選択肢のうち、どの x でも接線の傾きと同じになるもの */
const derivative: Solve = ({ raw, rawOpts }) => { const f = fnOf(maths(raw)[0]); return only(rawOpts.map((o) => alike(fnOf(maths(o)[0]), (x) => slope(f, x)))); };

/** 線の端 (x = a) の高さと傾き。その線がある側の 3 点だけから求める。side は、左の線なら −1、右の線なら 1 */
const end = (f: (x: number) => number, a: number, side: number, h = 1e-3) => {
  const [p, q, r] = [1, 2, 3].map((k) => f(a + side * k * h));
  return { high: 3 * p - 3 * q + r, tilt: (side * (8 * q - 5 * p - 3 * r)) / (2 * h) };
};
/** 図を見て、同じと言えるか。どちらとも言えない差なら、問題のほうがおかしい */
const same = (p: number, q: number, what: string) => { const gap = Math.abs(p - q); must(gap < 1e-4 || gap > 0.5, `${what}の差が ${gap} で、図から決められない`); return gap < 1e-4; };
/** グラフが x = a で連続か、微分できるか。f(a) は塗った丸の高さで、丸が無ければ、左右の線が出会う高さ */
const inspect = (g: Shown, a: number) => {
  const [left, right] = g.curves;
  must(g.curves.length === 2 && left.from === undefined && left.to === a && right.from === a && right.to === undefined && g.xt.join() === `${a},${a}`, `x = ${a} で分けた 2 本の線ではない: ${g.label}`);
  const [L, R] = [end(left.f, a, -1), end(right.f, a, 1)];
  must(near(left.f(a), L.high, 1e-4) && near(right.f(a), R.high, 1e-4), `描いた線の端が、近づく先とちがう: ${g.label}`);
  const meet = same(L.high, R.high, '左右の線の端の高さ');
  const dots: { at: [number, number]; open?: boolean }[] = g.points;
  const [full, empty] = [dots.filter((p) => !p.open), dots.filter((p) => p.open)];
  must(dots.length ? full.length === 1 && dots.every((p) => p.at[0] === a) : meet, `x = ${a} での高さが決まらない: ${g.label}`);
  const value = dots.length ? full[0].at[1] : L.high;
  must([value, L.high, R.high].every((v) => v > g.y[0] && v < g.y[1]), `線の端か丸が、図からはみ出す: ${g.label}`);
  // 空いた丸は、f(a) とちがう高さで終わる線の端の、全部にあり、ほかには無い
  const hit = [L, R].map(({ high }) => same(high, value, '線の端と丸の高さ'));
  const open = (high: number) => empty.some((p) => near(p.at[1], high, 1e-4));
  must(open(L.high) !== hit[0] && open(R.high) !== hit[1] && empty.every((p) => [L, R].some(({ high }) => near(p.at[1], high, 1e-4))), `空いた丸の場所がおかしい: ${g.label}`);
  const joined = hit[0] && hit[1];
  const smooth = joined && same(L.tilt, R.tilt, '左右の傾き');
  const [p, q] = hit.map((on) => (on ? '塗った丸' : '空いた丸'));
  const said = smooth ? `x = ${a} の前後が、なめらかにつながったグラフ`
    : joined ? `x = ${a} で折れて、左と右がつながったグラフ`
    : meet ? `線は x = ${a} の所だけ空いた丸で、塗った丸が別の高さにあるグラフ`
    : `x = ${a} で高さが飛ぶグラフ。左の線の端は${p}、右の線の端は${q}`;
  must(g.label === said, `図と説明が合わない。説明: ${g.label}、図: ${said}`);
  return { joined, smooth };
};

export default [
  derivative,
  derivative,
  ({ raw }) => { const [f, at] = maths(raw); return slope(fnOf(f), real(/^f′\((.+)\)$/.exec(at)![1])); },
  // 図から選ぶ問いは、4 つのグラフを 1 つずつ調べる。もう 1 つの問いは、その高さになる点で傾きを求める
  ({ raw, fig, figs }) => {
    if (figs.length) {
      const [, at, want] = /^\$x = (\d+)\$ で(微分できる|連続でない|連続なのに、微分できない)関数のグラフは？ ● はその点をふくみ、○ はふくみません。$/.exec(raw)!;
      const a = Number(at);
      must(new Set(figs.map((g) => JSON.stringify([[-1, -0.5, 0.5, 1].map((d) => g.curves[d < 0 ? 0 : 1].f(a + d).toFixed(3)), g.points]))).size === figs.length, `同じ図が 2 つある: ${raw}`);
      return only(figs.map((g) => inspect(g, a)).map(({ joined, smooth }) => (want === '微分できる' ? smooth : want === '連続でない' ? !joined : joined && !smooth)));
    }
    const f = fnOf(maths(raw)[0]);
    const high = numbers(fig.label).at(-1)!;
    must(raw.includes(`高さが ${high} の点 P`), `図と問いの高さがちがう: ${raw} ${fig.label}`);
    const [x, y] = fig.points[0].at;
    must(near(y, high) && near(f(x), high) && [-1, 0.5].every((v) => near(fig.curves[0].f(v), f(v))), `図が、式のグラフではない: ${raw}`);
    return slope(f, x);
  },
  // f′(x) は a の 1 次式になる。a = 0 と a = 1 のときの値から、合う a を出す
  ({ raw }) => {
    const [f, want] = maths(raw);
    const [, at, v] = /^f′\((.+)\) = (.+)$/.exec(want)!;
    const [x, goal] = [real(at), real(v)];
    const of = (a: number) => slope((u) => real(f.split(' = ')[1], { x: u, a }), x);
    return (goal - of(0)) / (of(1) - of(0));
  },
] satisfies Solve[];
