import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

/** 真ん中を 0 とした、左半分と右半分。下へ行くほど y が大きい */
const SHAPES: { name: string; left: P2[]; right: P2[] }[] = [
  { name: '台形', left: [[-64, 34], [0, 34], [0, -34], [-32, -34]], right: [[0, 34], [64, 34], [32, -34], [0, -34]] },
  { name: '平行四辺形', left: [[-66, 34], [0, 34], [0, -34], [-30, -34]], right: [[0, 34], [30, 34], [66, -34], [0, -34]] },
];
const path = (pts: P2[], cx: number, cy: number) => `M${pts.map(([x, y]) => `${r1(cx + x)} ${r1(cy + y)}`).join('L')}z`;

// 同じ 2 つの形を、折る動きと、回す動きで重ねてみる
export default play({
  switches: [{ key: 'turn', name: '動かし方', opts: ['折る', '回す'], start: 0 }],
  sliders: [{ key: 'deg', name: '角度', min: 0, max: 180, step: 15, start: 120, unit: '度' }],
  draw: ({ turn, deg }) => {
    const [cos, sin] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
    /** 折る途中は、手前に起き上がって少し大きく見える */
    const fold = ([x, y]: P2): P2 => [x * cos, y * (1 + (0.25 * sin * -x) / 66)];
    const spin = ([x, y]: P2): P2 => [x * cos - y * sin, x * sin + y * cos];
    return (
      <Svg h={196} label={`左に台形、右に平行四辺形。${turn ? `真ん中の点を中心に、${deg} 度回した` : `真ん中の直線で、左半分を ${deg} 度折った`}ところ`}>
        {SHAPES.map(({ name, left, right }, i) => {
          const [cx, cy] = [88 + i * 164, 84];
          const whole: P2[] = [left[0], right[1], right[2], left[3]];
          const fits = turn === i;
          return (
            <g key={name} stroke-linejoin="round">
              <path d={path(turn ? whole : right, cx, cy)} fill={C.blue} fill-opacity=".2" stroke={C.blue} stroke-width="2" />
              {!turn && deg > 0 && <path d={path(left, cx, cy)} fill="none" stroke={C.blue} stroke-width="1.500" stroke-dasharray="4 4" />}
              <path d={path(turn ? whole.map(spin) : left.map(fold), cx, cy)} fill={C.red} fill-opacity=".28" stroke={C.red} stroke-width="2.200" />
              {turn ? <circle cx={cx} cy={cy} r="4.500" fill={C.ink} /> : <path d={`M${cx} 32V136`} stroke={C.ink} stroke-width="2" stroke-dasharray="7 4" />}
              <Tx x={cx} y={176} s={name} size={14} />
              {deg === 180 && <Tx x={cx} y={193} s={fits ? '重なる' : '重ならない'} size={14} bold c={fits ? 'green' : 'red'} />}
            </g>
          );
        })}
      </Svg>
    );
  },
  say: ({ turn, deg }) => {
    if (deg === 180) return turn ? '180 度回すと、平行四辺形はもとの形に重なりました。台形は逆さになり、重なりません。' : '180 度まで折ると、台形は半分どうしが重なりました。平行四辺形は、角がはみ出します。';
    if (deg === 0) return `まだ動かしていません。つまみを右へ動かすと、${turn ? '真ん中の点を中心に回ります' : '真ん中の直線で、左半分が折れていきます'}。`;
    return turn ? `真ん中の点を中心に、${deg} 度回した所です。180 度まで回すと、どちらの形が重なるでしょう。` : `真ん中の直線で、左半分を ${deg} 度折った所です。180 度まで折ると、どちらの形が重なるでしょう。`;
  },
});
