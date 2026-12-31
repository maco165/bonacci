import { Plane, type Curve, type P2 } from '../lib/charts';
import { cells, co, col, n, num, plot, rat, term, type Drill } from '../lib/drill';
import { range } from '../lib/svg';

const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
const at = (v: number[]) => `(${v.map(n).join(', ')})`;
/** かけ算の相手と、2 乗する数。負の数は、かっこに入れる */
const by = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
/** 内積を、向きの長さの 2 乗で割る式 */
const share = (p: number[], d: number[]) => `{${p.map((v, i) => `${i ? `+ ${by(v)}` : n(v)} × ${by(d[i])}`).join(' ')}|${d.map((v) => `${by(v)}^2`).join(' + ')}}`;

/** 原点を通る直線の向き d と、直線の外の点 p。いちばん近い点は d の t 倍で、残りの矢印が rest */
type Drop = { d: number[]; p: number[]; t: number; rest: number[] };
/** 成分が low から high までの点を全部調べて、t がきりのよい数になるものを残す */
const drops = (d: number[], [low, high]: P2, step: number): Drop[] => d.reduce<number[][]>((all) => all.flatMap((v) => range(low, high).map((w) => [...v, w])), [[]])
  .map((p) => { const t = dot(p, d) / dot(d, d); return { d, p, t, rest: p.map((v, i) => v - t * d[i]) }; })
  .filter(({ t, rest }) => t && Number.isInteger(t / step) && rest.some(Boolean));
const WAYS: P2[] = [[1, 1], [1, -1], [1, 2], [2, 1], [1, -2], [2, -1]];
const FLAT = WAYS.map((d) => drops(d, [-6, 6], 0.5));
const SPACE = [[1, 1, 1], [1, 0, 1], [0, 1, 1], [1, 2, 2], [2, 1, 2], [1, -1, 1]].map((d) => drops(d, [0, 5], 1));
/** 点を打つ問題。近い点も図に入り、残りの矢印が短すぎないもの */
const SPOTS = WAYS.map((d) => drops(d, [-5, 5], 1).filter(({ t, rest }) => t * t * dot(d, d) <= 25 && dot(rest, rest) >= 5));
/** 距離が、向きの長さの 2 倍より長くなるもの (√ の前の数が 1 にならない) */
const FAR = WAYS.map((d) => drops(d, [-5, 5], 1).filter(({ p, rest }) => Math.abs(p[1]) <= 3 && dot(rest, rest) >= 4 * dot(d, d)));
/** 足して 0 になる、3 つの残り */
const RESTS = range(-4, 4).flatMap((a) => range(-4, 4).map((b) => [a, b, -a - b])).filter((v) => v.some(Boolean) && Math.abs(v[2]) <= 4);
/** x が 0, 1, 2 の 3 点。1 本の直線に並ばず、傾きは 0 でなく、答えが 0.5 きざみになるもの */
const FITS = range(1, 9).flatMap((p) => range(1, 9).flatMap((q) => range(1, 9).map((s) => [p, q, s]))).filter(([p, q, s]) => (p + q + s) % 3 === 0 && p - 2 * q + s && s - p);

/** 点 q で、向き u と v のあいだに付ける直角の印 */
const corner = ([x, y]: number[], u: number[], v: number[]): Curve => {
  const [a, b] = [u, v].map((w) => w.map((c) => (0.4 * c) / Math.hypot(...w)));
  return { p: (s) => [x + a[0] * Math.min(1, 2 - s) + b[0] * Math.min(1, s), y + a[1] * Math.min(1, 2 - s) + b[1] * Math.min(1, s)], t: [0, 2], c: 'ink' };
};

export default [
  // 内積 ÷ 長さの 2 乗で、直線の上をどこまで進むか
  (r) => {
    const { d, p, t } = r.pick(r.pick(r.pick([FLAT, FLAT, SPACE])));
    return num(`${d.length > 2 ? '空間で、' : ''}原点を通り、向きが $${at(d)}$ の直線があります。この直線の上で、点 $${at(p)}$ にいちばん近いのは、$${at(d)}$ を何倍した点？`, t, `いちばん近い点から $${at(p)}$ へ向かう矢印は、直線と直角です。内積を、向きの長さの 2 乗で割って、$${share(p, d)} = ${n(t)}$ 倍です。`, { neg: true, unit: '倍' });
  },
  // いちばん近い点を打つ
  (r) => {
    const { d, p, t, rest } = r.pick(r.pick(SPOTS));
    const [a, b] = d;
    const q = d.map((v) => t * v);
    const dash: Curve = { p: (s) => [q[0] + s * rest[0], q[1] + s * rest[1]], t: [0, 1], c: 'gold' };
    return plot(`直線 $y = ${b % a ? rat(b, a) : co(b / a)}x$ の上の点のうち、点 $${at(p)}$ にいちばん近い点を打ってください。`, { x: [-5, 5], y: [-5, 5], need: 1, on: (x, y) => x === q[0] && y === q[1], show: [{ f: (x) => (x * b) / a }, dash, corner(q, d, rest)] },
      `直線の向きは $${at(d)}$ です。$${share(p, d)} = ${n(t)}$ 倍した $${at(q)}$ が、いちばん近い点です。残りの $${at(rest)}$ は、向きとの内積が 0 で、直線と直角です。`);
  },
  // 3 つのデータを 1 本の矢印と見ると、平均が、いちばん近い (t, t, t)
  (r) => {
    const rest = r.pick(RESTS);
    const t = r.int(5, 9);
    const y = rest.map((v) => t + v);
    return cells(`3 つのデータ ${y.join(', ')} を、空間の矢印 $${at(y)}$ と見ます。いちばん近い $(t, t, t)$ を引いた、残りの矢印は？`, rest.map((v) => [v]), `$(1, 1, 1)$ との内積を、長さの 2 乗で割って、$t = {${y.join(' + ')}|3} = ${t}$ です。データの平均と同じです。残りの $${col(...rest)}$ は、足すと 0 なので、$(1, 1, 1)$ と直角です。`);
  },
  // 図から読んで、点と直線の距離
  (r) => {
    const { d, p, t, rest } = r.pick(r.pick(FAR));
    const size = dot(d, d);
    const k = Math.sqrt(dot(rest, rest) / size);
    return num('図の青い矢印は、原点を通る直線の向きです。点 P から、この直線までの距離は？ 1 目もりは 1 です。', k, `向きは $${at(d)}$ です。$${share(p, d)} = ${n(t)}$ 倍した $${at(d.map((v) => t * v))}$ が、いちばん近い点です。残りは $${at(rest)}$ で、長さは $√{${rest.map((v) => `${by(v)}^2`).join(' + ')}} = ${n(k)}√${size}$ です。`, {
      parts: [['', `$√${size}$`]],
      fig: <Plane x={[-6, 6]} y={[-4, 4]} num={0} curves={[{ f: (x) => (x * d[1]) / d[0], c: 'soft' }]} segs={[{ a: [0, 0], b: d as P2, c: 'blue', arrow: true }]} points={[{ at: p as P2, name: 'P' }]} label={`原点から $${at(d)}$ へ伸びる青い矢印と、その矢印を延ばした直線。点 P は $${at(p)}$`} />,
    });
  },
  // 残りが 2 つの向きと直角になる条件から、回帰直線
  (r) => {
    const [p, q, s] = r.pick(FITS);
    const [one, two] = [p + q + s, q + 2 * s];
    const a = (two - one) / 2;
    const b = one / 3 - a;
    return num(`3 点 $(0, ${p})$, $(1, ${q})$, $(2, ${s})$ に、直線 $y = ax + b$ を合わせます。残りの矢印 $(${p} − b, ${q} − a − b, ${s} − 2a − b)$ が、$(1, 1, 1)$ とも $(0, 1, 2)$ とも直角になる $a$ と $b$ は？`, [a, b], `内積が 0 という式を 2 つ作ります。$(1, 1, 1)$ とは $${one} − 3a − 3b = 0$、$(0, 1, 2)$ とは $${two} − 5a − 3b = 0$ です。2 つ目から 1 つ目を引くと $${n(two - one)}${term(-2, 'a')} = 0$ なので、$a = ${n(a)}$、$b = ${n(b)}$ です。`, { neg: true, parts: [['$a =$'], ['$b =$']] });
  },
] satisfies Drill;
