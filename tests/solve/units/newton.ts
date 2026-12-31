// ニュートン法。「f ÷ f′ を引く」という公式も、微分の公式も使わない。傾きは前後の値の差から出し、接線の上に 2 点を取って、x 軸をまたぐ所をはさんでさがす。
// ずれは、曲線が x 軸を切る所を別に (二分法で) 出して、それと比べて測る
import type { Shown } from '../asked';
import type { Solve } from '../check';
import { crossings, fnOf, must, near, numbers, only, slope } from './lib/m3c';

type F = (x: number) => number;
/** 2 点を通る直線 */
const through = ([a, b]: number[], [c, d]: number[]): F => (x) => b + ((d - b) * (x - a)) / (c - a);
/** 曲線 f の、x の所での接線。曲線の上の点と、傾きの分だけ進んだ点を通る */
const tangent = (f: F, x: number) => through([x, f(x)], [x + 1, f(x) + slope(f, x)]);
/** x 軸を切る所。端をはんぱな数にして、切る所がちょうど刻みの上に来ないようにする */
const cuts = (f: F, parts: number) => crossings(f, -20.37, 21.13, parts);
/** 1 回進めた値。接線が x 軸を切る所 */
const step = (f: F, x: number) => { const all = cuts(tangent(f, x), 7); must(all.length === 1, `x = ${x} での接線が、x 軸を切る所が ${all.length} つある`); return all[0]; };
/** x にいちばん近い、本当の解 */
const root = (f: F, x: number) => { const all = cuts(f, 199); must(all.length > 0, '曲線が x 軸を切らない'); return all.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); };
/** 1 回進めた値が、始めの値より解に近く、続けると本当に解に着くか */
const closer = (f: F, x: number) => {
  const [goal, first] = [root(f, x), step(f, x)];
  let v = first;
  for (let k = 0; k < 12; k++) v = step(f, v);
  must(Math.abs(first - goal) < Math.abs(x - goal) && near(v, goal, 1e-9), `${x} から始めると、解 ${goal} に近づかない (1 回目 ${first}、13 回目 ${v})`);
  return first;
};
/** 前後で傾きの符号が変わる向き。山なら 1、谷なら −1、どちらでもなければ 0 */
const turn = (f: F, x: number) => (Math.abs(slope(f, x)) > 1e-6 ? 0 : (Math.sign(slope(f, x - 0.2)) - Math.sign(slope(f, x + 0.2))) / 2);
const flat = (v: number) => Math.abs(v) < 1e-6;

export default [
  // 接線から出した値を、「x と a ÷ x の、ちょうど真ん中」とも比べる
  ({ raw }) => {
    const [, a, from, src, at] = /^\$√(?:\{(\d+)\}|\d)\$ を、(\d+) から始めて求めます。\$f\(x\) = (.+?)\$ の \$x = (\d+)\$ での接線が、x 軸を切る所を次の値にします。次の値は？$/.exec(raw)!;
    const [inside, x] = [Number(a ?? /√(\d)/.exec(raw)![1]), Number(from)];
    const f = fnOf(src);
    must(from === at && [-3, 0, 1.5, 7].every((v) => near(f(v), v * v - inside)), `√ の中の数か始めの値が、式とちがう: ${raw}`);
    const got = closer(f, x);
    must(near(got, (x + inside / x) / 2, 1e-9), `2 つの出し方で、答えがちがう: ${raw}`);
    return got;
  },
  // 説明の点と傾きだけで解き、図の 2 本の線と、交わる所がどれも合うかを見る
  ({ raw, fig }) => {
    const [, at, from] = /^青い曲線は \$y = f\(x\)\$、赤い直線は \$x = (−?\d+)\$ での接線です。(−?\d+) から、ニュートン法で 1 回進めます。次の値は？$/.exec(raw)!;
    const [, p, q, m, cut] = /^青い曲線と、その上の点 \((−?\d+), (−?\d+)\) での赤い接線。接線の傾きは (−?\d+)。青い曲線が x 軸を切るのは、x が約 (−?[\d.]+) の所$/.exec(fig.label)!.map((v) => Number(v.replace('−', '-')));
    must(at === from && numbers(at)[0] === p, `問いと図の、始めの値がちがう: ${raw} ${fig.label}`);
    const [zero] = cuts(through([p, q], [p + 1, q + m]), 7);
    const [blue, red, ...more] = fig.curves as { f: F; c: string }[];
    must(!more.length && blue.c === 'blue' && red.c === 'red' && near(blue.f(p), q) && near(slope(blue.f, p), m, 1e-6), `青い曲線が、点 (${p}, ${q}) を傾き ${m} で通らない`);
    must([fig.x[0], 0.3, 2.9, fig.x[1]].every((x) => near(red.f(x), q + m * (x - p))), `赤い直線が、接線ではない: ${fig.label}`);
    must(Number.isInteger(Math.round(zero * 1e9) / 1e9) && zero > fig.x[0] && zero < fig.x[1] && fig.y[0] < 0 && fig.y[1] > 0, `接線が x 軸を切る所が、図の目もりで読めない: ${zero}`);
    // 曲線が x 軸を切る所は、図の中に 1 つだけで、説明の「約」の数と合い、次の値のほうが近い
    const seen = crossings(blue.f, fig.x[0], fig.x[1], 397);
    must(seen.length === 1 && Math.abs(seen[0] - cut) <= 0.05 + 1e-9 && Math.abs(zero - seen[0]) < Math.abs(p - seen[0]), `曲線が x 軸を切る所が、説明とちがう: ${seen} ${fig.label}`);
    must(fig.points.length === 1 && fig.points[0].at.join() === [p, q].join() && fig.segs.length === 1 && fig.segs[0].dash && fig.segs[0].a.join() === `${p},0` && fig.segs[0].b.join() === [p, q].join(), `点か点線の場所がちがう: ${fig.label}`);
    return zero;
  },
  ({ raw }) => {
    const [, src, again, from] = /^\$f\(x\) = (.+?)\$ とします。\$(f\(x\) = 0)\$ の解に近づくように、(\d) からニュートン法で 1 回進めます。次の値は？$/.exec(raw)!;
    must(again === 'f(x) = 0', raw);
    return closer(fnOf(src), Number(from));
  },
  // ずれは、√ より大きいほうと小さいほうの両方から、本当に 1 回進めて測る。けたの数は、1 回ごとに 2 倍していく
  ({ raw, opts }) => {
    const count = /^ニュートン法で \$√2\$ に近づけていて、いま (\d) けた合っています。合うけたの数が 1 回ごとに 2 倍になるとすると、あと (\d) 回で何けた合う？$/.exec(raw);
    if (count) { let got = Number(count[1]); for (let k = 0; k < Number(count[2]); k++) got += got; return got; }
    const [, src, gap] = /^ニュートン法で \$√\{?(\d+)\}?\$ に近づけています。いまの値のずれは ([\d.]+) です。次の値のずれは、約いくつ？$/.exec(raw)!;
    const f: F = (x) => x * x - Number(src);
    const goal = root(f, Number(src));
    const picks = [1, -1].map((side) => {
      const left = Math.abs(step(f, goal + side * Number(gap)) - goal);
      const far = opts.map((v) => Math.abs(Math.log(Number(v) / left)));
      const best = far.indexOf(Math.min(...far));
      must(far[best] < Math.log(1.05) && far.every((d, k) => k === best || d > Math.log(3)), `ずれ ${left} に近い選択肢が、1 つに決まらない: ${raw} ${opts}`);
      return best;
    });
    must(picks[0] === picks[1], `上から近づくときと下から近づくときで、答えが変わる: ${raw}`);
    return picks[0];
  },
  // 接線が水平になる点をさがす。ほかの 3 つは、傾きがはっきりあり、x 軸の上の点でもない
  ({ raw, figs }) => {
    must(raw === '曲線が x 軸を切る所を、ニュートン法でさがします。赤い点の所から始めると、次の値が決まらないのはどれ？', raw);
    return only(figs.map((g: Shown) => {
      const [, top, low, x, y] = /^曲線は、x = (−?\d) で山のてっぺん、x = (−?\d) で谷の底。赤い点は、曲線の上の \((−?\d), (−?[\d.]+)\)$/.exec(g.label)!.map((v) => Number(v.replace('−', '-')));
      const { f }: { f: F } = g.curves[0];
      must(g.curves.length === 1 && [-3.3, -1.7, 0.4, 2.6].every((v) => near(f(v), figs[0].curves[0].f(v))), '4 つの図の曲線が、同じではない');
      must(turn(f, top) === 1 && turn(f, low) === -1 && near(f(x), y) && g.points.length === 1 && g.points[0].at.join() === `${x},${y}`, `図と説明が合わない: ${g.label}`);
      must([top, low].every((v) => Math.abs(f(v)) < g.y[1]) && crossings(f, g.x[0], g.x[1], 397).length > 0, `山か谷か、x 軸を切る所が、図の外に出ている: ${g.label}`);
      const m = slope(f, x);
      must(!flat(y) && (flat(m) || Math.abs(m) > 0.5), `傾きが 0 かどうか、見分けにくい: ${g.label} ${m}`);
      return flat(m);
    }));
  },
] satisfies Solve[];
