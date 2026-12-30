import { play } from '../lib/play';
import { C, r1, range, Svg } from '../lib/svg';

const [CX, TOP, HIGH, R, FLAT] = [170, 24, 168, 98, 0.2]; // 軸の位置、上の端、高さ、半径、だ円のつぶれ方

/** 円すいの形に重ねた円板。outer なら円すいを包む円板、そうでなければ円すいに収まる円板 */
const Discs = ({ n, outer }: { n: number; outer: boolean }) => (
  <>{range(1, n).reverse().map((k) => {
    const r = (R * (outer ? k : k - 1)) / n;
    if (!r) return null;
    const [a, b] = [r1(TOP + (HIGH * (k - 1)) / n), r1(TOP + (HIGH * k) / n)];
    const s = { stroke: C.blue, 'stroke-width': n > 20 ? 0.7 : 1.3 };
    return (
      <g key={k}>
        <path d={`M${r1(CX - r)} ${a}V${b}a${r1(r)} ${r1(r * FLAT)} 0 0 0 ${r1(r * 2)} 0V${a}`} fill={C.face} {...s} />
        <path d={`M${r1(CX - r)} ${a}V${b}a${r1(r)} ${r1(r * FLAT)} 0 0 0 ${r1(r * 2)} 0V${a}`} fill={C.blue} fill-opacity=".3" />
        <ellipse cx={CX} cy={a} rx={r1(r)} ry={r1(r * FLAT)} fill={C.face} /><ellipse cx={CX} cy={a} rx={r1(r)} ry={r1(r * FLAT)} fill={C.blue} fill-opacity=".14" {...s} />
      </g>
    );
  })}</>
);

export default play({
  switches: [{ key: 'inner', name: '円板', opts: ['円すいを包む', '円すいに収まる'] }],
  sliders: [{ key: 'n', name: '高さの分け方', min: 2, max: 40, start: 8, unit: '等分' }],
  draw: ({ n, inner }) => {
    const [y, b, ry] = [TOP + HIGH, CX - R, r1(R * FLAT)];
    return (
      <Svg h={y + R * FLAT + 6} label={`円柱の中に円すいがある。高さを ${n} 等分して、円すい${inner ? 'に収まる' : 'を包む'}ように、厚さの等しい円板を重ねた図`}>
        <Discs n={n} outer={!inner} />
        <g fill="none" stroke={C.soft} stroke-width="1.500" stroke-dasharray="4 4"><ellipse cx={CX} cy={TOP} rx={R} ry={ry} /><path d={`M${b} ${TOP}V${y}a${R} ${ry} 0 0 0 ${R * 2} 0V${TOP}`} /></g>
        <path d={`M${b} ${y}L${CX} ${TOP}L${CX + R} ${y}`} fill="none" stroke={C.red} stroke-width="2.200" stroke-linejoin="round" />
      </Svg>
    );
  },
  say: ({ n, inner }) => {
    const share = inner ? ((n - 1) * (2 * n - 1)) / (6 * n * n) : ((n + 1) * (2 * n + 1)) / (6 * n * n);
    return `円板を全部合わせた体積は、円柱の約 **${share.toFixed(3)} 倍** です。円すいより${inner ? '小さく、細かく分けるほど 3 分の 1 (0.333…) へ増えていきます' : '大きく、細かく分けるほど 3 分の 1 (0.333…) へ減っていきます'}。`;
  },
});
