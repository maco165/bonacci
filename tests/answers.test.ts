// 答え合わせのしかたと、書き方のまちがいさがし
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { answer, cells, col, expr, judge, mat, num as asked, plot, rat, readNumber, surd, written } from '../src/lib/drill';
import { plain } from '../src/lib/math';
import { broken, chained, wrong } from './marks';

describe('答え合わせ', () => {
  const num = (ans: number[]) => ({ t: 'num', ask: '', why: '', ans }) as const;
  const frac = (a: number, b: number) => ({ t: 'frac', ask: '', why: '', ans: [a, b] as [number, number] }) as const;
  it('打った字の読み取り', () => {
    expect(['12', ' １２ ', '1,200', '-3', '−3', '－３', 'ー3', '0.5', '.5', '+4'].map(readNumber)).toEqual([12, 12, 1200, -3, -3, -3, -3, 0.5, 0.5, 4]);
    expect(['', '-', '.', '1/2', '3x', '1.2.3', '十', '12cm'].map(readNumber)).toEqual(Array(8).fill(null));
    // ちがう数として読むと、まちがいにされてしまう
    expect(['0,5', '1,5', '12,34', '3²', '2、5'].map(readNumber)).toEqual(Array(5).fill(null));
    expect(['1,234,567.5', '１２，０００', '－０．５'].map(readNumber)).toEqual([1234567.5, 12000, -0.5]);
  });
  it('数の答え', () => {
    expect(judge(num([0.3]), ['0.3'])).toBe(true);
    expect(judge(num([0.1 + 0.2]), ['0.3'])).toBe(true);
    expect(judge(num([3]), ['4'])).toBe(false);
    expect(judge(num([3]), [''])).toBe('数字で入れてください。');
    expect(judge(num([3, 4]), ['3', ''])).toBe('欄を全部うめてください。');
    expect([judge(num([3, 4]), ['3', '4']), judge(num([3, 4]), ['4', '3'])]).toEqual([true, false]);
  });
  it('答えを、文に出す形', () => {
    const say = (ans: number[], parts?: [string, string?][], unit?: string) => plain(answer(asked('', ans, '', { parts, unit })));
    const line: [string, string?][] = [['$y =$', '$x +$'], ['']];
    expect([say([3, 2], line), say([-1, -4], line), say([1, 5], line)]).toEqual(['y = 3x + 2', 'y = −x − 4', 'y = x + 5']);
    expect(say([3, -5], [['$x =$'], ['$y =$']])).toBe('x = 3, y = −5');
    expect(say([12], [['', 'π cm²']])).toBe('12π cm²');
    expect([say([1, 3], [['', '$ : $'], ['']]), say([1, 5], [['', '$ < x < $'], ['']]), say([-1, 2], [['', '$x^2 +$'], ['']]), say([1], [['', '$√3$']])]).toEqual(['1 : 3', '1 < x < 5', '−x² + 2', '√3']);
    expect([say([4], [['', '$√3$']]), say([1, -1], [['x 座標'], ['y 座標', '$√3$']])]).toEqual(['4√3', 'x 座標 1、y 座標 −√3']);
    expect(say([7, -3], [['極大値'], ['極小値']])).toBe('極大値 7、極小値 −3');
    expect([say([8], undefined, 'cm'), say([85], undefined, '%')]).toEqual(['8 cm', '85%']);
    expect(say([1, 25], [['揺れは', '%'], ['平均は', '%']])).toBe('揺れは 1%、平均は 25%');
    expect([say([6, 2], [['', 'cm'], ['', 'mm']]), say([8, 35], [['午前', '時'], ['', '分']]), say([5, 2], [['答え'], ['あまり']])]).toEqual(['6 cm 2 mm', '午前 8 時 35 分', '答え 5、あまり 2']);
  });
  it('行列の答え', () => {
    const q = cells('', [[2, -1, 0], [0, 1, 4]], '');
    expect([q.ans, q.grid, answer(q)]).toEqual([[2, -1, 0, 0, 1, 4], [2, 3], '$[2 −1 0; 0 1 4]$']);
    expect([judge(q, ['2', '−1', '0', '0', '1', '4']), judge(q, ['2', '0', '0', '−1', '1', '4']), judge(q, ['2', '', '0', '0', '1', '4'])]).toEqual([true, false, '欄を全部うめてください。']);
    expect(written(q, [1, 2, 3, 4, 5, 6])).toBe('$[1 2 3; 4 5 6]$');
    expect(answer(cells('', [[3], [-1]], ''))).toBe('$[3; −1]$'); // 縦に並べたベクトル
    expect(answer(cells('', [[1, 0, -4]], ''))).toBe('$[1 0 −4;]$'); // 1 行だけの行列
    expect([mat([[1, -2], ['a + b', 'x']]), col('x', -1)]).toEqual(['[1 −2; {a + b} x]', '[x; −1]']);
  });
  it('点を打つ問題の答え', () => {
    const at = (need: number, on: (x: number, y: number) => boolean) => plain(answer(plot('', { x: [-5, 5], y: [-0.5, 5], need, on, show: [] }, '')));
    expect(at(1, (x, y) => x === -3 && y === 2)).toBe('(−3, 2)');
    expect(at(2, (x, y) => x + y === 1 && x >= 0)).toBe('(0, 1)、(1, 0)');
    expect(at(2, (x, y) => y === x)).toBe('赤い線のとおり'); // 点はほかにもある
  });
  it('式の書き出し', () => {
    expect([expr([3, -2, 1]), expr([1, 0]), expr([-1, 0, 4]), expr([0, 0]), expr([2, -1], 't')]).toEqual(['3x^2 − 2x + 1', 'x', '−x^2 + 4', '0', '2t − 1']);
    expect([rat(2, -4), rat(6, 3), rat(-9, 6)]).toEqual(['−{1|2}', '2', '−{3|2}']);
    expect([surd(12), surd(9), surd(8, 3), surd(7), surd(18, -1)]).toEqual(['2√3', '3', '6√2', '√7', '−3√2']);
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
  // ${'…'} の中の {1|2} は、ただの文字列なので正しい
  const wrong = (code: string) => [...code.matchAll(/`(?:[^`\\]|\\.)*`/g)].map((m) => m[0].replace(/\$\{'[^']*'\}/g, '')).filter((s) => /\$\{[^{}'"]*\d\s*\|\s*[\d(]/.test(s));
  expect(wrong('`$${1|2}$`')).toHaveLength(1);
  expect(wrong("`${'${1|2}bc$'}`")).toEqual([]);
  const bad = readdirSync('src', { recursive: true, encoding: 'utf-8' }).filter((f) => /\.tsx?$/.test(f)).flatMap((f) => wrong(readFileSync(`src/${f}`, 'utf-8')).map((s) => `${f}: ${s.slice(0, 80)}`));
  expect(bad).toEqual([]);
});
it('印の書きまちがいを、見つけられる', () => {
  expect(['$x$ は **$y$** で、[[area|面積]]と [[r:slope|傾き]]', '1 と 2'].flatMap(broken)).toEqual([]);
  for (const bad of ['$x は', '**x は', '[[area', 'x[^none]', '{1|2}', 'x^2', '3 — 4', 'すごい！', '割り算']) expect(broken(bad), bad).not.toEqual([]);
});
it('式の計算のまちがいを、見つけられる', () => {
  const good = ['$8 × 4 ÷ 2 = 16$', '$20 − 3 × 4 = 8$', '${1|2} + {1|3} = {5|6}$', '$1{1|2} = {3|2} = 1.5$', '$2√3 × √3 = 6$', '$(−3)^2 = 9$ と $−3^2 = −9$', '$2(3 + 4) = 14$', '$0.1 + 0.2 = 0.3$', '$2^{10} = 1024$', '$x + 1 = 5$', '$5 − 2^2 = 1$', '$2 × 3^2 = 18$', '${3 + 5|2} = 4$', '$(−2)^3 × (−1) = 8$', '$√{9 + 16} = 5$', '$2^{−1} = 0.5$'];
  expect(good.flatMap(wrong)).toEqual([]);
  for (const bad of ['$8 × 4 ÷ 2 = 15$', '${1|2} + {1|3} = {2|5}$', '$20 − 3 × 4 = 68$', '$(−3)^2 = −9$', '$−3^2 = 9$', '$2√3 = √6$', '$1{1|2} = 0.5$', '$1 = 2 = 1$', '$2^{−1} = −2$']) expect(wrong(bad), bad).toHaveLength(1);
  // 文字のある式と、まちがいの例は見ない
  expect(wrong('$x^2 = 3$')).toEqual([]);
  expect(wrong('$2 + 3 = 6$ とするのは、まちがいです。$2 + 3 = 7$ ではありません。')).toEqual([]);
  for (const bad of ['$3 × 4 = 13$ なので、ちがいは 1 です。', '半分ではなく、全部です。$3 × 4 = 13$', '$3 × 4 = 13$ です。$3 × 4 = 11$ は、まちがいです。']) expect(wrong(bad), bad).toHaveLength(1);
});
it('行列の式の計算のまちがいを、見つけられる', () => {
  const good = ['$[2 1; 0 1][1; 2] = [{2 × 1 + 1 × 2}; {0 × 1 + 1 × 2}] = [4; 2]$', '$[2 1; 0 1][0 −1; 1 0] = [1 −2; 1 0]$', '$2[3; 1] − [1; 0] = [5; 2]$', '$−[1; 2] + 3[1; 1] = [2; 1]$', '${1|2}[1; 1] + {1|2}[1; −1] = [1; 0]$',
    '$[2 1; 0 1]^2 = [4 3; 0 1]$', '$[2 1; 1 1]^{−1} = [1 −1; −1 2]$', '${1|5}[2 −1; −1 3][3; 1] = [1; 0]$', '$det [3 1; 1 2] = 3 × 2 − 1 × 1 = 5$', '$2([1; 2] + [3; 0]) = [8; 4]$', '$[1 2;][3; 4] = 11$', '$[1 0 2; 0 1 3][x; y] = [5; 6]$'];
  expect(good.flatMap(wrong)).toEqual([]);
  const bad = ['$[2 1; 0 1][1; 2] = [5; 2]$', '$[2 1; 0 1][0 −1; 1 0] = [0 −1; 2 1]$', '$2[3; 1] − [1; 0] = [5; 1]$', '$−[1; 2] = [1; 2]$', '$[2 1; 0 1]^2 = [4 1; 0 1]$', '$[2 1; 1 1]^{−1} = [1 1; 1 2]$', '$det [3 1; 1 2] = 7$', '$[1; 2] = [1 2;]$', '$[1; 2][3; 4] = 11$', '$= [4; 2]$'];
  for (const s of bad) expect(wrong(s), s).toHaveLength(1);
  // 「= …」で始まる行は、前の行の続きにして確かめる
  expect(chained(['$[2 1; 0 1][1; 2] = [{2 + 2}; 2]$', '$= [4; 2]$', '$a = 1$', '図', '$= 3$'])).toEqual(['$[2 1; 0 1][1; 2] = [{2 + 2}; 2]$', '$[2 1; 0 1][1; 2] = [{2 + 2}; 2] = [4; 2]$', '$a = 1$', '図', '$= 3$']);
  expect(chained(['$3 × 4$', '$= 13$']).flatMap(wrong)).toHaveLength(1);
});
it('合同式のまちがいを、見つけられる', () => {
  const good = ['$100 ≡ 2 (mod 7)$', '$100 × 100 ≡ 2 × 2 = 4 (mod 7)$', '$3^{100} = (3^6)^{16} × 3^4 ≡ 1^{16} × 3^4 = 81 ≡ 4 (mod 7)$', '$−16 ≡ 9 (mod 5)$', '$−7 ≡ 15 (mod 11)$', '$−3^2 ≡ 5 (mod 7)$', '$2^{340} ≡ 1 (mod 341)$', '$12(3 + 4) ≡ 0 (mod 7)$',
    '$a^{p − 1} ≡ 1 (mod p)$', '$3x ≡ 5 (mod 7)$', '$100 ≡ a ≡ 2 (mod 7)$', '$△ABC ≡ △CDA$', '$2 × 3 ≡ 2 × 0 (mod 6)$ ですが、両側を 2 で割った $3 ≡ 0 (mod 6)$ は成り立ちません。'];
  expect(good.flatMap(wrong)).toEqual([]);
  const bad = ['$100 ≡ 3 (mod 7)$', '$100 × 100 ≡ 2 × 2 = 11 (mod 7)$', '$3^{100} ≡ 3^4 ≡ 5 (mod 7)$', '$−16 ≡ 1 (mod 5)$', '$2^{341} ≡ 1 (mod 341)$', '$100 ≡ a ≡ 3 (mod 7)$', '$3 ≡ 0 (mod 6)$ です。',
    '$100 = 2 (mod 7)$', '$100 ≡ 2$', '$100 ≡ 2 (mod 7) ≡ 9$', '$3 ≢ 0 (mod 6)$', '${6|4} ≡ 1 (mod 7)$', '$8 ÷ 2 ≡ 4 (mod 7)$', '$2^{−1} ≡ 4 (mod 7)$', '$1.5 ≡ 1.5 (mod 7)$', '$≡ 4 (mod 7)$'];
  for (const s of bad) expect(wrong(s), s).toHaveLength(1);
  // 途中の行の (mod 7) は、書いても書かなくてもよい
  expect(chained(['$3^{100} ≡ 3^4 (mod 7)$', '$= 81 (mod 7)$', '$≡ 4 (mod 7)$'])).toEqual(['$3^{100} ≡ 3^4 (mod 7)$', '$3^{100} ≡ 3^4 = 81 (mod 7)$', '$3^{100} ≡ 3^4 = 81 ≡ 4 (mod 7)$']);
  expect(chained(['$100 × 100 ≡ 2 × 2 (mod 7)$', '$= 4$', '$≡ 11 (mod 7)$']).flatMap(wrong)).toEqual([]);
  expect(chained(['$100 ≡ 2 (mod 7)$', '$≡ 3 (mod 7)$']).flatMap(wrong)).toHaveLength(1);
  expect(chained(['$100 ≡ 2 (mod 7)$', '$≡ 0 (mod 2)$']).flatMap(wrong)).toHaveLength(1); // 法を途中で変えない
});
