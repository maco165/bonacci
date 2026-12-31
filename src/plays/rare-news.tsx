import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** ますの数 (たて・横)、1 ますの大きさ、星のあるます */
const [SIDE, CELL, STAR] = [8, 23, [5, 2]];
/** k 回の質問で残る所。横、たての順に半分にして、星のある側を残す。[左, 上, 横, たて] */
const kept = (k: number) => range(1, k).reduce(([x, y, w, t], i) => (i % 2 ? [STAR[0] < x + w / 2 ? x : x + w / 2, y, w / 2, t] : [x, STAR[1] < y + t / 2 ? y : y + t / 2, w, t / 2]), [0, 0, SIDE, SIDE]);
/** 星の形 */
const star = (x: number, y: number, size: number) => `M${range(0, 9).map((i) => { const [t, d] = [(i * Math.PI) / 5, i % 2 ? size * 0.45 : size]; return `${r1(x + d * Math.sin(t))} ${r1(y - d * Math.cos(t))}`; }).join('L')}z`;

export default play({
  sliders: [{ key: 'k', name: '質問の回数', min: 0, max: 6, start: 3, unit: '回' }],
  draw: ({ k }) => {
    const [x, y, w, t] = kept(k);
    const at = (v: number) => 8 + v * CELL;
    return (
      <Svg h={200} label={`8 × 8 = 64 ますのどこかに、星が 1 つある。どのますにあるのも、同じ確率。質問を ${k} 回して、残りは青い ${w * t} ます。星がこの青い所にある確率は、${k ? `${2 ** k} 分の 1` : '1'}。情報量は ${k} ビット`}>
        {range(0, SIDE - 1).flatMap((i) => range(0, SIDE - 1).map((j) => {
          const on = i >= x && i < x + w && j >= y && j < y + t;
          return <rect key={`${i}-${j}`} x={at(i)} y={at(j)} width={CELL} height={CELL} fill={on ? C.blue : C.face} stroke={on ? C.face : C.line} stroke-width="1.200" />;
        }))}
        <path d={star(at(STAR[0] + 0.5), at(STAR[1] + 0.5), 9.500)} fill={C.on} />
        <Tx x={210} y={32} s="残り" at="start" c="soft" />
        <Tx x={332} y={33} s={`${w * t} ます`} at="end" size={18} bold />
        <Tx x={210} y={68} s="確率" at="start" c="soft" />
        <Tx x={332} y={69} s={k ? `$${fr(1, 2 ** k)}$` : 1} at="end" size={18} bold />
        <path d="M208 84H334" stroke={C.line} stroke-width="1.500" />
        <Tx x={210} y={108} s="情報量" at="start" c="soft" />
        <Tx x={332} y={138} s={`${k} ビット`} at="end" size={26} bold c="blue" />
        {range(0, 5).map((i) => <rect key={i} x={210 + i * 21} y="154" width="17" height="17" rx="3" fill={i < k ? C.blue : C.face} stroke={i < k ? C.blue : C.line} stroke-width="1.500" />)}
        <Tx x={210} y={191} s="半分ごとに 1 ビット" at="start" size={12} c="soft" />
      </Svg>
    );
  },
  say: ({ k }) => (k
    ? `質問を ${k} 回して、残りは ${64 / 2 ** k} ますです。どのますも同じ確率なので、「星は青い所にある」という知らせの確率は $${fr(1, 2 ** k)}$ です。その情報量は、**${k} ビット** です。`
    : 'まだ何も聞いていません。どのますにあるのも、同じ確率です。「64 ますのどこかにある」は、はじめから分かっていることなので、0 ビットです。'),
});
