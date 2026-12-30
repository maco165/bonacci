import { NumLine } from '../lib/charts';
import { expr, gcd, n, num, pick, surd, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Geo, poly, seg } from '../lib/shapes';
import { r1 } from '../lib/svg';

/** (x + a) の形。a が負なら (x − 3) */
const plus = (a: number) => `(x${term(a)})`;
/** 式に入れる数。負の数には、かっこを付ける */
const into = (a: number) => (a < 0 ? `(${n(a)})` : `${a}`);

export default [
  // 因数分解で解く
  (r) => {
    const p = r.signed(7);
    const [a, b] = [p, r.signed(7, [p, -p])].sort((s, t) => s - t); // 2 つの解
    return num(`二次方程式 $${expr([1, -(a + b), a * b])} = 0$ を解くと？`, [a, b], `左辺を因数分解すると、$${plus(-a)}${plus(-b)} = 0$ です。積が 0 なら、どちらかが 0 です。だから、$x = ${n(a)}$, $x = ${n(b)}$ です。`, { neg: true, parts: [['小さいほうの解'], ['大きいほうの解']] });
  },
  // 平方根の考えで解き、解の大きさを数直線で見る
  (r) => {
    for (;;) {
      const [p, q, big] = [r.signed(4), r.pick([3, 5, 6, 7]), r.pick([true, false])];
      const [root, sign] = [Math.sqrt(q), big ? 1 : -1];
      // 正しい解と、もう 1 つの解・p を忘れた値・p の符号をまちがえた値・√ を忘れた値から 3 つ
      const all = [p + sign * root, ...r.shuffle([p - sign * root, sign * root, -p + sign * root, p + sign * q]).slice(0, 3)];
      if (all.some((v, i) => Math.abs(v) > 7 || all.slice(i + 1).some((w) => Math.abs(v - w) < 0.7))) continue;
      const at = [...all].sort((s, t) => s - t);
      return pick(`$${plus(-p)}^2 = ${q}$ の 2 つの解のうち、${big ? '大きい' : '小さい'}ほうを表す点は？`, [...'ABCD'], `$x${term(-p)} = ±√${q}$ なので、$x = ${n(p)} ± √${q}$ です。$√${q}$ は約 ${r1(root)} なので、${big ? '大きい' : '小さい'}ほうは約 ${n(r1(p + sign * r1(root)))} です。`, {
        keep: at.indexOf(all[0]), fig: <NumLine from={-7} to={7} step={1} points={at.map((v, i) => [v, 'ABCD'[i]])} fmt={(v) => (v % 1 ? `約 ${n(r1(v))}` : n(v))} />,
      });
    }
  },
  // 平方の形に変形する
  (r) => {
    const p = r.signed(6);
    const q = r.pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]);
    const k = q - p * p; // 右辺の数
    return num(`$${expr([1, 2 * p, 0])} = ${n(k)}$ を、$(x + p)^2 = q$ の形に直すと？`, [p, q], `$x$ の係数 ${n(2 * p)} の半分は ${n(p)} です。その 2 乗の ${p * p} を両辺に足すと、$${plus(p)}^2 = ${n(k)} + ${p * p} = ${q}$ です。`, { neg: true, parts: [['$p =$'], ['$q =$']] });
  },
  // 解の公式の、√ の中
  (r) => {
    for (;;) {
      const [a, b, c] = [r.int(1, 3), r.signed(7), r.signed(4)];
      const d = b * b - 4 * a * c;
      if (d < 2 || surd(d) !== `√${d}` || gcd(gcd(a, b), c) > 1) continue;
      return num(`$${expr([a, b, c])} = 0$ を解の公式で解くと、$x = ${fr(`${n(-b)} ± √□`, 2 * a)}$ です。□ に入る数は？`, d, `√ の中は $b^2 − 4ac$ です。$${into(b)}^2 − 4 × ${a} × ${into(c)} = ${b * b}${term(-4 * a * c)} = ${d}$`);
    }
  },
  // 長方形の面積から、二次方程式を作る
  (r) => {
    const [w, d] = [r.int(3, 9), r.int(1, 6)];
    return num(`たてが横より ${d} cm 長い長方形があります。面積は ${w * (w + d)} cm² です。横の長さは何 cm？`, w, `横を $x$ cm とすると、$x(x + ${d}) = ${w * (w + d)}$ です。整理すると $(x − ${w})(x + ${w + d}) = 0$ で、解は ${w} と ${n(-w - d)} です。長さは正の数なので、${w} cm です。`, {
      unit: 'cm',
      fig: <Geo box={[0, 0, w, w + d]} max={190} label={`横が x cm、たてが x + ${d} cm の長方形`} items={[poly([[0, 0], [w, 0], [w, w + d], [0, w + d]], { c: 'blue', fill: 'blue' }), seg([0, 0], [w, 0], { c: 'blue', name: '$x$ cm' }), seg([0, w + d], [0, 0], { c: 'blue', name: `$(x + ${d})$ cm`, gap: 10 })]} />,
    });
  },
] satisfies Drill;
