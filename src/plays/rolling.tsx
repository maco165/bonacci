import { play } from '../lib/play';
import { C, r1, Svg } from '../lib/svg';

const NAMES = ['箱', '立てた筒', '横にした筒', 'ボール'];
// 坂。手前の端が (20, 72) から (316, 152) まで。奥の端は DEEP だけずれる
const SLOPE = Math.atan2(80, 296);
const DEEP = [18, -12];
const R = 26;
const [cos, sin] = [Math.cos(SLOPE), Math.sin(SLOPE)];
/** 坂に沿った向きで見た、奥へのずれ */
const [ex, ey] = [r1(DEEP[0] * cos + DEEP[1] * sin), r1(-DEEP[0] * sin + DEEP[1] * cos)];

const Thing = ({ kind, turn }: { kind: number; turn: number }) => {
  const s = { fill: C.face, stroke: C.blue, 'stroke-width': 2.200, 'stroke-linejoin': 'round' as const };
  const touch = { stroke: C.red, 'stroke-width': 5, 'stroke-linecap': 'round' as const };
  if (kind === 0) return <><path d={`M-24 0V-48l${ex} ${ey}h48v48L24 0z`} {...s} /><path d={`M-24 -48H24V0M24 -48l${ex} ${ey}`} {...s} fill="none" /><path d="M-22 0H22" {...touch} /></>;
  if (kind === 1) return <g transform={`translate(${ex / 2} ${ey / 2})`}><path d="M-21 -58V0a21 6 0 0 0 42 0V-58" {...s} /><ellipse cx="0" cy="-58" rx="21" ry="6" {...s} /><path d="M-19 2a21 6 0 0 0 38 0" {...touch} fill="none" /></g>;
  const mark = <g transform={`translate(0 ${-R}) rotate(${r1(turn)})`}>{kind === 2 ? <path d={`M0 0V${-R}`} stroke={C.blue} stroke-width="2.200" /> : <path d={`M${-R} 0a${R} ${R * 0.4} 0 0 0 ${R * 2} 0M0 ${-R}a${R * 0.4} ${R} 0 0 0 0 ${R * 2}`} fill="none" stroke={C.blue} stroke-width="1.500" />}</g>;
  if (kind === 3) return <g transform={`translate(${ex / 2} ${ey / 2})`}><circle cx="0" cy={-R} r={R} {...s} />{mark}<circle cx="0" cy="0" r="5" fill={C.red} /></g>;
  // 筒の奥の丸と、手前の丸。あいだを、2 本の直線でつなぐ
  const len = Math.hypot(ex, ey);
  const [nx, ny] = [r1((-ey / len) * R), r1((ex / len) * R)];
  return <><circle cx={ex} cy={-R + ey} r={R} {...s} /><path d={`M${nx} ${-R + ny}l${ex} ${ey}L${-nx + ex} ${-R - ny + ey}L${-nx} ${-R - ny}z`} fill={C.face} /><path d={`M${nx} ${-R + ny}l${ex} ${ey}M${-nx} ${-R - ny}l${ex} ${ey}`} {...s} fill="none" /><circle cx="0" cy={-R} r={R} {...s} />{mark}<path d={`M0 0L${ex} ${ey}`} {...touch} /></>;
};

export default play({
  switches: [{ key: 'kind', name: '置く物', opts: NAMES, start: 2 }],
  sliders: [{ key: 't', name: '手を離してから', min: 0, max: 10, start: 5, fmt: () => '' }],
  draw: ({ kind, t }) => {
    const rolls = kind >= 2;
    const d = 46 + (rolls ? t * 22 : 40);
    return (
      <Svg h={176} label={`ゆるい坂に置いた${NAMES[kind]}。${rolls ? (t ? '坂を転がり、下へ進んだ' : 'まだ手で押さえている') : '置いた所で止まっている'}`}>
        <path d={`M20 72L316 152l${DEEP[0]} ${DEEP[1]}L${20 + DEEP[0]} ${72 + DEEP[1]}z`} fill={C.soft} fill-opacity=".18" stroke={C.ink} stroke-width="1.500" stroke-linejoin="round" />
        <path d="M20 72V152H316" fill="none" stroke={C.ink} stroke-width="1.500" stroke-linejoin="round" />
        <g transform={`translate(${r1(20 + cos * d)} ${r1(72 + sin * d)}) rotate(${r1((SLOPE * 180) / Math.PI)})`}><Thing kind={kind} turn={rolls ? ((t * 22) / R) * (180 / Math.PI) : 0} /></g>
      </Svg>
    );
  },
  say: ({ kind, t }) => {
    if (kind === 0) return '箱は、平らな所で坂にぴったり付きます。どこを下にしても、転がりません。';
    if (kind === 1) return '立てた筒は、平らな底で坂に付いています。手を離しても、止まったままです。';
    if (kind === 2) return t ? '赤い所が、坂に触れている所です。触れる所が次々と変わり、転がっていきます。' : '横にした筒は、曲がった所の、細い部分だけで触れています。手を離すと、転がり始めます。';
    return t ? 'ボールは、どこも曲がっています。触れる所が次々と変わり、どの向きにも転がります。' : 'ボールが坂に触れているのは、ほんの 1 か所です。手を離すと、転がり始めます。';
  },
});
