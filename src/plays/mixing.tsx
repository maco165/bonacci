import { rand } from '../lib/drill';
import { play } from '../lib/play';
import { C, num, r1, range, Svg, tidy, Tx } from '../lib/svg';

const [YEARS, SD] = [12, 20]; // 年の数、A と B の揺れ (%)
const mean = (vs: number[]) => vs.reduce((s, v) => s + v, 0) / vs.length;
/** 平均 0、標準偏差 1 にそろえる */
const even = (vs: number[]) => { const m = mean(vs); const s = Math.sqrt(mean(vs.map((v) => (v - m) ** 2))); return vs.map((v) => (v - m) / s); };
/** 平均 0、標準偏差 1 で、相関がちょうど 0 の 2 列 */
const [U, V] = (() => {
  const r = rand(2630);
  const raw = () => even(range(1, YEARS).map(() => r.int(-10, 10)));
  const [u, w] = [raw(), raw()];
  const both = mean(u.map((x, i) => x * w[i]));
  return [u, even(w.map((x, i) => x - both * u[i]))];
})();

const [X, Y] = [(i: number) => r1(42 + i * 25.8), (v: number) => r1(78 - v * 1.35)];
const line = (vs: number[]) => `M${vs.map((v, i) => `${X(i)} ${Y(v)}`).join('L')}`;
/** 半分ずつ混ぜた揺れ (%)。小数第 1 位まで */
const mixed = (rho: number) => r1(SD * Math.sqrt((1 + rho) / 2));

export default play({
  sliders: [{ key: 'rho', name: 'A と B の相関', min: -1, max: 1, step: 0.1, start: 0 }],
  draw: ({ rho }) => {
    const a = U.map((u) => SD * u);
    const b = U.map((u, i) => SD * (rho * u + Math.sqrt(Math.max(0, 1 - rho * rho)) * V[i]));
    const half = a.map((v, i) => (v + b[i]) / 2);
    const rows = [['A の揺れ', SD, C.blue], ['B の揺れ', SD, C.red], ['混ぜた揺れ', mixed(rho), C.ink]] as const;
    return (
      <Svg h={216} label={`12 年分の例。横は年、縦は収益率の平均からのずれ。A と B の細い折れ線と、2 つを半分ずつ混ぜた太い折れ線。相関は ${num(rho)}。下の棒は揺れの大きさで、A も B も ${SD}%、混ぜたものは ${mixed(rho)}%`}>
        {[-40, -20, 0, 20, 40].map((v) => <g key={v}><path d={`M42 ${Y(v)}H${X(YEARS - 1)}`} stroke={v ? C.line : C.soft} />{v % 40 === 0 && <Tx x={36} y={Y(v) + 4.5} s={num(v)} at="end" size={13} c="soft" />}</g>)}
        <Tx x={42} y={14} s="収益率の、平均からのずれ (%)" at="start" size={13} c="soft" />
        <path d={line(half)} fill="none" stroke={C.ink} stroke-width="5" stroke-linejoin="round" stroke-linecap="round" />
        <path d={line(a)} fill="none" stroke={C.blue} stroke-width="1.8" stroke-linejoin="round" />
        <path d={line(b)} fill="none" stroke={C.red} stroke-width="1.8" stroke-linejoin="round" stroke-dasharray="6 3" />
        <Tx x={X(0)} y={147} s="1 年目" at="start" size={13} c="soft" /><Tx x={X(YEARS - 1)} y={147} s="12 年目" at="end" size={13} c="soft" />
        {rows.map(([name, v, c], i) => (
          <g key={name}>
            <Tx x={14} y={170 + i * 20} s={name} at="start" size={14} bold={i > 1} />
            <rect x={102} y={159 + i * 20} width={r1(Math.max(v * 9, 1.5))} height="13" fill={c} />
            <Tx x={r1(108 + v * 9)} y={170.5 + i * 20} s={`${v}%`} at="start" size={14} bold={i > 1} />
          </g>
        ))}
      </Svg>
    );
  },
  say: ({ rho }) => {
    const v = mixed(rho);
    if (rho === 1) return `相関が 1 なら、A と B はいつも同じずれ方です。打ち消し合わないので、半分ずつ混ぜても、揺れは **${v}%** のままです。`;
    if (rho === -1) return `相関が −1 なら、A と B はいつも逆向きに、同じ大きさでずれます。すべて打ち消し合い、混ぜた揺れは **${v}%** です。`;
    return `相関が ${num(rho)} のとき、半分ずつ混ぜた揺れは **${tidy(SD * Math.sqrt((1 + rho) / 2)) === v ? '' : '約 '}${v}%** です。ずれがそろわない分だけ打ち消し合い、${SD}% より小さくなります。`;
  },
});
