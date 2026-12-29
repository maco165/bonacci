import { play } from '../lib/play';
import { C, num, r1, range, Svg, tidy } from '../lib/svg';

/** 葉か池の形。真ん中が (x, y)、横の長さの半分が a、たての長さの半分が b */
export type Blob = { kind: 'leaf' | 'pond'; x: number; y: number; a: number; b: number };
/** 真ん中の横線から、ふちまでの高さ */
const high = ({ kind, x, a, b }: Blob, at: number) => { const u = 1 - ((at - x) / a) ** 2; return u <= 0 ? 0 : b * (kind === 'leaf' ? u : Math.sqrt(u)); };
type Run = { i: number; any: [number, number]; full: [number, number] };
/** 1 辺 s のますの列ごとに、形が入るます (any) と、全部入るます (full) の、下からの番号の範囲。範囲は [始め, 終わりの次] */
export const runs = (blob: Blob, s: number, cols: number): Run[] =>
  range(0, cols - 1).map((i) => {
    const [p, q] = [i * s, (i + 1) * s];
    const most = high(blob, Math.min(Math.max(blob.x, p), q));
    const least = Math.min(high(blob, p), high(blob, q));
    const [e, y] = [1e-9, blob.y];
    const any: [number, number] = most > 0 ? [Math.floor((y - most) / s + e), Math.ceil((y + most) / s - e)] : [0, 0];
    const [from, to] = [Math.ceil((y - least) / s - e), Math.floor((y + least) / s + e)];
    return { i, any, full: least > 0 && to > from ? [from, to] : [any[1], any[1]] };
  });
/** 全部入るますの数と、一部だけ入るますの数 */
export const count = (all: Run[]) => {
  const full = all.reduce((n, { full: [p, q] }) => n + q - p, 0);
  return { full, part: all.reduce((n, { any: [p, q] }) => n + q - p, 0) - full };
};
/** 方眼にのせた形。青は全部入るます、赤は一部だけ入るます */
export function OnGrid({ blob, s = 1, w, h, high: tall = 200, label }: { blob: Blob; s?: number; w: number; h: number; high?: number; label: string }) {
  const k = Math.min(320 / w, tall / h);
  const [X, Y] = [(v: number) => r1((340 - w * k) / 2 + v * k), (v: number) => r1(4 + (h - v) * k)];
  const { kind, x, y, a, b } = blob;
  const cell = (i: number, [p, q]: [number, number], c: 'blue' | 'red') => q > p && <rect x={X(i * s)} y={Y(q * s)} width={r1(s * k)} height={r1((q - p) * s * k)} fill={C[c]} fill-opacity=".3" />;
  const edge = kind === 'leaf' ? `M${X(x - a)} ${Y(y)}Q${X(x)} ${Y(y + b * 2)} ${X(x + a)} ${Y(y)}Q${X(x)} ${Y(y - b * 2)} ${X(x - a)} ${Y(y)}z` : `M${X(x - a)} ${Y(y)}a${r1(a * k)} ${r1(b * k)} 0 1 1 ${r1(a * 2 * k)} 0a${r1(a * k)} ${r1(b * k)} 0 1 1 ${r1(-a * 2 * k)} 0z`;
  return (
    <Svg h={r1(h * k + 8)} label={label}>
      {runs(blob, s, Math.round(w / s)).map(({ i, any, full }) => <g key={i}>{cell(i, full, 'blue')}{cell(i, [any[0], full[0]], 'red')}{cell(i, [full[1], any[1]], 'red')}</g>)}
      <path d={[...range(0, w, s).map((v) => `M${X(v)} ${Y(0)}V${Y(h)}`), ...range(0, h, s).map((v) => `M${X(0)} ${Y(v)}H${X(w)}`)].join('')} stroke={C.soft} stroke-width={s * k < 14 ? 0.4 : 0.9} fill="none" />
      <path d={edge} fill="none" stroke={C.green} stroke-width="3" stroke-linejoin="round" />
      {kind === 'leaf' && <path d={`M${X(x - a)} ${Y(y)}H${X(x + a)}`} stroke={C.green} stroke-width="1.5" />}
    </Svg>
  );
}

/** 読み物と動く図で使う葉。横 10 cm、たて 6 cm の方眼にのせる */
export const LEAF: Blob = { kind: 'leaf', x: 4.6, y: 2.6, a: 3.4, b: 2.3 };
/** 1 ますの 1 辺 (cm) ごとの、全部入るますの面積と、一部だけ入るますの面積 */
export const areas = (s: number) => { const { full, part } = count(runs(LEAF, s, 10 / s)); return { full, part, low: tidy(full * s * s), gap: tidy(part * s * s) }; };
const SIZES = [2, 1, 0.5, 0.25];

export default play({
  sliders: [{ key: 'k', name: '1 ますの 1 辺', min: 0, max: 3, start: 1, fmt: (v) => ['2 cm', '1 cm', '5 mm', '2.5 mm'][v] }],
  draw: ({ k }) => <OnGrid blob={LEAF} s={SIZES[k]} w={10} h={6} label={`1 辺 ${SIZES[k]} cm の方眼にのせた葉。全部入るますは ${areas(SIZES[k]).full} 個、一部だけ入るますは ${areas(SIZES[k]).part} 個`} />,
  say: ({ k }) => {
    const { low, gap } = areas(SIZES[k]);
    const about = (v: number) => `${Number.isInteger(v) ? '' : '約'} ${num(+v.toFixed(1))} cm²`;
    return `青いますは${about(low)}、赤いますは${about(gap)} です。葉の面積は${about(low)} と${about(low + gap)} の間にあります。`;
  },
});
