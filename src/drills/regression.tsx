import { Plane, type Curve, type P2 } from '../lib/charts';
import { expr, n, num, pick, plot, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { tidy } from '../lib/svg';

const sum = (vs: number[]) => vs.reduce((s, v) => s + v, 0);
const squares = (ds: number[]) => ds.map((d) => d * d).join(' + ');
const at = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
/** 平均からの x の差と、直線からのずれ。ずれの和も、ずれ × x の差の和も 0 なので、決めた傾きがそのまま回帰直線になる */
const SETS: [dx: number[], off: number[]][] = [
  [[-1, 0, 1], [-1, 2, -1]], [[-2, 0, 2], [-1, 2, -1]], [[-3, -1, 1, 3], [1, -1, -1, 1]], [[-2, -1, 1, 2], [1, -1, -1, 1]], [[-1, -1, 1, 1], [1, -1, 1, -1]], [[-2, -2, 2, 2], [1, -1, 1, -1]],
];
/** もとの 2 乗の和と、決定係数。残りの和も整数になる組 */
const PARTS = [20, 40, 50, 60, 80, 120, 200].flatMap((all) => [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 0.95].map((q) => [all, q, tidy(all * (1 - q))])).filter(([, , rest]) => Number.isInteger(rest));

export default [
  // 図から、たてのずれを読む
  (r) => {
    for (;;) {
      const [a, b] = r.pick([[1, 1], [1, 2], [1, 3], [2, -1], [2, 0], [2, 1], [-1, 7], [-1, 8], [-1, 9], [-2, 10], [-2, 11]]);
      const f = (x: number) => a * x + b;
      const xs = [1, 2, 3, 4, 5].filter((x) => f(x) >= 1 && f(x) <= 9);
      const offs = xs.map(() => r.int(-1, 1));
      const k = r.int(0, xs.length - 1);
      offs[k] = r.signed(3);
      const ps = xs.map((x, i): P2 => [x, f(x) + offs[i]]);
      if (ps.some(([, y]) => y < 1 || y > 9)) continue;
      const [x, y] = ps[k];
      const d = offs[k];
      return num(`図の直線は $y = ${expr([a, b])}$ です。点 A の、直線からのたてのずれは？ 「点の $y$ − 直線の $y$」で答えます。`, d, `$x = ${x}$ のとき、直線の $y$ は ${f(x)} です。点 A の $y$ は ${y} なので、ずれは $${y} − ${f(x)} = ${n(d)}$ です。直線より${d > 0 ? '上にあるので、正' : '下にあるので、負'}の数になります。`, {
        neg: true,
        fig: <Plane x={[0, 6]} y={[0, 10]} h={190} num={2} curves={[{ f, c: 'blue' }]} segs={[{ a: [x, y], b: [x, f(x)], c: 'red', dash: true }]} points={ps.map((p, i) => (i === k ? { at: p, name: 'A', d: [0, d > 0 ? -10 : 9] as P2 } : { at: p, c: 'ink' as const }))} label={`直線 $y = ${expr([a, b])}$ と、そのまわりの ${ps.length} つの点。点 A は ${at([x, y])} で、A から直線まで、たてに点線が引いてある`} />,
      });
    }
  },
  // 2 本の直線を、2 乗の和で比べる
  (r) => {
    const LINES = [[1, 1], [1, 2], [1, 3], [2, 0], [2, 1], [3, -2], [0, 4], [0, 5], [-1, 6], [-1, 7]];
    for (;;) {
      const [one, two] = r.shuffle(LINES).slice(0, 2);
      const fs = [one, two].map(([a, b]) => (x: number) => a * x + b);
      const ps = [1, 2, 3].map((x): P2 => [x, r.int(1, 7)]);
      const [p, q] = fs.map((f) => ps.map(([x, y]) => y - f(x)));
      const [s, t] = [p, q].map((ds) => sum(ds.map((d) => d * d)));
      // 名前の字が重ならないように、右の端で離れた 2 本にする
      if ([...p, ...q].some((d) => Math.abs(d) > 2) || !s || !t || s === t || Math.abs(fs[0](3.8) - fs[1](3.8)) < 1.5) continue;
      const word = (name: string, f: (x: number) => number) => `直線 ${name} は ${at([1, f(1)])} と ${at([3, f(3)])} を通る`;
      return num('3 つの点に、直線 A と直線 B を引きました。たてのずれの 2 乗の和は、それぞれいくつ？ 1 目もりは 1 です。', [s, t], `A のずれは ${p.map(n).join(', ')} で、$${squares(p)} = ${s}$ です。B のずれは ${q.map(n).join(', ')} で、$${squares(q)} = ${t}$ です。和の小さい ${s < t ? 'A' : 'B'} のほうが、点によく合っています。`, {
        parts: [['A は'], ['B は']],
        fig: <Plane x={[0, 4]} y={[0, 8]} h={200} num={1} curves={[{ f: fs[0], c: 'blue', name: 'A', at: 0.95 }, { f: fs[1], c: 'gold', name: 'B', at: 0.95 }]} points={ps.map((v) => ({ at: v }))} label={`点は ${ps.map(at).join(', ')}。${word('A', fs[0])}。${word('B', fs[1])}`} />,
      });
    }
  },
  // 分散と共分散から、傾きと切片
  (r) => {
    const [a, v] = [r.pick([0.5, 1.5, 2, 2.5, 3, -0.5, -1.5, -2, -3]), r.pick([2, 4, 6, 8, 10])];
    const mx = 2 * r.int(1, 3);
    const b = r.signed(9);
    const [cov, my] = [a * v, a * mx + b];
    return num(`$x$ の平均は ${mx}、$y$ の平均は ${n(my)} です。$x$ の分散は ${v}、$x$ と $y$ の共分散は ${n(cov)} です。回帰直線 $y = ax + b$ の $a$ と $b$ は？`, [a, b], `傾きは、共分散を $x$ の分散で割って、$${n(cov)} ÷ ${v} = ${n(a)}$ です。回帰直線は平均の点 $(${mx}, ${n(my)})$ を通るので、$b = ${n(my)} ${a < 0 ? '+' : '−'} ${Math.abs(a)} × ${mx} = ${n(b)}$ です。`, { neg: true, parts: [['$a =$'], ['$b =$']] });
  },
  // 平均の点を通ることを使って、直線を引く
  (r) => {
    for (;;) {
      const [dx, off] = r.pick(SETS);
      const [a, k, mx, my] = [r.pick([1, -1, 2, -2, 0.5, -0.5]), r.pick([1, -1]), r.int(-2, 2), r.int(-3, 3)];
      const ps = dx.map((d, i): P2 => [mx + d, my + a * d + k * off[i]]);
      if ((!mx && !my) || ps.flat().some((v) => !Number.isInteger(v) || Math.abs(v) > 4)) continue; // 端の点は、答えの図で丸が切れる
      const f = (x: number) => a * (x - mx) + my;
      const [right, up] = Number.isInteger(a) ? [1, a] : [2, 2 * a];
      const dot = ([x, y]: P2): Curve => ({ p: (t) => [x + 0.14 * Math.cos(t), y + 0.14 * Math.sin(t)], t: [0, 2 * Math.PI], c: 'ink' });
      return plot(`${ps.length} 点 ${r.shuffle(ps).map((p) => `$${at(p)}$`).join(', ')} の回帰直線は、傾きが ${Number.isInteger(a) ? n(a) : `$${a < 0 ? '−' : ''}${fr(1, 2)}$`} です。この直線が通る点を、2 つ打ってください。`, { x: [-5, 5], y: [-5, 5], need: 2, on: (x, y) => y === f(x), show: [{ f }, ...ps.map(dot)] },
        `回帰直線は、平均の点を通ります。$x$ の平均は ${n(mx)}、$y$ の平均は ${n(my)} なので、$${at([mx, my])}$ です。そこから右へ ${right}、${up > 0 ? '上' : '下'}へ ${Math.abs(up)} 進んだ $${at([mx + right, my + up])}$ も通ります。`);
    }
  },
  // 決定係数を求める、意味を読む
  (r) => {
    if (r.pick([true, false])) {
      const [all, q, rest] = r.pick(PARTS);
      return num(`$y$ の、平均からのずれの 2 乗の和は ${all} です。回帰直線からのずれの 2 乗の和は ${rest} でした。直線で減った割合 (決定係数) は？ 小数で答えます。`, q, `2 乗の和は、$${all} − ${rest} = ${all - rest}$ だけ減りました。もとの ${all} で割ると、$${all - rest} ÷ ${all} = ${q}$ です。$y$ のばらつきの ${tidy(q * 100)}% を、直線で説明できたことになります。`);
    }
    const [x, y] = r.pick([['部屋の広さ', '家賃'], ['気温', 'アイスの売れた数'], ['勉強した時間', 'テストの点'], ['身長', '体重'], ['走った距離', '使ったガソリンの量']]);
    const q = r.pick([0.4, 0.6, 0.7, 0.8, 0.9]);
    const p = tidy(q * 100);
    return pick(`${x}から${y}を見積もる、回帰直線の例です。決定係数は ${q} でした。この ${q} の意味は？`, [`${y}の散らばり (分散) の ${p}% を、直線で説明できる`, `点の ${p}% が、直線の上にある`, `${x}が 1 増えると、${y}は ${q} 増える`, `${x}が${y}の原因である確率は ${p}%`], `決定係数は、直線を引いて、ずれの 2 乗の和が減った割合です。${y}の散らばりのうち、${p}% を${x}で説明でき、${100 - p}% は残ります。直線の傾きや、原因である確率とは、別の数です。`);
  },
] satisfies Drill;
