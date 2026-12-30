import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { C, r1, range, Svg } from '../lib/svg';

/** 側面の横の長さ (底面のまわりの長さ) と高さ */
const [WIDE, HIGH] = [280, 92];
const [CX, FLOOR] = [170, 118];
/** 底面の辺の数。60 は、円の代わり */
const SIDES = [60, 6];
/** 側面の下のふちを、後ろの真ん中から右へたどった点。[横, 手前への長さ]。open が 1 で、まっすぐ */
const edge = (k: number, open: number) => {
  const turn = ((1 - open) * Math.PI * 2) / k;
  return range(0, k / 2 - 1).reduce<P2[]>((all, i) => [...all, [all[i][0] + (WIDE / k) * Math.cos(turn * (i + 0.5)), all[i][1] + (WIDE / k) * Math.sin(turn * (i + 0.5))]], [[0, 0]]);
};
const flip = (ps: P2[]) => ps.map(([x, d]): P2 => [-x, d]).reverse();
/** 床の上の点を、少し上から見た位置にする。up は床からの高さ */
const at = ([x, d]: P2, up = 0) => `${r1(CX + x)} ${r1(FLOOR + d * 0.36 - up)}`;
const Wall = ({ ps, bold, lines }: { ps: P2[]; bold?: boolean; lines: P2[] }) => {
  const around = `M${ps.map((p) => at(p)).join('L')}L${[...ps].reverse().map((p) => at(p, HIGH)).join('L')}z`;
  return (
    <>
      <path d={around} fill={C.face} />
      <path d={around} fill={C.blue} fill-opacity={bold ? 0.34 : 0.16} stroke={C.blue} stroke-width="1.800" stroke-linejoin="round" />
      <path d={lines.map((p) => `M${at(p)}L${at(p, HIGH)}`).join('')} stroke={C.blue} stroke-width="1.200" />
      <path d={`M${ps.map((p) => at(p)).join('L')}`} fill="none" stroke={C.red} stroke-width="3" stroke-linecap="round" />
    </>
  );
};

export default play({
  sliders: [{ key: 'open', name: '開く', min: 0, max: 100, step: 10, start: 40, unit: '%' }],
  switches: [{ key: 'kind', name: '底面', opts: ['円', '正六角形'], start: 0 }],
  draw: ({ open, kind }) => {
    const k = SIDES[kind];
    const ps = edge(k, open / 100);
    const floor = edge(k, 0);
    // 後ろの壁と、手前に回りこんだ壁の境目
    const bend = ps.findIndex((p, i) => i > 0 && p[0] < ps[i - 1][0] - 1e-6);
    const cut = bend < 0 ? ps.length - 1 : bend - 1;
    const every = kind ? 1 : 5;
    const lines = (a: number, b: number) => ps.filter((_, i) => i >= a && i <= b && i % every === 0);
    const back = ps.slice(0, cut + 1);
    return (
      <Svg h={196} label={`${kind ? '正六角柱' : '円柱'}の側面を、前の切り口から${open === 0 ? '開く前の' : open === 100 ? '開ききって、平らな長方形になった' : ` ${open}% 開いた`}図。底面のまわりと、側面の下のふちが赤い。側面のたての線は、どれも同じ長さ`}>
        <Wall ps={[...flip(back).slice(0, -1), ...back]} lines={[...lines(0, cut), ...flip(lines(1, cut))]} />
        <path d={`M${[...flip(floor).slice(0, -1), ...floor].map((p) => at(p)).join('L')}z`} fill={C.red} fill-opacity=".14" stroke={C.red} stroke-width="3" stroke-linejoin="round" />
        {cut < ps.length - 1 && [1, -1].map((side) => {
          const [front, own] = [ps.slice(cut), lines(cut, ps.length)];
          return <Wall key={side} bold ps={side > 0 ? front : flip(front)} lines={side > 0 ? own : flip(own)} />;
        })}
      </Svg>
    );
  },
  say: ({ open, kind }) => (open === 0 ? `${kind ? '正六角柱' : '円柱'}の側面に、前から高さにそって切り目を入れます。赤い線は、底面のまわりです。`
    : open === 100 ? `平らになると、長方形です。たては高さ、横は${kind ? '底面のまわりの長さ' : '底面の円周'}と同じです。`
    : `開いても、たての線の長さはどれも高さのままです。側面の赤いふちの長さも、${kind ? '底面のまわり' : '円周'}から変わりません。`),
});
