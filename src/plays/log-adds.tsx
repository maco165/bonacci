import { play } from '../lib/play';
import { C, num, r1, Svg, tidy, Tx, type Color } from '../lib/svg';

const [MID, UNIT] = [187, 97]; // 1 倍の横の位置、対数の 1 の幅
const [TOP, LOW] = [24, 172]; // 倍率の目もり、対数の目もりの高さ
const ROWS = [60, 98, 136];
/** 対数の値 v の、横の位置 */
const X = (v: number) => r1(MID + v * UNIT);
const ln = (x: number) => Math.round(Math.log(x) * 1000) / 1000;
const TICKS = [0.25, 0.5, 1, 2, 4];
/** 字のおよその幅 (字の大きさに対する割合) */
const wide = (s: string) => [...s].reduce((w, c) => w + (/\d/.test(c) ? 0.56 : /[ .]/.test(c) ? 0.3 : /[−+]/.test(c) ? 0.62 : 1), 0);

/** 対数の値 from から to までの矢印。横のあいている側に、倍率と対数の値を書く */
const Move = ({ y, from, to, by, told, c, bold }: { y: number; from: number; to: number; by: string; told: string; c: Color; bold?: boolean }) => {
  const [a, b] = [X(from), X(to)];
  const tip = Math.sign(b - a) * Math.min(7, Math.abs(b - a) / 2);
  const [first, second] = [wide(by) * 14 + 8, wide(told) * 16];
  const right = Math.max(a, b) + 10;
  const at = right + first + second < 338 ? right : Math.min(a, b) - 10 - first - second;
  return (
    <>
      {a === b ? <circle cx={a} cy={y} r="4" fill={C[c]} /> : <path d={`M${a} ${y}H${b}m${-tip} -5l${tip} 5l${-tip} 5`} fill="none" stroke={C[c]} stroke-width={bold ? 3.5 : 2.5} stroke-linejoin="round" />}
      <Tx x={at} y={y + 5} s={by} at="start" size={14} halo />
      <Tx x={at + first} y={y + 5.5} s={told} at="start" size={16} c={c} bold halo />
    </>
  );
};

export default play({
  sliders: [
    { key: 'a', name: '1 回目の収益率', min: -50, max: 100, step: 10, start: 50, unit: '%' },
    { key: 'b', name: '2 回目の収益率', min: -50, max: 100, step: 10, start: -50, unit: '%' },
  ],
  draw: ({ a, b }) => {
    const [p, q] = [tidy(1 + a / 100), tidy(1 + b / 100)];
    const [u, v] = [ln(p), ln(q)];
    const all = tidy(u + v);
    const color = (w: number): Color => (w < 0 ? 'red' : 'green');
    return (
      <Svg h={200} label={`倍率の目もり 0.25、0.5、1、2、4 が、同じ間で並ぶ。1 回目の矢印は、1 から ${num(p)} 倍で、対数では ${num(u)}。2 回目は、その先から ${num(q)} 倍で、対数では ${num(v)}。2 本をつないだ先は、1 の ${num(tidy(p * q))} 倍で、対数では ${num(all)}`}>
        <path d={`M${X(0)} ${TOP}V${ROWS[1] - 11}M${X(0)} ${ROWS[1] + 11}V${LOW}M${X(u)} ${ROWS[0]}V${ROWS[1]}M${X(all)} ${ROWS[1]}V${LOW}`} stroke={C.soft} stroke-dasharray="3 4" />
        <path d={`M42 ${TOP}H332M42 ${LOW}H332${TICKS.map((t) => `M${X(Math.log(t))} ${TOP - 4}v8M${X(Math.log(t))} ${LOW - 4}v8`).join('')}`} stroke={C.ink} stroke-width="1.3" />
        <Tx x={2} y={TOP - 8} s="倍率" at="start" size={13} c="soft" /><Tx x={2} y={LOW + 20} s="対数" at="start" size={13} c="soft" />
        {TICKS.map((t) => <g key={t}><Tx x={X(Math.log(t))} y={TOP - 8} s={num(t)} size={13} /><Tx x={X(Math.log(t))} y={LOW + 20} s={num(ln(t))} size={13} /></g>)}
        <Move y={ROWS[0]} from={0} to={u} by={`${num(p)} 倍`} told={num(u)} c={color(u)} />
        <Move y={ROWS[1]} from={u} to={all} by={`${num(q)} 倍`} told={num(v)} c={color(v)} />
        <Move y={ROWS[2]} from={0} to={all} by={`全体 ${num(tidy(p * q))} 倍`} told={num(all)} c="blue" bold />
        <circle cx={X(all)} cy={TOP} r="4.5" fill={C.blue} /><circle cx={X(all)} cy={LOW} r="4.5" fill={C.blue} />
      </Svg>
    );
  },
  say: ({ a, b }) => {
    const [p, q] = [tidy(1 + a / 100), tidy(1 + b / 100)];
    const [u, v] = [ln(p), ln(q)];
    return `${num(p)} 倍のあと ${num(q)} 倍で、**${num(tidy(p * q))} 倍** です。小数第 3 位までの対数では、$${num(u)} ${v < 0 ? '−' : '+'} ${num(Math.abs(v))} = ${num(tidy(u + v))}$ と、たし算になります。`;
  },
});
