import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const SIZES = [6, 12, 24, 48, 96];
/** 内側と外側の正 n 角形のまわりが、円の直径の何倍か */
const inner = (n: number) => n * Math.sin(Math.PI / n);
const outer = (n: number) => n * Math.tan(Math.PI / n);
const [CX, CY, R] = [94, 104, 74];
const gon = (n: number, r: number) => `M${range(0, n - 1).map((i) => `${r1(CX + r * Math.sin((Math.PI * 2 * i) / n))} ${r1(CY - r * Math.cos((Math.PI * 2 * i) / n))}`).join('L')}z`;
/** 右のものさし。3 から 3.5 まで */
const y = (v: number) => r1(186 - (v - 3) * 320);
const times = (v: number) => (Math.abs(v - 3) < 1e-9 ? ' 3 倍' : `約 ${v.toFixed(3)} 倍`);
const nameOf = (n: number) => (n === 6 ? '正六角形' : n === 12 ? '正十二角形' : `正 ${n} 角形`);

export default play({
  sliders: [{ key: 'k', name: '頂点の数', min: 0, max: 4, start: 0, fmt: (v) => `${SIZES[v]}`, unit: '個' }],
  draw: ({ k }) => {
    const n = SIZES[k];
    const [low, high] = [inner(n), outer(n)];
    return (
      <Svg h={206} label={`円を、内側と外側の${nameOf(n)}ではさむ。まわりの長さは、内側が直径の${times(low)}、外側が${times(high)}`}>
        <path d={gon(n, R / Math.cos(Math.PI / n))} fill="none" stroke={C.red} stroke-width="1.800" />
        <circle cx={CX} cy={CY} r={R} fill={C.gold} fill-opacity=".2" stroke={C.ink} stroke-width="1.600" />
        <path d={gon(n, R)} fill="none" stroke={C.blue} stroke-width="1.800" />
        <path d={`M${CX - R} ${CY}h${R * 2}`} stroke={C.ink} stroke-width="1.200" stroke-dasharray="4 3" />
        <Tx x={CX} y={CY - 6} s="直径" size={13} halo />
        <rect x="236" y={y(high)} width="16" height={Math.max(r1(y(low) - y(high)), 2)} fill={C.gold} fill-opacity=".6" />
        <path d={`M236 186V26M232 ${y(high)}h24`} stroke={C.ink} stroke-width="1.200" />
        {range(3, 3.5, 0.1).map((v) => <g key={v}><path d={`M231 ${y(v)}h5`} stroke={C.ink} /><Tx x={227} y={y(v) + 5} s={v} at="end" size={12} c="soft" /></g>)}
        <path d={`M232 ${y(high)}h24`} stroke={C.red} stroke-width="2.400" />
        <path d={`M232 ${y(low)}h24`} stroke={C.blue} stroke-width="2.400" />
        <Tx x={262} y={y(high) - 3} s="外側" at="start" size={13} c="red" bold halo />
        <Tx x={262} y={y(low) + 12} s="内側" at="start" size={13} c="blue" bold halo />
        <Tx x={238} y={14} s="直径の何倍か" size={12.5} />
      </Svg>
    );
  },
  say: ({ k }) => {
    const n = SIZES[k];
    return `内側の${nameOf(n)}のまわりは直径の${times(inner(n))}、外側は${times(outer(n))}です。円周は、その間にあります。${k === 4 ? 'すき間は、もうほとんどありません。' : ''}`;
  },
});
