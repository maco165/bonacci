import type { P2 } from '../lib/charts';
import { look, num, pick, type Drill } from '../lib/drill';
import { circ, Geo, grid, poly, Solid, txt } from '../lib/shapes';
import { C, r1, range, Svg } from '../lib/svg';

/** 箱・筒・ボールの形。size は、部品に渡す大きさ */
const Box = ({ size }: { size: number[] }) => <Solid kind="box" size={size} label="箱の形。どの面も平ら" />;
const Can = ({ size }: { size: number[] }) => <Solid kind="cylinder" size={size} label="筒の形。上と下が平らな丸で、横が曲がっている" />;
const Ball = () => <Solid kind="sphere" size={[3]} label="ボールの形。どこも曲がっている" />;
const KINDS = [
  { name: '箱の形', things: ['ティッシュの箱', 'レンガ', '辞書', '冷蔵庫'], why: 'どの面も平らなのは、箱の形です。' },
  { name: '筒の形', things: ['缶詰', '茶筒', '乾電池', '丸い柱'], why: '平らな面と曲がった面の両方があるのは、筒の形です。' },
  { name: 'ボールの形', things: ['ビー玉', 'サッカーボール', '丸いあめ玉', 'シャボン玉'], why: 'どこも曲がった面なのは、ボールの形です。' },
];

const Flat = ({ box, pts, label }: { box: [number, number, number, number]; pts?: P2[]; label: string }) => <Geo box={box} max={150} w={200} label={label} items={[pts ? poly(pts, { c: 'blue', fill: 'blue' }) : circ([2, 2], 2, { c: 'blue', fill: 'blue' })]} />;
const FLAT = {
  丸: () => <Flat box={[0, 0, 4, 4]} label="丸" />,
  真四角: () => <Flat box={[0, 0, 4, 4]} pts={[[0, 0], [4, 0], [4, 4], [0, 4]]} label="真四角" />,
  長四角: () => <Flat box={[0, 0, 6, 4]} pts={[[0, 0.5], [6, 0.5], [6, 3.500], [0, 3.500]]} label="長四角" />,
  三角: () => <Flat box={[0, 0, 4, 3.500]} pts={[[0, 0], [4, 0], [2, 3.500]]} label="三角" />,
};
type Shape = keyof typeof FLAT;
const FEET: [string, Shape, string][] = [
  ['缶詰の底', '丸', '筒の形の底は、平らな丸'], ['茶筒の底', '丸', '筒の形の底は、平らな丸'], ['乾電池の底', '丸', '筒の形の底は、平らな丸'],
  ['さいころの 1 つの面', '真四角', 'さいころの面は、どれも真四角'], ['さいころの形をした積み木の底', '真四角', 'さいころの面は、どれも真四角'],
  ['ティッシュの箱の底', '長四角', 'この箱の底は、細長い四角'], ['レンガのいちばん広い面', '長四角', 'レンガの面は、細長い四角'], ['閉じた辞書の表紙', '長四角', '辞書の表紙は、細長い四角'],
];

/** 三角の板で作る形。whole は正方形のます、half はますの半分の数 */
const TILED: { name: string; pts: P2[]; whole: number; half: number }[] = [
  { name: '横 2 ます、たて 1 ますの四角', pts: [[0, 0], [2, 0], [2, 1], [0, 1]], whole: 2, half: 0 },
  { name: '横もたても 2 ますの四角', pts: [[0, 0], [2, 0], [2, 2], [0, 2]], whole: 4, half: 0 },
  { name: 'たて 2 ます、横 2 ますから右上の 1 ますを取った、かぎの形', pts: [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]], whole: 3, half: 0 },
  { name: '底が 2 ます、高さが 1 ますの、山の形の三角', pts: [[0, 0], [2, 0], [1, 1]], whole: 0, half: 2 },
  { name: '底も高さも 2 ますで、左の下がかどの三角', pts: [[0, 0], [2, 0], [0, 2]], whole: 1, half: 2 },
  { name: '底が 4 ます、高さが 2 ますの、山の形の三角', pts: [[0, 0], [4, 0], [2, 2]], whole: 2, half: 4 },
  { name: '横もたても 2 ますの四角に、高さ 1 ますの三角の屋根をのせた家', pts: [[0, 0], [2, 0], [2, 2], [1, 3], [0, 2]], whole: 4, half: 2 },
  { name: '上が 3 ます、下が 1 ます、高さが 1 ますの、船の形', pts: [[1, 0], [2, 0], [3, 1], [0, 1]], whole: 1, half: 2 },
  { name: '下の線も上の線も 2 ます、高さが 1 ますで、上が右へ 1 ますずれた四角', pts: [[0, 0], [2, 0], [3, 1], [1, 1]], whole: 1, half: 2 },
  { name: 'かどを上に向けた四角。上のかどから下のかどまでも、左のかどから右のかどまでも 2 ます', pts: [[1, 0], [2, 1], [1, 2], [0, 1]], whole: 0, half: 4 },
];

/** 棚。左から col 番目、上から row 番目 (0 から数える) に星を置く */
const Shelf = ({ cols, rows, col, row }: { cols: number; rows: number; col: number; row: number }) => {
  const s = 44;
  const left = (340 - cols * s) / 2;
  const [cx, cy] = [left + (col + 0.5) * s, 6 + (row + 0.5) * s];
  const star = range(0, 9).map((i) => { const [d, t] = [i % 2 ? 7 : 16, (i * Math.PI) / 5]; return `${r1(cx + d * Math.sin(t))} ${r1(cy - d * Math.cos(t))}`; });
  return (
    <Svg h={rows * s + 12} label={`たてに ${rows} 段、横に ${cols} 個ずつ仕切られた棚。星のある所は、左に ${col} 個、右に ${cols - 1 - col} 個、上に ${row} 段、下に ${rows - 1 - row} 段ある`}>
      <path d={[...range(0, cols).map((i) => `M${left + i * s} 6v${rows * s}`), ...range(0, rows).map((i) => `M${left} ${6 + i * s}h${cols * s}`)].join('')} fill="none" stroke={C.ink} stroke-width="2" stroke-linecap="round" />
      <path d={`M${star.join('L')}z`} fill={C.red} />
    </Svg>
  );
};

export default [
  (r) => {
    const [mine, ...rest] = r.shuffle(KINDS);
    const thing = r.pick(mine.things);
    const size = r.pick([[2, 5], [3, 4], [3, 2]]);
    return pick('この形の仲間は、どれ？', [thing, ...rest.map((k) => r.pick(k.things))], `${mine.why}${thing}が仲間です。`, { fig: mine.name === '箱の形' ? <Box size={[5, 3, size[1]]} /> : mine.name === '筒の形' ? <Can size={size} /> : <Ball /> });
  },
  (r) => {
    const [what, shape, why] = r.pick(FEET);
    const others = (Object.keys(FLAT) as Shape[]).filter((name) => name !== shape);
    return look(`${what}を紙に当てて、まわりをなぞります。どんな形になる？`, [shape, ...others].map((name) => FLAT[name]()), `平らな面は、そのまま紙に写せます。${why}なので、${shape}になります。`);
  },
  (r) => {
    const [a, b] = [r.pick([[2, 5], [2, 4]]), r.pick([[3, 2], [4, 2]])];
    const long = [r.int(5, 6), 3, 2];
    return r.pick([
      () => look('坂に置きます。どの向きに置いても転がるのは？', [<Ball />, <Can size={a} />, <Box size={long} />, <Box size={[3, 3, 3]} />], 'ボールの形は、どこも曲がった面です。だから、どの向きでも転がります。'),
      () => look('坂に置きます。横にすると転がり、立てると止まるのは？', [<Can size={a} />, <Ball />, <Box size={long} />, <Box size={[3, 3, 3]} />], '筒の形は、横が曲がった面で、上と下が平らな面です。どちらを下にするかで、転がるかどうかが変わります。'),
      () => look('坂に置きます。どの向きに置いても転がらないのは？', [<Box size={long} />, <Ball />, <Can size={a} />, <Can size={b} />], '箱の形は、どの面も平らです。どの面を下にしても、ぴったり付いて転がりません。'),
    ])();
  },
  (r) => {
    const { name, pts, whole, half } = r.pick(TILED);
    const wide = Math.max(...pts.map((p) => p[0]));
    const parts = [whole && `ます ${whole} つに 2 枚ずつで ${whole * 2} 枚`, half && `ますの半分が ${half} つで ${half} 枚`].filter(Boolean);
    return num('左の赤い三角の板を並べて、右の形を作ります。板は何枚いる？', whole * 2 + half, `ます 1 つは、三角の板 2 枚分です。${parts.join('、')}。${parts.length > 1 ? '合わせて' : 'だから'} ${whole * 2 + half} 枚です。`, {
      unit: '枚',
      fig: <Geo box={[0, 0, 7, 3]} max={190} label={`左に、ます 1 つを斜めに半分にした三角の板。右に、作る形。${name}`} items={[
        poly([[0, 0], [1, 0], [0, 1]], { c: 'red', fill: 'red' }), txt([0.5, -0.35], '1 枚'),
        grid([2.500, 0, 6.500, 3]), poly(pts.map(([x, y]): P2 => [x + 2.500 + Math.floor((4 - wide) / 2), y]), { c: 'blue', fill: 'blue' }),
      ]} />,
    });
  },
  (r) => {
    const [cols, rows] = [r.int(4, 6), r.int(3, 4)];
    const [col, row] = [r.int(0, cols - 1), r.int(0, rows - 1)];
    const [side, x] = r.pick([['左', col + 1], ['右', cols - col]] as const);
    const [end, y] = r.pick([['上', row + 1], ['下', rows - row]] as const);
    return num(`星は、${side}から何番目で、${end}から何番目？`, [x, y], `端を 1 番目として、順に数えます。${side}から ${x} 番目、${end}から ${y} 番目です。`, { parts: [[`${side}から`, '番目'], [`${end}から`, '番目']], fig: <Shelf cols={cols} rows={rows} col={col} row={row} /> });
  },
] satisfies Drill;
