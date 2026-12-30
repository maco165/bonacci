import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

/** 1 cm の長さと、ななめの辺の長さ (cm) */
const [K, SIDE] = [20, 4];
const [LEFT, FOOT] = [68, 128];

/** ななめの辺が 4 cm の平行四辺形。当てはまる名前を、右に青く出す */
function Family({ w, d }: { w: number; d: number }) {
  const [square, same] = [d === 90, w === SIDE];
  const names: [string, boolean][] = [['平行四辺形', true], ['長方形', square], ['ひし形', same], ['正方形', square && same]];
  const [dx, dy] = [r1(SIDE * K * Math.cos((d * Math.PI) / 180)), r1(SIDE * K * Math.sin((d * Math.PI) / 180))];
  const [x1, y1] = [LEFT + w * K, FOOT - dy];
  const mid = (a: number, b: number) => r1((a + b) / 2);
  const ticks = [[mid(LEFT, x1), FOOT, 0, 6], [mid(LEFT, x1) + dx, y1, 0, 6], [mid(LEFT, LEFT + dx), mid(FOOT, y1), 6, 0], [mid(x1, x1 + dx), mid(FOOT, y1), 6, 0]];
  return (
    <Svg h={160} label={`横が ${w} cm、ななめの辺が ${SIDE} cm、左下の角が ${d} 度の平行四辺形。当てはまる名前は、${names.filter(([, ok]) => ok).map(([name]) => name).join('、')}`}>
      <path d={`M${LEFT} ${FOOT}H${x1}L${r1(x1 + dx)} ${r1(y1)}H${r1(LEFT + dx)}z`} fill={C.blue} fill-opacity=".2" stroke={C.blue} stroke-width="2.200" stroke-linejoin="round" />
      {square ? <path d={`M${LEFT + 12} ${FOOT}v-12h-12`} fill="none" stroke={C.red} stroke-width="1.800" /> : <path d={`M${LEFT + 20} ${FOOT}A20 20 0 0 0 ${r1(LEFT + dx / 4)} ${r1(FOOT - dy / 4)}`} fill="none" stroke={C.red} stroke-width="1.800" />}
      <Tx x={r1(LEFT + 34 * Math.cos((d * Math.PI) / 360))} y={r1(FOOT - 34 * Math.sin((d * Math.PI) / 360) + 5)} s={`${d}°`} size={13} halo />
      {same && ticks.map(([x, y, a, b], i) => <path key={i} d={`M${r1(x - a)} ${r1(y - b)}L${r1(x + a)} ${r1(y + b)}`} stroke={C.red} stroke-width="2" />)}
      <Tx x={mid(LEFT, x1)} y={FOOT + 20} s={`${w} cm`} />
      <Tx x={r1(LEFT + dx / 2 - 10)} y={r1(FOOT - dy / 2 + 5)} s={`${SIDE} cm`} at="end" />
      {names.map(([name, ok], i) => (
        <g key={name}>
          <rect x="242" y={10 + i * 36} width="94" height="28" rx="14" fill={ok ? C.blue : 'none'} stroke={ok ? C.blue : C.line} stroke-width="1.500" />
          <text class="tx" x="289" y={29 + i * 36} text-anchor="middle" font-size="14" font-weight="700" fill={ok ? C.on : C.soft}>{name}</text>
        </g>
      ))}
    </Svg>
  );
}

export default play({
  sliders: [
    { key: 'w', name: '横の長さ', min: 2, max: 6, start: 6, unit: 'cm' },
    { key: 'd', name: '角の大きさ', min: 60, max: 120, step: 10, start: 90, unit: '度' },
  ],
  draw: ({ w, d }) => <Family w={w} d={d} />,
  say: ({ w, d }) => {
    if (d === 90) return w === SIDE ? '4 つの角が直角なので、長方形です。4 つの辺も 4 cm で等しいので、ひし形でもあります。両方に当てはまるのが、**正方形** です。' : '4 つの角が全部直角なので、長方形です。横を 4 cm にしても、長方形のままです。';
    return w === SIDE ? '4 つの辺が 4 cm で等しいので、ひし形です。角を 90 度にすると、長方形にも当てはまります。' : '向かい合う辺が 2 組とも平行なので、平行四辺形です。角を 90 度にすると、長方形にもなります。';
  },
});
