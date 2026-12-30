import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const BASE = 192; // いちばん下の線の高さ
/** 1 辺が u の k 倍の形を、k ごとに分ける線を付けて描く。x は左の端 */
const SHAPES: ((x: number, u: number, k: number) => { out: string; cuts: string })[] = [
  (x, u, k) => ({
    out: `M${x} ${BASE}h${u * k}v${-u * k}h${-u * k}z`,
    cuts: range(1, k - 1).map((i) => `M${x + u * i} ${BASE}v${-u * k}M${x} ${BASE - u * i}h${u * k}`).join(''),
  }),
  (x, u, k) => {
    const up = u * 0.87; // 1 段の高さ
    const at = (i: number, j: number) => `${r1(x + u * i + (u * j) / 2)} ${r1(BASE - up * j)}`; // 下から j 段目の、左から i 番目
    return { out: `M${at(0, 0)}L${at(k, 0)}L${at(0, k)}z`, cuts: range(1, k - 1).map((i) => `M${at(0, i)}L${at(k - i, i)}M${at(i, 0)}L${at(i, k - i)}M${at(i, 0)}L${at(0, i)}`).join('') };
  },
  (x, u, k) => {
    const [dx, dy] = [u * 0.45, u * 0.32]; // 奥へ 1 つ行く向き
    const at = (i: number, j: number, m: number) => `${r1(x + u * i + dx * j)} ${r1(BASE - u * m - dy * j)}`; // 横・奥・上
    return {
      out: `M${at(0, 0, 0)}L${at(k, 0, 0)}L${at(k, k, 0)}L${at(k, k, k)}L${at(0, k, k)}L${at(0, 0, k)}z`,
      cuts: `M${at(0, 0, k)}L${at(k, 0, k)}L${at(k, k, k)}M${at(k, 0, k)}L${at(k, 0, 0)}${range(1, k - 1).map((i) => `M${at(i, 0, 0)}L${at(i, 0, k)}L${at(i, k, k)}M${at(0, 0, i)}L${at(k, 0, i)}L${at(k, k, i)}M${at(0, i, k)}L${at(k, i, k)}L${at(k, i, 0)}`).join('')}`,
    };
  },
];

export default play({
  switches: [{ key: 's', name: '形', opts: ['正方形', '三角形', '立方体'] }],
  sliders: [{ key: 'k', name: '長さを何倍にするか', min: 1, max: 4, start: 2, unit: '倍' }],
  draw: ({ s, k }) => {
    const u = s === 2 ? 30 : 42;
    const [one, big] = [SHAPES[s](24, u, 1), SHAPES[s](126, u, k)];
    const many = k ** (s === 2 ? 3 : 2);
    return (
      <Svg h={216} label={`左に、もとの${['正方形', '三角形', '立方体'][s]}。右に、長さを ${k} 倍にした形。もとの形と同じ大きさに分けると ${many} 個になる`}>
        {[one, big].map(({ out, cuts }, i) => <g key={i} stroke={C[i ? 'red' : 'blue']} stroke-linejoin="round"><path d={out} fill={C[i ? 'red' : 'blue']} fill-opacity=".16" stroke-width="2.4" /><path d={cuts} fill="none" stroke-width="1.3" /></g>)}
        <Tx x={r1(24 + u / 2)} y={211} s="1 個" size={14} /><Tx x={r1(126 + (u * k) / 2)} y={211} s={`${many} 個分`} size={14} bold />
      </Svg>
    );
  },
  say: ({ s, k }) => {
    if (k === 1) return '1 倍なら、もとの形と同じ大きさです。つまみで、2 倍、3 倍と変えられます。';
    if (s === 2) return `たて、横、高さに ${k} 個ずつ並びます。体積は $${k} × ${k} × ${k}$ で、**${k ** 3} 倍** です。`;
    return `${s ? `もとの三角形が、下の段から順に ${range(1, k).reverse().map((i) => 2 * i - 1).join('、')} 個入ります。` : `たてに ${k} 個、横に ${k} 個並びます。`}面積は $${k} × ${k}$ で、**${k * k} 倍** です。`;
  },
});
