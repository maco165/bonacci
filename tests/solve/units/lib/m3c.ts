// 数 III・C の解き直しで使う道具。問いの文の式を、書いてあるとおりに計算する (サイトの計算は使わない)。
// 微分・積分・極限は、公式を使わずに数値で求める。公式で書いた答えと、別の道で比べるため
import type { Shown } from '../../asked';

/** 複素数 [実部, 虚部] */
export type Z = [number, number];
type Vars = Record<string, number>;
type Fn = (v: Vars) => Z;

export const times = ([a, b]: Z, [c, d]: Z): Z => [a * c - b * d, a * d + b * c];
const over = (p: Z, [c, d]: Z): Z => { const [re, im] = times(p, [c, -d]); const size = c * c + d * d; return [re / size, im / size]; };
const plus = ([a, b]: Z, [c, d]: Z): Z => [a + c, b + d];
const less = ([a, b]: Z, [c, d]: Z): Z => [a - c, b - d];
const only1 = (z: Z, what: string) => { if (Math.abs(z[1]) > 1e-9) throw new Error(`実数ではない: ${what}`); return z[0]; };
/** 累乗。指数が整数なら、かけ算をくり返す */
const power = (z: Z, w: Z): Z => {
  const k = only1(w, '指数');
  if (!Number.isInteger(k)) return [only1(z, '底') ** k, 0];
  let out: Z = [1, 0];
  for (let j = 0; j < Math.abs(k); j++) out = times(out, z);
  return k < 0 ? over([1, 0], out) : out;
};
const FUNCS: Record<string, (v: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan, log: Math.log };

/** 式を読んで、文字の値を渡すと計算する関数にする。log の底は e、i は虚数単位。書き方は src/lib/math.tsx と同じ */
export const read = (src: string): Fn => {
  let i = 0;
  const bad = () => new Error(`読めない式: ${src} の ${i + 1} 文字目`);
  const skip = () => { while (src[i] === ' ') i++; };
  const number = (): Fn => { const m = /^\d+(\.\d+)?/.exec(src.slice(i)); if (!m) throw bad(); i += m[0].length; const v = Number(m[0]); return () => [v, 0]; };
  const letter = (): Fn => {
    if (src[i] === '~') i++; // ベクトルは、成分ごとに計算する
    const c = src[i];
    if (!/[a-zA-Zπθ]/.test(c ?? '')) throw bad();
    i++;
    if (c === 'π') return () => [Math.PI, 0];
    if (c === 'i') return () => [0, 1];
    return (v) => { if (c in v) return [v[c], 0]; if (c === 'e') return [Math.E, 0]; throw new Error(`${c} の値が無い: ${src}`); };
  };
  const close = (c: string) => { skip(); if (src[i] !== c) throw bad(); i++; };
  /** { } か ( ) の中。{a|b} は分数 */
  const group = (end: string): Fn => {
    i++;
    const a = sum();
    if (end === '}' && src[i] === '|') { i++; const b = sum(); close(end); return (v) => over(a(v), b(v)); }
    close(end);
    return a;
  };
  /** ^ や √ の相手。{ } か、数か、1 文字 */
  const arg = (): Fn => {
    if (src[i] === '{') return group('}');
    if (src[i] === '−') { i++; const a = arg(); return (v) => less([0, 0], a(v)); }
    return /\d/.test(src[i] ?? '') ? number() : letter();
  };
  const starts = () => /[\da-zA-Zπθ({√~]/.test(src[i] ?? '');
  const factor = (): Fn => {
    const name = Object.keys(FUNCS).find((f) => src.startsWith(f, i));
    if (name) {
      i += name.length;
      skip();
      // sin 2x の相手は、空白までの 2x
      let a = factor();
      while (starts()) { const [p, q] = [a, factor()]; a = (v) => times(p(v), q(v)); }
      return (v) => [FUNCS[name](only1(a(v), name)), 0];
    }
    let a: Fn;
    if (src[i] === '(') a = group(')');
    else if (src[i] === '{') a = group('}');
    else if (src[i] === '√') { i++; const b = arg(); a = (v) => [Math.sqrt(only1(b(v), '√')), 0]; }
    else a = /\d/.test(src[i] ?? '') ? number() : letter();
    if (src[i] === '°') { i++; const b = a; a = (v) => times(b(v), [Math.PI / 180, 0]); }
    if (src[i] === '^') { i++; const [b, up] = [a, arg()]; a = (v) => power(b(v), up(v)); }
    return a;
  };
  const product = (): Fn => {
    skip();
    if (src[i] === '−') { i++; const a = product(); return (v) => less([0, 0], a(v)); }
    let a = factor();
    for (skip(); starts() || src[i] === '×'; skip()) {
      if (src[i] === '×') { i++; skip(); }
      const [p, q] = [a, factor()];
      a = (v) => times(p(v), q(v));
    }
    return a;
  };
  const sum = (): Fn => {
    let a = product();
    for (skip(); src[i] === '+' || src[i] === '−'; skip()) {
      const minus = src[i++] === '−';
      const [p, q] = [a, product()];
      a = minus ? (v) => less(p(v), q(v)) : (v) => plus(p(v), q(v));
    }
    return a;
  };
  const all = sum();
  skip();
  if (i < src.length) throw bad();
  return all;
};
/** 式の値 (実数) */
export const real = (src: string, vars: Vars = {}) => only1(read(src)(vars), src);
/** x の関数にする。y = … や f(x) = … のように左辺があれば、右辺を使う */
export const fnOf = (src: string, name = 'x') => { const f = read(src.split(' = ').at(-1)!); return (v: number) => only1(f({ [name]: v }), src); };

/** 文の中の式 ($…$) を、書いてある順に */
export const maths = (raw: string) => [...raw.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
/** 文の中の数。check.ts の numbers は「,」を先に消すので、「(3, −2)」の −2 を「3 − 2」の 2 と読む。ここでは負の数として読む */
export const numbers = (s: string) => [...s.matchAll(/(?<![\d)a-z] ?)−?\d+(?:\.\d+)?|\d+(?:\.\d+)?/g)].map((m) => Number(m[0].replace('−', '-')));
/** 「(3, −2)」の中の数 */
export const pair = (s: string) => { const m = /\(([^()]+)\)/.exec(s); if (!m) throw new Error(`組が無い: ${s}`); return m[1].split(', ').map((v) => real(v)); };

export const near = (a: number, b: number, gap = 1e-7) => Math.abs(a - b) < gap * Math.max(1, Math.abs(a), Math.abs(b));
/** 問いの文・図・読み上げが、同じことを言っているかを確かめる */
export const must = (ok: boolean, what: string) => { if (!ok) throw new Error(what); };
type Seg = { a: number[]; b: number[]; name?: string };
/** 図の線だけ。長さ 0 の線は、字を置くためのもの */
export const strokes = (g: Shown): Seg[] => (g.segs ?? []).filter(({ a, b }: Seg) => a.join() !== b.join());
/** 図の中に置いた字と、その場所 */
export const words = (g: Shown): { s: string; at: number[] }[] => (g.segs ?? []).filter(({ a, b }: Seg) => a.join() === b.join()).map(({ a, name }: Seg) => ({ s: name!, at: a }));
/** 軸の横に置いた目もりの数字が、全部、その数の所にあるか */
export const ticked = (g: Shown) => words(g).every(({ s, at: [x, y] }) => { const v = Number(s.replace('−', '-')); return (x === v && y < 0 && y > -1) || (y === v && x < 0 && x > -1); });
/** 合う選択肢の番号。ちょうど 1 つでなければ、問題のほうがおかしい */
export const only = (list: boolean[]) => { must(list.filter(Boolean).length === 1, `合う選択肢が ${list.filter(Boolean).length} つある`); return list.indexOf(true); };

/** 接線の傾き。まわりの 4 点から求める */
export const slope = (f: (x: number) => number, x: number, h = 1e-3) => (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h);
/** 2 つの関数が、どの点でも同じ値か。点は、特別な値にならない半端な数にする */
export const alike = (f: (x: number) => number, g: (x: number) => number, at = [0.31, 0.77, 1.43, 2.19]) => at.every((x) => near(f(x), g(x), 1e-6));
/** a から b までの、グラフと x 軸の間の面積 (符号付き)。端に近いほど細かく刻む (√x の端でも正確になる) */
export const area = (f: (x: number) => number, a: number, b: number) => {
  let total = 0;
  for (let k = -56; k <= 56; k++) {
    const t = k / 16;
    const u = (Math.PI / 2) * Math.sinh(t);
    total += ((Math.PI / 2) * Math.cosh(t) * f((a + b) / 2 + ((b - a) / 2) * Math.tanh(u))) / Math.cosh(u) ** 2;
  }
  return (total * (b - a)) / 32;
};
/** 符号の変わる x を、a から b の間で全部さがす */
export const crossings = (f: (x: number) => number, a: number, b: number, parts = 400) => {
  const out: number[] = [];
  for (let k = 0; k < parts; k++) {
    let [p, q] = [a + ((b - a) * k) / parts, a + ((b - a) * (k + 1)) / parts];
    if (Math.sign(f(p)) === Math.sign(f(q))) continue;
    for (let j = 0; j < 60; j++) { const m = (p + q) / 2; if (Math.sign(f(m)) === Math.sign(f(p))) p = m; else q = m; }
    out.push((p + q) / 2);
  }
  return out;
};
