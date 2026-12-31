// 大学の線形代数と微分積分の解き直しで使う道具。単元で習う公式は使わず、点を実際に動かすか、数値で探す
import type { Shown } from '../../asked';
import { real, slope } from './m3c';

export type Grid = number[][];
/** 文の中の行列「[2 1; 0 1]」を、出てきた順に、行の並びにする。成分は数か式で、文字の値は vars で渡す (k や λ) */
export const grids = (raw: string, vars: Record<string, number> = {}): Grid[] => {
  const plain = (s: string) => s.replaceAll('λ', 'L');
  const known = Object.fromEntries(Object.entries(vars).map(([k, v]) => [plain(k), v]));
  return [...raw.matchAll(/\[([^[\]]+)\]/g)].map((m) => m[1].split(';').filter((row) => row.trim()).map((row) => row.match(/(?:\{(?:[^{}]|\{[^{}]*\})*\}|[^\s{}])+/g)!.map((v) => real(plain(v), known))));
};
/** 文の中の点「(3, −1)」「(1, 0, 1)」を、出てきた順に */
export const points = (s: string) => [...s.matchAll(/\((−?[\d.]+(?:, −?[\d.]+)+)\)/g)].map((m) => m[1].split(', ').map((v) => Number(v.replace('−', '-'))));
/** 行列の積。行と列を、順に掛けて足す */
export const product = (a: Grid, b: Grid): Grid => a.map((row) => b[0].map((_, k) => row.reduce((s, v, j) => s + v * b[j][k], 0)));
/** 行列で動かした点 */
export const moved = (m: Grid, v: number[]) => product(m, v.map((c) => [c])).flat();
/** 角を順に回った多角形の面積。左まわりなら正、右まわり (裏返し) なら負 */
export const polygon = (corners: number[][]) => corners.reduce((s, [x, y], i) => { const [u, v] = corners[(i + 1) % corners.length]; return s + (x * v - u * y) / 2; }, 0);
/** 図に描いた矢印の、色と、始まりと先。説明の文と照らすときに使う */
export const arrows = (fig: Shown): { c: string; a: number[]; b: number[] }[] => (fig.segs ?? []).filter((s: { arrow?: boolean }) => s.arrow).map(({ c = 'blue', a, b }: { c?: string; a: number[]; b: number[] }) => ({ c, a, b }));

/** 2 つの文字の式。'f = x^2 + 3xy' のように左辺があれば、右辺を使う */
export const surface = (src: string) => { const right = src.split(' = ').at(-1)!; return (x: number, y: number) => real(right, { x, y }); };
/** 点 (x, y) での、x の向きと y の向きの傾き。少しずらした値の差から出す */
export const slopes = (f: (x: number, y: number) => number, x: number, y: number) => [slope((u) => f(u, y), x), slope((v) => f(x, v), y)];
/** f がいちばん小さくなる x。a から b を細かく見て、いちばん小さい所をはさんでいく。端のこともある。ずれは 1e-7 くらい */
export const lowest = (f: (x: number) => number, a: number, b: number, parts = 2000) => {
  const at = (k: number) => a + ((b - a) * k) / parts;
  let k = 0;
  for (let j = 1; j <= parts; j++) if (f(at(j)) < f(at(k))) k = j;
  let [p, q] = [at(Math.max(0, k - 1)), at(Math.min(parts, k + 1))];
  for (let j = 0; j < 80; j++) { const [u, v] = [p + (q - p) / 3, q - (q - p) / 3]; if (f(u) <= f(v)) q = v; else p = u; }
  return (p + q) / 2;
};
/** 変わる速さが rate(t, y) のとき、始めの値 y から、とても短い時間ずつ進めた、時刻 to の値 */
export const walk = (rate: (t: number, y: number) => number, y: number, to: number, n = 2000) => {
  const h = to / n;
  for (let k = 0; k < n; k++) {
    const t = k * h;
    const a = rate(t, y);
    const b = rate(t + h / 2, y + (h / 2) * a);
    const c = rate(t + h / 2, y + (h / 2) * b);
    y += (h / 6) * (a + 2 * b + 2 * c + rate(t + h, y + h * c));
  }
  return y;
};
