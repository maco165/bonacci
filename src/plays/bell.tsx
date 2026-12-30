import { rand } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const [FLOOR, TALL, WIDE] = [160, 150, 45];
/** 玉ごとに、段ごとの向き (0 は左、1 は右) を先に決めておく */
const BALLS = (() => { const r = rand(15); return range(1, 1000).map(() => range(1, 16).map(() => r.int(0, 1))); })();
const X = (z: number) => r1(170 + z * WIDE);
const Y = (v: number) => r1(FLOOR - (v / 0.45) * TALL);
const bell = range(-3.7, 3.7, 0.05).map((z) => `${X(z)} ${Y(Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI))}`).join('L');
/** 右へはねた回数ごとの、玉の数 */
const count = (n: number, m: number) => {
  const out = range(0, n).map(() => 0);
  for (const b of BALLS.slice(0, m)) out[b.slice(0, n).reduce((s, v) => s + v, 0)]++;
  return out;
};

export default play({
  sliders: [
    { key: 'n', name: 'くぎの段の数', min: 2, max: 16, start: 10, unit: '段' },
    { key: 'm', name: '玉の数', min: 50, max: 1000, step: 50, start: 600, unit: '個' },
  ],
  draw: ({ n, m }) => {
    const sd = Math.sqrt(n) / 2;
    const got = count(n, m);
    return (
      <Svg h={202} label={`${n} 段のくぎに ${m} 個の玉を落とした例。右へはねた回数ごとの玉の数は、${got.map((v, k) => `${k} 回が ${v}`).join('、')}。赤い線は、釣り鐘の形の曲線`}>
        {got.map((v, k) => v > 0 && <rect key={k} x={r1(X((k - n / 2 - 0.5) / sd) + 0.8)} y={Y((v / m) * sd)} width={r1(WIDE / sd - 1.6)} height={r1(FLOOR - Y((v / m) * sd))} fill={C.blue} />)}
        <path d={`M${bell}`} fill="none" stroke={C.red} stroke-width="2.2" />
        <path d={`M4 ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
        {got.map((_, k) => Math.abs((k - n / 2) / sd) < 3.5 && <Tx key={k} x={X((k - n / 2) / sd)} y={FLOOR + 17} s={k} size={12.5} />)}
        <Tx x={336} y={FLOOR + 36} s="右へはねた回数" at="end" size={12.5} c="soft" />
      </Svg>
    );
  },
  say: ({ n, m }) => {
    const got = count(n, m);
    const most = Math.max(...got);
    const at = got.flatMap((v, k) => (v === most ? [k] : [])); // 同じ数の所が 2 つあることもある
    return `${m} 個のうち、いちばん多いのは右へ ${at.join(' 回と ')} 回はねた所で、${at.length > 1 ? 'どちらも ' : ''}${most} 個です。${m < 300 ? '玉が少ないと、形はでこぼこです。' : n < 6 ? '段が少ないと、棒が太くて曲線には見えません。' : '赤い釣り鐘の曲線に、近い形になりました。'}`;
  },
});
