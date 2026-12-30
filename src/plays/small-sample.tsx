import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** 両側 5% の線。個数 3 から 30 (自由度 2 から 29) */
const LINE = [4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086, 2.08, 2.074, 2.069, 2.064, 2.06, 2.056, 2.052, 2.048, 2.045];
const [MEAN, SD, GOAL, Z, TOP, FLOOR] = [52, 3, 50, 1.96, 26, 158];
const X = (v: number) => r1(20 + ((v - 44) / 16) * 300);
const span = (n: number, line: number) => { const e = (line * SD) / Math.sqrt(n); return [MEAN - e, MEAN + e]; };
const tell = ([a, b]: number[]) => `${a.toFixed(2)} 以上 ${b.toFixed(2)} 以下`;

export default play({
  sliders: [{ key: 'n', name: 'データの個数', min: 3, max: 30, start: 5, unit: '個' }],
  draw: ({ n }) => {
    const t = LINE[n - 3];
    const rows = [{ name: `$t$ の線 ${t.toFixed(3)}`, at: span(n, t), y: 78, c: C.blue }, { name: '1.96 のまま', at: span(n, Z), y: 130, c: C.gold }];
    return (
      <Svg h={194} label={`平均 52、標準偏差 3 のデータが ${n} 個あるときの、本当の平均の 95% 信頼区間。${rows.map((r) => `${r.name}なら ${tell(r.at)}で、50 は${r.at[0] > GOAL ? '外' : '中'}`).join('。')}`}>
        {range(44, 60, 2).map((v) => <g key={v}><path d={`M${X(v)} ${TOP}V${FLOOR}`} stroke={C.line} /><Tx x={X(v)} y={FLOOR + 18} s={v} size={13} /></g>)}
        <path d={`M${X(GOAL)} ${TOP - 4}V${FLOOR}`} stroke={C.red} stroke-width="2" stroke-dasharray="5 4" />
        <Tx x={X(GOAL)} y={16} s="仮説の 50" size={13.5} c="red" bold />
        <Tx x={336} y={16} s="平均 52、標準偏差 3" at="end" size={12.5} />
        <path d={`M4 ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
        {rows.map((r) => (
          <g key={r.name}>
            <Tx x={X(GOAL) + 8} y={r.y - 22} s={r.name} at="start" size={13} bold halo />
            <Tx x={X(GOAL) + 8} y={r.y - 8} s={tell(r.at)} at="start" size={12.5} halo />
            <path d={`M${X(r.at[0])} ${r.y + 1}v12M${X(r.at[1])} ${r.y + 1}v12M${X(r.at[0])} ${r.y + 7}H${X(r.at[1])}`} stroke={r.c} stroke-width="3.5" fill="none" />
            <circle cx={X(MEAN)} cy={r.y + 7} r="5" fill={r.c} stroke={C.face} stroke-width="1.5" />
          </g>
        ))}
      </Svg>
    );
  },
  say: ({ n }) => {
    const t = LINE[n - 3];
    const more = `$t$ の線は 1.96 の約 ${(t / Z).toFixed(2)} 倍です。`;
    if (span(n, t)[0] > GOAL) return `${more}どちらの区間も、50 を含みません。50 とちがうと判断します。`;
    if (span(n, Z)[0] > GOAL) return `${more}1.96 のままだと 50 が外れます。$t$ の線ではまだ中にあり、ちがうとは言えません。`;
    return `${more}50 は区間の中なので、本当の平均が 50 でもおかしくありません。`;
  },
});
