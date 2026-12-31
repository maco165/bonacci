import { play } from '../lib/play';
import { C, r1, range, Svg, Tx, type Color } from '../lib/svg';

/** 真ん中の 1 人を見るたびに、残りを半分にして、0 人になるまでの回数 */
const halves = (n: number): number => (n ? 1 + halves(Math.floor(n / 2)) : 0);
/** 大きい数に、単位 (人・回) を付ける。1 万からは、万か億でまとめる */
const big = (v: number, unit: string) => {
  if (v < 1e4) return `${v} ${unit}`;
  const [by, name] = v < 1e8 ? [1e4, '万'] : [1e8, '億'];
  const k = Math.round(v / by);
  return `${k * by === v ? '' : '約 '}${k} ${name}${unit}`;
};
const times = (a: number, b: number) => { const k = Math.round(b / a); return `${k * a === b ? '' : '約 '}${k} 倍`; };
/** さがし方・比べ方。grow は、人数が 10 倍になったときの、回数の増え方 */
const WAYS: { name: string; c: Color; count: (n: number) => number; grow: (a: number, b: number) => string }[] = [
  { name: '半分ずつにしぼる', c: 'blue', count: halves, grow: (a, b) => `${b - a} 回増` },
  { name: '先頭から順に見る', c: 'green', count: (n) => n, grow: times },
  { name: '全員どうしを比べる', c: 'red', count: (n) => (n * (n - 1)) / 2, grow: times },
];
const [LEFT, STEP, FLOOR] = [12, 21, 186];
/** 回数の目もり。1 つ右へ進むと 10 倍 */
const X = (v: number) => r1(LEFT + Math.log10(v) * STEP);

export default play({
  sliders: [{ key: 'e', name: '人数', min: 1, max: 5, start: 3, fmt: (e) => big(10 ** e, '人') }],
  draw: ({ e }) => {
    const [n, more] = [10 ** e, 10 ** (e + 1)];
    return (
      <Svg h={222} label={`人数を ${big(n, '人')}から 10 倍の ${big(more, '人')}にしたときの、いちばん多くかかるときの回数。${WAYS.map(({ name, count, grow }) => `${name}なら ${big(count(n), '回')}から ${big(count(more), '回')}で、${grow(count(n), count(more))}`).join('。')}。横の目もりは、1 つ進むごとに 10 倍`}>
        <Tx x={LEFT} y={17} s={`${big(n, '人')} → ${big(more, '人')}`} at="start" size={15} bold />
        {range(0, 12).map((k) => <path key={k} d={`M${LEFT + k * STEP} 28V${FLOOR}`} stroke={C.line} stroke-width={k % 3 ? 0.8 : 1.5} />)}
        {WAYS.map(({ name, c, count, grow }, i) => {
          const [a, b, y] = [count(n), count(more), 44 + i * 49];
          return (
            <g key={name}>
              <Tx x={LEFT + 6} y={y} s={name} at="start" size={14} bold c={c} halo />
              <Tx x={334} y={y} s={`${big(a, '回')} → ${big(b, '回')}`} at="end" size={13} halo />
              <path d={`M${X(a)} ${y + 8}H${X(b)}v16H${X(a)}z`} fill={C[c]} fill-opacity="0.35" stroke={C[c]} stroke-width="1.5" />
              <path d={`M${LEFT} ${y + 8}H${X(a)}v16H${LEFT}z`} fill={C[c]} stroke={C[c]} stroke-width="1.5" />
              <Tx x={334} y={y + 21} s={grow(a, b)} at="end" size={14} bold c={c} />
            </g>
          );
        })}
        <path d={`M${LEFT} 28V${FLOOR}H${LEFT + 12 * STEP}`} fill="none" stroke={C.ink} stroke-width="1.5" />
        {['1', '1000', '100 万', '10 億', '1 兆'].map((s, k) => <Tx key={s} x={LEFT + k * 3 * STEP} y={FLOOR + 16} s={s} size={12} c="soft" />)}
        <Tx x={334} y={FLOOR + 32} s="いちばん多くかかるときの回数。右へ 1 目もりで 10 倍" at="end" size={12} c="soft" />
      </Svg>
    );
  },
  say: ({ e }) => {
    const [n, more] = [10 ** e, 10 ** (e + 1)];
    const [half, , pairs] = WAYS.map(({ count }) => [count(n), count(more)]);
    return `人数が 10 倍になると、先頭から順に見る回数は 10 倍、全員どうしを比べる回数は **${times(pairs[0], pairs[1])}** です。名前の順の名簿を半分ずつにしぼるなら、多くて ${half[0]} 回が、${half[1]} 回になるだけです。`;
  },
});
