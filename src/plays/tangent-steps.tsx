import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const ROOT = Math.SQRT2;
/** 2 から始めて、接線で 1 回ずつ進めた値 */
const XS = [2];
for (const k of range(0, 3)) XS.push(XS[k] - (XS[k] ** 2 - 2) / (2 * XS[k]));
/** 小数第 12 位まで (その先は切り捨て) */
const cut = (v: number) => v.toFixed(15).slice(0, 14);
const GOAL = cut(ROOT);
/** はじめから何けた合うか。小数点は数えない */
const SAME = XS.map((v) => { const i = [...cut(v)].findIndex((c, k) => c !== GOAL[k]); return i > 1 ? i - 1 : i; });
/** 図の中に書く、短い値 */
const brief = (v: number) => (Number.isInteger(v * 2) ? String(v) : `${cut(v).slice(0, 9)}…`);
/** 1 回目の図の何倍に拡大したか */
const ZOOM = ['', '約 7 倍', '約 240 倍', '約 28 万倍'];

const [ZERO, WIDE, AXIS, TALL] = [96, 166, 94, 62]; // √2 の横の場所、√2 からいまの値までの幅、軸の高さ、1 回目の点の高さ
const X = (s: number) => r1(ZERO + s * WIDE);
const Y = (v: number) => r1(AXIS - v * TALL);
/** 1 回ぶんの図。√2 を 0、いまの値を 1 に置く。たても横と同じ倍率で大きくするので、高さは、1 回目の点を 1 とした数になる */
const VIEWS = range(1, 4).map((k) => {
  const e = XS[k - 1] - ROOT;
  const first = ROOT + XS[0];
  const [curve, slope] = [(s: number) => (s * (2 * ROOT + e * s)) / first, (2 * ROOT + 2 * e) / first];
  const line = (s: number) => curve(1) + (s - 1) * slope;
  const left = Math.max(-0.34, 1 - (curve(1) + 0.34) / slope); // 赤い線の左の端。青い線より左か、下へは出さない
  return { curve: `M${range(-0.34, 1.22, 0.039).map((s) => `${X(s)} ${Y(curve(s))}`).join('L')}`, line: `M${X(left)} ${Y(line(left))}L${X(1.22)} ${Y(line(1.22))}`, now: Y(curve(1)), next: X((XS[k] - ROOT) / e) };
});
const ROW = (i: number) => 137 + i * 17.5; // 数を並べる行。0 は √2
const COL = (i: number) => r1(i < 2 ? 64 + i * 8.5 : 81 + (i - 2) * 12); // けたの横の場所。小数点の前後だけ詰める

export default play({
  sliders: [{ key: 'k', name: '回数', min: 1, max: 4, start: 1, unit: '回' }],
  draw: ({ k }) => {
    const { curve, line, now, next } = VIEWS[k - 1];
    const digits = (v: number, y: number, same: number, bold?: boolean) => [...cut(v), '…'].map((c, i) => <Tx key={i} x={COL(i)} y={y} s={c} size={16} bold={bold || i <= same} c={bold ? 'ink' : same && i <= same ? 'blue' : 'soft'} />);
    return (
      <Svg h={232} label={`$y = x^2 − 2$ の曲線と、$x = ${brief(XS[k - 1])}$ での接線${ZOOM[k - 1] && `。1 回目の図を${ZOOM[k - 1]}に拡大した図`}。接線が $x$ 軸を切る ${brief(XS[k])} が、次の値。下には、√2 の ${GOAL}… と、はじめからの値を並べている。合うけたの数は、${SAME.slice(0, k + 1).join('、')}`}>
        <Tx x={8} y={17} s={ZOOM[k - 1] ? `${k} 回目 (${ZOOM[k - 1]}に拡大)` : `${k} 回目`} at="start" size={14} bold />
        <path d={`M8 ${AXIS}H332`} stroke={C.ink} stroke-width="1.5" />
        <path d={`M${X(1)} ${AXIS}V${now}`} stroke={C.soft} stroke-width="1.6" stroke-dasharray="4 4" />
        <path d={curve} fill="none" stroke={C.blue} stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
        <path d={line} stroke={C.red} stroke-width="2.2" />
        <circle cx={X(0)} cy={AXIS} r="5.5" fill={C.blue} />
        <circle cx={X(1)} cy={now} r="5" fill={C.ink} />
        <circle cx={next} cy={AXIS} r="4" fill={C.red} />
        <Tx x={X(0) - 9} y={AXIS - 9} s="$√2$" at="end" size={15} bold c="blue" />
        <Tx x={r1(next + 8)} y={AXIS + 18} s={`次 ${brief(XS[k])}`} at="start" size={14} bold c="red" />
        <Tx x={X(1)} y={AXIS + 18} s={`いま ${brief(XS[k - 1])}`} size={14} />
        <Tx x={X(0.7)} y={Y(0.95)} s="$y = x^2 − 2$" at="end" size={14} c="blue" />
        <Tx x={X(0.72)} y={Y(0.28)} s="接線" at="start" size={14} c="red" />
        <rect x="2" y={ROW(k + 1) - 14} width="336" height="18.5" rx="5" fill={C.blue} opacity="0.13" />
        <Tx x={8} y={ROW(0)} s="$√2$" at="start" size={14} bold />
        {digits(ROOT, ROW(0), 13, true)}
        <Tx x={332} y={ROW(0)} s="合うけた" at="end" size={13} c="soft" />
        {XS.map((v, i) => (
          <g key={i}>
            <Tx x={8} y={ROW(i + 1)} s={i ? `${i} 回目` : '始め'} at="start" size={14} c={i > k ? 'soft' : 'ink'} />
            {i <= k && digits(v, ROW(i + 1), SAME[i])}
            {i <= k && <Tx x={332} y={ROW(i + 1)} s={`${SAME[i]} けた`} at="end" size={14} bold c={SAME[i] ? 'blue' : 'soft'} />}
          </g>
        ))}
      </Svg>
    );
  },
  say: ({ k }) => [
    '$x = 2$ での接線が x 軸を切るのは、1.5 の所です。$√2$ と合うのは、まだ 1 けたです。',
    '1.5 での接線は、1.41666… で x 軸を切ります。$√2$ と合うのは 3 けたになりました。',
    '約 240 倍に拡大しても、曲線は接線とほとんど重なっています。合うのは 6 けたです。',
    '約 28 万倍に拡大した図です。合うのは 12 けたで、1 回で 2 倍に増えました。',
  ][k - 1],
});
