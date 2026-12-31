import { Lines, Plane, type P2 } from '../lib/charts';
import { look, num, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** 山の額、谷の額、下げの率 (%)。額が 10 の倍数で、率が 5% きざみになる組 */
type Drop = { top: number; low: number; p: number };
const DROPS: Drop[] = range(60, 200, 10).flatMap((top) => range(10, 60, 5).map((p) => ({ top, low: tidy(top * (1 - p / 100)), p }))).filter(({ low }) => low % 10 === 0);
/** a と b のあいだの、10 の倍数。a と b は入れない */
const between = (a: number, b: number): [number, number] => [Math.min(a, b) / 10 + 1, Math.max(a, b) / 10 - 1];
/** それまでのいちばん高い額からの、下げの率。大きい順 */
const falls = (vs: number[]) => vs.map((v, i) => 1 - v / Math.max(...vs.slice(0, i + 1))).sort((a, b) => b - a);

const MONEY = { max: 200, step: 50, minor: 10, unit: '万円' };
const months = (vs: number[]) => <Lines {...MONEY} x={vs.map((_, i) => `${i + 1} 月`)} series={[{ values: vs }]} />;
/** 折れ線を、小さい座標平面にかく。目もりは 0 から */
const Small = (vs: number[]) => <Plane small zero x={[0, vs.length - 1]} y={[0, 200]} h={120} num={0} xt={[]} yt={[[100, '100'], [200, '200']]} grid={[0, 50]} names={['', '']} curves={[{ f: (x) => { const i = Math.min(Math.floor(x), vs.length - 2); return vs[i] + (vs[i + 1] - vs[i]) * (x - i); }, c: 'blue' }]} label={`横は時間、縦は額の折れ線。額は順に ${vs.join('、')}`} />;
/** p% 下がったあと、元に戻るのに要る率 (%) */
const back = (p: number) => tidy((100 * p) / (100 - p));

export default [
  // 山と谷を読んで、下げの率を出す
  (r) => {
    const { top, low, p } = r.pick(DROPS.filter((d) => d.top - d.low >= 30));
    const some = (a: number, b: number) => r.int(...between(a, b)) * 10;
    const near = some(low, top);
    const vs = [r.int(low / 10, near / 10 - 1) * 10, near, top, some(low, top), low, some(low, top)];
    return num('図は、ある資産の月ごとの額の例です。いちばん高い所から、そのあとのいちばん低い所まで、何 % 下がった？', p, `いちばん高い所 (山) は ${top} 万円、そのあとの谷は ${low} 万円です。下がった額を、山の額で割ります。$(${top} − ${low}) ÷ ${top} = ${p / 100}$ なので、${p}% です。`, { unit: '%', fig: months(vs) });
  },
  // 元に戻るのに要る率
  (r) => {
    const [p, top] = [r.pick([10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80]), r.pick([100, 200, 300, 400, 500])];
    const low = tidy(top * (1 - p / 100));
    const need = back(p);
    const [even, ans] = [Number.isInteger(need), Math.round(need)];
    return num(`例として、${top} 万円の資産が ${p}% 下がって、${low} 万円になりました。何 % 増えれば、元の ${top} 万円に戻る？${even ? '' : ' 小数第 1 位を四捨五入して、整数で答えてください。'}`, ans, `足りない ${top - low} 万円を、いまの ${low} 万円をもとに割合にします。$${top - low} ÷ ${low} ${even ? '=' : '≒'} ${tidy(Math.round(need * 10) / 1000)}$ なので、${even ? '' : '約 '}${ans}% です。もとにする額が ${top} 万円から ${low} 万円に減ったので、${p}% では戻りません。`, { unit: '%' });
  },
  // 額ではなく率で比べて、図を選ぶ
  (r) => {
    const [right, big] = [r.pick([[80, 30], [80, 40], [100, 40], [100, 50], [120, 60]]), r.pick([[180, 110], [190, 120], [200, 120], [200, 130]])];
    // 下げの小さい図は、正解と同じくらい低い所にかく。正解の谷がいつもいちばん低いと、率を比べずに選べてしまう
    const [mild, small] = [r.pick([[40, 30], [50, 40], [60, 40], [70, 50]]), r.pick([[100, 90], [110, 90], [120, 100], [130, 110]])];
    const wave = ([top, low]: number[]) => {
      const mid = () => r.int(low / 10, top / 10 - 1) * 10;
      return r.pick([true, false]) ? [mid(), top, mid(), low, mid(), mid()] : [mid(), mid(), top, low, mid(), mid()];
    };
    const rise = [r.int(2, 4) * 10, r.int(6, 8) * 10, ...small, r.int(15, 17) * 10, 200]; // 小さく下げるだけで、ほとんど上がり続ける
    const rate = ([top, low]: number[]) => { const v = tidy((1 - low / top) * 100); return Number.isInteger(v) ? ` ${v}%` : `約 ${Math.round(v)}%`; };
    return look('最大ドローダウンは、それまでのいちばん高い額から何 % 下がったかの、いちばん大きい値です。これがいちばん大きいのは、どの図？', [wave(right), wave(big), wave(mild), rise].map(Small), `率なので、谷の高さが、山の高さの何倍かを見ます。${right[0]} から ${right[1]} への下げは${rate(right)} です。額では ${big[0]} から ${big[1]} のほうが大きく下がっていますが、率では${rate(big)} です。`);
  },
  // 下げと、戻るのに要る率の曲線
  (r) => {
    const draw = (ps: number[]) => <Plane x={[0, 90]} y={[0, 450]} h={200} grid={[10, 50]} xt={range(20, 80, 20).map((v): [number, string] => [v, `${v}`])} yt={range(100, 400, 100).map((v): [number, string] => [v, `${v}`])} zero names={['下げ (%)', '戻るのに要る率 (%)']} curves={[{ f: back, c: 'blue' }]} points={ps.map((p) => ({ at: [p, back(p)] as P2 }))} label={`横は下げの率、縦は元の額に戻るのに要る率。右へ行くほど急に上がる曲線の上に、印がある。${ps.map((p) => `横 ${p}%、縦 ${back(p)}%`).join(' の点と、')} の点`} />;
    if (r.int(1, 5) <= 2) {
      const p = r.pick([20, 50, 60, 75, 80]);
      return num(`図は、下げの率と、元の額に戻るのに要る率の関係です。戻るのに ${back(p)}% 要るのは、何 % 下がったとき？`, p, `縦が ${back(p)}% の点の、横の目もりを読むと ${p}% です。残りは $1 − ${p / 100} = ${tidy(1 - p / 100)}$ 倍で、$${tidy(1 - p / 100)} × ${tidy(1 + back(p) / 100)} = 1$ となり、元に戻ります。`, { unit: '%', fig: draw([p]) });
    }
    const [p, q] = r.pick([[20, 50], [20, 60], [20, 75], [20, 80], [50, 60], [50, 75], [50, 80], [60, 75]]);
    const k = tidy(back(q) / back(p));
    return num(`図は、下げの率と、元の額に戻るのに要る率の関係です。下げが ${p}% から ${q}% に変わると、戻るのに要る率は何倍になる？`, k, `要る率は、${p}% の下げで ${back(p)}%、${q}% の下げで ${back(q)}% です。$${back(q)} ÷ ${back(p)} = ${k}$ なので、${k} 倍です。下げは $${q} ÷ ${p} = ${tidy(q / p)}$ 倍なのに、要る率はそれより大きく増えます。`, { unit: '倍', fig: draw([p, q]) });
  },
  // 山がいくつもあるときの、最大ドローダウン
  (r) => {
    for (;;) {
      const [a, b] = [r.pick(DROPS), r.pick(DROPS)];
      const some = (from: number, to: number) => { const [x, y] = between(from, to); return x > y ? NaN : r.int(x, y) * 10; };
      const under = (low: number) => r.int(Math.max(1, low / 10 - 4), low / 10 - 1) * 10; // どの谷よりも、少し低い始まり
      const higher = r.pick([true, false]); // 2 つ目の山が、1 つ目より高いか
      const vs = higher
        ? [under(Math.min(a.low, b.low)), a.top, a.low, some(a.low, b.top), b.top, some(b.low, b.top), b.low, some(b.low, b.top)]
        : [under(a.low), a.top, b.low, b.top, some(a.low, b.top), a.low, some(a.low, a.top)];
      const all = falls(vs);
      const ans = Math.round(all[0] * 100);
      // いちばん大きい下げが、ほかの下げと 5% より近い組は使わない
      if (vs.some(Number.isNaN) || (higher ? b.top <= a.top || Math.max(a.p, b.p) !== ans || Math.abs(a.p - b.p) < 10 : b.top >= a.top || b.low <= a.low || b.low >= b.top || a.p !== ans || all[0] - all[1] < 0.05)) continue;
      return num('図は、ある資産の月ごとの額の例です。最大ドローダウン (それまでのいちばん高い額からの下げの率の、いちばん大きい値) は何 %？', ans, higher
        ? `${a.top} から ${a.low} への下げは ${a.p}%、${b.top} から ${b.low} への下げは ${b.p}% です。大きいほうの ${ans}% が答えです。はじめの ${vs[0]} 万円は、いちばん低くても山より前なので、谷ではありません。`
        : `それまでのいちばん高い額は、ずっと ${a.top} 万円です。$1 − ${a.low} ÷ ${a.top} = ${a.p / 100}$ なので、${ans}% です。あとの山の ${b.top} 万円からではなく、いちばん高い ${a.top} 万円から測ります。`, { unit: '%', fig: months(vs) });
    }
  },
] satisfies Drill;
