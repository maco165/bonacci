import { Lines } from '../lib/charts';
import { play } from '../lib/play';
import { tidy } from '../lib/svg';

/** 1 組 20 人の度数と、2 組の相対度数 */
const FIRST = [2, 7, 6, 4, 1];
const SECOND = [0.1, 0.2, 0.2, 0.3, 0.2];

export default play({
  switches: [{ key: 'share', name: 'たての目もり', opts: ['度数 (人)', '相対度数'] }],
  sliders: [{ key: 'people', name: '2 組の人数', min: 10, max: 40, step: 10, start: 40, unit: '人' }],
  draw: ({ share, people }) => (
    <Lines x={['0〜10', '10〜20', '20〜30', '30〜40', '40〜50']} h={176} {...(share ? { max: 0.5, step: 0.1 } : { max: 12, step: 2, minor: 1, unit: '人' })} series={[
      { name: '1 組', values: FIRST.map((v) => (share ? v / 20 : v)) },
      { name: '2 組', values: SECOND.map((v) => (share ? v : tidy(v * people))) },
    ]} />
  ),
  say: ({ share, people }) => (share
    ? `通学時間 (分) の度数を、組の人数で割りました。2 組を ${people} 人にしても、割合が同じなら **線は動きません**。人数でなく、散らばり方を比べられます。`
    : `1 組は 20 人、2 組は ${people} 人です。通学時間 (分) の度数で比べると、${people > 20 ? '人数の多い 2 組の線が、上に来がちです' : people < 20 ? '人数の少ない 2 組の線が、下に来がちです' : '人数が同じなので、そのまま比べられます'}。`),
});
