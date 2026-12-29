import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** 皿にのせる物。x は重さの分からない箱、数は重さの分かるおもり。gone は、取りのぞいた跡 */
export type Load = { g?: number; gone?: boolean };
const BOX: Load = {};
const sizeOf = (it: Load) => (it.g === undefined ? [31, 31] : it.g === 1 ? [20, 20] : [52, 27]);

/** 上皿天びん。left と right は、皿の上の物を、下の段から順に並べたもの。tilt は、右の皿が下がる量 */
export function Scale({ left, right, tilt = 0, label }: { left: Load[][]; right: Load[][]; tilt?: number; label: string }) {
  const pan = (cx: number, y: number, rows: Load[][]) => {
    let base = y - 13;
    return (
      <>
        <path d={`M${cx} ${y}V${y - 12}M${cx - 70} ${y - 12}H${cx + 70}`} stroke={C.ink} stroke-width="3" stroke-linecap="round" />
        {rows.map((row, k) => {
          const wide = row.reduce((sum, it) => sum + sizeOf(it)[0] + 3, -3);
          const floor = base;
          base -= Math.max(...row.map((it) => sizeOf(it)[1])) + 2;
          let x = cx - wide / 2;
          return row.map((it, i) => {
            const [w, h] = sizeOf(it);
            const at = r1(x);
            x += w + 3;
            const c = it.g === undefined ? C.blue : C.red;
            return (
              <g key={`${k}-${i}`} opacity={it.gone ? 0.5 : 1}>
                <rect x={at} y={floor - h} width={w} height={h} rx={it.g === 1 ? 10 : 3} fill={it.gone ? 'none' : c} fill-opacity=".2" stroke={c} stroke-width="1.800" stroke-dasharray={it.gone ? '3 3' : undefined} />
                {!it.gone && <Tx x={r1(at + w / 2)} y={floor - h / 2 + 5} s={it.g === undefined ? '$x$' : it.g === 1 ? 1 : `${it.g} g`} size={it.g === undefined ? 19 : 14} />}
              </g>
            );
          });
        })}
      </>
    );
  };
  return (
    <Svg h={158} label={label}>
      <path d="M170 112L148 150H192z" fill={C.soft} fill-opacity=".25" stroke={C.ink} stroke-width="2" stroke-linejoin="round" />
      <path d="M100 150H240" stroke={C.ink} stroke-width="3" stroke-linecap="round" />
      <path d={`M88 ${112 - tilt}L252 ${112 + tilt}`} stroke={C.ink} stroke-width="4" stroke-linecap="round" />
      {pan(88, 112 - tilt, left)}
      {pan(252, 112 + tilt, right)}
      <circle cx="170" cy="112" r="5" fill={C.ink} />
    </Svg>
  );
}
/** x の箱を a 個 */
export const boxes = (a: number): Load[] => range(1, a).map(() => BOX);
/** 1 g のおもりを n 個。後ろの off 個は、取りのぞいた跡にする */
const ones = (n: number, off: number): Load[] => range(1, n).map((i) => ({ g: 1, gone: i > n - off }));

export default play({
  switches: [{ key: 'one', name: '取り方', opts: ['両方から取る', '左だけから取る'] }],
  sliders: [{ key: 'k', name: '取る重さ', min: 0, max: 3, start: 0, unit: 'g' }],
  draw: ({ one, k }) => {
    const right = ones(9, one ? 0 : k);
    return <Scale left={[[...boxes(2), ...ones(3, k)]]} right={[right.slice(0, 5), right.slice(5)]} tilt={one ? k * 2.4 : 0} label={`天びん。左に x g の箱が 2 個と 1 g のおもりが ${3 - k} 個、右に 1 g のおもりが ${one ? 9 : 9 - k} 個。${one && k ? '右が重く、傾いている' : 'つり合っている'}`} />;
  },
  say: ({ one, k }) => {
    if (!k) return '$2x + 3 = 9$。左右の重さが等しいので、つり合っています。ここから、左の 3 g を無くします。';
    if (one) return `左だけから ${k} g 取りました。右のほうが重くなり、傾きます。左と右は、もう **等しくありません**。`;
    if (k < 3) return `両方から ${k} g ずつ取りました。$2x + 3 − ${k} = 9 − ${k}$。つり合ったままです。`;
    return '左の + 3 が消えて、$2x = 9 − 3$ になりました。右に現れた **− 3** は、両方から 3 g 取った印です。';
  },
});
