import { Plane, type P2 } from '../lib/charts';
import { frac, n, num, pick, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { ang, Geo, poly, right, seg } from '../lib/shapes';
import { tidy } from '../lib/svg';

type Fn = 'sin' | 'cos' | 'tan';
const FN: Fn[] = ['sin', 'cos', 'tan'];
const MEANS = { sin: '高さ ÷ 斜辺', cos: '底辺 ÷ 斜辺', tan: '高さ ÷ 底辺' };
/** 直角三角形の [底辺, 高さ, 斜辺] から、[分子, 分母] を選ぶ */
const ratio = (f: Fn, [x, y, z]: number[]): [number, number] => (f === 'sin' ? [y, z] : f === 'cos' ? [x, z] : [y, x]);
/** 約分できるときは、約分の前と後ろをつなげて書く */
const eq = (a: number, b: number) => { const [p, q] = reduce(a, b); return `$${p === a ? '' : `${fr(a, b)} = `}${fr(p, q)}$`; };

/** 30°・45°・60° の仲間と、0°・90°・180° の値 (tan 90° は無い) */
const VALUE: Record<Fn, [number, string][]> = {
  sin: [[0, '0'], [30, '{1|2}'], [45, '{1|√2}'], [60, '{√3|2}'], [90, '1'], [120, '{√3|2}'], [135, '{1|√2}'], [150, '{1|2}'], [180, '0']],
  cos: [[0, '1'], [30, '{√3|2}'], [45, '{1|√2}'], [60, '{1|2}'], [90, '0'], [120, '−{1|2}'], [135, '−{1|√2}'], [150, '−{√3|2}'], [180, '−1']],
  tan: [[0, '0'], [30, '{1|√3}'], [45, '1'], [60, '√3'], [120, '−√3'], [135, '−1'], [150, '−{1|√3}'], [180, '0']],
};
/** 選択肢。同じ三角形から出る値を並べる */
const near = (f: Fn, deg: number) => {
  if (deg % 90 === 0) return ['0', '1', '−1', '{1|2}'];
  if (f === 'tan') return deg % 45 ? ['√3', '−√3', '{1|√3}', '−{1|√3}'] : ['1', '−1', '√3', '−√3'];
  return deg % 45 ? ['{1|2}', '−{1|2}', '{√3|2}', '−{√3|2}'] : ['{1|√2}', '−{1|√2}', '{1|2}', '−{1|2}'];
};

/** 図の中の 1 点に、字だけを置く */
const word = (at: P2, name: string) => ({ a: at, b: at, name });

export default [
  // 直角三角形の辺から、三角比を求める
  (r) => {
    const [u, v, w] = r.pick([[4, 3, 5], [3, 4, 5], [12, 5, 13], [5, 12, 13], [15, 8, 17], [8, 15, 17]]);
    const k = w === 5 ? r.pick([1, 2, 3]) : 1;
    const [x, y, z] = [u * k, v * k, w * k];
    const f = r.pick(FN);
    const flip = r.pick([1, -1] as const);
    const [A, B, D]: P2[] = [[0, 0], [flip * x, 0], [flip * x, y]];
    return frac(`図の直角三角形で、$${f} θ$ の値は？`, reduce(...ratio(f, [x, y, z])), `$${f} θ$ は、${MEANS[f]} です。図の長さを入れて、${eq(...ratio(f, [x, y, z]))} です。`, {
      fig: <Geo box={[Math.min(0, flip * x), 0, Math.max(0, flip * x), y]} max={210} label={`底辺 ${x}、高さ ${y}、斜辺 ${z} の直角三角形。底辺と斜辺の間の角が θ`} items={[
        poly([A, B, D], { c: 'blue', fill: 'blue' }), right(A, B, D), ang(B, A, D, { name: '$θ$' }),
        seg(A, B, { c: 'blue', side: flip, name: n(x) }), seg(B, D, { c: 'blue', side: flip, name: n(y) }), seg(D, A, { c: 'blue', side: flip, name: n(z) }),
      ]} />,
    });
  },
  // 相互関係。1 つの三角比から、ほかの 2 つが分かる
  (r) => {
    const [x, y, z] = r.pick([[4, 3, 5], [3, 4, 5], [12, 5, 13], [5, 12, 13], [15, 8, 17], [8, 15, 17]]);
    const [from, to] = r.pick([['sin', 'cos'], ['cos', 'sin'], ['sin', 'tan'], ['cos', 'tan'], ['tan', 'cos']] as [Fn, Fn][]);
    const [s, c, t] = [fr(y, z), fr(x, z), fr(y, x)];
    const have = { sin: s, cos: c, tan: t };
    const [a, b] = ratio(from, [x, y, z]);
    // 2 乗の関係で、sin と cos の片方からもう片方を出す
    const swap = `$${from === 'sin' ? 'cos' : 'sin'}^2 θ = 1 − ${fr(a * a, b * b)} = ${fr(b * b - a * a, b * b)}$`;
    const why = to === 'tan'
      ? `${swap} で、鋭角なので $${from === 'sin' ? 'cos' : 'sin'} θ = ${from === 'sin' ? c : s}$。$tan θ = {sin θ|cos θ}$ なので、$${s} ÷ ${c} = ${t}$ です。`
      : from === 'tan'
        ? `$1 + tan^2 θ = {1|cos^2 θ}$ を使います。$1 + ${fr(y * y, x * x)} = ${fr(z * z, x * x)}$ なので $cos^2 θ = ${fr(x * x, z * z)}$。鋭角なので $cos θ = ${c}$ です。`
        : `$sin^2 θ + cos^2 θ = 1$ から、${swap}。鋭角なので正の数で、$${to} θ = ${have[to]}$ です。`;
    return frac(`$θ$ は鋭角で、$${from} θ = ${have[from]}$ です。$${to} θ$ の値は？`, ratio(to, [x, y, z]), why);
  },
  // 鈍角の三角比を、円の上の点の座標で決める
  (r) => {
    const [x, y, R] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]]);
    const f = r.pick(FN);
    const [a, b] = f === 'sin' ? [y, R] : f === 'cos' ? [-x, R] : [y, -x];
    const [p, q] = reduce(a, b);
    const turn = Math.atan2(y, -x);
    const at = (t: number, d: number): P2 => [d * Math.cos(t), d * Math.sin(t)];
    return frac(`原点が中心で、半径 ${R} の半円があります。図の角 $θ$ について、$${f} θ$ の値は？`, [p, q], `鈍角のときは、点 P の座標 $(x, y)$ と半径 $r$ で決めます。$${f} θ = ${{ sin: '{y|r}', cos: '{x|r}', tan: '{y|x}' }[f]}$ に $x = −${x}$, $y = ${y}$, $r = ${R}$ を入れて、$${p < 0 ? '−' : ''}${fr(Math.abs(p), q)}$ です。`, {
      neg: true,
      fig: <Plane x={[-R * 1.15, R * 1.15]} y={[0, R * 1.08]} grid={0} xt={[[-x, n(-x)], [R, n(R)]]} yt={[]} label={`原点が中心で半径 ${R} の半円。その上の点 P は (${n(-x)}, ${y})。x 軸の正の向きから、左まわりに OP まで測った角が θ`}
        curves={[{ p: (t) => at(t, R), t: [0, Math.PI], c: 'soft' }, { p: (t) => at(t, R * 0.2), t: [0, turn], c: 'red' }]}
        segs={[{ a: [0, 0], b: [-x, y], c: 'blue' }, { a: [-x, 0], b: [-x, y], dash: true }, { a: [0, y], b: [-x, y], dash: true }, word(at(turn * 0.36, R * 0.31), '$θ$'), word([R * 0.08, y], n(y))]}
        points={[{ at: [-x, y], name: 'P', c: 'blue', d: [-8, -6] }]} />,
    });
  },
  // 30°・45°・60° の仲間の値と、180° − θ の三角比
  (r) => {
    if (r.int(1, 5) > 2) {
      const f = r.pick(FN);
      const [deg, v] = r.pick(VALUE[f]);
      const small = deg > 90 ? 180 - deg : deg;
      const shape = small === 45 ? '$1 : 1 : √2$' : '$1 : 2 : √3$';
      const why = deg % 90 === 0
        ? `半径 1 の円の上で、$${deg}°$ の点は $(${deg ? (deg === 90 ? '0, 1' : '−1, 0') : '1, 0'})$ です。${f} は ${{ sin: '$y$ 座標', cos: '$x$ 座標', tan: '${y|x}$ ' }[f]}なので、$${v}$ です。`
        : `$${small}°$ の直角三角形は、辺の比が ${shape} です。${deg > 90 ? `$${deg}°$ は、それを左へ折り返した形です。$x$ 座標が負に${f === 'sin' ? 'なっても、sin の符号は変わらない' : `なり、${f} の符号が変わる`}ので、` : 'だから '}$${f} ${deg}° = ${v}$ です。`;
      return pick(`$${f} ${deg}°$ の値は？`, [`$${v}$`, ...near(f, deg).filter((w) => w !== v).map((w) => `$${w}$`)], why);
    }
    const t = r.pick([10, 20, 25, 35, 40, 50, 55, 65, 70]);
    const f = r.pick(['sin', 'cos'] as Fn[]);
    const other = f === 'sin' ? 'cos' : 'sin';
    const v = f === 'sin' ? `$sin ${t}°$` : `$−cos ${t}°$`;
    return pick(`$${f} ${180 - t}°$ と等しいのは？`, [v, f === 'sin' ? `$−sin ${t}°$` : `$cos ${t}°$`, `$${other} ${t}°$`, `$−${other} ${t}°$`], `$${180 - t}°$ は、$${t}°$ を左へ折り返した角です。円の上の点の高さは同じで、$x$ 座標の符号が変わります。だから $${f} ${180 - t}°$ は ${v} です。`);
  },
  // 三角比で、測れない高さを求める
  (r) => {
    if (r.pick([true, true, false])) {
      const [deg, t] = r.pick([[25, 0.47], [30, 0.58], [35, 0.7], [40, 0.84], [50, 1.19]]);
      const [d, eye, what] = [r.pick([10, 20, 30]), r.pick([1.2, 1.5, 1.6]), r.pick(['木', '塔', 'ビル'])];
      const h = d * Math.tan((deg * Math.PI) / 180);
      const [E, F, T]: P2[] = [[0, eye], [d, eye], [d, eye + h]];
      return num(`${what}から ${d} m 離れた所で先を見上げると、$${deg}°$ の角でした。目の高さは ${eye} m です。${what}の高さは何 m？ $tan ${deg}° = ${t}$ とします。`, tidy(d * t + eye), `目の高さから上は $${d} × tan ${deg}° = ${d} × ${t} = ${n(d * t)}$ m。目の高さを足して、$${n(d * t)} + ${eye} = ${n(d * t + eye)}$ m です。`, {
        unit: 'm',
        fig: <Geo box={[0, 0, d, eye + h]} max={220} label={`${d} m 離れた所で、高さ ${eye} m の目から、${what}の先を ${deg}° の角で見上げる図。求める高さは、地面から先まで`} items={[
          poly([E, F, T], { c: 'blue', fill: 'blue' }), seg([0, 0], E, { w: 3 }), seg([0, 0], [d, 0], { name: `${d} m` }),
          seg([d, 0], T, { c: 'red', w: 3, name: '？' }), right(E, F, T), ang(F, E, T, { name: `${deg}°` }),
        ]} />,
      });
    }
    const [deg, s] = r.pick([[12, 0.21], [15, 0.26], [20, 0.34], [25, 0.42]]);
    const len = r.pick([50, 100, 200, 300]);
    const T: P2 = [len * Math.cos((deg * Math.PI) / 180), len * Math.sin((deg * Math.PI) / 180)];
    return num(`傾きが $${deg}°$ のリフトで、${len} m 進みました。何 m 高い所に着いた？ $sin ${deg}° = ${s}$ とします。`, tidy(len * s), `進んだ長さが斜辺で、求めるのは高さです。高さ ÷ 斜辺 が $sin ${deg}°$ なので、$${len} × ${s} = ${n(len * s)}$ m です。`, {
      unit: 'm',
      fig: <Geo box={[0, 0, T[0], T[1]]} max={190} label={`斜辺 ${len} m、傾き ${deg}° の直角三角形。求めるのは高さ`} items={[
        poly([[0, 0], [T[0], 0], T], { c: 'blue', fill: 'blue' }), right([0, 0], [T[0], 0], T), ang([T[0], 0], [0, 0], T, { name: `${deg}°`, r: deg < 18 ? 62 : 44 }),
        seg(T, [0, 0], { c: 'blue', name: `${len} m` }), seg([T[0], 0], T, { c: 'red', w: 3, name: '？' }),
      ]} />,
    });
  },
] satisfies Drill;
