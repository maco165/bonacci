import { rand } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const [TRUE, TOP, GAP, FLOOR] = [0.4, 34, 8, 196];
/** 60 回の調査で、100 人聞くごとの「はい」の人数。どの人も、4 割の確率で「はい」と答える */
const YES = (() => { const r = rand(291); return range(1, 60).map(() => { let yes = 0; return range(1, 20).map(() => { for (let i = 0; i < 100; i++) if (r.int(1, 10) <= 4) yes++; return yes; }); }); })();
const X = (p: number) => r1(20 + ((p - 0.2) / 0.4) * 300);
/** 20 回分の、95% の信頼区間 */
const spans = (n: number, set: number) => YES.slice(set * 20, set * 20 + 20).map((yes) => {
  const p = yes[n / 100 - 1] / n;
  const e = 1.96 * Math.sqrt((p * (1 - p)) / n);
  return { p, a: p - e, b: p + e, miss: Math.abs(p - TRUE) > e };
});

export default play({
  sliders: [{ key: 'n', name: '1 回に聞く人数', min: 100, max: 2000, step: 100, start: 1000, unit: '人' }],
  switches: [{ key: 'set', name: '20 回の調査', opts: ['1 組目', '2 組目', '3 組目'] }],
  draw: ({ n, set }) => {
    const all = spans(n, set);
    return (
      <Svg h={222} label={`${n} 人に聞く調査を 20 回くり返した例。横の線が 95% の信頼区間で、20 本のうち ${all.filter((s) => s.miss).length} 本が、本当の割合 40% を含まない`}>
        {range(0.2, 0.6, 0.1).map((p) => <g key={p}><path d={`M${X(p)} ${TOP - 8}V${FLOOR}`} stroke={C.line} /><Tx x={X(p)} y={FLOOR + 18} s={`${Math.round(p * 100)}%`} size={13} /></g>)}
        <path d={`M${X(TRUE)} ${TOP - 10}V${FLOOR}`} stroke={C.ink} stroke-width="1.8" />
        <Tx x={X(TRUE)} y={16} s="本当の割合 40%" size={13.5} bold />
        <path d={`M4 ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
        {all.map((s, i) => <g key={i}><path d={`M${X(s.a)} ${TOP + i * GAP}H${X(s.b)}`} stroke={s.miss ? C.red : C.blue} stroke-width="3" stroke-linecap="round" /><circle cx={X(s.p)} cy={TOP + i * GAP} r="3.2" fill={s.miss ? C.red : C.blue} stroke={C.face} stroke-width="1" /></g>)}
      </Svg>
    );
  },
  say: ({ n, set }) => {
    const miss = spans(n, set).filter((s) => s.miss).length;
    return `${n} 人なら、線の長さは左右に約 ${(196 * Math.sqrt((TRUE * (1 - TRUE)) / n)).toFixed(1)} ポイントずつです。${miss ? `20 本のうち、赤い ${miss} 本が 40% を外しました。` : '20 本とも、40% を含みました。'}`;
  },
});
