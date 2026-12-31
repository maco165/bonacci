import { play } from '../lib/play';
import { C, num, r1, range, Svg, tidy, Tx } from '../lib/svg';

/** 60 回のうち、2 から 5 までの目が出た回数。残りの 20 回を、1 と 6 の目で分ける */
const MIDDLE = [8, 9, 11, 12];
const EACH = 10;
/** 自由度 5 で、右の面積が 5% になる線 */
const LINE = 11.07;
const [LEFT, SLOT, FLOOR, ONE] = [10, 320 / 6, 106, 4.2];
const [BASE, UNIT, MOST] = [219, 14.4, 22];
const X = (v: number) => r1(LEFT + v * UNIT);
/** 自由度 5 のカイ二乗分布の曲線 */
const curve = (v: number) => (v ** 1.5 * Math.exp(-v / 2)) / (3 * Math.sqrt(2 * Math.PI));
const Y = (v: number) => r1(BASE - curve(v) * 235);
const under = (from: number, to: number) => `M${X(from)} ${BASE}${range(0, 80).map((k) => { const v = from + ((to - from) * k) / 80; return `L${X(v)} ${Y(v)}`; }).join('')}`;

const state = (six: number) => {
  const counts = [20 - six, ...MIDDLE, six];
  const area = counts.reduce((s, c) => s + (c - EACH) ** 2, 0);
  return { counts, area, value: tidy(area / EACH) };
};

export default play({
  sliders: [{ key: 'six', name: '6 の目の回数', min: 10, max: 20, start: 16, fmt: (v) => `${v} 回` }],
  draw: ({ six }) => {
    const { counts, area, value } = state(six);
    const middle = FLOOR - EACH * ONE;
    return (
      <Svg h={239} label={`上は、さいころを 60 回振った結果の棒グラフ。1 の目から順に ${counts.join('、')} 回。目安の 10 回からのずれを 1 辺にした正方形が付いていて、面積の合計は ${area}。下は、公平なさいころのときの、カイ二乗の値の分布の曲線。${LINE} より右の 5% が赤い。いまの値は ${num(value)}`}>
        <Tx x={LEFT} y={14} s="60 回振った結果" at="start" size={13.5} bold />
        <Tx x={330} y={14} s="点線は、目安の 10 回" at="end" size={12} c="soft" />
        {counts.map((c, i) => {
          const x = LEFT + SLOT * (i + 0.5);
          const side = Math.abs(c - EACH) * ONE;
          return (
            <g key={i}>
              <rect x={r1(x - 7)} y={r1(FLOOR - c * ONE)} width="14" height={r1(c * ONE)} fill={C.blue} />
              {side > 0 && <rect x={r1(x - side / 2)} y={r1(c > EACH ? middle - side : middle)} width={r1(side)} height={r1(side)} fill={C.red} fill-opacity="0.24" stroke={C.red} stroke-width="1.5" />}
              <Tx x={r1(x)} y={FLOOR + 15} s={`${i + 1} の目`} size={12} c="soft" />
              <Tx x={r1(x)} y={FLOOR + 30} s={`${c} 回`} size={13} bold={i === 0 || i === 5} />
            </g>
          );
        })}
        <path d={`M4 ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
        <path d={`M4 ${r1(middle)}H336`} stroke={C.ink} stroke-width="1.2" stroke-dasharray="4 3" />
        <Tx x={LEFT} y={159} s="公平なさいころの、値の散らばり" at="start" size={13.5} bold />
        <Tx x={330} y={159} s="赤い所は 5%" at="end" size={12} c="soft" />
        <path d={`${under(0, MOST)}V${BASE}z`} fill={C.blue} fill-opacity="0.2" />
        <path d={`${under(LINE, MOST)}V${BASE}z`} fill={C.red} fill-opacity="0.75" />
        <path d={under(0, MOST).replace(/^M\S+ \S+L/, 'M')} fill="none" stroke={C.blue} stroke-width="2" />
        <path d={`M4 ${BASE}H336`} stroke={C.ink} stroke-width="1.5" />
        <path d={`M${X(LINE)} ${BASE + 4}V${BASE - 34}`} stroke={C.ink} stroke-width="1.2" stroke-dasharray="4 3" />
        {[0, 5, LINE, 15, 20].map((v) => <Tx key={v} x={X(v)} y={BASE + 16} s={num(v)} size={12} bold={v === LINE} c={v === LINE ? 'ink' : 'soft'} />)}
        <path d={`M${X(value)} ${BASE}V${r1(Y(value) - 4)}`} stroke={C.red} stroke-width="2.5" />
        <circle cx={X(value)} cy={BASE} r="4.5" fill={C.red} stroke={C.face} stroke-width="1.5" />
        <Tx x={X(value)} y={r1(Y(value) - 9)} s={num(value)} size={14} c="red" bold halo />
      </Svg>
    );
  },
  say: ({ six }) => {
    const { area, value } = state(six);
    return `正方形の面積の合計は ${area} で、目安の 10 で割ると ${num(value)} です。${value > LINE ? `線の ${LINE} より大きいので、有意水準 5% で、かたよっていると判断します。` : `線の ${LINE} より小さいので、かたよっているとは言えません。${six < 14 ? '公平だという証明でもありません。' : ''}`}`;
  },
});
