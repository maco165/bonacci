import { NumLine } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';

/** 大きい単位と、4 けた下の単位。low は、そのあとに続く 4 けたずつの 0 */
const PAIRS = [
  { big: '億', small: '万', low: ['0000'], groups: '一、万、億', places: ['十億', '一億', '千万', '百万'] },
  { big: '兆', small: '億', low: ['0000', '0000'], groups: '一、万、億、兆', places: ['十兆', '一兆', '千億', '百億'] },
];
const four = (v: number) => String(v).padStart(4, '0');

export default [
  // 数字を、4 けたずつ区切って読む
  (r) => {
    const { big, small, low, groups } = r.pick(PAIRS);
    const [a, b] = [r.int(2, 98), r.int(11, 99) * 100];
    const cut = [a, b, ...low];
    return num(`${cut.join('')} を、${big}と${small}を使って書くと？`, [a, b], `右から 4 けたずつ区切ると「${cut.join(' ')}」です。右から順に${groups}の組なので、${a} ${big} ${b} ${small}です。`, { parts: [['', big], ['', small]] });
  },
  // 数字で書く。空いた位の 0
  (r) => {
    const { big, small, low } = r.pick(PAIRS);
    const [a, b] = [r.int(2, 9), r.int(12, 98)];
    const write = (mid: string) => [a, mid, ...low].join('');
    return pick(`${a} ${big} ${b} ${small}を、数字で書くと？`, [write(four(b)), write(`${b}`), write(`0${b}`), write(`000${b}`)], `${a} ${big}の次の 4 けたは、${b} ${small}を表す「${four(b)}」です。使わない位にも 0 を書いて、4 けたにそろえます。`);
  },
  // 数直線を読む
  (r) => {
    const { big, small } = r.pick(PAIRS);
    const [from, k] = [r.int(1, 7), r.int(2, 18, [10])];
    const [a, b] = [from + Math.floor(k / 10), (k % 10) * 1000];
    return num('数直線の「あ」が表す数は？', [a, b], `1 ${big}を 10 に分けているので、1 目もりは 1000 ${small}です。${a} ${big}から ${k % 10} 目もり進んで、${a} ${big} ${b} ${small}です。`, {
      parts: [['', big], ['', small]],
      fig: <NumLine from={from} to={from + 2} step={0.1} label={1} unit={big} points={[[from + k / 10, 'あ']]} fmt={() => `${from} ${big}から ${k} 目もりの所`} />,
    });
  },
  // 10 倍と、10 で割る
  (r) => {
    const { big, small, places } = r.pick(PAIRS);
    const [a, b, up] = [r.int(1, 9), r.int(1, 9), r.pick([true, false])];
    const fig = <Tab head={['位', ...places]} rows={[['数字', ...(up ? ['', a, b, 0] : [a, b, 0, 0])]]} />;
    return up
      ? num(`${a} ${big} ${b}000 ${small}を 10 倍すると？`, a * 10 + b, `10 倍すると、どの数字も位が 1 つ上がります。${a} ${big}は ${a}0 ${big}に、${b}000 ${small}は ${b} ${big}になるので、${a}${b} ${big}です。`, { unit: big, fig })
      : num(`${a}${b} ${big}を 10 で割ると？`, [a, b * 1000], `10 で割ると、どの数字も位が 1 つ下がります。${a}0 ${big}は ${a} ${big}に、${b} ${big}は ${b}000 ${small}になるので、${a} ${big} ${b}000 ${small}です。`, { parts: [['', big], ['', small]], fig });
  },
  // 1 億は、1 万が 1 万個
  (r) => {
    const [a, b] = [r.int(1, 5), r.int(1, 9)];
    return num(`${a} 億 ${b}000 万円を、全部 1 万円札で用意します。何枚になる？`, a * 10000 + b * 1000, `1 億は、1 万が 1 万個です。${a} 億円は ${a}0000 枚、${b}000 万円は ${b}000 枚です。$${a}0000 + ${b}000 = ${a}${b}000$`, { unit: '枚' });
  },
] satisfies Drill;
