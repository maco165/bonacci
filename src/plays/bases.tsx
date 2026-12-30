import { digits, places } from '../lib/notation';
import { play } from '../lib/play';
import { C, Svg, Tx } from '../lib/svg';

/** [いくつずつまとめるか, 255 までを書くのに要るけた, 使う記号の種類, 添える一言] */
const BASES: [number, number, string, string][] = [
  [2, 8, '0 と 1 の 2 種類', 'コンピューターの中では、この書き方を使います。'],
  [5, 4, '0〜4 の 5 種類', ''],
  [10, 3, '0〜9 の 10 種類', 'いまの書き方です。'],
  [60, 2, '0〜59 の 60 種類', '時計の分と秒も 60 ずつで、1 つの位に数字を 2 つまで使います。'],
];

/** 位ごとの枠。使わない上の位は、0 を書かずに空けておく */
function Places({ n, base, size }: { n: number; base: number; size: number }) {
  const ds = digits(n, base);
  const wide = Math.min(72, 336 / size);
  const left = 170 - (size * wide) / 2;
  return (
    <Svg h={92} label={`${n} を ${base} ずつまとめて書いた図。${places(ds.length, base).map((v, i) => `${v} が ${ds[i]}`).join('、')}`}>
      {places(size, base).map((v, i) => {
        const d = ds[i - (size - ds.length)] as number | undefined;
        const x = left + (i + 0.5) * wide;
        return (
          <g key={v}>
            <Tx x={x} y={18} s={v} size={13} c="soft" />
            <rect x={x - wide / 2 + 2} y="26" width={wide - 4} height="58" rx="6" fill="none" stroke={d === undefined ? C.line : C.ink} stroke-width="2" />
            {d !== undefined && <Tx x={x} y={65} s={d} size={28} bold c={d ? 'blue' : 'red'} />}
          </g>
        );
      })}
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'n', name: '書く数', min: 1, max: 255, start: 103 }],
  switches: [{ key: 'by', name: 'まとめ方', opts: BASES.map(([base]) => `${base} ずつ`), start: 2 }],
  draw: ({ n, by }) => <Places n={n} base={BASES[by][0]} size={BASES[by][1]} />,
  say: ({ n, by }) => {
    const [base, , signs, note] = BASES[by];
    const ds = digits(n, base);
    const parts = places(ds.length, base).flatMap((v, i) => (ds[i] === 0 ? [] : v === 1 ? [`${ds[i]}`] : base === 2 && ds.filter(Boolean).length > 1 ? [`${v}`] : [`${ds[i]} × ${v}`]));
    const sum = ds.length > 1 ? `$${n} = ${parts.join(' + ')}$ です。` : `${n} は、1 の位だけで書けます。`;
    return `${sum}${ds.includes(0) ? '赤い 0 が、空いた位です。' : ''}使う記号は ${signs}です。${note}`;
  },
});
