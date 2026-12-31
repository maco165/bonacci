import { Bars, Lines } from '../lib/charts';
import { n, num, pick, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range, tidy } from '../lib/svg';

/** p% 動いたときの倍率。20 なら 1.2、−30 なら 0.7 */
const times = (p: number) => tidy(1 + p / 100);
/** 文に書く動き。「20% 上がり」「30% 下がり」 */
const moved = (p: number) => `${Math.abs(p)}% ${p > 0 ? '上がり' : '下がり'}`;
const SIGN = '減ったときは、− を付けて答えてください。';

/** 1 年の始めの額、終わりの額、収益率 (%)。率が整数になる組 */
const YEARS = range(40, 200, 10).flatMap((a) => range(40, 200, 10).map((b) => ({ a, b, p: tidy(((b - a) / a) * 100) }))).filter(({ p }) => Number.isInteger(p) && Math.abs(p) >= 10 && Math.abs(p) <= 75);
/** 3 年の収益率。全体の率が整数で、率をただ足した数とはちがう組 */
const RATES = range(-50, 60, 10).filter(Boolean);
const THREES = RATES.flatMap((a) => RATES.flatMap((b) => RATES.map((c) => ({ rates: [a, b, c], all: tidy((times(a) * times(b) * times(c) - 1) * 100) })))).filter(({ rates: [a, b, c], all }) => Number.isInteger(all) && all !== a + b + c && Math.min(a, b, c) < 0 && Math.max(a, b, c) > 0);
/** 2 年の収益率と、1 年あたりの率 (幾何平均)。倍率の積が、きれいな 2 乗になる組 */
const EVEN: [number, number, number][] = [[60, -10, 20], [80, -20, 20], [140, -40, 20], [150, -10, 50], [80, 25, 50], [120, -45, 10], [25, -20, 0], [100, -50, 0], [35, -40, -10], [8, -25, -10], [60, -60, -20], [40, -65, -30], [80, -80, -40], [-10, -60, -40], [25, -80, -50]];
/** A と B の、2 年の収益率 (%) の表 */
const Rates = ({ a, b }: { a: number[]; b: number[] }) => {
  const [as, bs] = [a, b].map((vs) => vs.map((v) => `${n(v)}%`));
  return <Tab head={['', '1 年目', '2 年目']} rows={[['A', ...as], ['B', ...bs]]} label={`1 年目と 2 年目の収益率の表。A は ${as.join('、')}。B は ${bs.join('、')}`} />;
};

export default [
  // 上がって下がったあとの額。2 回目は、1 回目のあとの額がもとになる
  (r) => {
    const [up, down] = r.pick([[10, 10], [20, 20], [30, 30], [40, 40], [50, 50], [60, 60], [20, 10], [50, 20], [50, 40], [60, 50], [20, 50], [25, 40], [25, 20], [100, 50]]);
    const start = r.pick([100, 200, 300, 400, 500]);
    const [p, q] = r.pick([true, false]) ? [up, -down] : [-down, up];
    const mid = tidy(start * times(p));
    const ans = tidy(mid * times(q));
    return num(`例として、${start} 万円の資産が、1 年目に ${moved(p)}、2 年目に ${moved(q)}ました。2 年後は何万円？`, ans, `1 年目の終わりは $${start} × ${times(p)} = ${mid}$ 万円です。2 年目の ${Math.abs(q)}% は、${start} 万円ではなく、この ${mid} 万円をもとにします。$${mid} × ${times(q)} = ${ans}$ なので、${ans} 万円です。`, { unit: '万円' });
  },
  // グラフから、1 年の収益率を読む
  (r) => {
    const { a, b, p } = r.pick(YEARS);
    const k = r.int(0, 3);
    const names = ['始め', '1 年後', '2 年後', '3 年後', '4 年後'];
    const vs: number[] = [];
    [vs[k], vs[k + 1]] = [a, b];
    // となりの年とは、10〜50 だけちがう額にする
    const step = (v: number) => r.pick(range(40, 200, 10).filter((w) => w !== v && Math.abs(w - v) <= 50));
    for (let i = k - 1; i >= 0; i--) vs[i] = step(vs[i + 1]);
    for (let i = k + 2; i < 5; i++) vs[i] = step(vs[i - 1]);
    return num(`図は、ある資産の額の例です。${names[k]}から ${names[k + 1]}までの 1 年の収益率 (増えた額 ÷ その 1 年の始めの額) は何 %？ ${SIGN}`, p, `${a} 万円が ${b} 万円になり、変わった額は $${b} − ${a} = ${n(b - a)}$ 万円です。その 1 年の始めの ${a} 万円で割ると、$${n(b - a)} ÷ ${a} = ${n(p / 100)}$ なので、${n(p)}% です。`, { unit: '%', neg: true, fig: <Lines max={200} step={50} minor={10} unit="万円" x={names} series={[{ values: vs }]} /> });
  },
  // 1 年ごとの収益率から、全体の収益率
  (r) => {
    const { rates, all } = r.pick(THREES);
    const sum = rates.reduce((s, v) => s + v, 0);
    return num(`図は、ある資産の 1 年ごとの収益率の例です。3 年を通した収益率は何 %？ ${SIGN}`, all, `率は足さずに、1 年ごとの倍率を掛けます。$${rates.map(times).join(' × ')} = ${times(all)}$ 倍なので、3 年を通すと ${n(all)}% です。率を足した ${n(sum)}% にはなりません。`, { unit: '%', neg: true, fig: <Bars min={-60} max={60} step={20} minor={10} unit="%" data={rates.map((v, i): [string, number] => [`${i + 1} 年目`, v])} /> });
  },
  // 1 年あたりの率は、倍率の積の平方根から (幾何平均)
  (r) => {
    const [x, y, ans] = r.pick(EVEN);
    const [p, q] = r.pick([[x, y], [y, x]]);
    const all = tidy(times(p) * times(q));
    return num(`例として、ある資産が 1 年目に ${moved(p)}、2 年目に ${moved(q)}ました。2 年とも同じ率で動いたとして、2 年後の額がこれと同じになるのは、1 年あたり何 % のとき？ 減るときは、− を付けて答えてください。`, ans, `2 年の倍率は $${times(p)} × ${times(q)} = ${all}$ です。2 乗して ${all} になる倍率は ${times(ans)} なので、1 年あたり ${n(ans)}% です。これが幾何平均で、ふつうの平均の ${n((p + q) / 2)}% とはちがいます。`, { unit: '%', neg: true });
  },
  // 率の平均が同じでも、残る額はちがう
  (r) => {
    const mean = r.pick([-10, 0, 10, 20]);
    const [d, e] = r.pick([true, true, false]) ? r.some(2, 0, 4).map((v) => v * 10) : Array(2).fill(r.int(1, 4) * 10);
    const a = r.shuffle([mean + d, mean - d]);
    const b = d === e ? [a[1], a[0]] : r.shuffle([mean + e, mean - e]);
    const [ta, tb] = [a, b].map(([p, q]) => tidy(times(p) * times(q)));
    const keep = ta === tb ? 2 : ta > tb ? 0 : 1;
    return pick(`表は、2 つの資産の 1 年ごとの収益率の例です。平均は、どちらも ${n(mean)}% です。始めの額が同じなら、2 年後の額が大きいのは？`, ['A', 'B', 'どちらも同じ'], `2 年の倍率は、A が $${a.map(times).join(' × ')} = ${ta}$、B が $${b.map(times).join(' × ')} = ${tb}$ です。${keep === 2 ? '年の順番が入れかわっているだけです。かけ算は、順番を変えても積が変わりません。' : `率の平均が同じでも、${'AB'[keep]} のほうが大きくなります。2 つの倍率の和が同じなら、積は、2 つが近いほど大きいからです。`}`, { keep, fig: <Rates a={a} b={b} /> });
  },
] satisfies Drill;
