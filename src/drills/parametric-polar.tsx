import { Plane, type Curve, type P2 } from '../lib/charts';
import { co, look, n, num, pick, plot, term, type Drill } from '../lib/drill';
import { range } from '../lib/svg';

/** t の式。t − 2 のように書く */
const line = (a: number) => `t${term(a)}`;
const circle = (x: number, y: number, r: number): Curve => ({ p: (t: number): P2 => [x + r * Math.cos(t), y + r * Math.sin(t)], t: [0, 2 * Math.PI], c: 'blue' });
/** 角の書き方と、[cos, sin]。√3 が付く方は 2 つ目の数が true */
const ANGLES: [string, [number, boolean], [number, boolean]][] = [
  ['{π|3}', [1, false], [1, true]], ['{2π|3}', [-1, false], [1, true]], ['{4π|3}', [-1, false], [-1, true]], ['{5π|3}', [1, false], [-1, true]],
  ['{π|6}', [1, true], [1, false]], ['{5π|6}', [-1, true], [1, false]], ['{7π|6}', [-1, true], [-1, false]], ['{11π|6}', [1, true], [-1, false]],
];

/** 軸の目もりの数字を、曲線より上に重ねて描く。曲線が数字を横切っても読める。unit は、図の 1 目もりの大きさ */
const marks = (xs: number[], ys: number[], unit: number) => {
  const at = (v: number, x: number, y: number) => ({ a: [x, y] as P2, b: [x, y] as P2, name: n(v) });
  return {
    xt: xs.map((v): [number, string] => [v, '']),
    yt: ys.map((v): [number, string] => [v, '']),
    segs: [...xs.map((v) => at(v, v, -12 / unit)), ...ys.map((v) => at(v, -(6 + 4.2 * n(v).length) / unit, v))],
  };
};

export default [
  // 媒介変数で表された曲線の、点を打つ
  (r) => {
    const [a, b] = [r.int(-2, 2), r.int(-4, 1)];
    const kind = r.pick(['up', 'up', 'wide', 'side']);
    const box = { x: [-6, 6] as P2, y: [-6, 6] as P2, need: 3 };
    if (kind === 'side') return plot(`$x = t^2${term(b)}$, $y = ${line(a)}$ で表される曲線の上の点を、3 つ打ってください。`, { ...box, on: (x, y) => x === (y - a) ** 2 + b, show: [{ p: (t) => [t * t + b, t + a], t: [-4, 4] }] }, `$t$ に整数を入れます。$t = 0$ で $(${n(b)}, ${n(a)})$、$t = 1$ で $(${n(1 + b)}, ${n(1 + a)})$、$t = −1$ で $(${n(1 + b)}, ${n(a - 1)})$ です。$t$ を消すと $x = ${a ? `(y${term(-a)})` : 'y'}^2${term(b)}$ で、右に開く放物線になります。`);
    const k = kind === 'up' ? 1 : 2;
    return plot(`$x = ${k === 1 ? line(a) : `2t${term(a)}`}$, $y = t^2${term(b)}$ で表される曲線の上の点を、3 つ打ってください。`, { ...box, on: (x, y) => k * k * (y - b) === (x - a) ** 2, show: [{ f: (x) => ((x - a) / k) ** 2 + b }] }, `$t$ に整数を入れます。$t = 0$ で $(${n(a)}, ${n(b)})$、$t = 1$ で $(${n(k + a)}, ${n(1 + b)})$、$t = −1$ で $(${n(a - k)}, ${n(1 + b)})$ です。$t$ を消すと 2 次関数になるので、放物線です。`);
  },
  // cos と sin で表された曲線を、図から選ぶ
  (r) => {
    const box = { small: true, x: [-6, 6] as P2, y: [-6, 6] as P2 };
    if (r.pick([true, false])) {
      const [a, b] = r.pick([[4, 2], [2, 4], [5, 3], [3, 5], [4, 3], [3, 4], [5, 2], [2, 5]]);
      const draw = (p: number, q: number) => <Plane {...box} {...marks([a, b], [a, b], 14.5)} curves={[{ p: (t: number): P2 => [p * Math.cos(t), q * Math.sin(t)], t: [0, 2 * Math.PI], c: 'blue' }]} label={p === q ? `原点が中心で、半径 ${p} の円` : `x 軸と ±${p}、y 軸と ±${q} で交わる楕円`} />;
      return look(`$x = ${a} cos θ$, $y = ${b} sin θ$ で表される曲線は？ $θ$ は 0 から $2π$ まで動きます。`, [draw(a, b), draw(b, a), draw(a, a), draw(b, b)], `$x$ は −${a} から ${a} まで、$y$ は −${b} から ${b} まで動きます。$θ = 0$ で点 $(${a}, 0)$、$θ = {π|2}$ で点 $(0, ${b})$ を通る、楕円です。`);
    }
    // 円が、目もりの字に重ならない場所だけにする
    const [c, xs, ys] = r.pick<[number, number[], number[]]>([[1, [3, 4, 5], [3, 4, 5]], [2, [4], [2, 4]]]);
    const [p, s] = [r.pick(xs) * r.pick([1, -1]), r.pick(ys) * r.pick([1, -1])];
    const sides = { xt: [[p, n(p)], [-p, n(-p)]] as [number, string][], yt: [[s, n(s)], [-s, n(-s)]] as [number, string][] };
    const at = ([x, y]: P2) => <Plane {...box} {...sides} curves={[circle(x, y, c)]} points={[{ at: [x, y], c: 'blue' }]} label={`中心が (${n(x)}, ${n(y)}) で、半径 ${c} の円`} />;
    return look(`$x = ${c === 1 ? '' : `${c} `}cos θ${term(p)}$, $y = ${c === 1 ? '' : `${c} `}sin θ${term(s)}$ で表される曲線は？ $θ$ は 0 から $2π$ まで動きます。`, [[p, s], [-p, -s], [p, -s], [-p, s]].map((v) => at(v as P2)), `$${c === 1 ? '' : `${c} `}cos θ$ と $${c === 1 ? '' : `${c} `}sin θ$ は、原点を中心とする半径 ${c} の円をかきます。それを、x 軸方向に ${n(p)}、y 軸方向に ${n(s)} だけ動かした円です。`);
  },
  // 極座標を、直交座標に直す
  (r) => {
    const [deg, [c, cr], [s, sr]] = r.pick(ANGLES);
    const m = r.int(1, 5);
    const word = (k: number, root: boolean) => (root ? `${co(k)}√3` : n(k));
    return num(`極座標が $(${2 * m}, ${deg})$ の点の、直交座標は？`, [m * c, m * s], `$x = r cos θ$, $y = r sin θ$ です。$x = ${2 * m} × ${c < 0 ? '(' : ''}${c < 0 ? '−' : ''}${cr ? '{√3|2}' : '{1|2}'}${c < 0 ? ')' : ''} = ${word(m * c, cr)}$, $y = ${2 * m} × ${s < 0 ? '(' : ''}${s < 0 ? '−' : ''}${sr ? '{√3|2}' : '{1|2}'}${s < 0 ? ')' : ''} = ${word(m * s, sr)}$ なので、入れる数は ${n(m * c)} と ${n(m * s)} です。`, { neg: true, parts: cr ? [['x 座標', '$√3$'], ['y 座標']] : [['x 座標'], ['y 座標', '$√3$']] });
  },
  // 図の曲線の、極方程式を選ぶ
  (r) => {
    const k = r.pick([2, 3, 4]);
    const far = 20;
    const all: { s: string; curves: Curve[]; label: string; why: string }[] = [
      { s: `r = ${k}`, curves: [circle(0, 0, k)], label: `原点が中心で、半径 ${k} の円`, why: `原点からの距離が、どの向きでも ${k} です。` },
      { s: `r = ${k} cos θ`, curves: [circle(k / 2, 0, k / 2)], label: `原点と点 (${k}, 0) を直径の両端とする円`, why: `両辺に $r$ を掛けると $r^2 = ${k}r cos θ$ で、$x^2 + y^2 = ${k}x$ です。原点と点 $(${k}, 0)$ を直径の両端とする円です。` },
      { s: `r = ${k} sin θ`, curves: [circle(0, k / 2, k / 2)], label: `原点と点 (0, ${k}) を直径の両端とする円`, why: `両辺に $r$ を掛けると $r^2 = ${k}r sin θ$ で、$x^2 + y^2 = ${k}y$ です。原点と点 $(0, ${k})$ を直径の両端とする円です。` },
      { s: `r cos θ = ${k}`, curves: [{ p: (t) => [k, t], t: [-far, far], c: 'blue' }], label: `点 (${k}, 0) を通り、y 軸に平行な直線`, why: `$r cos θ$ は x 座標なので、$x = ${k}$ の直線です。` },
      { s: `r sin θ = ${k}`, curves: [{ f: () => k, c: 'blue' }], label: `点 (0, ${k}) を通り、x 軸に平行な直線`, why: `$r sin θ$ は y 座標なので、$y = ${k}$ の直線です。` },
    ];
    const [right, ...others] = r.shuffle(all);
    return pick('図の曲線を表す極方程式は？ 極は原点、始線は x 軸の正の部分です。', [right, ...others.slice(0, 3)].map((v) => `$${v.s}$`), right.why, { fig: <Plane x={[-5.5, 5.5]} y={[-4.5, 4.5]} {...marks([...range(-5, -1), ...range(1, 5)], [...range(-4, -1), ...range(1, 4)], 28.5)} curves={right.curves} label={right.label} /> });
  },
  // 動く点を、媒介変数で表す
  (r) => {
    if (r.pick([true, false])) {
      const [v, t] = [r.int(3, 15), r.int(2, 6)];
      return num(`投げたボールの $t$ 秒後の位置が、$x = ${v}t$, $y = ${5 * t}t − 5t^2$ (単位は m) で表されます。地面 $y = 0$ にもどるのは、投げた所から何 m 先？`, v * t, `$y = 0$ を解くと、$5t(${t} − t) = 0$ から $t = ${t}$ です。それを $x$ に入れて、$${v} × ${t} = ${v * t}$`, { unit: 'm' });
    }
    const a = 2 * r.int(1, 10);
    const [deg, cos, y] = r.pick<[string, string, number]>([['{π|3}', '{1|2}', a / 2], ['{π|2}', '0', a], ['{2π|3}', '−{1|2}', (3 * a) / 2], ['π', '−1', 2 * a]]);
    return num(`半径 ${a} cm の車輪が、地面をすべらずに転がります。初めに地面に着いていた点の高さは、$θ$ だけ回ると $${a}(1 − cos θ)$ cm です。$θ = ${deg}$ のときの高さは、何 cm？`, y, `$cos ${deg} = ${cos}$ なので、$${a} × (1 ${cos.startsWith('−') ? `+ ${cos.slice(1)}` : `− ${cos}`}) = ${n(y)}$`, { unit: 'cm' });
  },
] satisfies Drill;
