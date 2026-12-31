import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** 1 年ごとに c 万円を n 回、n 年後に 100 万円も受け取る債券の、年 i% で割り引いた、受け取りごとのいまの額 (万円) */
const parts = (c: number, n: number, i: number) => range(1, n).map((t) => (c + (t === n ? 100 : 0)) / (1 + i / 100) ** t);
const price = (c: number, n: number, i: number) => parts(c, n, i).reduce((s, v) => s + v, 0);
/** デュレーション (年) と、率が 3% から 4%、2% に動いたときの、値段の動く割合 (%) */
const read = (c: number, n: number) => {
  const p = price(c, n, 3);
  return { d: r1(parts(c, n, 3).reduce((s, v, t) => s + (t + 1) * v, 0) / p), down: r1((1 - price(c, n, 4) / p) * 100), up: r1((price(c, n, 2) / p - 1) * 100) };
};
/** てんびんの棒の高さ、1 年分の幅、下の図の 0 の位置と 1% 分の幅 */
const [BEAM, YEAR, ZERO, ONE] = [82, 9.4, 170, 3.4];
const X = (t: number) => r1(22 + t * YEAR);
/** おもりの半径。面積を、いまの額に比例させる */
const R = (v: number) => r1(2.3 * Math.sqrt(v));

export default play({
  sliders: [
    { key: 'n', name: '満期の年数', min: 1, max: 30, start: 10, unit: '年' },
    { key: 'c', name: '毎年の受け取り (例)', min: 0, max: 6, start: 3, unit: '万円' },
  ],
  draw: ({ n, c }) => {
    const { d, down, up } = read(c, n);
    const now = parts(c, n, 3);
    const big = R(now[n - 1]);
    const right = d < 15; // 釣り合う所の名前を、三角の右に書くか
    const at = `${n === 1 || c === 0 ? '' : '約 '}${num(d)} 年`; // 受け取りが 1 回だけなら、ちょうどの年数
    return (
      <Svg h={230} label={`${c ? `1 年ごとに ${c} 万円を ${n} 回、` : ''}${n} 年後に 100 万円${c ? 'も' : 'だけを'}受け取る債券を、年 3% で割り引き、いまの額をおもりにして、年数の目もりの上に置いた図。いちばん大きいおもりは ${n} 年後の約 ${Math.round(now[n - 1])} 万円。釣り合う所は ${at}。率が 3% から 4% に上がると、値段は約 ${num(down)}% 下がり、2% に下がると約 ${num(up)}% 上がる`}>
        <Tx x={14} y={14} s="おもりは、いまの額 (万円、年 3% で割り引く)" at="start" size={13} />
        <circle cx={X(n)} cy={r1(BEAM - big)} r={big} fill={C.blue} />
        {now.slice(0, -1).map((v, t) => v > 0 && <circle key={t} cx={X(t + 1)} cy={r1(BEAM - R(v))} r={R(v)} fill={C.blue} stroke={C.face} stroke-width="1" />)}
        <Tx x={X(n)} y={r1(BEAM - big + 2)} s={Math.round(now[n - 1])} size={15} c="on" bold />
        <path d={`M${X(0) - 6} ${BEAM + 1}H${X(30) + 6}`} stroke={C.ink} stroke-width="3" />
        <path d={`M${X(d)} ${BEAM + 3}l-10 18h20z`} fill={C.red} />
        <Tx x={X(d) + (right ? 15 : -15)} y={BEAM + 19} s={`釣り合う所 ${at}`} at={right ? 'start' : 'end'} size={15} c="red" bold />
        {range(0, 30, 5).map((t) => <g key={t}><path d={`M${X(t)} ${BEAM + 25}v5`} stroke={C.ink} /><Tx x={X(t)} y={BEAM + 44} s={t} size={13} /></g>)}
        <path d={`M${X(0)} ${BEAM + 25}H${X(30)}`} stroke={C.ink} />
        <Tx x={X(30) + 10} y={BEAM + 44} s="年後" at="start" size={12.5} />
        <Tx x={14} y={156} s="率が 1 ポイント動いたときの、値段の動き" at="start" size={13} />
        <rect x={r1(ZERO - down * ONE)} y="166" width={r1(down * ONE)} height="20" fill={C.red} />
        <Tx x={r1(ZERO - down * ONE) - 6} y={181.5} s={`−${num(down)}%`} at="end" size={15} c="red" bold />
        <Tx x={ZERO + 8} y={181.5} s="3% から 4% に上がる" at="start" size={14} />
        <rect x={ZERO} y="196" width={r1(up * ONE)} height="20" fill={C.blue} />
        <Tx x={r1(ZERO + up * ONE) + 6} y={211.5} s={`+${num(up)}%`} at="start" size={15} c="blue" bold />
        <Tx x={ZERO - 8} y={211.5} s="3% から 2% に下がる" at="end" size={14} />
        <path d={`M${ZERO} 162V220`} stroke={C.ink} stroke-width="1.5" />
      </Svg>
    );
  },
  say: ({ n, c }) => {
    const { d, down, up } = read(c, n);
    const move = `率が 1 ポイント上がると、値段は約 ${num(down)}% 下がり、1 ポイント下がると、約 ${num(up)}% 上がります。`;
    if (n === 1) return `受け取りは 1 年後の 1 回だけなので、釣り合う所も **1 年** です。${move}`;
    if (c === 0) return `途中の受け取りが無いので、釣り合う所は、満期と同じ **${n} 年** です。${move}`;
    return `いまの額をおもりにすると、約 **${num(d)} 年** の所で釣り合います。これがデュレーションです。${move}`;
  },
});
