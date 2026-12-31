import { play } from '../lib/play';
import { C, r1, range, Svg, Tx, type Color } from '../lib/svg';
import { power } from './huge-powers';

/** 例の数。55 = 5 × 11。3 乗して閉め、7 乗して開ける */
const [N, SHUT] = [55, 3];
const lock = (m: number) => power(m, SHUT, N);
/** 閉めてから、鍵 d で開けたときに出る数 */
const open = (m: number, d: number) => power(lock(m), d, N);
/** もとに戻る数の個数 */
const back = (d: number) => range(0, N - 1).filter((m) => open(m, d) === m).length;

/** 点の図の、左下の角と、1 目もりの長さ */
const [LEFT, FLOOR, UNIT] = [166, 186, 3.05];
const X = (v: number) => r1(LEFT + 4 + v * UNIT);
const Y = (v: number) => r1(FLOOR - 4 - v * UNIT);

/** 鍵の絵。輪と軸と、2 つの歯 */
const Key = ({ x, y, c }: { x: number; y: number; c: Color }) => <path d={`M${x + 10} ${y}a5 5 0 1 0-10 0a5 5 0 1 0 10 0h16v5m-6-5v4`} fill="none" stroke={C[c]} stroke-width="2.500" />;
const Down = ({ y }: { y: number }) => <path d={`M58 ${y}v30m-6-7l6 7l6-7`} fill="none" stroke={C.ink} stroke-width="2" />;

export default play({
  sliders: [
    { key: 'm', name: '送る数', min: 2, max: 53, start: 4 },
    { key: 'd', name: '開ける鍵', min: 1, max: 10, start: 7 },
  ],
  draw: ({ m, d }) => {
    const [code, out] = [lock(m), open(m, d)];
    return (
      <Svg h={222} label={`公開鍵の 55 と 3 で、${m} を閉めると暗号は ${code}。鍵 ${d} で開けると ${out}。横に送る数 0 から 54、たてに開けて出た数を取った図では、55 個の点のうち、送る数と同じ数が出る点は ${back(d)} 個`}>
        <Tx x={4} y={26} s="送る数" at="start" size={12} c="soft" />
        <Tx x={58} y={30} s={m} size={26} bold />
        <Down y={38} />
        <Key x={74} y={52} c="blue" />
        <Tx x={106} y={57} s={SHUT} at="start" size={18} bold c="blue" />
        <Tx x={72} y={74} s={`公開鍵 ${N} と ${SHUT}`} at="start" size={12} c="blue" />
        <path d="M46 92v-7a12 12 0 0 1 24 0v7" fill="none" stroke={C.blue} stroke-width="4" />
        <rect x="32" y="91" width="52" height="34" rx="6" fill={C.blue} />
        <Tx x={58} y={116} s={code} size={22} bold c="on" />
        <Tx x={4} y={112} s="暗号" at="start" size={12} c="soft" />
        <Down y={132} />
        <Key x={74} y={146} c="red" />
        <Tx x={106} y={151} s={d} at="start" size={18} bold c="red" />
        <Tx x={72} y={168} s="開ける鍵" at="start" size={12} c="red" />
        <Tx x={58} y={192} s={out} size={26} bold c="red" />
        <Tx x={4} y={212} s="開けて出た数" at="start" size={12} c="soft" />

        <path d={`M${X(0)} ${Y(0)}L${X(N - 1)} ${Y(N - 1)}`} stroke={C.line} stroke-width="7" />
        <path d={`M${LEFT} 14V${FLOOR}H336`} fill="none" stroke={C.ink} stroke-width="1.5" />
        {range(0, N - 1).map((v) => <circle key={v} cx={X(v)} cy={Y(open(v, d))} r="2.2" fill={C.blue} />)}
        <path d={`M${X(m)} ${FLOOR}V${Y(out)}H${LEFT}`} fill="none" stroke={C.red} stroke-width="1.300" stroke-dasharray="4 3" />
        <circle cx={X(m)} cy={Y(out)} r="5" fill={C.red} />
        <Tx x={LEFT + 6} y={12} s="開けて出た数" at="start" size={12} />
        {[0, 54].map((v) => <g key={v}><Tx x={LEFT - 4} y={Y(v) + 4} s={v} at="end" size={12} c="soft" /><Tx x={X(v)} y={FLOOR + 15} s={v} size={12} c="soft" /></g>)}
        <Tx x={X(27)} y={FLOOR + 15} s="送る数" size={12} />
        <Tx x={336} y={FLOOR + 32} s="太い線の上なら、もとに戻る" at="end" size={12} c="soft" />
      </Svg>
    );
  },
  say: ({ m, d }) => {
    const [code, out, all] = [lock(m), open(m, d), back(d)];
    const shut = code === m ? `${m} は、3 乗して 55 で割った余りも ${m} のままの、変わらない数です。` : `${m} を 3 乗して 55 で割ると、余りは ${code} です。`;
    const opened = `${code} を ${d} 乗して割ると、余りは ${out} です。`;
    return `${shut}${opened}${all === N ? '0 から 54 の **どの数も、もとに戻ります**。' : `鍵が ${d} だと、もとに戻る数は 55 個のうち ${all} 個だけです。`}`;
  },
});
