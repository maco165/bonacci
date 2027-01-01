// 図の土台。幅 340 の紙に描き、置いた所の幅に合わせて広がる
import type { ComponentChildren } from 'preact';
import { lofty, mixed, parse, spoken, wraps, type Node } from './math';

export const C = { blue: 'var(--c1)', red: 'var(--c2)', green: 'var(--c3)', gold: 'var(--c4)', purple: 'var(--c5)', ink: 'var(--ink)', soft: 'var(--soft)', line: 'var(--line)', bone: 'var(--bone)', face: 'var(--face)', on: 'var(--on)' };
export type Color = keyof typeof C;
/** 項目が並ぶとき (円グラフなど) の色。この順で使う。隣どうしの見分けやすさは検証ずみ */
export const TURNS: Color[] = ['blue', 'red', 'green', 'gold', 'purple'];

/** 図 1 枚。label は、目で見なくても中身が伝わる説明 */
export const Svg = ({ w = 340, h, label, children }: { w?: number; h: number; label: string; children: ComponentChildren }) => (
  <svg class="draw" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={spoken(label)} style={`max-width:${Math.round(w * 1.35)}px`}>{children}</svg>
);

/** 字 1 つの、およその幅 (字の大きさに対する割合) */
const broad = (ch: string) => (/[ ,.|/()fijlt]/.test(ch) ? 0.28 : /[A-Zmw]/.test(ch) ? 0.7 : /[×÷−±√+=≡<>]/.test(ch) ? 0.56 : /[!-~α-ω]/.test(ch) ? 0.5 : 1);
/** 式の無い字の、およその幅 */
export const wide = (s: string, size = 14) => [...s].reduce((sum, ch) => sum + broad(ch) * size, 0);

type Props = { x: number; y: number; s: string | number; at?: 'start' | 'middle' | 'end'; c?: Color; size?: number; bold?: boolean; halo?: boolean };
/** 図の中の字。文と同じように $…$ で式を書ける (分数は 1/2 の形になる) */
export function Tx({ x, y, s, at = 'middle', c = 'ink', size = 14, bold, halo }: Props) {
  const out: { text: string; cls?: string; dy?: number; size?: number }[] = [];
  const over: { from: number; to: number; head: boolean; high: number }[] = [];
  let shift = 0; // いまの字の高さのずれ
  let wide = 0; // ここまでのおよその幅。ベクトルの矢印の位置に使う
  const put = (text: string, cls?: string, dy = 0, small = false) => {
    out.push({ text, cls, dy: dy - shift || undefined, size: small ? size * 0.7 : undefined });
    shift = dy;
    for (const ch of text) wide += broad(ch) * size * (small ? 0.7 : 1);
  };
  const walk = (nodes: Node[], dy = 0, small = false) => {
    const hold = (a: Node[], on: boolean, open = '(', close = ')') => { if (on) put(open, 'mt', dy, small); walk(a, dy, small); if (on) put(close, 'mt', dy, small); };
    for (const [i, n] of nodes.entries()) {
      if (n.t === 'text' || n.t === 'fn' || n.t === 'var') put(n.s, n.t === 'var' ? 'mt mi' : 'mt', dy, small);
      else if (n.t === 'script') {
        if (n.down) walk(n.down, dy + size * 0.24, true);
        if (n.up) walk(n.up, dy - size * 0.38, true);
      } else if (n.t === 'frac') { if (mixed(nodes, i)) put('と', undefined, dy, small); hold(n.a, wraps(n.a)); put('/', 'mt', dy, small); hold(n.b, wraps(n.b)); }
      else if (n.t === 'matrix') throw new Error('図の字に行列は書けない');
      else {
        if (n.t === 'root') put('√', 'mt', dy, small);
        const from = wide;
        if (n.t === 'paren') hold(n.a, true, n.open, n.close);
        else hold(n.a, n.t === 'root' && wraps(n.a, true));
        if (n.t === 'vec' || n.t === 'bar') over.push({ from, to: wide, head: n.t === 'vec', high: lofty(n.a) ? 1 : 0.82 });
      }
    }
  };
  String(s).split('$').forEach((part, i) => { if (part) i % 2 ? walk(parse(part)) : put(part); });
  const left = at === 'start' ? x : at === 'middle' ? x - wide / 2 : x - wide;
  const line = (cls: string) => <text class={cls} x={x} y={y} text-anchor={at} font-size={size} font-weight={bold ? 900 : undefined} fill={C[c]}>{out.map((t, i) => <tspan key={i} class={t.cls} dy={t.dy} font-size={t.size}>{t.text}</tspan>)}</text>;
  return (
    <>
      {/* ふちどりは下の層に分ける。同じ層だと、次の字のふちどりが前の字を削る (f が j に見える) */}
      {halo && line('tx halo')}
      {line('tx')}
      {over.map(({ from, to, head, high }) => <path key={from} d={`M${left + from} ${y - size * high}H${left + to + 1}${head ? 'l-3-2.400m3 2.400l-3 2.400' : ''}`} fill="none" stroke={C[c]} stroke-width="1.300" />)}
    </>
  );
}

/** 長い小数を、道の字に使える長さにする */
export const r1 = (n: number) => Math.round(n * 10) / 10;
/** 計算の誤差を落とす (0.1 + 0.2 → 0.3) */
export const tidy = (n: number) => +n.toFixed(6);
/** a から b まで、step ごとの値 */
export const range = (a: number, b: number, step = 1) => Array.from({ length: Math.floor((b - a) / step + 1e-6) + 1 }, (_, i) => tidy(a + i * step));
/** 日本語の文に入れる数。負の数は − で書き、4 けたごとの区切りは付けない */
export const num = (n: number) => String(tidy(n)).replace('-', '−');
