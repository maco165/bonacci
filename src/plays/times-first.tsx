import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

/** 1 円の長さ */
const K = 0.5;
const [BOX, PUDDING] = [50, 100];

/** 箱とプリンの代金を、並べた帯で見せる。each なら 1 個ずつ箱に入れる */
function Tape({ n, each }: { n: number; each: boolean }) {
  const parts = each ? range(1, n).flatMap(() => [BOX, PUDDING]) : [BOX, ...range(1, n).map(() => PUDDING)];
  const sum = parts.reduce((a, b) => a + b, 0);
  let at = 20;
  const end = at + sum * K;
  return (
    <Svg h={166} label={`${each ? `(50 + 100) × ${n}` : `50 + 100 × ${n}`} の帯。左から ${parts.map((v) => `${v === BOX ? '箱' : 'プリン'} ${v} 円`).join('、')}。合わせて ${sum} 円`}>
      <Tx x={170} y={26} s={each ? `$(50 + 100) × ${n}$` : `$50 + 100 × ${n}$`} size={23} />
      {parts.map((v, i) => {
        const x = at;
        at += v * K;
        const c = v === BOX ? C.gold : C.blue;
        return (
          <g key={i}>
            <rect x={x + 1} y="66" width={v * K - 2} height="40" rx="3" fill={c} fill-opacity=".22" stroke={c} stroke-width="1.800" />
            <Tx x={x + (v * K) / 2} y={91} s={v} size={v === BOX ? 13 : 15} />
            <Tx x={x + (v * K) / 2} y={58} s={v === BOX ? '箱' : 'プリン'} size={12} c="soft" />
          </g>
        );
      })}
      <path d={`M20 114v9H${end}v-9`} fill="none" stroke={C.red} stroke-width="1.800" />
      <Tx x={Math.max((20 + end) / 2, 48)} y={146} s={`${sum} 円`} size={18} bold c="red" />
    </Svg>
  );
}

export default play({
  switches: [{ key: 'each', name: '入れ方', opts: ['箱は 1 つ', '1 個ずつ箱に'], start: 0 }],
  sliders: [{ key: 'n', name: 'プリン', min: 1, max: 4, start: 3, unit: '個' }],
  draw: ({ each, n }) => <Tape n={n} each={each === 1} />,
  say: ({ each, n }) => {
    if (n === 1) return 'プリンが 1 個なら、どちらの入れ方でも $50 + 100 = 150$ 円です。個数を増やすと、ちがいが出ます。';
    return each
      ? `箱とプリンの組が ${n} つです。先に $50 + 100 = 150$ とまとめるので、( ) で囲みます。$150 × ${n} = ${150 * n}$ 円です。`
      : `$100 × ${n}$ は、100 を ${n} 回足すことをまとめた書き方です。先に ${100 * n} とすれば、$50 + ${100 * n} = ${50 + 100 * n}$ 円で、帯の長さと合います。`;
  },
});
