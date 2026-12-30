import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const COUNTS = [12, 24, 36];

export default play({
  switches: [{ key: 'k', name: '点の数', opts: COUNTS.map((v) => `${v} 個`), start: 1 }],
  sliders: [{ key: 'd', name: 'たてに並べる数', min: 1, max: 12, start: 4, unit: '個' }],
  draw: ({ k, d }) => {
    const all = COUNTS[k];
    const [full, rest] = [Math.floor(all / d), all % d];
    const cols = full + (rest ? 1 : 0);
    const s = Math.min(26, 280 / cols, 160 / d);
    const [left, top] = [170 - (cols * s) / 2 + 10, 90 - (d * s) / 2];
    return (
      <Svg h={204} label={`点 ${all} 個を、たてに ${d} 個ずつ並べる。${rest ? `${full} 列できて、${rest} 個あまる` : `ちょうど ${full} 列の長方形になる`}`}>
        {!rest && <rect x={r1(left - 3)} y={r1(top - 3)} width={r1(cols * s + 6)} height={r1(d * s + 6)} rx="6" fill={C.blue} fill-opacity=".12" stroke={C.blue} stroke-width="1.500" />}
        {range(0, all - 1).map((i) => <circle key={i} cx={r1(left + (Math.floor(i / d) + 0.5) * s)} cy={r1(top + ((i % d) + 0.5) * s)} r={r1(s * 0.32)} fill={i < full * d ? C.blue : C.red} />)}
        <Tx x={r1(left - 12)} y={95} s={d} at="end" size={17} bold />
        <Tx x={r1(left + (full * s) / 2)} y={r1(top + d * s + 22)} s={full} size={17} bold />
      </Svg>
    );
  },
  say: ({ k, d }) => {
    const all = COUNTS[k];
    const [full, rest] = [Math.floor(all / d), all % d];
    if (rest) return `たてに ${d} 個ずつ並べると、${full} 列できて ${rest} 個あまります。${d} は、${all} の約数に入りません。`;
    return full === d ? `たても横も ${d} 個の正方形です。$${d} × ${d} = ${all}$ なので、${d} の相手は ${d} 自身です。` : `たてに ${d} 個ずつで、ちょうど ${full} 列です。$${d} × ${full} = ${all}$ なので、${d} も ${full} も ${all} の約数です。`;
  },
});
