import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

const MIKAN = 5;
// ばらばらに置く場所。前の 8 つがりんご、後ろの 5 つがみかん
const SPOTS = [[62, 40], [214, 128], [300, 62], [128, 150], [262, 26], [40, 122], [176, 66], [312, 150], [112, 84], [246, 84], [160, 24], [80, 164], [292, 108]];

const Apple = ({ x, y }: { x: number; y: number }) => <><circle cx={x} cy={y} r="9.500" fill={C.red} /><path d={`M${x} ${y - 8}q1-5 6-6`} fill="none" stroke={C.green} stroke-width="2.500" stroke-linecap="round" /></>;
const Mikan = ({ x, y }: { x: number; y: number }) => <><circle cx={x} cy={y} r="9.500" fill={C.gold} /><circle cx={x} cy={y - 5} r="2.200" fill={C.face} /></>;

export default play({
  switches: [{ key: 'way', name: '置き方', opts: ['ばらばら', 'そろえて並べる'], start: 1 }],
  sliders: [{ key: 'n', name: 'りんごの数', min: 1, max: 8, start: 7, unit: '個' }],
  draw: ({ way, n }) => (
    <Svg h={212} label={way ? `下の端をそろえて並べた図。りんごの列は ${n} 個、みかんの列は ${MIKAN} 個の高さ` : `りんご ${n} 個とみかん ${MIKAN} 個が、混ざって置いてある`}>
      {way === 1 && <><path d="M50 187H290" stroke={C.ink} stroke-width="1.500" /><path d={`M50 ${186 - MIKAN * 22}H290`} stroke={C.soft} stroke-width="1.500" stroke-dasharray="5 4" /><Tx x={110} y={205} s="りんご" /><Tx x={230} y={205} s="みかん" /></>}
      {range(0, n - 1).map((i) => <Apple key={i} x={way ? 110 : SPOTS[i][0]} y={way ? 175 - i * 22 : SPOTS[i][1]} />)}
      {range(0, MIKAN - 1).map((i) => <Mikan key={i} x={way ? 230 : SPOTS[8 + i][0]} y={way ? 175 - i * 22 : SPOTS[8 + i][1]} />)}
    </Svg>
  ),
  say: ({ way, n }) => {
    if (!way) return 'りんごとみかんが、混ざっています。どちらが多いかは、1 つずつ数えないと分かりません。';
    if (n === MIKAN) return `2 つの列が、同じ高さです。だから、りんごもみかんも同じ数で、${n} 個ずつです。`;
    const d = Math.abs(n - MIKAN);
    return `りんごの列は、みかんの列より ${d} 個分${n > MIKAN ? '高く' : '低く'}なりました。だから、りんごが ${d} 個${n > MIKAN ? '多い' : '少ない'}と分かります。`;
  },
});
