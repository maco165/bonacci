import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

const [CX, CY, HALF] = [170, 94, 62]; // 中心と、半径 (1 辺の半分)。60 cm を 124 で描く
const TURNS = 12; // 直角ひとつ分を、いくつに分けて回すか

/** 正方形を回したときの、はさんだ幅。円は回しても変わらない */
const widthOf = (square: boolean, t: number) => { const a = (t / TURNS) * (Math.PI / 2); return square ? Math.cos(a) + Math.sin(a) : 1; };

/** ふたを 2 枚の板ではさむ */
function Pinch({ square, t }: { square: boolean; t: number }) {
  const w = widthOf(square, t);
  const [l, r] = [r1(CX - HALF * w), r1(CX + HALF * w)];
  const deg = r1((t / TURNS) * 90);
  return (
    <Svg h={212} label={`${square ? '1 辺 60 cm の正方形' : '直径 60 cm の円'}のふたを回して、左右から板ではさんだ図。幅は${square && t % TURNS ? '約' : ''} ${Math.round(60 * w)} cm`}>
      <g transform={`rotate(${deg} ${CX} ${CY})`}>
        {square ? <rect x={CX - HALF} y={CY - HALF} width={HALF * 2} height={HALF * 2} fill={C.blue} fill-opacity=".22" stroke={C.blue} stroke-width="2.500" /> : <circle cx={CX} cy={CY} r={HALF} fill={C.blue} fill-opacity=".22" stroke={C.blue} stroke-width="2.500" />}
        <path d={`M${CX} ${CY}V${CY - HALF + 8}`} stroke={C.blue} stroke-width="2" stroke-dasharray="4 4" />
        <circle cx={CX} cy={CY - HALF + 14} r="5" fill={C.blue} />
      </g>
      <path d={`M${l} 4V184M${r} 4V184`} stroke={C.red} stroke-width="4" />
      <path d={`M${l} 196H${r}M${l + 7} 191l-7 5l7 5M${r - 7} 191l7 5l-7 5`} fill="none" stroke={C.ink} stroke-width="1.500" />
      <rect x={CX - 42} y="186" width="84" height="20" fill={C.face} />
      <Tx x={CX} y={202} s={`${square && t % TURNS ? '約 ' : ''}${Math.round(60 * w)} cm`} size={16} bold />
    </Svg>
  );
}

export default play({
  sliders: [{ key: 't', name: '回す', min: 0, max: TURNS, start: 3, unit: '目もり' }],
  switches: [{ key: 'kind', name: 'ふたの形', opts: ['円', '正方形'], start: 0 }],
  draw: ({ t, kind }) => <Pinch square={kind === 1} t={t} />,
  say: ({ t, kind }) => {
    if (!kind) return '円は、どこまで回しても、はさんだ幅が **60 cm** のままです。';
    const v = Math.round(60 * widthOf(true, t));
    if (t % TURNS === 0) return '辺にそって測ると、幅は **60 cm** です。回すと、幅が変わっていきます。';
    return `正方形は、回すと幅が変わります。いまは約 **${v} cm** です。${t === TURNS / 2 ? '角から角までの、いちばん広い向きです。' : ''}`;
  },
});
