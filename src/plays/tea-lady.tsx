import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** 半分の杯数ごとの、1 マスの大きさ */
const CELL: Record<number, number> = { 2: 26, 3: 20, 4: 14, 5: 8 };
const comb = (n: number, k: number): number => (k ? (comb(n, k - 1) * (n - k + 1)) / k : 1);
const BASE = 134;

/** 選び方 1 通りを 1 マスにして、当たった数ごとに正方形に並べる */
export default play({
  sliders: [{ key: 'all', name: '紅茶の数', min: 4, max: 10, step: 2, start: 8, unit: '杯' }],
  switches: [{ key: 'm', name: '赤くする所', opts: ['全部当たり', '1 杯までまちがい'], start: 0 }],
  draw: ({ all, m }) => {
    const n = all / 2;
    const size = CELL[n];
    const sides = range(0, n).map((k) => comb(n, k));
    const gap = (320 - 2 ** n * size) / n;
    let x = 10;
    return (
      <Svg h={182} label={`${all} 杯から ${n} 杯を選ぶ ${comb(all, n)} 通りを、当たった数ごとに並べた図。${sides.map((s, k) => `${k} 杯当たりが ${s * s} 通り`).join('、')}`}>
        <Tx x={10} y={16} s={`${all} 杯から ${n} 杯を選ぶ、${comb(all, n)} 通り`} at="start" size={14} bold />
        {sides.map((s, k) => {
          const [left, wide] = [r1(x), s * size];
          x += wide + gap;
          const red = k >= n - m;
          return (
            <g key={k}>
              <rect x={left} y={BASE - wide} width={wide} height={wide} fill={red ? C.red : C.blue} fill-opacity={red ? 1 : 0.45} />
              <path d={range(1, s - 1).map((i) => `M${r1(left + i * size)} ${BASE - wide}v${wide}M${left} ${BASE - i * size}h${wide}`).join('')} stroke={C.face} stroke-width="1.5" />
              <Tx x={r1(left + wide / 2)} y={BASE - wide - 7} s={s * s} size={13} bold c={red ? 'red' : 'ink'} />
              <Tx x={r1(left + wide / 2)} y={BASE + 19} s={k} size={14} />
            </g>
          );
        })}
        <path d={`M4 ${BASE}H336`} stroke={C.ink} stroke-width="1.5" />
        <Tx x={170} y={BASE + 40} s="当たった杯の数" size={13} c="soft" />
      </Svg>
    );
  },
  say: ({ all, m }) => {
    const n = all / 2;
    const [total, hit] = [comb(all, n), 1 + (m ? n * n : 0)];
    const p = (100 * hit) / total;
    const about = `${Number.isInteger(p) ? '' : '約 '}${p < 10 ? +p.toFixed(1) : Math.round(p)}%`;
    return `あてずっぽうで ${n - m} 杯${m ? '以上' : 'とも'}当たるのは、${total} 通りのうち ${m ? `$1 + ${n * n} = ${hit}$` : hit} 通りで、**${about}** です。${p <= 5 ? '5% 以下なので、偶然とは考えにくくなります。' : '5% より大きく、偶然でも起こりえます。'}`;
  },
});
