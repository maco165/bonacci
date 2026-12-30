import { Plane, type P2 } from '../lib/charts';
import { frac, look, n, num, pick, type Drill } from '../lib/drill';
import { fr } from '../lib/math';

const PI = Math.PI;
/** 弧度の書き方。p π / q */
const rad = (p: number, q: number) => { const top = `${Math.abs(p) === 1 ? '' : Math.abs(p)}π`; return `${p < 0 ? '−' : ''}${q === 1 ? top : fr(top, q)}`; };
/** 単位円の上で、x 軸の正の向きから t だけ回った所。回った道すじを、内がわの赤い線で見せる */
const wheel = (t: number, label: string) => {
  const end: P2 = [Math.cos(t), Math.sin(t)];
  const turn = (s: number): P2 => { const r = 0.26 + 0.045 * Math.abs(s); return [r * Math.cos(s), r * Math.sin(s)]; };
  return <Plane x={[-2, 2]} y={[-1.25, 1.25]} h={196} num={0} grid={0} curves={[{ p: (s) => [Math.cos(s), Math.sin(s)], t: [0, 2 * PI], c: 'blue' }, { p: turn, t: [0, t], c: 'red' }]} segs={[{ a: [0, 0], b: end, c: 'red' }, { a: end, b: [end[0], 0], c: 'soft', dash: true }, { a: end, b: [0, end[1]], c: 'soft', dash: true }]} points={[{ at: [1, 0], c: 'blue', name: '1', d: [7, 7] }, { at: end }]} label={label} />;
};
/** 三角比の値。[2 乗の 4 倍, 書き方] */
const size = (four: number) => (four === 1 ? fr(1, 2) : four === 2 ? fr('√2', 2) : fr('√3', 2));
/** 観覧車。[1 周にかかる分, 問いの高さに初めてなるときの角 (度)]。時刻が整数になる組 */
const RIDES = [[6, 60], [6, 120], [12, 60], [12, 90], [12, 120], [18, 60], [18, 120], [24, 60], [24, 90], [24, 120]] as const;

export default [
  // 弧度を度に
  (r) => {
    const [p, q] = r.pick([[1, 6], [1, 4], [1, 3], [2, 3], [3, 4], [5, 6], [7, 6], [5, 4], [4, 3], [5, 3], [7, 4], [11, 6]]);
    const deg = (180 * p) / q;
    return num(`図の赤い角は、$${rad(p, q)}$ です。何度？`, deg, `$π$ は 180 度です。$180 ÷ ${q} = ${180 / q}$${p > 1 ? `、$${180 / q} × ${p} = ${deg}$` : ''} なので、${deg} 度です。`, { unit: '度', fig: wheel((p / q) * PI, `半径 1 の円の上を、x 軸の正の向きから $${rad(p, q)}$ だけ左まわりに回った点`) });
  },
  // 一般角の三角関数の値
  (r) => {
    const q = r.pick([6, 4, 3]);
    const p = r.pick(q === 6 ? [1, 5, 7, 11] : q === 4 ? [1, 3, 5, 7] : [1, 2, 4, 5]);
    const turns = r.pick([-1, 0, 1]);
    const [whole, isSin] = [p + 2 * q * turns, r.pick([true, false])];
    const t = (p / q) * PI;
    const v = isSin ? Math.sin(t) : Math.cos(t);
    const four = Math.round(v * v * 4);
    const other = four === 2 ? size(1) : size(4 - four);
    const [same, minus] = v > 0 ? ['', '−'] : ['−', ''];
    const [fn, side, read] = isSin ? ['sin', 'たて', 'y'] : ['cos', '横', 'x'];
    const ans = `$${same}${size(four)}$`;
    return pick(`図は、半径 1 の円の上を $${rad(whole, q)}$ だけ回った点です。$${fn}${turns < 0 ? `(${rad(whole, q)})` : ` ${rad(whole, q)}`}$ の値は？`, [ans, `$${minus}${size(four)}$`, `$${same}${other}$`, `$${minus}${other}$`], `${turns ? `1 周は $2π$ なので、$${rad(p, q)}$ と同じ所です。` : ''}$${fn}$ は、円の上の点の${side}の位置 ($${read}$ 座標) で、${v > 0 ? '正' : '負'}の数です。$x$ 軸とのあいだの角は $${rad(1, q)}$ なので、値は ${ans}`, {
      fig: wheel((whole / q) * PI, `半径 1 の円の上を、x 軸の正の向きから $${rad(Math.abs(whole), q)}$ だけ${turns < 0 ? '右' : '左'}まわりに回った点。原点の${Math.sin(t) > 0 ? '上' : '下'}がわで、${Math.cos(t) > 0 ? '右' : '左'}がわにある`),
    });
  },
  // グラフを選ぶ
  (r) => {
    const [fn, f] = r.pick<[string, (x: number) => number]>([['sin', Math.sin], ['cos', Math.cos]]);
    const all: [string, number, number, string][] = [
      [`${fn} 2x`, 1, 2, '$x$ が $π$ 増えるごとに、同じ形をくり返します。周期は $π$ で、高さは 1 のままです。'],
      [`2 ${fn} x`, 2, 1, '高さが 2 倍になります。くり返しの幅 (周期) は $2π$ のままです。'],
      [`${fn} ${fr('x', 2)}`, 1, 0.5, '$x$ が $2π$ 増えても、まだ半分です。横に 2 倍のびた形で、高さは 1 のままです。'],
      [`−${fn} x`, -1, 1, '高さの正と負が入れかわり、上下が反対になります。くり返しの幅 (周期) は $2π$ のままです。'],
    ];
    const at = r.int(0, 3);
    const rest = all.filter((_, i) => i !== at);
    const draw = ([, a, b]: [string, number, number, string]) => <Plane small x={[0, 2 * PI]} y={[-2.4, 2.4]} num={0} grid={[PI / 2, 1]} xt={[[PI, '$π$'], [2 * PI, '$2π$']]} yt={[[1, '1'], [2, '2']]} curves={[{ f: (x) => a * f(b * x), c: 'blue' }]} label={`x = 0 での高さは ${n(a * f(0))}。0 から 2π までに、同じ形が${b === 0.5 ? '半分' : ` ${b} 回`}入る波。高さは ${Math.abs(a)} まで。${a < 0 ? (fn === 'sin' ? '先に下がる' : '下から始まる') : fn === 'sin' ? '先に上がる' : '上から始まる'}`} />;
    return look(`$y = ${all[at][0]}$ のグラフは？`, [draw(all[at]), ...rest.map(draw)], `$y = ${fn} x$ とくらべます。${all[at][3]}`);
  },
  // グラフから、高さとくり返しの数を読む。半分は、観覧車の高さで方程式を解く
  (r) => {
    if (r.pick([true, false])) {
      const [[T, deg], R, low, first] = [r.pick(RIDES), r.pick([10, 20, 30, 40]), r.int(2, 5), r.pick([true, false])];
      const [mid, t, top] = [low + R, (T * deg) / 360, low + 2 * R];
      const [value, one, two] = deg === 60 ? [fr(1, 2), rad(1, 3), rad(5, 3)] : deg === 90 ? ['0', rad(1, 2), rad(3, 2)] : [`−${fr(1, 2)}`, rad(2, 3), rad(4, 3)];
      const [level, by] = [mid + ((deg - 90) / 30) * (R / 2), `cos ${fr('πt', T / 2)}`];
      return num(`観覧車に乗ってから $t$ 分後の高さを $y$ m とすると、$y = ${mid} − ${R} ${by}$ です。図は、1 周ぶんのグラフです。${first ? `高さが初めて ${level} m になるのは、何分後？` : `高さが ${level} m 以上なのは、1 周のうち何分間？`}`, first ? t : T - 2 * t, `$${mid} − ${R} ${by} = ${level}$ から、$${by} = ${value}$ です。${first ? `初めてこの値になるのは $${fr('πt', T / 2)} = ${one}$ のときなので、$t = ${t}$ です。` : `1 周のうちでは、$${fr('πt', T / 2)}$ が $${one}$ と $${two}$ のときです。$t = ${t}$ から $t = ${T - t}$ までなので、${T - 2 * t} 分間です。`}`, {
        unit: first ? '分後' : '分間',
        fig: <Plane x={[0, T]} y={[0, top + 0.3 * R]} h={190} num={0} grid={0} names={['$t$', '$y$']} xt={[[T / 2, n(T / 2)], [T, n(T)]]} yt={[[mid, n(mid)], [top, n(top)]]} curves={[{ f: (x) => mid - R * Math.cos((2 * PI * x) / T), c: 'blue' }]} segs={[{ a: [0, level], b: [T, level], c: 'red', dash: true, name: `${level} m` }]} label={`山が 1 つのグラフ。0 分に高さ ${low} m で始まり、${T / 2} 分にいちばん高い ${top} m、${T} 分にまた ${low} m になる。高さ ${level} m の所に、点線がある`} />,
      });
    }
    const [a, b] = r.pick([[1, 2], [1, 3], [2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [3, 4], [4, 1], [4, 2], [4, 3], [2, 4], [1, 4]]);
    const [fn, f] = r.pick<[string, (x: number) => number]>([['sin', Math.sin], ['cos', Math.cos]]);
    return num(`図は $y = a ${fn} bx$ のグラフです。$a$, $b$ はどちらも正の数です。いくつ？`, [a, b], `いちばん高い所が ${a} なので、$a = ${a}$。0 から $2π$ までに、同じ形を ${b} 回くり返すので、$b = ${b}$ です。`, {
      parts: [['$a =$'], ['$b =$']],
      fig: <Plane x={[0, 2 * PI]} y={[-4.5, 4.5]} h={210} num={0} grid={[PI / 2, 1]} xt={[[PI / 2, `$${fr('π', 2)}$`], [PI, '$π$'], [(3 * PI) / 2, `$${fr('3π', 2)}$`], [2 * PI, '$2π$']]} yt={[[-4, '−4'], [-2, '−2'], [2, '2'], [4, '4']]} curves={[{ f: (x) => a * f(b * x), c: 'blue' }]} label={`波のグラフ。いちばん高い所は ${a}、いちばん低い所は −${a}。0 から 2π までに、同じ形が ${b} 回`} />,
    });
  },
  // 相互関係
  (r) => {
    const [p, q, c] = r.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]]);
    const [know, ask] = r.pick([['sin', 'cos'], ['cos', 'sin']]);
    const [area, sin, cos] = r.pick<[string, number, number]>([[`${fr('π', 2)} < θ < π`, 1, -1], [`π < θ < ${fr('3π', 2)}`, -1, -1], [`${fr('3π', 2)} < θ < 2π`, -1, 1]]);
    const [s, t] = know === 'sin' ? [sin, cos] : [cos, sin];
    const text = (v: number, m: number) => `${v < 0 ? '−' : ''}${fr(m, c)}`;
    return frac(`$${area}$ で、$${know} θ = ${text(s, p)}$ のとき、$${ask} θ$ の値は？`, [t * q, c], `$${ask}^2 θ = 1 − ${know}^2 θ = 1 − ${fr(p * p, c * c)} = ${fr(q * q, c * c)}$。この範囲では $${ask} θ$ は${t > 0 ? '正' : '負'}なので、$${ask} θ = ${text(t, q)}$`, { neg: true });
  },
] satisfies Drill;
