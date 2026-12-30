import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { C, r1, Svg, Tx, TURNS } from '../lib/svg';

const NAMES = ['図かん', '物語', 'その他'];
/** 去年の割合。今年は、図かんだけを動かし、物語は 35% のまま */
const LAST = [40, 35, 25];
const [R, CY] = [50, 62];
/** 円の真ん中から d はなれた、p% の向きの点 */
const at = (cx: number, p: number, d: number): P2 => [r1(cx + d * Math.sin((p / 50) * Math.PI)), r1(CY - d * Math.cos((p / 50) * Math.PI))];
/** 帯の、p% の所 */
const X = (p: number) => r1(50 + p * 2.8);
/** それぞれの部分の、始まりと終わり */
const spans = (ps: number[]) => ps.map((p, i): P2 => { const from = ps.slice(0, i).reduce((s, v) => s + v, 0); return [from, from + p]; });

export default play({
  sliders: [{ key: 'p', name: '今年の図かん', min: 20, max: 60, step: 5, start: 45, unit: '%' }],
  draw: ({ p }) => {
    const now = [p, 35, 65 - p];
    return (
      <Svg h={222} label={`借りられた本の割合を、円グラフと帯グラフで、去年と今年で比べる。去年は図かん 40%、物語 35%、その他 25%。今年は図かん ${p}%、物語 35%、その他 ${65 - p}%`}>
        {[{ name: '去年', ps: LAST, cx: 80, y: 150 }, { name: '今年', ps: now, cx: 240, y: 190 }].map(({ name, ps, cx, y }) => (
          <g key={name}>
            {spans(ps).map(([a, b], i) => {
              const [tx, ty] = at(cx, (a + b) / 2, R * (b - a > 25 ? 0.52 : 0.66));
              return (
                <g key={i}>
                  <path d={`M${cx} ${CY}L${at(cx, a, R)}A${R} ${R} 0 ${b - a > 50 ? 1 : 0} 1 ${at(cx, b, R)}z`} fill={C[TURNS[i]]} stroke={C.face} stroke-width="1.500" />
                  {b - a >= 20 && <Tx x={tx} y={ty + 4.500} s={NAMES[i]} size={12} c="on" bold />}
                  <rect x={X(a) + 0.750} y={y} width={r1((b - a) * 2.8 - 1.5)} height="28" fill={C[TURNS[i]]} />
                  {b - a >= 10 && <Tx x={(X(a) + X(b)) / 2} y={y + 18.500} s={`${b - a}%`} size={13} c="on" bold />}
                </g>
              );
            })}
            {[0, 25, 50, 75].map((v) => <path key={v} d={`M${at(cx, v, R + 2)}L${at(cx, v, R + 8)}`} stroke={C.soft} stroke-width="1.500" />)}
            <Tx x={cx + R + 11} y={CY + 4} s="25%" at="start" size={11} c="soft" />
            <Tx x={cx} y={CY + R + 20} s="50%" size={11} c="soft" />
            <Tx x={cx - R - 6} y={18} s={name} size={13} bold />
            <Tx x={42} y={y + 19} s={name} at="end" size={13} bold />
          </g>
        ))}
        {[0, 1].map((i) => <path key={i} d={`M${X(spans(LAST)[i][1])} 179L${X(spans(now)[i][1])} 189`} stroke={C.ink} stroke-width="1.800" />)}
      </Svg>
    );
  },
  say: ({ p }) => {
    const band = p === 40 ? '図かんは 40% のままです。帯では、上下の区切りがそろいます。' : `図かんは 40% から ${p}% に${p > 40 ? '増え' : '減り'}ました。帯では、区切りが${p > 40 ? '右' : '左'}へずれるので、すぐ分かります。`;
    const pie = p === 25 ? 'ちょうど 4 分の 1 です。' : p === 50 ? 'ちょうど半分です。' : p > 50 ? '半分をこえたことが見えます。' : p < 25 ? '4 分の 1 より少ないことが見えます。' : '4 分の 1 と半分の間だと見えます。';
    return `${band}円では、${pie}`;
  },
});
