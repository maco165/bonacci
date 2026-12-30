import { play } from '../lib/play';
import { C, range, Svg, Tx, type Color } from '../lib/svg';

/** 玉の種類。gone は、動かしたあとや取ったあとの空いた場所 */
type Ball = Color | 'gone';
export const balls = (n: number, kind: Ball): Ball[] => Array.from({ length: n }, () => kind);

/** 10 個入る箱を 2 つ並べる。names は、それぞれの箱の上に書く字 */
export const Boxes = ({ boxes, names, label }: { boxes: [Ball[], Ball[]]; names: [string, string]; label: string }) => (
  <Svg h={104} label={label}>
    {boxes.map((box, k) => (
      <g key={k} transform={`translate(${12 + k * 171} 34)`}>
        <Tx x={72.5} y={-12} s={names[k]} size={17} bold />
        <path d="M0 0h145v60H0zM0 30h145M29 0v60M58 0v60M87 0v60M116 0v60" fill="none" stroke={C.soft} stroke-width="1.500" />
        {range(0, box.length - 1).map((i) => {
          const kind = box[i];
          return <circle key={i} cx={14.5 + (i % 5) * 29} cy={i < 5 ? 15 : 45} r="10.500" {...(kind === 'gone' ? { fill: 'none', stroke: C.red, 'stroke-width': 1.500, 'stroke-dasharray': '3 3' } : { fill: C[kind] })} />;
        })}
      </g>
    ))}
  </Svg>
);

export default play({
  switches: [{ key: 'way', name: '見せ方', opts: ['そのまま', '10 を作る'], start: 1 }],
  sliders: [
    { key: 'a', name: '左の玉', min: 6, max: 9, start: 8, unit: '個' },
    { key: 'b', name: '右の玉', min: 4, max: 9, start: 5, unit: '個' },
  ],
  draw: ({ way, a, b }) => {
    const move = way ? 10 - a : 0;
    return <Boxes boxes={[[...balls(a, 'blue'), ...balls(move, 'red')], [...balls(b - move, 'red'), ...balls(move, 'gone')]]} names={[`${a + move}`, `${b - move}`]} label={`10 個入る箱が 2 つ。左の箱に ${a + move} 個、右の箱に ${b - move} 個${way ? `。右から左へ ${move} 個動かした` : ''}`} />;
  },
  say: ({ way, a, b }) => {
    const move = 10 - a;
    if (!way) return `左に ${a} 個、右に ${b} 個あります。左の箱は、あと ${move} 個でちょうど 10 個です。`;
    return b > move ? `右から ${move} 個動かすと、左がちょうど 10 個。右の残りは ${b - move} 個なので、$10 + ${b - move} = ${a + b}$ です。` : `右から ${move} 個動かすと、左がちょうど 10 個。右は空になったので、$${a} + ${b} = 10$ です。`;
  },
});
