import { Pics } from '../lib/charts';
import { look, num, pick, rods, type Drill, type Rand } from '../lib/drill';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const TOPICS = [
  { what: 'くだもの', unit: '個', names: ['りんご', 'みかん', 'なし', 'もも', 'かき'] },
  { what: '動物', unit: '匹', names: ['犬', '猫', 'うさぎ', 'りす', 'さる'] },
  { what: '折り紙', unit: '枚', names: ['赤', '青', '黄', '緑', '白'] },
];
type Data = [name: string, count: number][];
/** 種類ごとの数。どれも、ちがう数にする。long は、名前の字数の上限 */
const make = (r: Rand, kinds: number, max: number, long = 3) => {
  const { what, unit, names } = r.pick(TOPICS);
  const tall = r.some(kinds, 1, max);
  return { what, unit, data: r.shuffle(names.filter((name) => name.length <= long)).slice(0, kinds).map((name, i): Data[number] => [name, tall[i]]) };
};

const FORMS = ['丸', '三角', '四角'];
/** 散らばった積み木。blocks は [形, 置く場所 (0〜23)] */
const Mixed = ({ blocks }: { blocks: [form: number, cell: number][] }) => (
  <Svg h={136} label={`散らばった積み木。左上から順に、${blocks.map(([form]) => FORMS[form]).join('、')}`}>
    {blocks.map(([form, cell]) => {
      const [x, y] = [r1(26 + (cell % 8) * 41 + 5 * Math.sin(cell * 7)), r1(25 + Math.floor(cell / 8) * 43 + 5 * Math.cos(cell * 5))];
      if (form === 0) return <circle key={cell} cx={x} cy={y} r="13" fill={C.blue} />;
      if (form === 1) return <path key={cell} d={`M${x} ${y - 14}l15 26h-30z`} fill={C.red} />;
      return <rect key={cell} x={x - 12} y={y - 12} width="24" height="24" fill={C.gold} />;
    })}
  </Svg>
);
/** 選ぶ図にする、小さい絵グラフ */
const Small = ({ data }: { data: Data }) => (
  <Svg w={150} h={132} label={data.map(([name, count]) => `${name}の列に ${count} つ`).join('、')}>
    <path d="M10 109H140" stroke={C.ink} stroke-width="1.500" />
    {data.map(([name, count], i) => <g key={name}>{range(1, count).map((k) => <circle key={k} cx={35 + i * 40} cy={r1(116 - k * 16)} r="6.500" fill={C.blue} />)}<Tx x={35 + i * 40} y={126} s={name} size={14} /></g>)}
  </Svg>
);
/** 絵の大きさがそろっていない並べ方。size は、絵 1 つの高さ */
const Uneven = ({ cols }: { cols: [name: string, count: number, size: number][] }) => (
  <Svg h={196} label={cols.map(([name, count, size]) => `${name}の列は、${size > 20 ? '大きい' : '小さい'}絵が ${count} つ`).join('、')}>
    <path d="M60 169H280" stroke={C.ink} stroke-width="1.500" />
    {cols.map(([name, count, size], i) => <g key={name}>{range(1, count).map((k) => <circle key={k} cx={120 + i * 100} cy={r1(168 - (k - 0.5) * size)} r={r1(size / 2 - 1.500)} fill={C.blue} />)}<Tx x={120 + i * 100} y={188} s={name} /></g>)}
  </Svg>
);

export default [
  (r) => {
    const { what, unit, data } = make(r, 4, 8);
    const [name, v] = r.pick(data);
    return num(`${what}の数を、図にしました。${name}は何${unit}？`, v, `${name}の列を、下から 1 つずつ数えます。丸は ${v} つなので、${v} ${unit}です。`, { unit, fig: <Pics data={data} max={8} /> });
  },
  (r) => {
    const { what, unit, data } = make(r, 4, 8);
    const order = [...data].sort((p, q) => q[1] - p[1]);
    const [[top, a], [low, b]] = [order[0], order[3]];
    return num(`いちばん多い${what}と、いちばん少ない${what}のちがいは、何${unit}？`, a - b, `いちばん多いのは${top}で ${a} ${unit}、いちばん少ないのは${low}で ${b} ${unit}です。$${a} − ${b} = ${a - b}$`, { unit, fig: <Pics data={data} max={8} /> });
  },
  (r) => {
    const counts = r.some(3, 2, 7);
    const forms = r.shuffle(counts.flatMap((count, form) => Array.from({ length: count }, () => form)));
    const cells = r.some(forms.length, 0, 23).sort((a, b) => a - b);
    return rods('積み木が散らばっています。形ごとに数えて、棒の高さをそろえてください。', { names: FORMS, ans: counts, max: 8, step: 1, unit: '個' }, `${FORMS.map((name, i) => `${name}が ${counts[i]} 個`).join('、')}です。数えた物に印を付けると、もれや重なりを防げます。`, { fig: <Mixed blocks={forms.map((form, i): [number, number] => [form, cells[i]])} /> });
  },
  (r) => {
    const { unit, data } = make(r, 3, 5, 2);
    const [a, b, c] = data;
    const swap: Data = [[a[0], b[1]], [b[0], a[1]], c];
    const turn: Data = [[a[0], c[1]], [b[0], a[1]], [c[0], b[1]]];
    const near: Data = [a, b, [c[0], c[1] === 5 ? 4 : c[1] + 1]];
    return look(`${data.map(([name, v]) => `${name} ${v} ${unit}`).join('、')}です。数に合う図は、どれ？`, [data, swap, turn, near].map((d) => <Small data={d} />), `${data.map(([name, v]) => `${name}の列が ${v} つ`).join('、')}の図をさがします。`);
  },
  // 絵の大きさがちがうと、高さでは比べられない
  (r) => {
    const { what, unit, data } = make(r, 2, 8);
    const [few, many] = [data[0][0], data[1][0]];
    const a = r.int(3, 5);
    const b = a + r.int(1, 2);
    const cols = r.shuffle<[string, number, number]>([[few, a, 32], [many, b, 16]]);
    return pick(`${what}の数を、絵を積んで表しました。${cols[0][0]}と${cols[1][0]}は、どちらが多い？`, [many, few, 'どちらも同じ'], `絵の大きさがちがうので、高さでは比べられません。数えると、${few}は ${a} ${unit}、${many}は ${b} ${unit}です。`, { fig: <Uneven cols={cols} /> });
  },
] satisfies Drill;
