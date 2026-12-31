import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** 何年後を見るか。いまは、貯金が 100 万円、パンが 1 個 100 円で、10000 個買える */
const YEARS = 10;
/** 毎年 p% ずつ動いたときの、10 年後の数。いまを 100 とする */
const after = (p: number) => 100 * (1 + p / 100) ** YEARS;
/** 10 年後に買える数。100 個を 1 つと数える */
const dots = (a: number, b: number) => Math.round((100 * after(a)) / after(b));
const about = (p: number, v: number) => `${p ? '約 ' : ''}${num(r1(v))}`;

const [LEFT, NOW] = [88, 88 + 110];
/** 点の真ん中。1 段に 25 個。5 段目からは、いまより増えた分なので、少し離す */
const spot = (i: number): [number, number] => [14 + (i % 25) * 13, 116 + Math.floor(i / 25) * 13 + (i < 100 ? 0 : 6)];

export default play({
  sliders: [
    { key: 'a', name: '貯金の増え方 (1 年)', min: -2, max: 5, start: 1, unit: '%' },
    { key: 'b', name: '物の値段の上がり方 (1 年)', min: -2, max: 5, start: 4, unit: '%' },
  ],
  draw: ({ a, b }) => {
    const [save, price, buy] = [after(a), after(b), dots(a, b)];
    const row = (y: number, name: string, v: number, said: string, c: 'blue' | 'gold') => (
      <>
        <Tx x={6} y={y + 16} s={name} at="start" size={14} />
        <rect x={LEFT} y={y} width={r1(v * 1.1)} height="22" fill={C[c]} />
        <Tx x={r1(LEFT + Math.max(v, 100) * 1.1) + 7} y={y + 16.5} s={said} at="start" size={15} bold />
      </>
    );
    const path = (from: number, to: number) => range(from, to - 1).map((i) => `M${spot(i).join(' ')}h.1`).join('');
    return (
      <Svg h={222} label={`10 年後の図。貯金は 100 万円から${a ? '、' : ' '}${about(a, save)} 万円、パン 1 個は 100 円から${b ? '、' : ' '}${about(b, price)} 円。貯金で買えるパンの数は、10000 個から${buy === 100 ? '変わらず 10000' : `、約 ${buy * 100}`} 個。点 1 つが 100 個`}>
        <Tx x={6} y={13} s="10 年後" at="start" size={14} bold />
        <Tx x={NOW} y={13} s="いま" size={13} c="soft" />
        {row(20, '貯金', save, `${num(r1(save))} 万円`, 'blue')}
        {row(50, 'パン 1 個', price, `${num(r1(price))} 円`, 'gold')}
        <path d={`M${NOW} 17V76`} stroke={C.ink} stroke-width="1.5" stroke-dasharray="4 3" />
        <Tx x={6} y={100} s="買える数" at="start" size={14} />
        <Tx x={LEFT} y={101} s={`${buy === 100 ? '' : '約 '}${buy * 100} 個`} at="start" size={18} bold />
        <Tx x={334} y={100} s="点 1 つで 100 個" at="end" size={12.5} c="soft" />
        {buy < 100 && range(buy, 99).map((i) => <circle key={i} cx={spot(i)[0]} cy={spot(i)[1]} r="4.300" fill="none" stroke={C.red} stroke-width="1.700" />)}
        <path d={path(0, Math.min(buy, 100))} stroke={C.gold} stroke-width="10.500" stroke-linecap="round" />
        {buy > 100 && <path d={path(100, buy)} stroke={C.green} stroke-width="10.500" stroke-linecap="round" />}
      </Svg>
    );
  },
  say: ({ a, b }) => {
    const [save, price, buy] = [after(a), after(b), dots(a, b)];
    const head = `10 年後、貯金は${a ? '' : ' '}${about(a, save)} 万円、パンは 1 個${b ? '' : ' '}${about(b, price)} 円です。`;
    if (a === b) return `${head}${a ? '額も値段も、同じ割合で動くので' : '額も値段も動かないので'}、買える数は 10000 個のままです。`;
    const rate = num(r1(Math.abs((1 + a / 100) / (1 + b / 100) - 1) * 100));
    return `${head}買える数は、1 年に約 ${rate}% ずつ${a < b ? '減り' : '増え'}、10000 個が **約 ${buy * 100} 個** になります。`;
  },
});
