import { Bars, DotPlot, Plane } from '../lib/charts';
import { look, n, num, pick, type Drill } from '../lib/drill';
import { tidy } from '../lib/svg';

/** VaR の確率 (%) と、それを超える損が何日に 1 日か */
const LEVELS = [[90, 10], [95, 20], [99, 100], [99.5, 200]];
/** 静かな日と荒れた日の混ざり方。[全部の日数, そのうち静かな日, 静かな日の揺れ, 荒れた日の揺れ, まとめた揺れ (%)]。まとめた揺れがきれいな数になる組 */
const MIXES = [[5, 4, 0.5, 2, 1], [5, 4, 1, 4, 2], [5, 4, 1.5, 6, 3], [3, 2, 0.5, 2.5, 1.5], [3, 2, 1, 5, 3], [3, 2, 0.4, 2, 1.2], [5, 3, 0.6, 1.4, 1], [5, 3, 0.3, 0.7, 0.5], [10, 9, 0.6, 2.6, 1], [10, 9, 1, 9, 3], [2, 1, 1, 7, 5]];
/** 山の高さが、同じ揺れの正規分布の 2.3 倍までの組。形を選ぶ問題で使う */
const SHAPED = MIXES.filter(([days, calm, a, b, all]) => ((calm / a + (days - calm) / b) * all) / days < 2.3);
/** 5 日に 1 日が荒れる、のような混ざり方と、荒れた日に線を超える確率 (%)。1000 日の回数が整数になる組 */
const ROUGH = [[5, 5], [5, 8], [5, 10], [5, 12], [5, 15], [4, 8], [4, 12], [4, 20], [10, 8], [10, 12], [10, 15], [10, 20]];

const normal = (sd: number, mid = 0) => (x: number) => Math.exp(-(((x - mid) / sd) ** 2) / 2) / (sd * Math.sqrt(2 * Math.PI));
type F = (x: number) => number;
/** 揺れ s% の、いろいろな形の分布 (青) と、同じ揺れの正規分布 (点線)。横は [左の端, 右の端] で、揺れの何個分か */
const Shape = ({ f, s, ends, top, marks, label }: { f: F; s: number; ends: [number, number]; top: number; marks: number[]; label: string }) => (
  <Plane small x={ends} y={[0, top]} h={110} grid={0} zero yt={[]} xt={marks.map((v): [number, string] => [v, `${n(v * s)}%`])} names={['', '']} curves={[{ f: normal(1), c: 'soft', dash: true }, { f, c: 'blue' }]} label={label} />
);

export default [
  // VaR が表すこと
  (r) => {
    const [[level, days], v] = [r.pick(LEVELS), r.pick([1.5, 2, 2.5, 3, 3.5, 4, 5])];
    return pick(`ある資産の 1 日の動きで、${level}% の VaR が ${v}% だとします。この数が表しているのは？`, [`${v}% を超える損は、${days} 日に 1 日くらい`, `1 日の損は、いちばん大きくても ${v}%`, `損をする日は、${days} 日に 1 日くらい`, `1 日の損の平均は、${v}%`], `${level}% の日は、損が ${v}% までに収まる、という線です。残りの ${tidy(100 - level)}% の日は線を超えるので、いちばん大きい損ではありません。超えた日にどこまで損をするかは、この数では分かりません。`);
  },
  // 並べた動きから、線を読む
  (r) => {
    const [level, over] = r.pick([[95, 1], [95, 1], [90, 2]]);
    const line = r.int(2, 4);
    const far = Array.from({ length: over }, () => line + r.int(1, 7 - line)).sort((a, b) => b - a);
    const rest = Array.from({ length: 19 - over }, () => r.int(-1, 2) + r.int(-1, 2));
    return num(`図は、20 日分の 1 日の動きの例で、マイナスが損です。${level}% の VaR を、これを超える損が 20 日のうち ${over} 日だけになる値とします。データの中の損から選ぶと、何 %？`, line, `20 日の ${100 - level}% は ${over} 日です。損を大きい順に並べると、${[...far, line].map((v) => `${v}%`).join(', ')}, … です。${over} 日だけが超えるのは ${line}% の線です。超えた日の損は、VaR より大きくなっています。`, { unit: '%', fig: <DotPlot from={-7} to={5} step={1} unit="%" values={[...[...far, line].map((v) => -v), ...rest]} /> });
  },
  // 静かな日と荒れた日を混ぜる
  (r) => {
    if (r.pick([true, true, false])) {
      const [days, calm, a, b, all] = r.pick(MIXES);
      const square = tidy(all * all);
      return num(`${days} 日のうち ${calm} 日は揺れ (標準偏差) ${a}% の静かな日、${days - calm} 日は揺れ ${b}% の荒れた日とします。どちらの日も、動きの平均は 0 です。全部の日をまとめた揺れは何 %？`, all, `平均が 0 なら、分散は動きの 2 乗の平均なので、日数の割合で混ぜられます。$(${calm} × ${a}^2 + ${days - calm} × ${b}^2) ÷ ${days} = ${square}$ なので、揺れは $√{${square}} = ${all}$ で、${all}% です。`, { unit: '%' });
    }
    const [[every, q], line] = [r.pick(ROUGH), r.pick([2, 3, 4])];
    const rough = 1000 / every;
    const ans = tidy((rough * q) / 100);
    return num(`${every} 日に 1 日が、荒れた日だとします。${line}% を超える損は、荒れた日には ${q}% の確率で起き、静かな日には起きません。1000 日では、平均して何回起きる？`, ans, `荒れた日は $1000 ÷ ${every} = ${rough}$ 日です。そのうちの ${q}% なので、$${rough} × ${q / 100} = ${ans}$ 回です。静かな日のデータだけを見ていると、この損は見えません。`, { unit: '回' });
  },
  // 線を超えた回数と、目安の回数
  (r) => {
    const [level, unit] = r.pick([[99, 1], [99, 1], [95, 5]]);
    const every = 100 / (100 - level);
    const goal = 1000 / every;
    const seen = Array.from({ length: 4 }, () => unit * r.int(1, unit > 1 ? 6 : 9));
    const all = seen.reduce((s, v) => s + v, 0);
    const ans = tidy(all / goal);
    return num(`${level}% の VaR を超える損は、${every} 日に 1 日が目安です。図は、超えた日の数を、1 年を 250 日として 4 年分並べた例です。4 年の合計は、目安の何倍？`, ans, `4 年は 1000 日なので、目安は $1000 ÷ ${every} = ${goal}$ 日です。図の合計は $${seen.join(' + ')} = ${all}$ 日なので、$${all} ÷ ${goal} = ${ans}$ 倍です。${ans >= 2 ? '線の計算が合っていなかったか、見直す手がかりになります。' : ''}`, { unit: '倍', fig: <Bars data={seen.map((v, i): [string, number] => [`${i + 1} 年目`, v])} max={unit > 1 ? 30 : 10} step={unit > 1 ? 10 : 2} minor={unit} unit="日" h={130} /> });
  },
  // 太い裾の形を選ぶ
  (r) => {
    const [days, calm, a, b, all] = r.pick(SHAPED);
    const mixed: F = (x) => (calm * normal(a / all)(x) + (days - calm) * normal(b / all)(x)) / days;
    if (r.pick([true, false])) {
      const top = mixed(0) * 1.08;
      const shapes: [F, string][] = [
        [mixed, '山は 1 つで、真ん中は点線より高くとがる。その両わきは点線より低く、両端は点線より高い'],
        [(x) => 0.304 * Math.exp(-((x / 1.7721) ** 6)), '真ん中は点線より低く、平らな台の形。両端は点線より低い'],
        [(x) => (normal(0.5, 0.866)(x) + normal(0.5, -0.866)(x)) / 2, '山が 2 つあり、真ん中がへこむ'],
        [normal(1, 1), '点線と同じ形で、右へずれている'],
      ];
      return look(`${days} 日のうち ${calm} 日は揺れ ${a}%、${days - calm} 日は揺れ ${b}% で、どちらも平均 0 の正規分布とします。全部の日をまとめた分布 (青) は？ 点線は、まとめた揺れと同じ、揺れ ${all}% の正規分布です。`, shapes.map(([f, label]) => Shape({ f, s: all, ends: [-4, 4], top, marks: [-3, 3], label })), '静かな日が多いので、真ん中は点線より高くとがります。荒れた日の大きな動きは、両端に残ります。そのあいだは、点線より低くなります。平均はどちらも 0 なので、山は 1 つです。');
    }
    const tail: [F, string][] = [[mixed, '青い線は、どこでも点線より上'], [(x) => 0.342 * Math.exp(-((x / 1.6367) ** 3)), '青い線は、どこでも点線より下'], [normal(1), '青い線は、点線に重なる']];
    const from = tidy(3 * all);
    return look(`どれも 1 日の揺れが ${all}% の分布 (青) で、損が ${from}% を超える、端の所だけを拡大しました。点線は、揺れが同じ正規分布です。正規分布より裾 (端の、低くのびた所) が太いのは？`, tail.map(([f, label]) => Shape({ f, s: all, ends: [3, 5.5], top: 0.018, marks: [3, 4, 5], label: `損が ${from}% より大きい所。${label}` })), `端の確率が正規分布より大きいことを、裾が太いといいます。青い線が点線より上にあるので、揺れが同じ ${all}% でも、${from}% を超える大きな損が、正規分布より多く起きます。`);
  },
] satisfies Drill;
