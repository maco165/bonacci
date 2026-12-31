import { Plane } from '../lib/charts';
import { look, n, num, rat, type Drill } from '../lib/drill';
import { tidy } from '../lib/svg';

/** e の −p 乗の、問いに書く近い値 [p, 値] */
const POWERS = [[0.5, 0.607], [1, 0.368], [1.5, 0.223], [2, 0.135]];
/** 同じ時間がたつごとに掛かる割合と、始めの差。2 回掛けても整数になるもの */
const SHRINKS: [number, number, number[]][] = [[3, 4, [32, 48, 64, 80]], [2, 3, [36, 45, 54, 63, 72]], [4, 5, [50, 75]], [3, 5, [50, 75]], [1, 3, [54, 63, 72]]];
const TRIPLES = [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17], [15, 8, 17], [9, 12, 15], [12, 9, 15]];

/** 変わり方 1 つ。law は方程式、f はその解、say は図の説明 */
type Way = { law: string; f: (t: number) => number; say: string; why: string };
/** m との差に比例する速さで、m に近づく */
const toward = (s: number, m: number, k: number): Way => {
  const [down, v] = [s > m, tidy(k * (m - s))];
  return {
    law: `y′ = −${k}${m ? `(y − ${m})` : 'y'}`, f: (t) => m + (s - m) * Math.exp(-k * t), say: `${down ? '右下がり' : '右上がり'}の曲線で、傾きがゆるくなり、${m} に近づく`,
    why: `$y = ${s}$ のとき $y′ = −${k} × ${m ? `(${s} − ${m})` : s} = ${n(v)}$ なので、始めは${down ? '下' : '上'}がります。$y$ が ${m} に近づくと $y′$ は 0 に近づくので、傾きがゆるくなり、${m} に近づいていきます。`,
  };
};
/** いまの値に比例して増える */
const grow = (s: number, k: number): Way => ({ law: `y′ = ${k}y`, f: (t) => s * Math.exp(k * t), say: '右上がりの曲線で、傾きが急になっていく', why: `$y = ${s}$ のとき $y′ = ${k} × ${s} = ${n(tidy(k * s))}$ なので、始めは上がります。$y$ が大きくなるほど $y′$ も大きくなるので、傾きが急になっていきます。` });
/** 同じ速さで変わり続ける */
const steady = (s: number, c: number): Way => ({ law: `y′ = ${n(c)}`, f: (t) => s + c * t, say: `${c < 0 ? '右下がり' : '右上がり'}の直線`, why: `$y′$ は、$y$ がいくつでも ${n(c)} です。傾きが変わらないので、直線になります。$t$ が 1 増えるごとに、${Math.abs(c)} ずつ${c < 0 ? '下' : '上'}がります。` });

export default [
  // いまの差から、冷める速さを求める。または、1 分ずつ進める
  (r) => {
    const now = r.pick([true, true, false]);
    const [gap, k] = [10 * r.int(2, 7), r.pick(now ? [0.05, 0.1, 0.2] : [0.1, 0.2])];
    const [rate, law] = [tidy(k * gap), `$y′ = −${k}y$`];
    if (now) {
      const room = r.int(16, 25);
      return num(`室温 ${room} 度の部屋に、${room + gap} 度のお茶があります。$t$ 分後の部屋との差 $y$ 度は、${law} に従います。いま、1 分に何度の速さで冷めている？`, rate, `いまの差は、$${room + gap} − ${room} = ${gap}$ 度です。$y′ = −${k} × ${gap} = −${rate}$ なので、1 分に ${rate} 度の速さで冷めています。お茶の温度ではなく、部屋との差に比例します。`, { unit: '度' });
    }
    const [one, less] = [tidy(gap - rate), tidy(k * (gap - rate))];
    const two = tidy(one - less);
    return num(`お茶と部屋の温度差 $y$ 度は、${law} に従います ($t$ の単位は分)。いまの差は ${gap} 度です。1 分間は速さが変わらないとして、1 分ずつ計算すると、2 分後の差は何度？`, two, `1 分で、差の ${k} 倍が減ります。$${gap} − ${rate} = ${one}$、$${one} − ${less} = ${two}$ で、${two} 度です。式で求めた値は約 ${n(+(gap * Math.exp(-2 * k)).toFixed(1))} 度で、近い値になります。`, { unit: '度' });
  },
  // 式から、先の温度か、半分になる時間を求める
  (r) => {
    if (r.pick([true, true, false])) {
      const [p, near] = r.pick(POWERS);
      const [k, gap, room] = [r.pick(Number.isInteger(p) ? [0.05, 0.1, 0.2] : [0.05, 0.1]), 10 * r.int(3, 6), r.int(16, 25)];
      const t = tidy(p / k);
      const [y, ans] = [tidy(gap * near), room + Math.round(gap * near)];
      return num(`室温 ${room} 度の部屋で、お茶と部屋の温度差は、$t$ 分後に $y = ${gap}e^{−${k}t}$ 度です。${t} 分後のお茶は約何度？ $e^{−${p}} ≒ ${near}$ として、四捨五入した整数で答えます。`, ans, `$t = ${t}$ を入れると、差は $${gap} × e^{−${p}} ≒ ${gap} × ${near} = ${y}$ で、約 ${Math.round(y)} 度です。室温を足して、$${room} + ${Math.round(y)} = ${ans}$ 度です。`, { unit: '度' });
    }
    const [k, gap] = [r.pick([0.03, 0.04, 0.05, 0.08, 0.1, 0.12, 0.15, 0.2]), 10 * r.int(3, 7)];
    const t = tidy(0.693 / k);
    return num(`お茶と部屋の温度差は、$t$ 分後に $y = ${gap}e^{−${k}t}$ 度です。差が始めの半分になるのは、約何分後？ $log_e 2 ≒ 0.693$ として、小数第 1 位まで答えます。`, +t.toFixed(1), `$e^{−${k}t} = {1|2}$ の両辺の自然対数を取ると、$−${k}t = −log_e 2$ です。$t ≒ 0.693 ÷ ${k} = ${t}$ なので、約 ${t.toFixed(1)} 分後です。始めの差が何度でも、同じ時間で半分になります。`, { unit: '分後' });
  },
  // 図から、同じ時間ごとの割合を読んで、その先を求める
  (r) => {
    const [half, T] = [r.pick([true, false]), r.int(4, 12)];
    const [p, q, starts] = half ? [1, 2, [40, 48, 56, 64, 72, 80]] : r.pick(SHRINKS);
    const s = r.pick(starts);
    const next = (s * p) / q;
    const times = half ? r.int(2, 3) : 2;
    const goal = (s * p ** times) / q ** times;
    const fig = (
      <Plane x={[0, 3.2 * T]} y={[0, 90]} h={190} grid={0} names={['$t$ (分)', '$y$ (度)']} xt={(half ? [T] : [T, 2 * T]).map((v) => [v, n(v)])} yt={[[s, n(s)], [next, n(next)]]} curves={[{ f: (t) => s * (p / q) ** (t / T), to: 1.3 * T, c: 'blue' }]}
        segs={[{ a: [0, next], b: [T, next], dash: true, c: 'soft' }, { a: [T, 0], b: [T, next], dash: true, c: 'soft' }]} points={[{ at: [T, next], c: 'blue' }]} label={`右下がりの曲線。差 $y$ は、$t = 0$ で ${s}、$t = ${T}$ で ${next}。その先は、かかれていない`} />
    );
    const head = `図は、お茶と部屋の温度差 $y$ 度のグラフの、始めの部分です。$y′ = −ky$ ($k$ は正の数) に従うとき、`;
    if (half) return num(`${head}差が ${n(goal)} 度になるのは何分後？`, T * times, `${T} 分で、${s} 度から ${next} 度へ、半分になりました。$y = ${s}e^{−kt}$ なので、どこから測っても、${T} 分ごとに半分になります。${Array.from({ length: times + 1 }, (_, i) => n(s / 2 ** i)).join(' → ')} と ${times} 回なので、$${T} × ${times} = ${T * times}$ 分後です。`, { unit: '分後', fig });
    return num(`${head}${2 * T} 分後の差は何度？`, goal, `${T} 分で、${s} 度から ${next} 度へ、$${rat(p, q)}$ 倍になりました。$y = ${s}e^{−kt}$ なので、次の ${T} 分でも $${rat(p, q)}$ 倍になり、$${next} × ${rat(p, q)} = ${goal}$ 度です。同じになるのは、減る量ではなく、割合です。`, { unit: '度', fig });
  },
  // 方程式と始めの値に合うグラフを選ぶ
  (r) => {
    const [k, high, m] = [r.pick([0.05, 0.1, 0.2]), r.pick([true, false]), r.pick([20, 40])];
    const s = high ? r.pick([60, 80]) : 20;
    const [w, ways] = high ? [2 / k, [toward(s, m, k), toward(s, 0, k), toward(s, 100, k), steady(s, tidy((-s * k) / 2))]] : [1.5 / k, [toward(s, 40 + m, k), toward(s, 0, k), grow(s, k), steady(s, tidy(40 * k))]];
    const [right, ...others] = r.shuffle(ways);
    const levels = high ? [m, s, 100] : [s, 40 + m];
    const draw = ({ f, say }: Way) => {
      const mid = f(1 / k);
      return <Plane small x={[0, w]} y={[0, 108]} h={124} grid={[w * 2, 20]} names={['$t$', '$y$']} xt={[[1 / k, n(tidy(1 / k))]]} yt={levels.map((v) => [v, n(v)])} curves={[{ f, c: 'blue' }]} label={`${say}。高さは、$t = 0$ で ${s}、$t = ${tidy(1 / k)}$ で${Math.abs(mid - Math.round(mid)) > 1e-9 ? '約' : ''} ${Math.round(mid)}`} />;
    };
    return look(`$${right.law}$ で、$t = 0$ のとき $y = ${s}$ です。合うグラフは？`, [right, ...others].map(draw), right.why);
  },
  // 2 つの文字を左右に分けて、両方を積分する
  (r) => {
    if (r.pick([true, false, false])) {
      const [c, a] = [10 * r.int(1, 9), r.pick([-0.5, -0.3, -0.2, -0.1, -0.05, 0.03, 0.05, 0.1])];
      return num(`$y′ = ${n(a)}y$ で、$t = 0$ のとき $y = ${c}$ です。解を $y = Ce^{at}$ と書くと、$C$ と $a$ は？`, [c, a], `${'${1|y}'} dy = ${n(a)} dt$ と分けて、両辺を積分します。$log_e y$ は $${n(a)}t$ と決まった数の和なので、$y = Ce^{${n(a)}t}$ の形です。$t = 0$ のとき $y = C$ なので、$C = ${c}$、$a = ${n(a)}$ です。`, { neg: true, parts: [['$C =$'], ['$a =$']] });
    }
    const [a, b, c] = r.pick(TRIPLES);
    const up = r.pick([true, false]);
    const [from, to, sign] = up ? [a, c, ''] : [c, a, '−'];
    return num(`${'${dy|dx}'} = ${sign}{x|y}$ ($y > 0$) で、$x = 0$ のとき $y = ${from}$ です。$x = ${b}$ のときの $y$ は？`, to, `$y dy = ${sign}x dx$ と分けて、両辺を積分して 2 倍すると、$y^2 = ${sign}x^2 + C$ です。$x = 0$ のとき $y = ${from}$ なので、$C = ${from ** 2}$。$x = ${b}$ では $y^2 = ${up ? `${b ** 2} + ${from ** 2}` : `${from ** 2} − ${b ** 2}`} = ${to ** 2}$ で、$y > 0$ なので、$y = ${to}$ です。`);
  },
] satisfies Drill;
