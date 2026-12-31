import { Bars, Plane } from '../lib/charts';
import { look, n, num, pick, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** 平均との差 (%) と、標準偏差。差の合計は 0 で、2 乗の平均がきれいな 2 乗になる組 */
const GAPS: [number[], number][] = [[[-1, -1, 1, 1], 1], [[-2, -2, 2, 2], 2], [[-3, -3, 3, 3], 3], [[-3, -1, -1, 5], 3], [[3, 1, 1, -5], 3], [[-3, -1, 0, 1, 3], 2], [[-4, 1, 1, 1, 1], 2], [[4, -1, -1, -1, -1], 2]];
const one = (v: number) => Math.round(v * 10) / 10;
/** 1 日の揺れと 1 年の揺れ (%)。√250 を 15.8 としても、くわしい値でも、同じ小数第 1 位になる数だけ。答えが整数になる数は除く */
const DAYS = range(0.3, 3, 0.1).filter((d) => one(d * 15.8) === one(d * Math.sqrt(250)) && one(d * 15.8) % 1);
const YEARS = range(8, 60, 1).filter((y) => one(y / 15.8) === one(y / Math.sqrt(250)) && one(y / 15.8) % 1);

export default [
  // 日ごとの対数収益率から、標準偏差を出す
  (r) => {
    const [gaps, ans] = r.pick(GAPS);
    const mean = r.int(-1, 1);
    const vs = r.shuffle(gaps).map((g) => g + mean);
    const squares = vs.map((v) => (v - mean) ** 2);
    const all = squares.reduce((s, v) => s + v, 0);
    return num(`図は、ある資産の日ごとの対数収益率の例です。この ${vs.length} 日のボラティリティ (個数で割る標準偏差) は何 %？`, ans, `平均は ${n(mean)}% です。平均との差の 2 乗を平均した分散は、$(${squares.join(' + ')}) ÷ ${vs.length} = ${all / vs.length}$ です。その平方根を取ると、${ans}% です。`, { unit: '%', fig: <Bars min={-6} max={6} step={2} minor={1} unit="%" data={vs.map((v, i): [string, number] => [`${i + 1} 日目`, v])} /> });
  },
  // 何日分かを合わせると、日数の平方根倍
  (r) => {
    const [s, days] = [r.pick([0.5, 1, 1.5, 2, 3]), r.pick([4, 9, 16, 25, 100])];
    const root = Math.sqrt(days);
    return num(`例として、1 日の揺れ (標準偏差) がどの日も ${s}% で、日ごとの動きに関係が無いとします。${days} 日分を合わせた揺れは何 %？`, tidy(s * root), `関係が無ければ、足せるのは分散です。分散が ${days} 倍になるので、標準偏差は $√{${days}} = ${root}$ 倍です。$${s} × ${root} = ${tidy(s * root)}$ なので、${tidy(s * root)}% です。`, { unit: '%' });
  },
  // 1 日の揺れと、1 年の揺れを直し合う
  (r) => {
    const given = '1 年を 250 日、$√{250} ≒ 15.8$ とします。日ごとの動きに関係が無く、';
    const places = '四捨五入して、小数第 1 位まで答えてください。';
    if (r.pick([true, false])) {
      const d = r.pick(DAYS);
      const year = tidy(d * 15.8);
      return num(`${given}1 日の揺れが ${d}% なら、1 年の揺れは約何 %？ ${places}`, one(year), `分散は 250 倍になるので、標準偏差は $√{250}$ 倍です。$${d} × 15.8 = ${year}$ なので、約 ${one(year)}% です。`, { unit: '%' });
    }
    const y = r.pick(YEARS);
    return num(`${given}1 年の揺れが ${y}% なら、1 日の揺れは約何 %？ ${places}`, one(y / 15.8), `1 年の揺れは、1 日の揺れの $√{250}$ 倍です。逆に、1 年の揺れを 15.8 で割ります。$${y} ÷ 15.8 ≒ ${tidy(Math.round((y / 15.8) * 1000) / 1000)}$ なので、約 ${one(y / 15.8)}% です。`, { unit: '%' });
  },
  // 日数と、広がりの形
  (r) => {
    const [kind, s] = [r.int(0, 2), r.pick([1, 2, 3])];
    // 16 日での高さ。関係が無いときの標準偏差は 4 倍、分散と、そろって動くときの標準偏差は 16 倍
    const top = s * (kind ? 16 : 4);
    const unit = kind === 1 ? '' : '%';
    const curves: [(x: number) => number, string][] = [
      [(x) => top * Math.sqrt(x / 16), '右へ行くほどゆるやかになる曲線'],
      [(x) => (top * x) / 16, '原点を通る、右上がりの直線'],
      [(x) => top * (x / 16) ** 2, '右へ行くほど急になる曲線'],
      [() => top, '高さの変わらない、横にまっすぐな線'],
    ];
    const right = kind ? 1 : 0;
    const marks = kind ? [top / 4, top] : [top / 2, top];
    const draw = ([f, shape]: [(x: number) => number, string]) => <Plane small zero x={[0, 17]} y={[0, top * 1.15]} h={120} grid={[4, top / 4]} xt={[[4, '4'], [16, '16']]} yt={marks.map((v): [number, string] => [v, `${v}`])} names={['', '']} curves={[{ f, c: 'blue' }]} label={`${shape}。横の 4 日で高さ ${tidy(f(4))}、16 日で高さ ${top}`} />;
    const [ask, why] = [
      [`1 日の揺れ (標準偏差) が ${s}% で、日ごとの動きに関係が無いとします。横を日数、縦を合わせた揺れ (%) にしたグラフは？`, `関係が無ければ、揺れは日数の平方根に比例します。4 日で $√4 = 2$ 倍の ${s * 2}${unit}、16 日で $√{16} = 4$ 倍の ${top}${unit} なので、右へ行くほどゆるやかになります。`],
      [`1 日の動きの分散が ${s} で、日ごとの動きに関係が無いとします。横を日数、縦を合わせた動きの分散にしたグラフは？`, `関係が無ければ、分散はそのまま足せます。4 日で ${s * 4}、16 日で ${top} と、日数に比例するので、原点を通る直線です。ゆるやかな曲線になるのは、平方根を取った標準偏差のほうです。`],
      [`1 日の揺れ (標準偏差) が ${s}% で、1 日目と同じ動きが、そのあと毎日続くとします。横を日数、縦を合わせた揺れ (%) にしたグラフは？`, `毎日同じ動きなら、4 日分は 1 日分の 4 倍、16 日分は 16 倍です。揺れも ${s * 4}${unit}、${top}${unit} と日数に比例するので、直線です。平方根になるのは、日ごとの動きに関係が無いときです。`],
    ][kind];
    return look(ask, [curves[right], ...curves.filter((_, i) => i !== right)].map(draw), why);
  },
  // √ の計算の条件が、くずれたとき
  (r) => {
    const [keep, s, days] = [r.int(0, 2), r.pick([1, 2, 3]), r.pick([4, 9, 16, 25, 100])];
    const base = s * Math.sqrt(days);
    const [habit, why] = [
      ['上がった次の日は上がりやすく、下がった次の日は下がりやすい', `同じ向きの動きが続きやすく、となり合う日の共分散は正になります。合わせた動きの分散が増えるので、揺れは ${base}% より大きくなります。平方根の計算は、関係が無いときのものです。`],
      ['日ごとの動きに関係が無い', `関係が無ければ共分散は 0 で、分散をそのまま足せます。分散が ${days} 倍になるので、揺れは $√{${days}}$ 倍で、${base}% のままです。`],
      ['上がった次の日は下がりやすく、下がった次の日は上がりやすい', `上げと下げが打ち消し合いやすく、となり合う日の共分散は負になります。合わせた動きの分散が減るので、揺れは ${base}% より小さくなります。`],
    ][keep];
    return pick(`1 日の揺れは ${s}% で、${habit}とします。${days} 日分を合わせた揺れは、$${s} × √{${days}}$ で計算した ${base}% と比べて、どうなる？`, ['大きくなる', '同じになる', '小さくなる'], why, { keep });
  },
] satisfies Drill;
