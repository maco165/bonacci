import { Bars } from '../lib/charts';
import { num, pick, rods, type Drill, type Rand } from '../lib/drill';
import { Tab } from '../lib/shapes';

const TOPICS: { what: string; unit: string; names: string[]; two: [string, string] }[] = [
  { what: '好きな果物', unit: '人', names: ['りんご', 'みかん', 'ぶどう', 'もも', 'いちご'], two: ['1 組', '2 組'] },
  { what: '借りた本', unit: 'さつ', names: ['物語', '図かん', '伝記', '科学', '絵本'], two: ['5 月', '6 月'] },
  { what: '通った乗り物', unit: '台', names: ['乗用車', 'トラック', 'バス', 'バイク'], two: ['午前', '午後'] },
];
/** 1 目もりが size の棒グラフ。どの棒も、高さがちがう */
const make = (r: Rand, size: number) => {
  const { what, unit, names } = r.pick(TOPICS);
  const tall = r.some(4, 2, 9);
  const data = r.shuffle(names).slice(0, 4).map((name, i): [string, number] => [name, tall[i] * size]);
  return { what, unit, data, max: size * 10 };
};

export default [
  (r) => {
    const size = r.pick([1, 2, 5]);
    const { what, unit, data, max } = make(r, size);
    const [name, v] = r.pick(data);
    return num(`${what}を調べました。${name}は何${unit}？`, v, `${size * 5} まで 5 目もりなので、1 目もりは ${size} ${unit}です。${name}は ${v / size} 目もりで、$${size} × ${v / size} = ${v}$`, { unit, fig: <Bars data={data} max={max} step={size * 5} minor={size} unit={unit} /> });
  },
  (r) => {
    const size = r.pick([2, 5, 10, 20, 50]);
    const { what, unit, data, max } = make(r, size);
    return num(`${what}のグラフです。1 目もりは何${unit}？`, size, `0 から ${size * 5} までが 5 目もりなので、$${size * 5} ÷ 5 = ${size}$`, { unit, fig: <Bars data={data} max={max} step={size * 5} minor={size} unit={unit} untold /> });
  },
  // 差を読む。2 つの組を並べたグラフでも
  (r) => {
    if (r.pick([true, false])) {
      const { what, unit, names, two } = r.pick(TOPICS);
      const size = r.pick([1, 2]);
      const gaps = [r.int(4, 6), ...r.shuffle([1, 2, 3])];
      const all = r.shuffle(names).slice(0, 4).map((name, i): [string, number, number] => {
        const low = r.int(1, 10 - gaps[i]);
        const [a, b] = r.shuffle([low, low + gaps[i]]);
        return [name, a * size, b * size];
      });
      const [name, a, b] = all[0];
      return pick(`${what}を、${two.join(/\d/.test(two[1]) ? 'と ' : 'と')}で調べました。2 つの差が、いちばん大きいのは？`, all.map((d) => d[0]), `2 本ずつ並んだ棒の、高さの差を比べます。${name}は ${a} ${unit}と ${b} ${unit}で、差は ${Math.abs(a - b)} ${unit}です。ほかの差は、これより小さくなっています。`, { fig: <Bars data={r.shuffle(all)} names={two} max={size * 10} step={size * 5} minor={size} unit={unit} /> });
    }
    const size = r.pick([2, 5]);
    const { unit, data, max } = make(r, size);
    const [a, b] = r.shuffle(data).slice(0, 2).sort((p, q) => q[1] - p[1]);
    return num(`${a[0]}は、${b[0]}より何${unit}多い？`, a[1] - b[1], `1 目もりは ${size} ${unit}です。棒の差は ${(a[1] - b[1]) / size} 目もりなので、$${size} × ${(a[1] - b[1]) / size} = ${a[1] - b[1]}$`, { unit, fig: <Bars data={data} max={max} step={size * 5} minor={size} unit={unit} /> });
  },
  // 表から要る所を読んで、棒グラフに表す
  (r) => {
    const size = r.pick([1, 2]);
    const { what, unit, names, two } = r.pick(TOPICS);
    const heads = r.shuffle(names).slice(0, 4);
    const rows = two.map(() => r.some(4, 2, 9).map((v) => v * size));
    const k = r.int(0, 1);
    return rods(`${what}を調べた表です。${two[k]}の数を、棒グラフに表してください。`, { names: heads, ans: rows[k], max: size * 10, step: size, unit }, `表の、${two[k]}の行を横に見ます。1 目もりは ${size} ${unit}なので、${heads[0]}の ${rows[k][0]} ${unit}は ${rows[k][0] / size} 目もりの高さです。`, { fig: <Tab head={[`(${unit})`, ...heads]} rows={two.map((name, i) => [name, ...rows[i]])} /> });
  },
  // 目もりが 0 から始まらないグラフ
  (r) => {
    const base = r.pick([40, 60, 80]);
    const [a, b] = [base + 2, base + 4];
    const names = r.pick([['1 組', '2 組'], ['きのう', 'きょう'], ['A 店', 'B 店']]);
    return pick(`${names[1]}の棒は、${names[0]}の棒の 2 倍の高さです。数も 2 倍といえる？`, ['いえない。目もりが 0 から始まっていない', 'いえる。棒の高さが 2 倍だから', 'いえる。どちらも同じ目もりで読むから'], `目もりは ${base} から始まっています。${names[0]}は ${a}、${names[1]}は ${b} なので、差は 2 しかありません。`, { fig: <Bars data={[[names[0], a], [names[1], b]]} min={base} max={base + 5} step={5} minor={1} /> });
  },
] satisfies Drill;
