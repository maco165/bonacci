import { Plane } from '../lib/charts';
import { co, n, num, pick, term, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';

const sum = (a: number, b: number, c: number) => `${co(a)}x${term(b, 'y')} = ${n(c)}`;
const at = (x: number, y: number) => `$x = ${n(x)}$, $y = ${n(y)}$`;
/** 傾き m、切片 b の直線を、x と y を左辺に集めた形で書く */
const line = (m: number, b: number) => (m < 0 ? sum(-m, 1, b) : sum(m, -1, -b));

export default [
  // 解は、両方の式に合う組
  (r) => {
    const [x, a] = [r.int(1, 3), r.pick([2, 3])];
    const y = a * (4 - x) + r.int(0, 3);
    const [s, t] = [x + y, a * x + y];
    const [p, q, u] = r.shuffle([0, 1, 2, 3, 4].filter((v) => v !== x));
    const xs = [0, 1, 2, 3, 4];
    return pick(`$x + y = ${s}$ と $${a}x + y = ${t}$ の、両方に合う組は？`, [at(x, y), at(p, s - p), at(q, t - a * q), at(u, s - u)], `表で、上と下の $y$ が同じになるのは $x = ${x}$ の列だけです。1 つの式に合う組はいくつもありますが、両方に合うのは ${at(x, y)} だけです。この組を、連立方程式の解といいます。`, {
      fig: <Tab head={['$x$', ...xs]} rows={[[`$x + y = ${s}$ の $y$`, ...xs.map((v) => s - v)], [`$${a}x + y = ${t}$ の $y$`, ...xs.map((v) => t - a * v)]]} />,
    });
  },
  // 加減法
  (r) => {
    const add = r.pick([true, false]);
    const [x, y, b] = [r.signed(5), r.signed(5), r.int(1, 4)];
    const a = r.int(3, 5);
    const c = r.int(1, a - 2);
    const [p, q] = [a * x + b * y, add ? c * x - b * y : c * x + b * y];
    const [k, v] = add ? [a + c, p + q] : [a - c, p - q];
    return num(`連立方程式 $${sum(a, b, p)}$, $${sum(c, add ? -b : b, q)}$ を解くと？`, [x, y], `${add ? '2 つの式を足すと' : '1 つ目の式から 2 つ目の式を引くと'}、$y$ が消えて $${k}x = ${n(v)}$。$x = ${n(x)}$ を 1 つ目の式に入れると、$y = ${n(y)}$ です。`, { neg: true, parts: [['$x =$'], ['$y =$']] });
  },
  // 代入法
  (r) => {
    const a = r.signed(3);
    const c = r.int(1, 5, [-a]);
    const [x, b] = [r.signed(4), r.signed(6)];
    const y = a * x + b;
    const f = `${co(a)}x${term(b)}`;
    return num(`連立方程式 $y = ${f}$, $${sum(c, 1, c * x + y)}$ を解くと？`, [x, y], `$y$ の所に $${f}$ を入れると、$${co(c)}x + (${f}) = ${n(c * x + y)}$。$x = ${n(x)}$ なので、$y = ${n(a)} × ${x < 0 ? `(${n(x)})` : x}${term(b)} = ${n(y)}$ です。`, { neg: true, parts: [['$x =$'], ['$y =$']] });
  },
  // グラフの交点
  (r) => {
    const [x, y] = [r.int(1, 4), r.int(1, 4)];
    const [m, k] = r.shuffle([-2, -1, 1, 2]).slice(0, 2);
    const [b, c] = [y - m * x, y - k * x];
    const two = (s: number, i: number) => [0, 1, 2].filter((v) => v !== x).slice(0, 2).map((v) => `(${v}, ${n(s * v + i)})`).join(' と ');
    return num(`2 本の直線は、$${line(m, b)}$ と $${line(k, c)}$ に合う点の集まりです。両方に合う $x$ と $y$ は？`, [x, y], `両方の式に合うのは、2 本の直線が交わる点です。交点は $(${x}, ${y})$ なので、${at(x, y)} です。`, {
      parts: [['$x =$'], ['$y =$']],
      fig: <Plane x={[-1, 6]} y={[-1, 6]} num={1} curves={[{ f: (v) => m * v + b, c: 'blue' }, { f: (v) => k * v + c, c: 'red' }]} label={`2 本の直線。1 本は ${two(m, b)} を、もう 1 本は ${two(k, c)} を通る`} />,
    });
  },
  // 文章から、式を 2 つ立てる
  (r) => {
    const [a, b] = [r.int(2, 7), r.int(2, 7)];
    const [say, A, B, u, v, p, q] = r.pick([
      ['入館料は、大人 1 人 P 円、子ども 1 人 Q 円です。合わせて N 人で、T 円でした。それぞれ何人？', '大人', '子ども', '人', '人', r.pick([800, 900, 1000]), r.pick([300, 400, 500])],
      ['りんごは 1 個 P 円、みかんは 1 個 Q 円です。合わせて N 個買うと T 円でした。それぞれ何個？', 'りんご', 'みかん', '個', '個', r.pick([150, 180, 200]), r.pick([50, 60, 80])],
      ['ノートは 1 さつ P 円、えんぴつは 1 本 Q 円です。合わせて N 点買うと T 円でした。それぞれいくつ？', 'ノート', 'えんぴつ', 'さつ', '本', r.pick([120, 150, 160]), r.pick([60, 70, 90])],
    ] as [string, string, string, string, string, number, number][]);
    return num(say.replace('P', `${p}`).replace('Q', `${q}`).replace('N', `${a + b}`).replace('T', `${p * a + q * b}`), [a, b], `${A}を $x$、${B}を $y$ とします。$x + y = ${a + b}$, $${p}x + ${q}y = ${p * a + q * b}$ です。1 つ目を ${q} 倍して引くと $${p - q}x = ${(p - q) * a}$ で、${at(a, b)} です。`, { parts: [[A, u], [B, v]] });
  },
] satisfies Drill;
