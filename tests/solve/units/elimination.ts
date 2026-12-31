import type { Shown } from '../asked';
import type { Solve } from '../check';
import { grids, points } from './lib/arrows';
import { maths, must, near, only, real } from './lib/m3c';

/** ax + by = c の [a, b, c] */
type Row = number[];
/** 「−5y − x = −17」の係数。(1, 0)、(0, 1)、(0, 0) を入れた値から取り出す */
const row = (eq: string): Row => {
  const [left, right, more] = eq.split(' = ');
  must(!!right && more === undefined, `式ではない: ${eq}`);
  const f = (x: number, y: number) => real(left, { x, y }) - real(right, { x, y });
  const c = -f(0, 0);
  return [f(1, 0) + c, f(0, 1) + c, c];
};
/** 行に、文字の値を代入して合うか。右はしが、右辺の数 */
const fits = (r: Row, at: number[]) => near(r.slice(0, -1).reduce((s, v, i) => s + v * at[i], 0), r.at(-1)!);
/** 2 つの行が、同じ式の何倍かか。どの 2 列の比も同じ (割り算はしない) */
const alike = (p: Row, q: Row) => p.every((v, i) => p.every((w, j) => near(v * q[j], w * q[i]))) && [p, q].every((r) => r.some((v) => v !== 0));
const INTS = (n: number) => Array.from({ length: 2 * n + 1 }, (_, k) => k - n);
/** 全部の行に合う整数の組を、−n から n まで総当たりで代入して探す */
const search = (rows: Row[], n: number): number[][] => {
  const out: number[][] = [];
  // 後ろの文字から 1 つずつ決め、残りの係数が全部 0 の行は、そこで合うかを見る (組を全部並べてから見ると遅い)
  const go = (k: number, at: number[]) => {
    if (rows.some((r) => r.slice(0, k).every((v) => v === 0) && !fits(r.slice(k), at))) return;
    if (k) for (let v = -n; v <= n; v++) go(k - 1, [v, ...at]);
    else out.push(at);
  };
  go(rows[0].length - 1, []);
  return out;
};
/** 図の説明の「青い直線 x − 2y = 0 と、赤い直線 y = 1」の 2 つの式。描いた線の上の点が、その式に合うかも見る */
const lines = (fig: Shown): [Row, Row] => {
  const said = /^青い直線 (.+) と、赤い直線 (.+)$/.exec(fig.label);
  must(!!said, `読めない説明: ${fig.label}`);
  const rows = [row(said![1]), row(said![2])] as [Row, Row];
  must(fig.curves.length === 2 && fig.curves.map((c: { c: string }) => c.c).join() === 'blue,red', fig.label);
  rows.forEach((r, i) => {
    const { p, t } = fig.curves[i] as { p: (t: number) => number[]; t: number[] };
    const on = [0, 0.3, 0.5, 0.8, 1].map((k) => p(t[0] + (t[1] - t[0]) * k));
    must(on.every((at) => fits(r, at)) && !near(Math.hypot(on[0][0] - on[4][0], on[0][1] - on[4][1]), 0), `線と説明が合わない: ${fig.label}`);
    // 線が、図の端から端まで届いているか。図の 4 つの角を線の向きに測ると、どれも線の両端の間に入る
    const [dx, dy] = [on[4][0] - on[0][0], on[4][1] - on[0][1]];
    const far = fig.x.flatMap((x: number) => fig.y.map((y: number) => ((x - on[0][0]) * dx + (y - on[0][1]) * dy) / (dx * dx + dy * dy))) as number[];
    must(far.length === 4 && far.every((k) => k >= 0 && k <= 1), `線が、図の途中で切れている: ${fig.label}`);
  });
  return rows;
};

export default [
  // 並べた行列の行を式に戻して、もとの式と、どの点でも同じかを見る
  ({ raw }) => {
    must(/^\$[^$]+\$ と \$[^$]+\$ を、式の順に 1 行ずつ、行列に並べます。列は左から、\$x\$ の係数、\$y\$ の係数、右辺の数です。どんな行列？$/.test(raw), raw);
    const eqs = maths(raw).slice(0, 2);
    const rows = eqs.map(row);
    eqs.forEach((eq, i) => { const [left, right] = eq.split(' = '); must([[2, 3], [-1.5, 4], [7, -0.25]].every(([x, y]) => near(real(left, { x, y }) - real(right), rows[i][0] * x + rows[i][1] * y - rows[i][2])), eq); });
    const all = search(rows, 12);
    must(all.length === 1 && !near(rows[0][0] * rows[1][1], rows[0][1] * rows[1][0]), `${raw} 解が 1 つに決まらない`);
    return rows.flat();
  },
  // 引く倍率を細かく動かして、左の数が 0 になる所を探す。もとの連立方程式の解が、新しい行にも合うかを代入で見る
  ({ raw }) => {
    must(/^\$\[[^\]]+\]\$ の 2 行目から、1 行目の何倍かを引いて、左下の数を 0 にします。新しい 2 行目は？$/.test(raw), raw);
    const [[one, two]] = grids(raw);
    must(one[0] !== 0 && two[0] !== 0, `${raw} 引く倍率が決まらない`);
    const made = INTS(240).map((k) => two.map((v, i) => v - (k / 12) * one[i])).filter((r) => near(r[0], 0));
    must(made.length === 1, `${raw} 左下が 0 になる倍率が ${made.length} つある`);
    const all = search([one, two], 20);
    must(all.length === 1 && fits(made[0], all[0]) && search([one, made[0]], 20).join() === all.join(), `${raw} 解が変わる: ${JSON.stringify(all)}`);
    return made[0].map((v) => v + 0);
  },
  // 3 つの文字に整数を総当たりで代入して、3 行全部に合う組を探す
  ({ raw }) => {
    must(/^連立方程式の行列を掃き出すと、\$\[[^\]]+\]\$ になりました。左から \$x\$、\$y\$、\$z\$ の係数と、右辺の数です。\$x\$、\$y\$、\$z\$ は？$/.test(raw), raw);
    const [rows] = grids(raw);
    must(rows.length === 3 && rows.every((r, i) => r.length === 4 && r[i] !== 0 && r.slice(0, i).every((v) => v === 0)), `${raw} 階段の形か`);
    const all = search(rows, 8);
    must(all.length === 1, `${raw} 合う整数の組が ${all.length} つある`);
    return all[0];
  },
  // 新しい赤の式は、赤の式 − 倍率 × 青の式。それと比が同じ直線を選ぶ
  ({ raw, figs }) => {
    const [, blue, red, at, times] = /^\$([^$]+)\$ \(青\) と \$([^$]+)\$ \(赤\) の直線は、点 \$(\([^)]+\))\$ で交わります。赤の式から、青の式の (\d+) 倍を引くと、2 本の直線はどうなる？ 1 目もりは 1 です。$/.exec(raw)!;
    const [b, r, [cross]] = [row(blue), row(red), points(at)];
    must(fits(b, cross) && fits(r, cross) && !near(b[0] * r[1], b[1] * r[0]), `${raw} 交わる点か`);
    const next = r.map((v, i) => v - Number(times) * b[i]);
    must(next.slice(0, 2).some((v) => !near(v, 0)) && fits(next, cross), `${raw} 新しい式も、同じ点を通るか`);
    must(figs.length === 4, raw);
    return only(figs.map((g) => {
      must(cross[0] > g.x[0] && cross[0] < g.x[1] && cross[1] > g.y[0] && cross[1] < g.y[1], `${raw} 交わる点が、図の外にある`);
      const [p, q] = lines(g);
      return alike(p, b) && alike(q, next);
    }));
  },
  // 合う組を数える。x は 1 行目から決まるので、y を 1 つずつ入れる。2 つの式の比でも判断する
  ({ raw, opts }) => {
    must(/^文字が \$x\$ と \$y\$ の連立方程式で、行列を掃き出すと、\$\[[^\]]+\]\$ になりました。解はいくつある？$/.test(raw), raw);
    const [[one, two]] = grids(raw);
    must(one.length === 3 && one[0] === 1, raw);
    const count = INTS(300).map((k) => k / 10).filter((y) => fits(two, [one[2] - one[1] * y, y])).length;
    // x と y の係数の比がちがえば 1 点で交わる。同じなら、右辺まで同じ比かで決まる (0 = 0 の行は、どの点にも合う)
    const cross = !near(one[0] * two[1], one[1] * two[0]);
    const flat = two.slice(0, 2).every((v) => near(v, 0));
    must(cross || flat, `${raw} 掃き出しが終わっていない`);
    const said = cross ? '1 つに決まる' : near(two[2], 0) ? 'いくつもある' : '1 つも無い';
    must(said === (count === 0 ? '1 つも無い' : count === 1 ? '1 つに決まる' : 'いくつもある'), `${raw} 代入で数えると ${count} つ`);
    must([...opts].sort().join() === ['1 つに決まる', '1 つも無い', 'いくつもある'].sort().join(), opts.join());
    return said;
  },
] satisfies Solve[];
