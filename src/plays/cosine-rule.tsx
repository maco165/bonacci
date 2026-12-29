import type { P2 } from '../lib/charts';
import { n } from '../lib/drill';
import { play } from '../lib/play';
import { ang, polar, poly, pt, seg } from '../lib/shapes';
import { C, r1, Svg, Tx } from '../lib/svg';

/** CB と CA の長さ。動かすのは、間の角 C だけ */
const [SIDE_A, SIDE_B] = [4, 3];
const FLAT = SIDE_A ** 2 + SIDE_B ** 2;
const twice = (t: number) => 2 * SIDE_A * SIDE_B * Math.cos((t * Math.PI) / 180);
/** 小数第 1 位まで。切ったときは「約」を付ける */
const about = (v: number) => { const w = Math.round(v * 10) / 10; return `${Math.abs(w - v) > 1e-9 ? '約 ' : ''}${n(w)}`; };

const K = 35;
const paper = { k: K, X: (v: number) => r1(138 + v * K), Y: (v: number) => r1(130 - v * K) };
const [LEFT, UNIT] = [118, 4.6];

function Gap({ t }: { t: number }) {
  const [O, B, A]: P2[] = [[0, 0], [SIDE_A, 0], polar([0, 0], SIDE_B, t)];
  const square = FLAT - twice(t);
  const [flat, now] = [r1(LEFT + FLAT * UNIT), r1(LEFT + square * UNIT)];
  return (
    <Svg h={228} label={`CB が ${SIDE_A}、CA が ${SIDE_B}、角 C が ${t}° の三角形。下の帯は、a² + b² が ${FLAT}、c² が ${about(square)}${t === 90 ? 'で、同じ長さ' : `。c² の方が${t < 90 ? '短い' : '長い'}`}`}>
      {[
        poly([O, B, A], { c: 'blue', fill: 'blue' }), ang(B, O, A, { r: 18 }),
        seg(O, B, { c: 'blue', name: `$a = ${SIDE_A}$` }), seg(A, O, { c: 'blue', name: `$b = ${SIDE_B}$` }), seg(B, A, { c: 'red', w: 3, name: '$c$' }),
        pt(O, 'C', { none: true, d: [-10, -6] }), pt(B, 'B', { none: true, d: [10, -4] }), pt(A, 'A', { none: true, d: [0, 12] }),
      ].map((item, i) => <g key={i}>{item(paper)}</g>)}
      <rect x={LEFT} y="164" width={r1(FLAT * UNIT)} height="20" fill={C.blue} fill-opacity=".35" />
      <rect x={LEFT} y="196" width={r1(square * UNIT)} height="20" fill={C.red} fill-opacity=".35" />
      {t !== 90 && <rect x={Math.min(flat, now)} y="196" width={r1(Math.abs(flat - now))} height="20" fill={t > 90 ? C.gold : 'none'} fill-opacity=".45" stroke={C.gold} stroke-width="2" stroke-dasharray={t > 90 ? undefined : '4 3'} />}
      <path d={`M${flat} 158V222`} stroke={C.ink} stroke-width="1.300" stroke-dasharray="4 3" />
      <Tx x={LEFT - 8} y={179} s={`$a^2 + b^2 = ${FLAT}$`} at="end" size={14} />
      <Tx x={LEFT - 8} y={211} s={`$c^2$ は ${about(square)}`} at="end" size={14} />
    </Svg>
  );
}

export default play({
  sliders: [{ key: 't', name: '角 $C$', min: 30, max: 150, step: 10, start: 60, unit: '°' }],
  draw: ({ t }) => <Gap t={t} />,
  say: ({ t }) => {
    if (t === 90) return '$C = 90°$ では、ずれの $2ab cos C$ が 0 です。$c^2 = 25$ で、三平方の定理と同じになります。';
    const gap = twice(t);
    return `$C = ${t}°$ のとき、$2ab cos C$ は ${about(gap)} です。$c^2$ は、直角のときの 25 より ${about(Math.abs(gap))} ${gap > 0 ? '小さく' : '大きく'}なります。`;
  },
});
