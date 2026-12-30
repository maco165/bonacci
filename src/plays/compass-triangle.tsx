import { play } from '../lib/play';
import { arc, Geo, poly, pt, seg } from '../lib/shapes';

const SIDE = 5; // はじめに引いた辺の長さ (cm)

/** 辺の両端から、同じ開きで弧をかく。交わった所が、三角形の頂点 */
function Cross({ open }: { open: number }) {
  const high = Math.sqrt(open * open - (SIDE / 2) ** 2);
  const turn = (Math.atan2(high, SIDE / 2) * 180) / Math.PI;
  const same = open === SIDE;
  return (
    <Geo
      box={[-1.6, 0, 6.6, 8.2]}
      max={236}
      label={`5 cm の辺アイの両端から、コンパスを ${open} cm に開いて円の一部をかいた図。交わった点がウで、${same ? '3 つの辺がどれも 5 cm' : `アウとイウは ${open} cm`}`}
      items={[
        arc([0, 0], open, turn - 16, turn + 16, { c: 'red', w: 2.5 }),
        arc([SIDE, 0], open, 180 - turn - 16, 180 - turn + 16, { c: 'red', w: 2.5 }),
        poly([[0, 0], [SIDE, 0], [SIDE / 2, high]], { c: 'blue', fill: same ? 'green' : 'blue' }),
        seg([0, 0], [SIDE, 0], { name: '5 cm', c: 'blue' }),
        seg([0, 0], [SIDE / 2, high], { name: `${open} cm`, c: 'blue', side: -1 }),
        seg([SIDE / 2, high], [SIDE, 0], { name: `${open} cm`, c: 'blue', side: -1 }),
        pt([0, 0], 'ア', { d: [-13, 0] }),
        pt([SIDE, 0], 'イ', { d: [13, 0] }),
        pt([SIDE / 2, high], 'ウ', { d: [0, 22], c: 'red' }),
      ]}
    />
  );
}

export default play({
  sliders: [{ key: 'open', name: 'コンパスの開き', min: 3, max: 8, start: 7, unit: 'cm' }],
  draw: ({ open }) => <Cross open={open} />,
  say: ({ open }) => (open === SIDE ? '開きが辺と同じ 5 cm なので、3 つの辺が全部 5 cm です。**正三角形**ができました。' : `2 つの辺が ${open} cm、下の辺が 5 cm の**二等辺三角形**です。開きを 5 cm にすると、3 つの辺がそろいます。`),
});
