import { rand } from '../lib/drill';
import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

const [MONTHS, MOST] = [24, 16];
const [BETA, MARKET, OWN] = [1.5, 2, 4]; // どの株も同じベータ、市場の揺れ (%)、1 社の「株だけの分」の揺れ (%)
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
/** 24 か月分の、市場の動きと、16 社の「株だけの分」。どれも平均 0、標準偏差 1 で、どの 2 つの相関もちょうど 0。市場は、点が横に重ならないように、小さい順に並べる */
const [M, ...OWNS] = (() => {
  const r = rand(2198);
  const rows = [Array<number>(MONTHS).fill(1)];
  while (rows.length < MOST + 2) {
    const raw = range(1, MONTHS).map((i) => (rows.length > 1 ? r.int(-10, 10) : 10 * i + r.int(-4, 4)));
    const v = rows.reduce((left, u) => { const k = dot(left, u) / MONTHS; return left.map((x, i) => x - k * u[i]); }, raw);
    const size = Math.sqrt(dot(v, v) / MONTHS);
    rows.push(v.map((x) => x / size));
  }
  return rows.slice(1);
})();
/** n 社を同じ割合で混ぜたときの、株だけの分の揺れと、全体の揺れ (%) */
const swing = (n: number) => { const own = OWN / Math.sqrt(n); return [own, Math.hypot(BETA * MARKET, own)]; };
/** 小数第 1 位まで。割り切れなければ「約」を付ける */
const near = (v: number) => `${Math.abs(r1(v) - v) < 1e-9 ? '' : '約 '}${num(r1(v))}%`;
/** 文の途中に置く形。「約」が付かないときは、数の前を 1 つあける */
const within = (v: number) => near(v).replace(/^(?!約)/, ' ');
const [LEFT, FLOOR] = [40, 160];
const [X, Y] = [(v: number) => r1(186 + v * 31), (v: number) => r1(84 - v * 6.9)];

export default play({
  sliders: [{ key: 'n', name: '混ぜる株の数', min: 1, max: MOST, start: 1, unit: '社' }],
  draw: ({ n }) => {
    const [own, all] = swing(n);
    const points = M.map((m, i) => { const x = MARKET * m; return [x, BETA * x + (OWN * OWNS.slice(0, n).reduce((s, o) => s + o[i], 0)) / n]; });
    const rows = [['市場の分', BETA * MARKET, C.blue], ['株だけの分', own, C.red], ['全体の揺れ', all, C.ink]] as const;
    return (
      <Svg h={238} label={`横は市場、縦は ${n > 1 ? `${n} 社を同じ割合で混ぜた` : '1 社の'}株の収益率。24 か月分の点と、傾き 1.5 の回帰直線。点から直線までの、たての線が、株だけの分。下の棒は揺れの大きさで、市場の分は 3%、株だけの分は${within(own)}、全体は${within(all)}`}>
        {range(-10, 10, 5).map((v) => <g key={v}><path d={`M${LEFT} ${Y(v)}H332`} stroke={v ? C.line : C.soft} /><Tx x={LEFT - 6} y={Y(v) + 4.5} s={num(v)} at="end" size={12.5} c="soft" /></g>)}
        {range(-4, 4, 2).map((v) => <g key={v}><path d={`M${X(v)} 8V${FLOOR}`} stroke={v ? C.line : C.soft} />{v < 4 && <Tx x={X(v)} y={FLOOR + 15} s={num(v)} size={12.5} c="soft" />}</g>)}
        <path d={`M${LEFT} 8V${FLOOR}H332`} fill="none" stroke={C.ink} stroke-width="1.5" />
        <path d={points.map(([x, y]) => `M${X(x)} ${Y(BETA * x)}V${Y(y)}`).join('')} stroke={C.red} stroke-width="2" />
        <path d={`M${X(-4.6)} ${Y(-4.6 * BETA)}L${X(4.6)} ${Y(4.6 * BETA)}`} stroke={C.blue} stroke-width="3" />
        {points.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r="4.2" fill={C.ink} stroke={C.face} stroke-width="1.2" />)}
        <Tx x={LEFT + 6} y={18} s={`${n > 1 ? '混ぜた' : ''}株の収益率 (%)`} at="start" size={12.5} c="soft" halo />
        <Tx x={332} y={FLOOR + 15} s="市場 (%)" at="end" size={12.5} c="soft" />
        <Tx x={328} y={Y(-8.6)} s="直線の傾き 1.5" at="end" size={14} c="blue" bold halo />
        {rows.map(([name, v, c], i) => (
          <g key={name}>
            <Tx x={14} y={196 + i * 18} s={name} at="start" size={14} bold={i > 1} />
            <rect x="100" y={185.5 + i * 18} width={r1(v * 34)} height="12" fill={c} />
            <Tx x={r1(106 + v * 34)} y={196 + i * 18} s={near(v)} at="start" size={14} bold={i > 1} />
          </g>
        ))}
      </Svg>
    );
  },
  say: ({ n }) => {
    const [own, all] = swing(n);
    if (n === 1) return '乱数から作った、24 か月の例です。1 社だけだと、点は直線から大きく外れます。揺れは、市場の分が 3%、株だけの分が 4% で、全体は 5% です。';
    return `${n} 社を同じ割合で混ぜると、株だけの分は打ち消し合って、${near(own)} に減ります。市場の分の **3%** は残り、全体は${within(all)} です。直線の傾きは、1.5 のままです。`;
  },
});
