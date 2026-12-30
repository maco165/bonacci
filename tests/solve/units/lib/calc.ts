// 数 II・B の解き直しで使う道具。問題文の式を、書いてあるとおりに計算する (サイトの計算は使わない)
// 式の書き方は src/lib/math.tsx と同じ: {a|b} 分数、^ 右上、√ 根号、log_2、sin、π、°。かけ算の記号は省ける
const FUNCS: Record<string, (v: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan };

/** 式の値。文字の値は vars で渡す。calc('3x^2 − 2x', { x: 2 }) は 8 */
export const calc = (src: string, vars: Record<string, number> = {}): number => {
  let i = 0;
  const bad = () => new Error(`読めない式: ${src} の ${i + 1} 文字目`);
  const space = () => { while (src[i] === ' ') i++; };
  const eat = (c: string) => { if (src[i] !== c) throw bad(); i++; };
  const number = () => { const m = /^\d+(\.\d+)?/.exec(src.slice(i)); if (!m) throw bad(); i += m[0].length; return Number(m[0]); };
  const letter = () => { const v = src[i] === 'π' ? Math.PI : vars[src[i]]; if (v === undefined) throw bad(); i++; return v; };
  /** { } か ( ) の中。{a|b} は分数 */
  const group = (close: string) => { i++; let v = sum(); if (close === '}' && src[i] === '|') { i++; v /= sum(); } eat(close); return v; };
  /** ^ _ √ の相手。{ } か、数か、1 文字 */
  const arg = () => { if (src[i] === '{') return group('}'); const minus = src[i] === '−'; if (minus) i++; const v = /\d/.test(src[i]) ? number() : letter(); return minus ? -v : v; };
  const starts = (at: number) => /[\da-zα-ωπ({√]/.test(src[at] ?? '');
  const power = (): number => {
    const fn = ['sin', 'cos', 'tan', 'log'].find((f) => src.startsWith(f, i));
    if (fn) {
      i += 3;
      const base = src[i] === '_' ? (i++, arg()) : 10;
      const up = src[i] === '^' ? (i++, arg()) : 1;
      space();
      let v = power();
      while (starts(i) && !/^(sin|cos|tan|log)/.test(src.slice(i))) v *= power(); // sin 2θ の 2θ
      return (fn === 'log' ? Math.log(v) / Math.log(base) : FUNCS[fn](v)) ** up;
    }
    let v = src[i] === '(' ? group(')') : src[i] === '{' ? group('}') : src[i] === '√' ? (i++, Math.sqrt(arg())) : /\d/.test(src[i]) ? number() : letter();
    if (src[i] === '°') { i++; v *= Math.PI / 180; }
    return src[i] === '^' ? (i++, v ** arg()) : v;
  };
  const product = (): number => {
    space();
    if (src[i] === '−') { i++; return -product(); }
    let v = power();
    for (space(); i < src.length; space()) {
      if (src[i] === '×') { i++; space(); v *= power(); }
      else if (src[i] === '÷') { i++; space(); v /= power(); }
      else if (starts(i)) v *= power();
      else break;
    }
    return v;
  };
  const sum = (): number => {
    let v = product();
    for (space(); src[i] === '+' || src[i] === '−'; space()) { const minus = src[i++] === '−'; v += minus ? -product() : product(); }
    return v;
  };
  const v = sum();
  if (i < src.length) throw bad();
  return v;
};
/** 文の中の式 ($…$) を、書いてある順に */
export const maths = (raw: string) => [...raw.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
/** x の関数にする。'y = 2x + 3' のように左辺があれば、右辺を使う */
export const rule = (s: string, name = 'x') => { const right = s.split(' = ').at(-1)!; return (v: number) => calc(right, { [name]: v }); };
export const near = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** 2 つの関数が、どの点でも同じ値か。点は、式の分母が 0 にならない半端な数にする */
export const alike = (f: (x: number) => number, g: (x: number) => number, at = [-2.37, -0.71, 0.43, 1.19, 2.83]) => at.every((x) => near(f(x), g(x)));
/** 合う選択肢の番号。ちょうど 1 つでなければ、問題のほうがおかしい */
export const only = (list: boolean[]) => { const n = list.filter(Boolean).length; if (n !== 1) throw new Error(`合う選択肢が ${n} つある`); return list.indexOf(true); };
/** 問題文と図が、同じ数や形を指しているかを確かめる */
export const must = (ok: boolean, what: string) => { if (!ok) throw new Error(what); };
/** x の 2 次式 ax^2 + bx + c の [a, b, c]。値が 3 つあれば決まる */
export const quadratic = (f: (x: number) => number): [number, number, number] => { const [a, b] = [(f(1) + f(-1)) / 2 - f(0), (f(1) - f(-1)) / 2]; must([2, 3, -4].every((x) => near(f(x), a * x * x + b * x + f(0))), '2 次式ではない'); return [a, b, f(0)]; };
/** 4 次までの整式の導関数。前後 2 つずつの値から決まり、丸めのほかに誤差は出ない */
export const slope = (f: (x: number) => number) => (x: number) => (f(x - 2) - 8 * f(x - 1) + 8 * f(x + 1) - f(x + 2)) / 12;
