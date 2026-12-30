// 中学 1 年の解き直しで使う道具。式を読んで計算することと、選択肢を 1 つに決めること。
// サイトの式の読み取り (src/lib/math.tsx) は使わずに、別に書く

/** 文の中の式 ($…$) を、書いてある順に取り出す */
export const maths = (raw: string) => [...raw.matchAll(/\$([^$]*)\$/g)].map((m) => m[1]);

/** 式の値。{a|b} は分数、^ は右上、× は省ける。−4^2 は −(4^2) と読む。at は文字に入れる数 */
export function calc(s: string, at: Record<string, number> = {}): number {
  let i = 0;
  const fail = (): never => { throw new Error(`式が読めない: ${s} の ${i} 文字目`); };
  const skip = () => { while (s[i] === ' ') i++; };
  const eat = (c: string) => { skip(); if (s[i] !== c) return false; i++; return true; };
  const need = (c: string) => { if (!eat(c)) fail(); };
  const sum = (): number => {
    let v = product();
    for (;;) {
      if (eat('+')) v += product();
      else if (eat('−')) v -= product();
      else return v;
    }
  };
  const product = (): number => {
    let v = signed();
    for (;;) {
      if (eat('×')) v *= signed();
      else if (eat('÷')) v /= signed();
      else return v;
    }
  };
  const signed = (): number => (eat('−') ? -signed() : joined());
  /** 記号なしで並んだものは、かけ算 */
  const joined = (): number => {
    let v = power();
    for (skip(); i < s.length && /[\d({a-z]/.test(s[i]); skip()) v *= power();
    return v;
  };
  const power = (): number => {
    const base = atom();
    if (!eat('^')) return base;
    if (eat('{')) { const e = sum(); need('}'); return base ** e; }
    const up = /^\d+/.exec(s.slice(i))?.[0] ?? fail();
    i += up.length;
    return base ** Number(up);
  };
  const atom = (): number => {
    if (eat('(')) { const v = sum(); need(')'); return v; }
    if (eat('{')) { const a = sum(); need('|'); const b = sum(); need('}'); return a / b; }
    const word = /^(\d+(\.\d+)?|[a-z])/.exec(s.slice(i))?.[0] ?? fail();
    i += word.length;
    if (/\d/.test(word)) return Number(word);
    return at[word] ?? fail();
  };
  const v = sum();
  skip();
  return i === s.length ? v : fail();
}

/** 等式や不等式を、左・記号・右に分ける */
export const sides = (s: string): [string, string, string] => {
  const m = /^(.+?)([=<>≤≥])(.+)$/.exec(s);
  if (!m) throw new Error(`等号も不等号も無い: ${s}`);
  return [m[1].trim(), m[2], m[3].trim()];
};

/** 条件に合うものの番号。ちょうど 1 つでなければ、問題のほうがおかしい */
export const theOne = <T>(list: readonly T[], ok: (v: T, i: number) => boolean): number => {
  const hits = list.flatMap((v, i) => (ok(v, i) ? [i] : []));
  if (hits.length !== 1) throw new Error(`合う選択肢が ${hits.length} 個ある: ${JSON.stringify(list)}`);
  return hits[0];
};

/** 解ける問題になっているか。なっていなければ止める */
export function must(ok: unknown, why: string): asserts ok {
  if (!ok) throw new Error(`問題がおかしい: ${why}`);
}
export const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
export const total = (list: number[]) => list.reduce((a, b) => a + b, 0);
