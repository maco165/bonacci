import type { ComponentChildren } from 'preact';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** かけ算に分けていく木。それ以上分けない素数は、数だけを書く */
export type Split = number | [number, Split, Split];
const leaves = (t: Split): number[] => (typeof t === 'number' ? [t] : [...leaves(t[1]), ...leaves(t[2])]);

/** 数を分けていく図。素数は、いちばん下の段にそろえる。hide なら、素数の所を空らんにする。sum を書くと、下に並べた積も出す */
export function FactorTree({ tree, hide, sum, label }: { tree: Split; hide?: boolean; sum?: number[]; label: string }) {
  const count = leaves(tree).length;
  const wide = Math.min(68, 310 / count);
  const [Y, END] = [(d: number) => 18 + d * 40, 138];
  const [lines, marks]: ComponentChildren[][] = [[], []];
  let next = 0;
  /** 置いた所を返す */
  const put = (t: Split, depth: number): [number, number] => {
    if (typeof t === 'number') {
      const x = r1(170 + (next++ - (count - 1) / 2) * wide);
      marks.push(hide ? <rect x={x - 13} y={END - 13} width="26" height="26" rx="4" fill={C.face} stroke={C.red} stroke-width="2" /> : <><circle cx={x} cy={END} r="15" fill={C.face} stroke={C.blue} stroke-width="2.200" /><Tx x={x} y={END + 6} s={t} size={17} bold c="blue" /></>);
      return [x, END - 14];
    }
    const [a, b] = [put(t[1], depth + 1), put(t[2], depth + 1)];
    const [x, y] = [r1((a[0] + b[0]) / 2), Y(depth)];
    for (const [cx, cy] of [a, b]) lines.push(<path d={`M${x} ${y + 9}L${cx} ${cy}`} stroke={C.soft} stroke-width="1.500" />);
    marks.push(<Tx x={x} y={y + 6} s={t[0]} size={17} bold halo />);
    return [x, y - 10];
  };
  put(tree, 0);
  const word = sum && [String(typeof tree === 'number' ? tree : tree[0]), '=', ...sum.flatMap((v, i) => (i ? ['×', String(v)] : [String(v)]))];
  return (
    <Svg h={word ? 196 : 158} label={label}>
      {lines}{marks}
      {range(0, count - 2).map((i) => <Tx key={i} x={r1(170 + (i + 0.5 - (count - 1) / 2) * wide)} y={END + 5} s="×" size={15} c="soft" />)}
      {word?.map((s, i) => <Tx key={i} x={r1(170 + (i - (word.length - 1) / 2) * 17.5 - (i ? 0 : 7))} y={188} s={s} size={18} bold={s !== '×' && s !== '='} c={s === '1' ? 'red' : 'ink'} />)}
    </Svg>
  );
}

export const WAYS: { name: string; tree: Split }[] = [
  { name: '6 × 10', tree: [60, [6, 2, 3], [10, 2, 5]] },
  { name: '4 × 15', tree: [60, [4, 2, 2], [15, 3, 5]] },
  { name: '3 × 20', tree: [60, 3, [20, [4, 2, 2], 5]] },
];

export default play({
  switches: [{ key: 'way', name: '始めの分け方', opts: WAYS.map((w) => w.name) }],
  sliders: [{ key: 'ones', name: '1 を付ける数', min: 0, max: 4, start: 0, unit: '個' }],
  draw: ({ way, ones }) => <FactorTree tree={WAYS[way].tree} sum={[...range(1, ones).map(() => 1), 2, 2, 3, 5]} label={`60 を ${WAYS[way].name} に分け、さらに素数まで分けた図。下の段は、2 が 2 つと、3 と 5${ones ? `。その積の前に、1 を ${ones} 個付けた式` : ''}`} />,
  say: ({ way, ones }) => (ones
    ? `1 を ${ones} 個付けても、積は 60 のままです。1 も素数だとすると、この式も正しい素因数分解になり、**答えが 1 通りに決まりません**。`
    : `${WAYS[way].name} から始めて、素数になるまで分けました。残ったのは、2 が 2 つと、3 と 5。始めの分け方を変えても、同じでしょうか。`),
});
