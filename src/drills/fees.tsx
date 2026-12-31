import { Plane } from '../lib/charts';
import { look, num, pick, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** 1 回の倍率。5% 増えるなら 1.05、1% 引かれるなら 0.99 */
const times = (p: number) => tidy(1 + p / 100);
/** 四捨五入した整数が、くわしい値と、問いに書く値で同じになり、境目からもはなれているか */
const safe = (exact: number, told: number) => Math.round(exact) === Math.round(told) && [exact, told].every((v) => Math.abs((v % 1) - 0.5) >= 0.1);

/** 手数料 f% を n 年。k は、問いに書く倍率 (小数第 3 位まで) */
const YEARS = [0.5, 1, 1.5, 2, 3].flatMap((f) => [10, 15, 20, 25, 30, 35, 40].map((n) => ({ f, n, exact: (1 - f / 100) ** n, k: +((1 - f / 100) ** n).toFixed(3) }))).filter(({ exact, k }) => safe((1 - exact) * 100, (1 - k) * 100));

/** 100 万円が毎年 g% ずつ動き、毎年の終わりに f% を引かれたときの、t 年後の額 (万円) */
const sum = (g: number, f: number, t: number) => 100 * ((1 + g / 100) * (1 - f / 100)) ** t;
/** 図から読む差。[増え方, 手数料, 年, 正しい差, まちがいの差]。まちがいの 1 つ目は、100 万円の f% を n 回足した額 */
const GAPS: [number, number, number, number, number[]][] = [
  [5, 1, 20, 50, [20, 100, 220]], [5, 1, 25, 75, [25, 150, 260]], [5, 2, 20, 90, [40, 180, 260]], [5, 2, 25, 135, [50, 205, 340]], [5, 2, 30, 200, [60, 120, 430]],
  [4, 1, 30, 85, [30, 240, 325]], [4, 2, 25, 105, [50, 160, 265]], [4, 2, 30, 150, [60, 240, 320]],
  [3, 2, 20, 60, [40, 120, 180]], [3, 2, 30, 110, [60, 170, 240]],
];

/** 1 回に c% を引かれるのを n 回。k は残る倍率、back は元にもどるのに要る倍率 (どちらも小数第 3 位まで)。less と more は、答えになる整数の % */
const TRADES = [[0.1, 100], [0.1, 150], [0.1, 200], [0.1, 300], [0.1, 400], [0.1, 500], [0.2, 100], [0.2, 120], [0.2, 150], [0.2, 200], [0.2, 250], [0.3, 80], [0.3, 100], [0.3, 150], [0.5, 40], [0.5, 60], [0.5, 80]].map(([c, n]) => {
  const exact = (1 - c / 100) ** n;
  const k = +exact.toFixed(3);
  const back = +(1 / k).toFixed(3);
  return { c, n, k, back, less: Math.round((1 - k) * 100), more: Math.round((back - 1) * 100), ok: safe((1 - exact) * 100, (1 - k) * 100) && safe((1 / exact - 1) * 100, (back - 1) * 100) };
}).filter(({ ok }) => ok);

export default [
  // 1 年分の手数料と、残る額
  (r) => {
    const [m, g, f] = [r.pick([100, 200, 400, 500]), r.pick([-20, -10, 0, 5, 10, 20]), r.pick([1, 2])];
    const full = tidy(m * times(g));
    const fee = tidy((full * f) / 100);
    const move = g ? `1 年で ${Math.abs(g)}% ${g > 0 ? '増え' : '減り'}ました` : '1 年で、増えも減りもしませんでした';
    const first = g ? `残高は $${m} × ${times(g)} = ${full}$ 万円です。` : `残高は ${m} 万円のままです。`;
    const last = g > 0 ? `1 年の倍率は、$${times(g)} × ${times(-f)} = ${tidy(times(g) * times(-f))}$ です。` : `${g ? '減った' : '増えない'}年でも、残高があれば、手数料は引かれます。`;
    return num(`${m} 万円が、${move}。年の終わりに、残高の ${f}% を手数料として引きます。手数料と、引いたあとの額は何万円？`, [fee, tidy(full - fee)],
      `${first}手数料は $${full} × ${f / 100} = ${fee}$ 万円で、$${full} − ${fee} = ${tidy(full - fee)}$ 万円が残ります。${last}`, { parts: [['手数料', '万円'], ['引いたあと', '万円']] });
  },
  // 何年も続くと、何 % 少なくなるか
  (r) => {
    const { f, n, k } = r.pick(YEARS);
    const g = r.pick([5, 3, 0, -3]);
    const ans = Math.round((1 - k) * 100);
    return num(`${g > 0 ? `毎年 ${g}% 増える` : g ? `毎年 ${-g}% 減る` : '増えも減りもしない'}お金から、毎年の終わりに、残高の ${f}% を手数料として引きます。${n} 年後の額は、手数料が無いときより、およそ何 % 少ない？ $${times(-f)}^{${n}} ≒ ${k}$ とし、四捨五入して、整数で答えます。`, ans,
      `手数料が無いときの額に、毎年 ${times(-f)} が余分に掛かるので、${n} 年後は約 ${k} 倍です。$1 − ${k} = ${tidy(1 - k)}$ より、約 ${ans}% 少なくなります。毎年の増え方が何 % でも、この割合は同じです。`, { unit: '%' });
  },
  // 2 本の曲線から、差を読む
  (r) => {
    const [g, f, n, gap, wrong] = r.pick(GAPS);
    const [free, paid] = [0, f].map((v) => (t: number) => sum(g, v, t));
    const [a, b] = [Math.round(free(n)), Math.round(paid(n))];
    const told = (at: (t: number) => number) => [10, 20, 25, 30].map((t) => `${t} 年後が約 ${Math.round(at(t))}`).join('、');
    const top = g === 5 ? 450 : g === 4 ? 340 : 260;
    return pick(`100 万円が毎年 ${g}% 増えるときの額のグラフです。点線が手数料なし、実線が、毎年の終わりに残高の ${f}% を引いたときです。${n} 年後の差は、およそ何万円？`, [gap, ...wrong].map((v) => `約 ${v} 万円`),
      `${n} 年後は、点線が約 ${a} 万円、実線が約 ${b} 万円です。差は $${a} − ${b} = ${a - b}$ ${a - b === gap ? 'より、' : 'で、いちばん近いのは'}約 ${gap} 万円です。引かれる額は残高といっしょに増え、引かれた分はそのあと増えないので、はじめの 100 万円の ${f}% を ${n} 回足した ${f * n} 万円より、大きくなります。`, {
        fig: <Plane zero x={[0, 32.5]} y={[0, top]} h={215} grid={[5, 50]} xt={range(10, 30, 10).map((v) => [v, `${v} 年後`])} yt={range(100, top, g === 5 ? 100 : 50).map((v) => [v, `${v}`])} names={['', '額 (万円)']} curves={[{ f: free, c: 'ink', dash: true, to: 30 }, { f: paid, c: 'blue', to: 30 }]}
          label={`横が年数、縦が額 (万円) の、右上がりの曲線が 2 本。どちらも 100 から始まる。手数料なしの点線は、${told(free)}。手数料ありの実線は、${told(paid)}`} />,
      });
  },
  // 手数料があるときのグラフを選ぶ
  (r) => {
    const [g, f] = [r.pick([5, 4, 3, 0, -2]), r.pick([1, 2, 3])];
    const [free, paid] = [0, f].map((v) => (t: number) => sum(g, v, t));
    const top = Math.ceil(Math.max(free(30), 118) * 1.08);
    const once = Math.round(top / 11); // はじめに 1 度だけ引くとしたまちがいの、引く額
    const back = (t: number) => free(t) * (1 - (1.4 * t * (30 - t)) / 900); // 途中ではなれて、また会うまちがい
    const say = (v: number) => (v === 100 ? '100' : `約 ${Math.round(v)}`);
    const at = (t: number, dot: number, line: number) => `${t} 年後は、点線が${say(dot) === '100' ? ' 100' : say(dot)}、実線が${say(line) === '100' ? ' 100' : say(line)}`;
    const both = '点線も実線も 100 から始まる。';
    const small = (dot: (t: number) => number, line: (t: number) => number, label: string) => <Plane small x={[0, 30]} y={[0, top]} h={120} num={0} grid={0} names={['', '']} curves={[{ f: dot, c: 'ink', dash: true }, { f: line, c: 'blue' }]} label={label} />;
    return look(`100 万円が${g > 0 ? `毎年 ${g}% 増える` : g ? `毎年 ${-g}% 減る` : '増えも減りもしない'}とします。横が 30 年後まで、縦が額で、点線が手数料なし、実線が、毎年の終わりに残高の ${f}% を引いた額です。正しいグラフは？`, [
      small(free, paid, `${both}${at(30, free(30), paid(30))}`),
      small(paid, free, `${both}${at(30, paid(30), free(30))}`),
      small(free, (t) => free(t) - once, `はじめは、点線が 100、実線が ${100 - once}。${at(30, free(30), free(30) - once)}`),
      small(free, back, `${both}${at(15, free(15), back(15))}。30 年後は、同じ所で会う`),
    ], `はじめは、どちらも 100 万円です。実線には、毎年 ${times(-f)} が余分に掛かるので、点線より下へ、年ごとにはなれていきます。30 年後は、点線の額より約 ${Math.round((1 - (1 - f / 100) ** 30) * 100)}% 少なくなります。`);
  },
  // 1 回ごとに引かれる手数料
  (r) => {
    const { c, n, k, back, less, more } = r.pick(TRADES);
    const once = times(-c);
    return r.pick([true, false])
      ? num(`1 回の売り買いごとに、額の ${c}% が手数料として引かれます。値段が動かないまま ${n} 回くり返すと、額はおよそ何 % 減る？ $${once}^{${n}} ≒ ${k}$ とし、四捨五入して、整数で答えます。`, less,
        `1 回ごとに ${once} 倍になるので、${n} 回で約 ${k} 倍です。$1 − ${k} = ${tidy(1 - k)}$ より、約 ${less}% 減ります。値段が動かなくても、回数の分だけ減っていきます。`, { unit: '%' })
      : num(`1 回の売り買いごとに、額の ${c}% が手数料として引かれ、${n} 回で、額が約 ${k} 倍になりました。元の額にもどるには、およそ何 % 増えればよい？ $1 ÷ ${k} ≒ ${back}$ とし、四捨五入して、整数で答えます。`, more,
        `${k} 倍になった額を元にもどす倍率は、$1 ÷ ${k} ≒ ${back}$ なので、約 ${more}% です。減ったのは約 ${less}% ですが、小さくなった額に対する割合なので、もどすには、それより大きい率が要ります。`, { unit: '%' });
  },
] satisfies Drill;
