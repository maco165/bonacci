import { rand } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** 20 回分の、100 個の p 値 (0.0001 きざみ)。どれも本当は差が無いので、0 から 1 まで同じように散らばる。
    種は、20 個ずつの 20 回のうち、当たりの出る回が 13 回、合計が 20 個で、計算した値に近いもの */
const TRIES = range(1, 20).map((t) => { const r = rand(5164 + t); return range(1, 100).map(() => r.int(1, 10000) / 10000); });
const [LEFT, TOP, SIZE] = [10, 32, 16];
const at = (n: number, split: number) => 0.05 / (split ? n : 1);
const hits = (n: number, t: number, split: number) => TRIES[t - 1].slice(0, n).filter((p) => p <= at(n, split)).length;
/** 1 つ以上が当たりに見える確率 (%) */
const some = (n: number, split: number) => 100 * (1 - (1 - at(n, split)) ** n);
const show = (v: number) => (v < 10 ? v.toFixed(1) : v < 99.5 ? String(Math.round(v)) : v.toFixed(1));

export default play({
  sliders: [{ key: 'n', name: '試す数', min: 1, max: 100, start: 20, unit: '個' }, { key: 't', name: 'やり直し', min: 1, max: 20, start: 1, unit: '回目' }],
  switches: [{ key: 'split', name: '線', opts: ['5%', '5% ÷ 試す数'] }],
  draw: ({ n, t, split }) => {
    const [line, p] = [at(n, split), some(n, split)];
    return (
      <Svg h={184} label={`本当は役に立たない決まりを ${n} 個試した図。${t} 回目の例では、当たりに見える赤いますは ${hits(n, t, split)} 個。1 つ以上が当たりに見える確率は、約 ${show(p)}%`}>
        <rect x={LEFT + 1} y={8} width="14" height="14" rx="2" fill={C.red} />
        <Tx x={LEFT + 21} y={21} s={`当たりに見える決まり ${hits(n, t, split)} 個`} at="start" size={16} bold />
        {TRIES[t - 1].map((v, i) => (
          <rect key={i} x={LEFT + (i % 20) * SIZE + 1} y={TOP + Math.floor(i / 20) * SIZE + 1} width={SIZE - 2} height={SIZE - 2} rx="2" fill={i >= n ? 'none' : v <= line ? C.red : C.blue} stroke={i >= n ? C.line : 'none'} fill-opacity={i < n && v > line ? 0.35 : 1} />
        ))}
        <Tx x={LEFT} y={139} s={`1 つ以上が当たりに見える確率 ${show(p)}%`} at="start" size={14} bold />
        <rect x={LEFT} y={147} width="320" height="16" fill="none" stroke={C.ink} stroke-width="1.2" />
        <rect x={LEFT} y={147} width={r1(3.2 * p)} height="16" fill={C.red} />
        {[0, 50, 100].map((v) => <Tx key={v} x={LEFT + 3.2 * v} y={178} s={`${v}%`} at={v ? (v === 100 ? 'end' : 'middle') : 'start'} size={12} c="soft" />)}
      </Svg>
    );
  },
  say: ({ n, t, split }) => {
    const k = hits(n, t, split);
    const seen = k ? `どれも本当は役に立たないのに、${k} 個が当たりに見えます。` : 'この回は、当たりに見える決まりがありません。';
    return split && n > 1 ? `線を${5000 % n ? '約' : ''} ${+(5 / n).toFixed(3)}% にしました。${seen}1 つ以上出る確率は、5% までに収まります。` : `${seen}当たりの数の平均は、$${n} × 0.05 = ${+(n * 0.05).toFixed(2)}$ 個です。`;
  },
});
