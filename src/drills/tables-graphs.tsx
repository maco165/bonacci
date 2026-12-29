import { Pics } from '../lib/charts';
import { num, pick, rods, type Drill, type Rand } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { C, range, Svg, Tx } from '../lib/svg';

const TOPICS = [
  { what: '好きな動物', head: '動物', names: ['犬', '猫', '鳥', '魚', '馬'] },
  { what: '好きな教科', head: '教科', names: ['国語', '算数', '体育', '図工', '音楽'] },
  { what: '好きなくだもの', head: 'くだもの', names: ['もも', 'なし', 'かき', 'バナナ', 'ぶどう'] },
  { what: '生まれた季節', head: '季節', names: ['春', '夏', '秋', '冬'] },
];
type Data = [name: string, count: number][];
/** 4 つに分けた人数。どれも、ちがう数にする */
const make = (r: Rand, min: number, max: number) => {
  const { what, head, names } = r.pick(TOPICS);
  const tall = r.some(4, min, max);
  const chosen = names.length > 4 ? r.shuffle(names).slice(0, 4) : names;
  return { what, head, data: chosen.map((name, i): Data[number] => [name, tall[i]]) };
};

// 「正」の字の 5 画。書く順
const STROKES = ['M3 4H23', 'M13 4V23', 'M13 13H21', 'M6 12V23', 'M1 23H25'];
/** 「正」の字で数えた記録 */
const Marks = ({ data }: { data: Data }) => (
  <Svg h={data.length * 38 + 6} label={`「正」の字で数えた記録。${data.map(([name, v]) => `${name}は、${[v >= 5 && `「正」が ${Math.floor(v / 5)} つ`, v % 5 && `書きかけの字が ${v % 5} 画`].filter(Boolean).join('と、')}`).join('。')}`}>
    {data.map(([name, v], i) => (
      <g key={name}>
        <Tx x={104} y={i * 38 + 27} s={name} at="end" size={15} />
        <path d={`M20 ${i * 38 + 40}H320`} stroke={C.line} />
        {range(0, v - 1).map((k) => <path key={k} d={STROKES[k % 5]} transform={`translate(${124 + Math.floor(k / 5) * 36} ${i * 38 + 8})`} stroke={C.blue} stroke-width="2.800" stroke-linecap="round" />)}
      </g>
    ))}
  </Svg>
);

export default [
  (r) => {
    const { what, data } = make(r, 3, 14);
    const [name, v] = r.pick(data.filter((d) => d[1] > 5));
    const [five, rest] = [Math.floor(v / 5), v % 5];
    return num(`${what}を、「正」の字で数えました。${name}は何人？`, v, `「正」は 5 画なので、1 つで 5 人です。「正」が ${five} つで ${five * 5} 人${rest ? `、あと ${rest} 画で ${rest} 人。合わせて ${v} 人です。` : 'です。'}`, { unit: '人', fig: <Marks data={data} /> });
  },
  (r) => {
    const { what, head, data } = make(r, 1, 9);
    return rods(`${what}の表です。人数に合わせて、棒の高さを決めてください。`, { names: data.map((d) => d[0]), ans: data.map((d) => d[1]), max: 10, step: 1, unit: '人' }, `1 目もりは 1 人です。${data.map(([name, v]) => `${name}は ${v} 目もり`).join('、')}の高さにします。`, { fig: <Tab head={[head, ...data.map((d) => d[0])]} rows={[['人数 (人)', ...data.map((d) => d[1])]]} /> });
  },
  (r) => {
    const { what, data } = make(r, 1, 8);
    const [a, b] = r.shuffle(data).slice(0, 2).sort((p, q) => q[1] - p[1]);
    return num(`${what}のグラフです。${a[0]}は、${b[0]}より何人多い？`, a[1] - b[1], `${a[0]}は ${a[1]} 人、${b[0]}は ${b[1]} 人です。$${a[1]} − ${b[1]} = ${a[1] - b[1]}$ で、${a[1] - b[1]} 人多いです。`, { unit: '人', fig: <Pics data={data} max={8} /> });
  },
  (r) => {
    const { what, data } = make(r, 1, 8);
    const [a, b, c, d] = [...data].sort((p, q) => q[1] - p[1]);
    const right = r.pick([`2 番目に多いのは、${b[0]}`, `いちばん少ないのは、${d[0]}`, `${b[0]}は、${c[0]}より ${b[1] - c[1]} 人多い`]);
    const wrong = [`いちばん多いのは、${b[0]}`, `${a[0]}は、${b[0]}より ${a[1] - b[1] + 1} 人多い`, `2 番目に多いのは、${c[0]}`, `いちばん少ないのは、${c[0]}`];
    return pick(`${what}のグラフから分かることで、正しいのはどれ？`, [right, ...r.shuffle(wrong).slice(0, 3)], `多い順に、${[a, b, c, d].map(([name, v]) => `${name} ${v} 人`).join('、')}です。1 つずつ、グラフと比べて確かめます。`, { fig: <Pics data={data} max={8} /> });
  },
  // 合計から、空いた所を求める
  (r) => {
    const { what, head, data } = make(r, 3, 9);
    const at = r.int(0, 3);
    const v = data[at][1];
    const known = data.filter((_, i) => i !== at).map((d) => d[1]);
    const sum = known.reduce((a, b) => a + b, 0);
    return num(`${what}を、${sum + v} 人に聞きました。表の ア に入る数は？`, v, `分かっている人数は、$${known.join(' + ')} = ${sum}$ 人です。全体から引いて、$${sum + v} − ${sum} = ${v}$ 人になります。`, { unit: '人', fig: <Tab head={[head, ...data.map((d) => d[0]), '合計']} rows={[['人数 (人)', ...data.map((d, i) => (i === at ? 'ア' : d[1])), sum + v]]} hi={[[0, at + 1]]} /> });
  },
] satisfies Drill;
