import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

/** 公平なコインを 10 回投げたとき、表が 0〜10 回になる場合の数。合わせて 1024 通り */
const WAYS = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1];
const [FLOOR, SLOT] = [184, 30];
const X = (k: number) => 20 + k * SLOT;
/** 表が v 回の結果は、k 回と同じか、それよりかたよっているか */
const far = (v: number, k: number, one: number) => (one ? v >= k : Math.abs(v - 5) >= Math.abs(k - 5));
const sum = (k: number, one: number) => WAYS.reduce((s, w, v) => s + (far(v, k, one) ? w : 0), 0);
const share = (hit: number) => { const p = (hit / 1024) * 100; return `${p < 10 || p > 99.5 ? p.toFixed(1) : Math.round(p)}%`; };
/** どの結果を足したか */
const which = (k: number, one: number) => {
  const d = Math.abs(k - 5);
  return one ? (k === 10 ? '10 回' : `${k} 回以上`) : d === 5 ? '0 回か 10 回' : `${5 - d} 回以下か ${5 + d} 回以上`;
};

export default play({
  sliders: [{ key: 'k', name: '10 回のうち、表の回数', min: 0, max: 10, start: 9, unit: '回' }],
  switches: [{ key: 'one', name: '調べ方', opts: ['両側', '片側 (表が多い側)'] }],
  draw: ({ k, one }) => {
    const hit = sum(k, one);
    return (
      <Svg h={226} label={`公平なコインを 10 回投げたときの、表の回数ごとの場合の数。0 回から順に ${WAYS.join('、')} 通り。いまの結果は表が ${k} 回。赤い棒は、${one ? `表が ${which(k, one)}の結果` : 'それと同じか、それよりかたよった結果'}で、合わせて ${hit} 通り。$p$ 値は ${hit < 1024 ? `約 ${share(hit)}` : 1}`}>
        <Tx x={8} y={20} s={`$p$ 値 = ${hit}/1024 ${hit < 1024 ? `≒ ${share(hit)}` : '= 1'}`} at="start" size={16} c="red" bold />
        {WAYS.map((w, v) => {
          const high = Math.max(2, w * 0.5);
          return (
            <g key={v}>
              <rect x={X(v) - 11} y={r1(FLOOR - high)} width="22" height={r1(high)} fill={far(v, k, one) ? C.red : C.blue} />
              <Tx x={X(v)} y={r1(FLOOR - high) - 5} s={w} size={11.5} />
              {v === k && <circle cx={X(v)} cy={FLOOR + 14} r="11.5" fill="none" stroke={C.red} stroke-width="2" />}
              <Tx x={X(v)} y={FLOOR + 18.5} s={v} size={13} bold={v === k} />
            </g>
          );
        })}
        <path d={`M4 ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
        <Tx x={336} y={FLOOR + 38} s="表の回数" at="end" size={12} c="soft" />
      </Svg>
    );
  },
  say: ({ k, one }) => {
    const hit = sum(k, one);
    if (hit === 1024) return `どの結果も、${one ? '表が 0 回以上です' : `${k} 回と同じか、それよりかたよっています`}。だから $p$ 値は 1 です。`;
    return `公平なコインで、表が ${which(k, one)}になる確率です。${hit < 51.2 ? '5% の線より小さいので、公平だという仮説を疑います。' : `5% の線より大きいので、${one ? '表が出やすいとは言えません。' : '公平なコインでも説明がつきます。'}`}`;
  },
});
