// 答え合わせのしかたと、書き方のまちがいさがし
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { judge, readNumber } from '../src/lib/drill';
import { broken, wrong } from './marks';

describe('答え合わせ', () => {
  const num = (ans: number[]) => ({ t: 'num', ask: '', why: '', ans }) as const;
  const frac = (a: number, b: number) => ({ t: 'frac', ask: '', why: '', ans: [a, b] as [number, number] }) as const;
  it('打った字の読み取り', () => {
    expect(['12', ' １２ ', '1,200', '-3', '−3', '－３', 'ー3', '0.5', '.5', '+4'].map(readNumber)).toEqual([12, 12, 1200, -3, -3, -3, -3, 0.5, 0.5, 4]);
    expect(['', '-', '1/2', '3x', '1.2.3', '十', '12cm'].map(readNumber)).toEqual([null, null, null, null, null, null, null]);
  });
  it('数の答え', () => {
    expect(judge(num([0.3]), ['0.3'])).toBe(true);
    expect(judge(num([0.1 + 0.2]), ['0.3'])).toBe(true);
    expect(judge(num([3]), ['4'])).toBe(false);
    expect(judge(num([3]), [''])).toBe('数字で入れてください。');
    expect(judge(num([3, 4]), ['3', ''])).toBe('欄を全部うめてください。');
    expect([judge(num([3, 4]), ['3', '4']), judge(num([3, 4]), ['4', '3'])]).toEqual([true, false]);
  });
  it('分数の答え', () => {
    expect(judge(frac(3, 4), ['3', '4'])).toBe(true);
    expect(judge(frac(3, 4), ['6', '8'])).toMatch('約分');
    expect(judge(frac(-3, 4), ['3', '-4'])).toBe(true);
    expect(judge(frac(3, 4), ['4', '3'])).toBe(false);
    expect(judge(frac(3, 4), ['3', '0'])).toMatch('0');
  });
});

it('テンプレート文字列の中の {1|2} (JavaScript の計算になり、分数にならない)', () => {
  const bad = readdirSync('src', { recursive: true, encoding: 'utf-8' }).filter((f) => /\.tsx?$/.test(f)).flatMap((f) => {
    const code = readFileSync(`src/${f}`, 'utf-8');
    return [...code.matchAll(/`(?:[^`\\]|\\.)*`/g)].filter((m) => /\$\{[^{}'"]*\d\s*\|\s*[\d(]/.test(m[0])).map((m) => `${f}: ${m[0].slice(0, 80)}`);
  });
  expect(bad).toEqual([]);
});
it('印の書きまちがいを、見つけられる', () => {
  expect(['$x$ は **$y$** で、[[area|面積]]と [[r:slope|傾き]]', '1 と 2'].flatMap(broken)).toEqual([]);
  for (const bad of ['$x は', '**x は', '[[area', 'x[^none]', '{1|2}', 'x^2', '3 — 4', 'すごい！']) expect(broken(bad), bad).not.toEqual([]);
});
it('式の計算のまちがいを、見つけられる', () => {
  const good = ['$8 × 4 ÷ 2 = 16$', '$20 − 3 × 4 = 8$', '${1|2} + {1|3} = {5|6}$', '$1{1|2} = {3|2} = 1.5$', '$2√3 × √3 = 6$', '$(−3)^2 = 9$ と $−3^2 = −9$', '$2(3 + 4) = 14$', '$0.1 + 0.2 = 0.3$', '$2^{10} = 1024$', '$x + 1 = 5$', '$5 − 2^2 = 1$', '$2 × 3^2 = 18$', '${3 + 5|2} = 4$', '$(−2)^3 × (−1) = 8$', '$√{9 + 16} = 5$', '$2^{−1} = 0.5$'];
  expect(good.flatMap(wrong)).toEqual([]);
  for (const bad of ['$8 × 4 ÷ 2 = 15$', '${1|2} + {1|3} = {2|5}$', '$20 − 3 × 4 = 68$', '$(−3)^2 = −9$', '$−3^2 = 9$', '$2√3 = √6$', '$1{1|2} = 0.5$', '$1 = 2 = 1$', '$2^{−1} = −2$']) expect(wrong(bad), bad).toHaveLength(1);
  // 文字のある式と、まちがいの例は見ない
  expect(wrong('$x^2 = 3$')).toEqual([]);
  expect(wrong('$2 + 3 = 6$ とするのは、まちがいです。')).toEqual([]);
});
