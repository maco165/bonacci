import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

const MOST = 14;
const SLOT = 21;
/** 右から i けた目の、左の端 */
const X = (i: number) => 332 - (i + 1) * SLOT;
const NAMES = { 4: ['一', '万', '億', '兆'], 3: ['一', '千', '百万', '十億', '一兆'] };
/** 1 のうしろに 0 が z 個ある数の読み */
const read = (z: number) => `${['1', '10', '100', '1000'][z % 4]}${z < 4 ? '' : ` ${NAMES[4][Math.floor(z / 4)]}`}`;

/** 1 と、そのうしろの 0。by けたごとに箱に入れて、箱の右端の位の名前を付ける */
function Boxes({ z, by }: { z: number; by: 3 | 4 }) {
  return (
    <Svg h={92} label={`1 のうしろに 0 が ${z} 個。右から ${by} けたごとに区切る。${read(z)}`}>
      {NAMES[by].map((name, k) => {
        const [left, right] = [X(Math.min(k * by + by - 1, MOST)), X(k * by) + SLOT];
        const used = z >= k * by;
        return (
          <g key={name}>
            <rect x={left + 1.500} y="12" width={right - left - 3} height="42" rx="4" fill={used ? C.blue : 'none'} fill-opacity=".12" stroke={used ? C.blue : C.line} stroke-width="1.500" />
            <Tx x={X(k * by) + SLOT / 2} y={78} s={name} c={used ? 'ink' : 'soft'} size={name.length > 1 ? 13 : 16} bold={used} />
          </g>
        );
      })}
      {range(0, z).map((i) => <Tx key={i} x={X(i) + SLOT / 2} y={41} s={i === z ? 1 : 0} size={22} bold={i === z} c={i === z ? 'red' : 'ink'} />)}
    </Svg>
  );
}

export default play({
  switches: [{ key: 'by', name: '区切り方', opts: ['4 けたごと', '3 けたごと'], start: 0 }],
  sliders: [{ key: 'z', name: '1 のうしろの 0', min: 0, max: MOST, start: 8, unit: '個' }],
  draw: ({ by, z }) => <Boxes z={z} by={by ? 3 : 4} />,
  say: ({ by, z }) => (by
    ? `**${read(z)}** です。3 けたごとの箱だと、箱の右端は一、千、百万、十億、一兆。万や億の始まりと合いません。`
    : `**${read(z)}** です。箱が 1 つ増えるたびに、名前が万、億、兆と新しくなります。箱の中は、いつも 1、10、100、1000 の順です。`),
});
