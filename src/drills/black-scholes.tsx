import { Plane } from '../lib/charts';
import { look, n, num, pick, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range, tidy } from '../lib/svg';
import { bell, call, N } from '../plays/bell-price';

/** 小数第 4 位までにした N(d)。画面には、終わりの 0 も書く */
const four = (d: number) => Math.round(N(d) * 10000) / 10000;
/** 0.1 円の位の、四捨五入の境目から 0.01 円より離れているか */
const clear = (v: number) => Math.abs(v * 10 - Math.floor(v * 10) - 0.5) > 0.1;
/** 式に入れる組。4 けたの N で計算した値段 rough と、くわしい値段が、0.1 円の位まで同じになるものだけ */
const PRICES = [100, 200].flatMap((s) => range(80, 120, 10).flatMap((p) => [0.1, 0.15, 0.2, 0.25, 0.3, 0.4].map((wide) => {
  const [k, d] = [(s * p) / 100, Math.log(100 / p) / wide + wide / 2];
  const [a, b] = [four(d), four(d - wide)];
  return { s, k, a, b, rough: tidy(s * a - k * b), exact: call(s, k, wide) };
}))).filter(({ rough, exact }) => exact > 1 && clear(rough) && clear(exact) && Math.round(rough * 10) === Math.round(exact * 10));
/** 近い式 0.4Sσ√T の値が整数で、くわしい値段を整数にしたものと同じになる組 */
const NEAR = [50, 100, 200, 250, 500, 1000].flatMap((s) => [0.1, 0.15, 0.2, 0.25, 0.3, 0.4].flatMap((swing) => [0.25, 2.25, 4, 9].map((years) => {
  const root = Math.sqrt(years);
  return { s, swing, years, root, one: tidy(0.4 * s * swing), price: tidy(0.4 * s * swing * root), exact: call(s, s, swing * root) };
}))).filter(({ one, price, exact }) => Number.isInteger(one) && Number.isInteger(price) && Math.abs(price - exact) < 0.45);

/** 式に入れる数の表 */
const Parts = ({ s, k, a, b }: { s: number; k: number; a: number; b: number }) => <Tab label="式に入れる数" head={['株価 $S$', '行使価格 $K$', '$N(d_1)$', '$N(d_2)$']} rows={[[`${s} 円`, `${k} 円`, a.toFixed(4), b.toFixed(4)]]} />;
/** 釣り鐘の曲線の、from から to までに色を付けた図。縦を 0 のすぐ上から始めて、原点の O を出さない (O に近い目もりの字が消えるため) */
const shade = (from: number, to: number, marks: number[], label: string, small?: boolean) => (
  <Plane x={[-3.5, 3.5]} y={[0.0001, 0.45]} h={small ? 110 : 140} small={small} num={0} grid={0} xt={marks.map((z) => [z, n(z)])} yt={[]} names={['$z$', '']} curves={[{ f: bell, c: 'blue' }]} fill={[{ f: bell, from, to }]} label={`釣り鐘の曲線。${label}に色がある`} />
);

export default [
  // 式に数を入れる
  (r) => {
    const { s, k, a, b, rough } = r.pick(PRICES);
    const [get, pay] = [tidy(s * a), tidy(k * b)];
    return num(`1 年後に ${k} 円で買う権利の値段 $S N(d_1) − K N(d_2)$ は何円？ 表の数で計算し、小数第 1 位までの概数で答えます。揺れは変わらず、利息も手数料も配当も無いとします。`, Math.round(rough * 10) / 10, `受け取る株の分は $${s} × ${a.toFixed(4)} = ${get}$、払うお金の分は $${k} × ${b.toFixed(4)} = ${pay}$ です。$${get} − ${pay} = ${rough}$ で、約 ${rough.toFixed(1)} 円です。`, { unit: '円', fig: <Parts s={s} k={k} a={a} b={b} /> });
  },
  // N(d) が表す面積
  (r) => {
    if (r.pick([true, false])) {
      const d = r.pick([-1.5, -1, 1, 1.5]); // 0.5 だと、目もりの字が 0 に重なる
      const [low, high] = d > 0 ? [0, d] : [d, 0];
      return look(`$N(d)$ は、釣り鐘の曲線で $d$ より左の面積です。$N(${n(d)})$ を表す図は？`, [
        shade(-3.5, d, [d], `${n(d)} より左`, true), shade(d, 3.5, [d], `${n(d)} より右`, true), shade(-3.5, -d, [-d], `${n(-d)} より左`, true), shade(low, high, [low, high], `${n(low)} から ${n(high)} まで`, true),
      ], `$N(${n(d)})$ は、横の目もりの ${n(d)} より左にある部分全部の面積です。${d > 0 ? '真ん中より右まで入るので、$0.5$ より大きくなります。' : '真ん中より左だけなので、$0.5$ より小さくなります。'}`);
    }
    const size = r.pick(range(0.1, 2, 0.1));
    const d = r.pick([size, -size]);
    const known = four(d);
    return num(`$N(d)$ は、釣り鐘の曲線で $d$ より左の面積です。図の色の部分は $N(${n(d)}) = ${known.toFixed(4)}$ です。曲線は左右対称で、全体の面積は 1 です。$N(${n(-d)})$ は？`, tidy(1 - known), `左右を裏返すと、${n(-d)} より左の面積は、${n(d)} より右の面積と同じです。全体の 1 から、色の部分を引きます。$1 − ${known.toFixed(4)} = ${tidy(1 - known)}$`, { fig: shade(-3.5, d, [d], `${n(d)} より左`) });
  },
  // 揺れと権利の値段のグラフを読む
  (r) => {
    const s = r.pick([50, 100, 200, 500, 1000]);
    const price = (v: number) => tidy((s * v * 0.4) / 100); // 目もりで読んだ値段。揺れ 5% ごとに 1 目もり
    const fig = <Plane x={[0, 45]} y={[0, price(50)]} h={170} grid={[5, price(5)]} names={['揺れ (%)', '値段 (円)']} xt={range(10, 40, 10).map((v) => [v, String(v)])} yt={range(10, 40, 10).map((v) => [price(v), String(price(v))])} curves={[{ f: (v) => (v > 0 ? call(s, s, v / 100) : 0), c: 'blue' }]}
      label={`横が 1 年の揺れ (%)、縦が権利の値段 (円) のグラフ。原点から、ほぼまっすぐ右上がり。${range(10, 40, 10).map((v) => `揺れ ${v}% で約 ${price(v)} 円`).join('、')}`} />;
    const about = `グラフは、株価も行使価格も ${s} 円、満期まで 1 年で、利息も配当も無いときの、買う権利の値段です。`;
    const kind = r.int(0, 2);
    if (kind === 0) {
      const v = r.pick([10, 15, 20, 25, 30, 35, 40]);
      return num(`${about}揺れが ${v}% のとき、値段は約何円？ いちばん近い目もりで答えます。`, price(v), `横の ${v}% から上へ進み、線に当たった所の高さを読みます。約 ${price(v)} 円です。株価と行使価格が同じなら、値段は揺れにほぼ比例します。`, { unit: '円', fig });
    }
    if (kind === 1) {
      const v = r.pick([15, 20, 25, 30, 35, 40]);
      return num(`${about}値段が約 ${price(v)} 円のとき、揺れは約何 %？ いちばん近い目もりで答えます。`, v, `縦の ${price(v)} 円から横へ進み、線に当たった所の目もりを読みます。約 ${v}% です。式は揺れから値段を出しますが、このように、値段から揺れを逆に求めることもできます。`, { unit: '%', fig });
    }
    const [a, b] = r.pick([[10, 20], [10, 30], [20, 30], [20, 40], [10, 40], [30, 40]]);
    const wider = r.pick([true, false]);
    return num(`${about}揺れが ${wider ? a : b}% から ${wider ? b : a}% に変わると、値段は約何円${wider ? '高く' : '低く'}なる？ いちばん近い目もりで読みます。`, price(b - a), `揺れ ${a}% で約 ${price(a)} 円、${b}% で約 ${price(b)} 円です。差は $${price(b)} − ${price(a)} = ${price(b - a)}$ 円です。揺れが${wider ? '大きくなると高く' : '小さくなると低く'}なります。`, { unit: '円', fig });
  },
  // 年数は √ で効く
  (r) => {
    const { s, swing, years, root, one, price } = r.pick(NEAR);
    return num(`株価と行使価格が同じ $S$ 円で、利息も配当も無く、揺れが変わらないなら、買う権利の値段は約 $0.4Sσ√T$ 円です。$S = ${s}$、1 年の揺れ $σ = ${swing}$、満期までの年数 $T = ${years}$ なら、約何円？`, price, `$√{${years}} = ${root}$ なので、$0.4 × ${s} × ${swing} × ${root} = ${price}$ で、約 ${price} 円です。1 年なら約 ${one} 円です。年数が ${years} 倍になると、値段は約 ${root} 倍です。揺れの広がりが、年数の平方根に比例するからです。`, { unit: '円' });
  },
  // 揺れが大きいほど高いわけ
  (r) => {
    if (r.pick([true, false])) {
      const [a, b] = r.pick([[10, 20], [15, 30], [20, 40], [10, 30], [20, 30], [25, 50]]);
      return pick(`いまの株価は同じで、1 年の揺れだけが ${a}% から ${b}% に大きくなると、買う権利の値段は高くなります。なぜ？`, ['値打ちは、上には増えるが、0 円より下がらないから', '揺れが大きいほど、株価の平均が上がっていくから', '揺れが大きいほど、上がる重みが増えていくから', '株価が下がったときの損も、値打ちに足されるから'], `大きく上がったときの値打ちは、揺れとともに増えます。大きく下がったときは、使わないので 0 円のままです。だから、重みを付けた平均が大きくなります。売った側から見ると、払う額が増えます。`);
    }
    const m = r.pick([1, 2, 5, 10]);
    const [a, b] = r.some(2, 1, 4).sort((x, y) => x - y).map((v) => v * 10 * m);
    const [now, low, high] = [100 * m, tidy(a / 2), tidy(b / 2)];
    return num(`いま ${now} 円の株 A と B があり、1 年後に A は ${now + a} 円か ${now - a} 円、B は ${now + b} 円か ${now - b} 円です。利息が無ければ、上と下の重みは半分ずつです。${now} 円で買う権利の値段は、B のほうが何円高い？`, high - low, `A の権利は、値打ち ${a} 円と 0 円の平均で ${low} 円です。B の権利は、${b} 円と 0 円の平均で ${high} 円です。差は $${high} − ${low} = ${high - low}$ 円です。揺れが大きくても、下がったときの値打ちは 0 円で止まります。`, { unit: '円' });
  },
] satisfies Drill;
