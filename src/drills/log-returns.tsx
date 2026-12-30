import { Bars, Plane, type P2 } from '../lib/charts';
import { n, num, pick, term, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range, tidy } from '../lib/svg';

/** 自然対数。小数第 3 位まで */
const ln = (x: number) => Math.round(Math.log(x) * 1000) / 1000;
/** e の x 乗。小数第 2 位まで */
const ex = (x: number) => Math.round(Math.exp(x) * 100) / 100;
const up = (a: number, b: number) => a - b;
/** 小数の桁をそろえて書く */
const show = (v: number, places: number) => v.toFixed(places).replace('-', '−');

/** 倍率と、その自然対数の表 */
const LogTab = ({ xs }: { xs: number[] }) => <Tab head={['倍率 $x$', '$log_e x$']} rows={xs.map((x) => [n(x), show(ln(x), 3)])} label={`倍率と自然対数の表。${xs.map((x) => `${n(x)} の対数は ${n(ln(x))}`).join('、')}`} />;
/** 指数と、e の何乗かの表 */
const ExpTab = ({ xs }: { xs: number[] }) => <Tab head={['$x$', '$e^x$']} rows={xs.map((x) => [n(x), show(ex(x), 2)])} label={`e の x 乗の表。${xs.map((x) => `x が ${n(x)} のとき ${n(ex(x))}`).join('、')}`} />;

/** 前の額、あとの額 (万円)。倍率が、対数の表にある数になる組 */
const TABLE = [0.4, 0.5, 0.8, 1.25, 1.5, 1.6, 2, 2.5];
const MOVES = range(40, 200, 20).flatMap((a) => TABLE.map((x) => ({ a, x, b: tidy(a * x) }))).filter(({ b }) => b % 10 === 0);
/** 2 年の対数収益率。表の値どうしを掛けても、和で引いた値と同じ小数第 2 位になる組 */
const STEPS = range(-0.7, 0.7, 0.1).filter((v) => v !== 0);
const SUMS = STEPS.flatMap((a) => STEPS.map((b) => ({ a, b, sum: tidy(a + b) }))).filter(({ a, b, sum }) => a * b < 0 && sum !== 0 && Math.round(ex(a) * ex(b) * 100) / 100 === ex(sum));
/** 行って戻る額 (万円) */
const TRIPS = [[100, 200], [80, 100], [50, 200], [40, 100], [20, 100], [100, 160]].flatMap(([a, b]) => [[a, b], [b, a]]);

export default [
  // 倍率を、対数収益率に直す
  (r) => {
    const { a, b, x } = r.pick(MOVES);
    // 逆数は、割り切れるときだけ表に入れる (1.5 の逆数は 0.666…)
    const xs = [x, tidy(1 / x), ...r.shuffle(TABLE)].filter((v, i, all) => all.indexOf(v) === i && Number.isInteger(tidy(v * 1000))).slice(0, 5).sort(up);
    return num(`例として、資産が ${a} 万円から ${b} 万円になりました。対数収益率は？ 表を使ってください。対数収益率は、倍率の自然対数 $log_e x$ (ln とも書く) です。`, ln(x), `倍率は、あとの額 ÷ 前の額です。$${b} ÷ ${a} = ${x}$ なので、表から $log_e ${x} ≒ ${n(ln(x))}$ です。${x < 1 ? '減ったときは、負の数になります。' : '増えたときは、正の数になります。'}`, { neg: true, fig: <LogTab xs={xs} /> });
  },
  // 続けて起きた分は、足す
  (r) => {
    const vs = Array.from({ length: 4 }, () => r.signed(6) * 0.05).map(tidy);
    const sum = tidy(vs.reduce((s, v) => s + v, 0));
    return num('図は、ある資産の月ごとの対数収益率の例です。4 か月を通した対数収益率は？ 負のときは、− を付けて答えてください。', sum, `対数収益率は、続けて起きた分をそのまま足せます。$${n(vs[0])}${vs.slice(1).map((v) => term(v)).join('')} = ${n(sum)}$ なので、${n(sum)} です。`, { neg: true, fig: <Bars min={-0.3} max={0.3} step={0.1} minor={0.05} data={vs.map((v, i): [string, number] => [`${i + 1} 月`, v])} /> });
  },
  // 足してから、倍率に戻す
  (r) => {
    const { a, b, sum } = r.pick(SUMS);
    const xs = [sum, a, b, tidy(-sum), tidy(a - b), tidy(b - a), 0.1, -0.1].filter((v, i, all) => all.indexOf(v) === i && Math.abs(v) <= 1).slice(0, 5).sort(up);
    return num(`例として、対数収益率が 1 年目は ${n(a)}、2 年目は ${n(b)} でした。2 年で、額は何倍になった？ 表の値で答えてください。`, ex(sum), `まず足して、$${n(a)}${term(b)} = ${n(sum)}$ です。対数を倍率に戻すには、$e$ をその数だけ累乗します。表から $e^{${n(sum)}} ≒ ${show(ex(sum), 2)}$ なので、約 ${ex(sum)} 倍です。`, { unit: '倍', fig: <ExpTab xs={xs} /> });
  },
  // ふつうの収益率との差は、0 から離れるほど大きい
  (r) => {
    const gap = (x: number) => x - Math.log(1 + x);
    const most = r.pick([true, false]);
    const xs = r.pick([[-0.6, -0.2, 0.6], [-0.6, -0.4, 0.2], [-0.6, 0.2, 0.6], [-0.4, -0.2, 0.4], [-0.5, 0.2, 0.5], [-0.4, 0.2, 0.8], [-0.2, 0.4, 0.8], [-0.6, 0.2, 0.8]]);
    const order = [...xs].sort((a, b) => (most ? gap(b) - gap(a) : gap(a) - gap(b)));
    const rate = (x: number) => `${n(tidy(x * 100))}%`;
    const [best] = order;
    return pick(`図の横は収益率 $x$、縦は対数収益率です。曲線は $y = log_e (1 + x)$、点線は $y = x$ です。2 つの差がいちばん${most ? '大きい' : '小さい'}点は、収益率が何 % の点？`, order.map(rate), `差は、点から点線までの、たての長さです。${rate(best)} の点は、縦が約 ${n(ln(1 + best))} で、${n(best)} との差は約 ${n(tidy(best - ln(1 + best)))} です。${most ? '0 から離れるほど差は開き、同じ大きさの動きなら、下げのほうが大きくちがいます。' : '0 に近い動きでは、2 つはほぼ同じ数です。'}`, {
      fig: <Plane x={[-0.75, 0.95]} y={[-1.2, 0.95]} h={210} grid={[0.25, 0.25]} zero xt={[[-0.5, '−50%'], [0.5, '50%']]} yt={[[-1, '−1'], [0.5, '0.5']]} names={['収益率', '対数収益率']} curves={[{ f: (x) => x, c: 'soft', dash: true }, { f: (x) => Math.log(1 + x), c: 'blue' }]} segs={xs.map((x) => ({ a: [x, x] as P2, b: [x, Math.log(1 + x)] as P2, c: 'red' as const }))} points={xs.map((x) => ({ at: [x, Math.log(1 + x)] as P2, name: rate(x), d: (x < 0 ? [2.5, 13] : [2, 9]) as P2 }))} label={`点線は、原点を通る直線 y = x。曲線は原点で点線に接し、ほかでは点線より下にある。曲線の上の点は、${xs.map((x) => `収益率 ${rate(x)} (${n(x)}) で高さ約 ${n(ln(1 + x))}`).join('、')}`} />,
    });
  },
  // 行って戻ると、対数では符号だけが逆になる
  (r) => {
    const [a, b] = r.pick(TRIPS);
    const [go, back] = [b / a, a / b].map((v) => tidy((v - 1) * 100));
    const [there, home] = [ln(b / a), ln(a / b)];
    const plus = (v: number) => (v > 0 ? `+${v}` : n(v));
    return num(`例として、${a} 万円が ${b} 万円になり、また ${a} 万円に戻りました。行きの収益率は ${plus(go)}%、対数収益率は ${n(there)} です。帰りの収益率と、対数収益率は？`, [back, home], `帰りの倍率は $${a} ÷ ${b} = ${tidy(a / b)}$ なので、収益率は ${plus(back)}% です。行きと帰りの対数収益率は、足すと 0 になるので、符号だけが逆の ${n(home)} です。`, { neg: true, parts: [['収益率', '%'], ['対数収益率']] });
  },
] satisfies Drill;
