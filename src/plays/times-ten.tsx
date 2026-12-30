import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, num, Svg, Tx } from '../lib/svg';

const [LEFT, CELL] = [58, 68];
const HEAD = ['百の位', '十の位', '一の位', `$${fr(1, 10)}$ の位`];
const x = (col: number) => LEFT + (col + 0.5) * CELL;

/** もとの数と 10 倍した数を、位の表の上下に並べる。矢印は、同じ数字の行き先 */
function Shift({ n, small }: { n: number; small: boolean }) {
  const at = small ? 2 : 1; // 十の位の数字が、もとの数で入る列
  const [tens, ones] = [Math.floor(n / 10), n % 10];
  const dot = small && ones > 0; // もとの数に小数点が付くか
  const digits: [col: number, s: number][] = [];
  if (tens || dot) digits.push([at, tens]);
  if (!small || dot) digits.push([at + 1, ones]);
  const moved = digits.filter(([, s], i) => i || s); // 0.5 の 0 は、10 倍すると書かない
  const zero = !dot; // 一の位が空くか
  const v = small ? n / 10 : n;
  return (
    <Svg h={186} label={`位の表。上の段は ${num(v)}、下の段は 10 倍した ${num(v * 10)}。どの数字も、1 つ左の位へ動いている`}>
      {HEAD.map((s, i) => <Tx key={i} x={x(i)} y={18} s={s} size={12.5} c="soft" />)}
      {[28, 122].map((y, i) => (
        <g key={y}>
          <rect x={LEFT} y={y} width={CELL * 4} height="52" fill="none" stroke={C.line} stroke-width="1.500" />
          {[1, 2, 3].map((k) => <path key={k} d={`M${LEFT + k * CELL} ${y}v52`} stroke={C.line} stroke-width="1.500" />)}
          <Tx x={LEFT - 8} y={y + 31} s={i ? '10 倍' : 'もと'} at="end" size={13} />
        </g>
      ))}
      {digits.map(([col, s]) => <Tx key={col} x={x(col)} y={65} s={s} size={32} bold c="blue" />)}
      {moved.map(([col, s]) => (
        <g key={col}>
          <path d={`M${x(col) - 9} 84L${x(col - 1) + 11} 116m4.200-8.500l-4.200 8.500l9.500-.6`} fill="none" stroke={C.red} stroke-width="1.800" />
          <Tx x={x(col - 1)} y={159} s={s} size={32} bold c="blue" />
        </g>
      ))}
      {zero && <Tx x={x(2)} y={159} s={0} size={32} bold c="red" />}
      {dot && <circle cx={LEFT + 3 * CELL} cy={65} r="4.500" fill={C.ink} />}
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'n', name: '数字の並び', min: 1, max: 99, start: 25 }],
  switches: [{ key: 'kind', name: 'もとの数', opts: ['整数', '小数'], start: 0 }],
  draw: ({ n, kind }) => <Shift n={n} small={kind === 1} />,
  say: ({ n, kind }) => {
    const v = kind ? n / 10 : n;
    return kind && n % 10
      ? `${num(v)} の 10 倍は **${n}** です。動いたのは数字で、小数点は一の位の右のままです。整数になったので、点は書きません。`
      : `${num(v)} の 10 倍は **${num(v * 10)}** です。どの数字も 1 つ左の位へ動き、空いた一の位に 0 を書きます。`;
  },
});
