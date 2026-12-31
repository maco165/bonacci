import type { Solve } from '../check';
import { fnOf, maths, must, near, only } from './lib/m3c';

type F = (x: number) => number;
const num = (s: string) => Number(s.replace('−', '-'));
/** 「|x − 3|」の 3、「|f(x) + 7|」の −7。何との差か */
const off = (sign?: string, v?: string) => (v ? (sign === '−' ? 1 : -1) * Number(v) : 0);
/** 「0 < |x − a| < δ なら、いつも |f(x) − L| < ε」の a と L と ε。不等号の形も確かめる (端が入るかどうかで、答えの意味が変わる)。ε が文字のままなら NaN */
const promise = (raw: string) => {
  const all = maths(raw);
  const x = all.map((s) => /^0 < \|x(?: ([−+]) ([\d.]+))?\| < δ$/.exec(s)).find(Boolean);
  const y = all.map((s) => /^\|f\(x\)(?: ([−+]) ([\d.]+))?\| < (ε|[\d.]+)$/.exec(s)).find(Boolean);
  if (!x || !y) throw new Error(`条件の形がちがう: ${raw}`);
  return { a: off(x[1], x[2]), goal: off(y[1], y[2]), eps: Number(y[3]) };
};
/** a から左右へ少しずつ離れて、|f(x) − L| が ε 以上になる最初の所までの幅。left と right は、見てよい幅 */
const widest = (f: F, { a, goal, eps }: ReturnType<typeof promise>, left: number, right: number) => Math.min(...[[-1, left], [1, right]].map(([dir, most]) => {
  const out = (d: number) => Math.abs(f(a + dir * d) - goal) >= eps;
  const step = most / 2000;
  let q = step;
  while (!out(q)) { q += step; must(q <= most, `帯から出る所が無い: ${dir > 0 ? '右' : '左'}`); }
  let p = q - step;
  for (let k = 0; k < 40; k++) { const m = (p + q) / 2; if (out(m)) q = m; else p = m; }
  return q;
}));

// 「合う」を調べる見本の関数。a から u だけ離れた所での、f(x) − L の値
const MODELS: F[] = [
  (u) => 3 * u, // L に近づく
  () => 0, // ずっと L
  (u) => (u ? 3 * u : 1), // L に近づくが、f(a) は L ではない
  (u) => (u > 0 ? 1 : 0), // 段差。f(a) は L
  (u) => u + 2, // 別の値に近づく
  (u) => (u ? 1 / u : 0), // いくらでも大きくなる
];
/** 2 次までの式を、3 つの値から係数に直す (1 万回近く計算するので、文の式を毎回読まない) */
const quick = (g: F): F => {
  const [p, q, r] = [g(0), g(1), g(2)];
  const c = (r - 2 * q + p) / 2;
  const h: F = (n) => (c * n + q - p - c) * n + p;
  must([3, 7, 20].every((n) => h(n) === g(n)), '2 次までの式ではない');
  return h;
};
const powers = (most: number) => Array.from({ length: 2 * most + 1 }, (_, k) => 2 ** (k - most));
/** 先に選ぶ数と、あとから選ぶ数。あとから選ぶほうは、相手を見てから選べるので、ずっと細かい数まで使える */
const [FIRST, LATER] = [powers(10), powers(40)];
/** 段差の図で試す δ。1 から、半分ずつ小さくする */
const SMALL = powers(20).filter((d) => d <= 1);
/** 0 < |u| < δ の u を、0 のすぐそばから端のすぐ手前まで取って、全部で差が ε より小さいか */
const fits = (gap: F) => (d: number, e: number) => [2 ** -200, 2 ** -30, 0.01, 0.5, 0.999999].every((t) => Math.abs(gap(d * t)) < e && Math.abs(gap(-d * t)) < e);
type Fit = ReturnType<typeof fits>;
/** 選択肢の文を、書いてあるとおりの順で調べる */
const SAYS: Record<string, (fit: Fit) => boolean> = {
  'どんな ε にも、合う δ がある': (fit) => FIRST.every((e) => LATER.some((d) => fit(d, e))),
  'ある 1 つの δ が、どんな ε にも合う': (fit) => FIRST.some((d) => LATER.every((e) => fit(d, e))),
  '合う δ のある ε が、1 つはある': (fit) => LATER.some((e) => LATER.some((d) => fit(d, e))),
  'どんな δ も、どんな ε にも合う': (fit) => LATER.every((d) => LATER.every((e) => fit(d, e))),
  '合う δ が 1 つも無い ε がある': (fit) => FIRST.some((e) => !LATER.some((d) => fit(d, e))),
  'どんな ε にも、合う δ が無い': (fit) => FIRST.every((e) => !LATER.some((d) => fit(d, e))),
  'ある 1 つの δ が、合わない ε がある': (fit) => FIRST.some((d) => LATER.some((e) => !fit(d, e))),
};
const TRUTH = new Map(Object.entries(SAYS).map(([s, holds]) => [s, MODELS.map((gap) => holds(fits(gap)))]));

export default [
  // x を a から左右へ少しずつ動かして、帯から出る所を探す
  ({ raw }) => {
    const p = promise(raw);
    const f = fnOf(maths(raw)[0]);
    const [, to, limit] = /\$x → (−?\d+)\$ のとき (−?\d+) に近づきます/.exec(raw)!;
    must(num(to) === p.a && num(limit) === p.goal && [1e-9, -1e-9].every((h) => near(f(p.a + h), p.goal)), `極限と、差の中の数が合わない: ${raw}`);
    return widest(f, p, 2, 2);
  },
  // 図の曲線の上を、a から左右へ動かす。説明の文の数とも比べる
  ({ raw, fig }) => {
    const { label } = fig;
    const p = promise(raw);
    const m = /^曲線 y = f\(x\) は右(上|下)がりで、高さは x = ([\d.]+) で ([\d.]+)、x = ([\d.]+) で ([\d.]+)、x = ([\d.]+) で ([\d.]+)。高さ ([\d.]+) から ([\d.]+) までに、横の帯が付いている$/.exec(label);
    if (!m) throw new Error(`読めない説明: ${label}`);
    const [x1, y1, x2, y2, x3, y3, low, high] = m.slice(2).map(Number);
    const at = [[x1, y1], [x2, y2], [x3, y3]];
    must(x2 === p.a && y2 === p.goal && near(low, p.goal - p.eps) && near(high, p.goal + p.eps) && (m[1] === '上' ? y1 === low && y3 === high : y1 === high && y3 === low), `問いと説明が合わない: ${raw} ${label}`);
    const { f, from, to } = fig.curves[0] as { f: F; from: number; to: number };
    const path = Array.from({ length: 201 }, (_, k) => f(from + ((to - from) * k) / 200));
    must(at.every(([x, y]) => near(f(x), y)) && path.every((v, k) => !k || v > path[k - 1] === (m[1] === '上')) && Math.min(...path) > fig.y[0] && Math.max(...path) < fig.y[1], `曲線が、説明と合わない: ${label}`);
    const [band] = fig.fill;
    must(fig.fill.length === 1 && [fig.x[0], (fig.x[0] + fig.x[1]) / 2, fig.x[1]].every((x) => [band.f(x), band.g(x)].sort((v, w) => v - w).every((v, k) => near(v, [low, high][k]))) && band.from === fig.x[0] && band.to === fig.x[1], '帯が、説明と合わない');
    must(fig.points.map((q: { at: number[] }) => q.at.join()).join(' ') === at.map((q) => q.join()).join(' ') && fig.segs.map((s: { a: number[]; b: number[] }) => [s.a, s.b].join()).join(' ') === at.map(([x, y]) => [x, 0, x, y].join()).join(' '), '点かたての点線が、説明と合わない');
    must(fig.xt.map(String).join(' ') === at.map(([x]) => `${x},${x}`).join(' ') && fig.yt.map(String).sort().join(' ') === [low, y2, high].map((y) => `${y},${y}`).sort().join(' '), '目もりが、説明と合わない');
    const d = widest(f, p, p.a - from, to - p.a);
    must(near(d, Math.min(x2 - x1, x3 - x2), 1e-6), `曲線から出した幅 ${d} と、説明の数が合わない: ${label}`);
    return d;
  },
  // 見本の関数の全部で、極限が成り立つかどうかと、文の真偽が同じになるもの
  ({ raw, opts }) => {
    const p = promise(raw);
    const [, to, limit, not] = /\$lim_\{x→(\d+)\} f\(x\) = (\d+)\$ (が成り立たないこと)?と、同じ意味なのは？$/.exec(raw)!;
    must(num(to) === p.a && num(limit) === p.goal && /^正の数 \$δ\$ が、正の数 \$ε\$ に「合う」とは、/.test(raw), raw);
    const holds = MODELS.map((gap) => [1e-12, -1e-12].every((u) => Math.abs(gap(u)) < 1e-9));
    return only(opts.map((s) => {
      const truth = s === `f(${p.a}) が ${p.goal} ではない` ? MODELS.map((gap) => gap(0) !== 0) : TRUTH.get(s);
      if (!truth) throw new Error(`読めない選択肢: ${s}`);
      return truth.every((v, k) => v === (not ? !holds[k] : holds[k]));
    }));
  },
  // n を 1 から 1 つずつ進めて、最後に条件を外れる n。割り切れない小数にならないように、分母をはらって整数で比べる
  ({ raw }) => {
    const all = maths(raw);
    const [, top, bottom] = /^a_n = \{(.+)\|(.+)\}$/.exec(all[0])!;
    const gap = /^\|a_n(?: ([−+]) (\d+))?\| < (0\.0*1)$/.exec(all[2]);
    if (!gap || all[1] !== 'n > N') throw new Error(`条件の形がちがう: ${raw}`);
    const [a, b, goal, parts] = [quick(fnOf(top, 'n')), quick(fnOf(bottom, 'n')), off(gap[1], gap[2]), Math.round(1 / Number(gap[3]))];
    must(raw.includes(`は、${goal} に近づきます。`) && near(a(1e9) / b(1e9), goal), `極限と、差の中の数が合わない: ${raw}`);
    const ok = (n: number) => Math.abs(a(n) - goal * b(n)) * parts < b(n);
    let n = 1;
    while (!ok(n)) n++;
    must(n > 1 && [...Array.from({ length: 200 }, (_, k) => n + k), 2 * n, 3 * n, 10 * n, 1e6].every(ok), `一度入っても、また外れる: ${raw}`);
    return n - 1;
  },
  // 合う δ のある ε と無い ε の間をせばめて、境目を探す。ちょうど境目の ε では、見つからないことも確かめる
  ({ raw, fig }) => {
    const { label } = fig;
    const { a, goal } = promise(raw);
    const m = /^段差のあるグラフ。高さは、x が ([\d.]+) より小さい所で ([\d.]+)、([\d.]+) より大きい所で ([\d.]+)、x = ([\d.]+) では ([\d.]+)。高さ ([\d.]+) に、横の点線がある$/.exec(label);
    if (!m) throw new Error(`読めない説明: ${label}`);
    const [p, low, q, high, r, own, line] = m.slice(1).map(Number);
    must([p, q, r].every((v) => v === a) && line === goal && low !== high && [low, high].includes(own), `問いと説明が合わない: ${raw} ${label}`);
    const f: F = (x) => (x < a ? low : x > a ? high : own);
    const [one, two] = fig.curves as { f: F; from?: number; to?: number }[];
    must(fig.curves.length === 2 && one.to === a && two.from === a && [0.001, 0.5, 0.999].every((h) => near(one.f(a * h), low) && near(two.f(a + (fig.x[1] - a) * h), high)), `グラフが、説明と合わない: ${label}`);
    must(fig.points.length === 2 && (fig.points as { at: number[]; open: boolean }[]).every((s) => s.at[0] === a && s.open === (s.at[1] !== own)) && fig.points.map((s: { at: number[] }) => s.at[1]).sort().join() === [low, high].sort().join(), `白い丸と青い丸が、説明と合わない: ${label}`);
    must(fig.segs[0].a[1] === goal && fig.segs[0].b[1] === goal && fig.xt.map(String).join() === `${a},${a}` && [...new Set([low, high, goal])].sort().map((y) => `${y},${y}`).join(' ') === fig.yt.map(String).sort().join(' '), `点線か目もりが、説明と合わない: ${label}`);
    const found = (e: number) => SMALL.some((d) => [1e-6, 0.01, 0.5, 0.999999].every((t) => Math.abs(f(a + d * t) - goal) < e && Math.abs(f(a - d * t) - goal) < e));
    let [no, yes] = [0.001, 10];
    must(!found(no) && found(yes), label);
    for (let k = 0; k < 50; k++) { const e = (no + yes) / 2; if (found(e)) yes = e; else no = e; }
    const edge = Math.round(yes * 1e6) / 1e6;
    must(!found(edge) && found(edge + 1e-6), `ちょうど ${edge} のときだけ、答えとちがう: ${label}`);
    return edge;
  },
] satisfies Solve[];
