import { DotPlot, Hist, Lines } from '../lib/charts';
import { n, num, pick, type Drill, type Rand } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range, tidy } from '../lib/svg';

/** 調べたこと。[名前, 単位, 始まり, 階級の幅]。名前は「の」に続く */
const TOPICS: [string, string, number, number][] = [['通学時間', '分', 0, 5], ['通学時間', '分', 0, 10], [' 1 日の読書時間', '分', 0, 20], ['ハンドボール投げの記録', 'm', 10, 5], ['握力', 'kg', 15, 5], ['立ち幅とびの記録', 'cm', 140, 20]];
/** 数に単位を付ける。英字の単位は、後ろにも空白を入れる (20 分以上、20 m 以上) */
const of = (v: number, unit: string) => `${v} ${unit}${unit === '分' ? '' : ' '}`;
/** 階級の短い書き方。狭い画面でも、表が横にはみ出さない */
const span = (a: number, width: number) => `${a}〜${a + width}`;
/** 山が 1 つの、5 つの階級の度数。top が、いちばん多い階級 */
const hill = (r: Rand) => {
  const top = r.int(1, 3);
  return { top, counts: range(0, 4).map((i) => [r.int(9, 12), r.int(5, 8), r.int(2, 4), 1][Math.abs(i - top)]) };
};
const axis = { max: 15, step: 5, minor: 1, unit: '人' };
/** 度数分布表の、階級ごとの度数。合計は、割り切れる数にする */
const TABLES: number[][] = [[2, 6, 7, 4, 1], [3, 5, 8, 2, 2], [1, 4, 6, 7, 2], [3, 6, 9, 5, 2], [2, 7, 8, 6, 2], [4, 9, 7, 3, 2], [5, 11, 17, 12, 5], [6, 13, 16, 9, 6], [4, 12, 18, 10, 6]];
/** 相対度数の形。20 で割ると、0.05 きざみになる。どれも、前の階級に寄っている */
const EARLY: number[][] = [[4, 8, 5, 2, 1], [5, 7, 5, 2, 1], [3, 9, 5, 2, 1], [6, 7, 4, 2, 1], [4, 9, 4, 2, 1]];

export default [
  // 階級の幅と、度数を読む
  (r) => {
    const [[name, unit, from, width], { counts }, i] = [r.pick(TOPICS), hill(r), r.int(0, 4)];
    const [a, b] = [from + i * width, from + (i + 1) * width];
    return num(`図は、あるクラスの${name}です。階級の幅と、${of(a, unit)}以上 ${of(b, unit)}未満の階級の度数は？`, [width, counts[i]], `階級は、データを分ける区切りで、${of(width, unit)}ごとです。度数は、その階級に入る人数で、長方形の高さを読むと ${counts[i]} 人です。`, {
      parts: [['階級の幅', unit], ['度数', '人']], fig: <Hist from={from} width={width} counts={counts} xunit={unit} {...axis} />,
    });
  },
  // 最頻値を、階級値で答える。3 回に 1 回は、範囲を求める
  (r) => {
    if (r.int(0, 2) === 0) {
      const [low, high] = [r.int(1, 4), r.int(7, 10)];
      const values = [low, high, ...Array.from({ length: 8 }, () => r.int(low, high))];
      return num('図は、10 人の小テストの点数です。点数の範囲は何点？', high - low, `範囲は、いちばん大きい値から、いちばん小さい値を引いた数です。$${high} − ${low} = ${high - low}$ 点。データの広がりを、1 つの数で表します。`, {
        unit: '点', fig: <DotPlot values={values} from={0} to={10} step={1} unit="点" />,
      });
    }
    const [[name, unit, from, width], { counts, top }] = [r.pick(TOPICS), hill(r)];
    const [a, b] = [from + top * width, from + (top + 1) * width];
    return num(`図は、あるクラスの${name}です。最頻値を、階級値で答えてください。`, (a + b) / 2, `度数がいちばん大きいのは、${of(a, unit)}以上 ${of(b, unit)}未満の階級です。階級値は、その階級の真ん中の値なので、$(${a} + ${b}) ÷ 2 = ${n((a + b) / 2)}$ ${unit}。`, {
      unit, fig: <Hist from={from} width={width} counts={counts} xunit={unit} {...axis} />,
    });
  },
  // 累積度数
  (r) => {
    const [[name, unit, from, width], { counts }, k] = [r.pick(TOPICS), hill(r), r.int(2, 4)];
    const parts = counts.slice(0, k);
    return num(`図は、あるクラスの${name}です。${of(from + k * width, unit)}未満の人は、全部で何人？`, parts.reduce((s, v) => s + v), `はじめの階級から順に足していきます。$${parts.join(' + ')} = ${parts.reduce((s, v) => s + v)}$ 人。このように足した度数を、累積度数といいます。`, {
      unit: '人', fig: <Hist from={from} width={width} counts={counts} xunit={unit} {...axis} />,
    });
  },
  // 相対度数と、累積相対度数
  (r) => {
    const [[, unit, from, width], counts, i] = [r.pick(TOPICS), r.pick(TABLES), r.int(1, 3)];
    const all = counts.reduce((s, v) => s + v);
    const shares = counts.map((v) => tidy(v / all));
    const sum = tidy(shares.slice(0, i + 1).reduce((s, v) => s + v));
    return num(`表で、「${span(from, width)}」は ${of(from, unit)}以上 ${of(from + width, unit)}未満の階級です。ア に入る相対度数と、${of(from + (i + 1) * width, unit)}未満の累積相対度数は？`, [shares[i], sum], `相対度数は、度数 ÷ 全体の人数で、$${counts[i]} ÷ ${all} = ${shares[i]}$。はじめの階級から足すと、$${shares.slice(0, i + 1).join(' + ')} = ${sum}$ です。`, {
      parts: [['ア'], ['累積相対度数']],
      fig: <Tab head={[`階級 (${unit})`, '度数 (人)', '相対度数']} rows={[...counts.map((v, k) => [span(from + k * width, width), v, k === i ? 'ア' : shares[k].toFixed(2)]), ['計', all, '1.00']]} hi={[[i, 2]]} label="度数分布表。階級は、左の数以上で、右の数未満" />,
    });
  },
  // 人数のちがう 2 つの組を比べる
  (r) => {
    const [[name, unit, from, width], front, back] = [r.pick(TOPICS), r.pick(EARLY), [...r.pick(EARLY)].reverse()];
    const late = r.pick([0, 1]);
    const [people, shapes] = [r.shuffle([20, 40]), late ? [front, back] : [back, front]];
    const over = (s: number[]) => tidy((s[3] + s[4]) / 20);
    return pick(`1 組 ${people[0]} 人と 2 組 ${people[1]} 人の${name}を、相対度数で表しました。「${span(from, width)}」は、${of(from, unit)}以上 ${of(from + width, unit)}未満です。${of(from + 3 * width, unit)}以上の人の割合が大きいのは？`, [`${late + 1} 組`, `${2 - late} 組`, '人数がちがうので、比べられない'], `${of(from + 3 * width, unit)}以上の相対度数を足すと、1 組は ${over(shapes[0])}、2 組は ${over(shapes[1])} です。相対度数は、全体を 1 と見た割合なので、人数がちがっても比べられます。`, {
      fig: <Lines x={range(0, 4).map((k) => span(from + k * width, width))} series={shapes.map((s, k) => ({ name: `${k + 1} 組`, values: s.map((v) => tidy(v / 20)) }))} max={0.5} step={0.1} minor={0.05} />,
    });
  },
] satisfies Drill;
