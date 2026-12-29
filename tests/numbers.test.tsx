// 数の図鑑。1〜100 の性質を、別の計算で全部確かめる
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';
import { STORIES } from '../src/content/stories';
import { belongs, describe as say } from '../src/islands/NumberChart';
import { Dots, Triangle } from '../src/lib/figures';
import { arrange, divisors, factors, fibonacci, KINDS, rhythms, triangleAt } from '../src/lib/numbers';
import { count, pairs, sieve } from './again';

const HUNDRED = Array.from({ length: 100 }, (_, i) => i + 1);
const PRIMES = sieve();
const SQUARES = HUNDRED.slice(0, 10).map((n) => n * n);
const TRIANGLES = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78, 91];
const FIB = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
const kind = (id: string) => KINDS.find((k) => k.id === id)!;
const digits = (n: number) => [...`${n}`].reduce((a, d) => a + Number(d), 0);

describe('仲間', () => {
  it.each([['prime', PRIMES], ['square', SQUARES], ['triangle', TRIANGLES], ['fibonacci', FIB], ['three', HUNDRED.filter((n) => digits(n) % 3 === 0)], ['nine', HUNDRED.filter((n) => digits(n) % 9 === 0)]] as const)('%s', (id, want) => {
    expect(HUNDRED.filter(kind(id).has)).toEqual([...want]);
  });
  it('一覧に添えた話が、本当に成り立つ', () => {
    expect(PRIMES.filter((p) => p > 10).every((p) => [1, 3, 7, 9].includes(p % 10))).toBe(true);
    expect(kind('prime').more).toContain('1・3・7・9');
    expect(SQUARES.slice(1, 5).map((n, i) => n - SQUARES[i])).toEqual([3, 5, 7, 9]);
    expect(kind('square').more).toContain('3・5・7・9');
    TRIANGLES.slice(1).forEach((n, i) => expect(Number.isInteger(Math.sqrt(n + TRIANGLES[i]))).toBe(true));
    expect(kind('triangle').more).toContain('3 + 6 = 9、6 + 10 = 16');
    expect(kind('fibonacci').more).toContain(`100 までに出る数は、1 を 1 回と数えて ${FIB.length} 個`);
    expect(HUNDRED.filter((n) => n % 9 === 0 && n <= 90).every((n) => digits(n) === 9)).toBe(true);
    expect(digits(87)).toBe(15);
    expect(kind('three').more).toContain('87 なら 8 + 7 = 15');
  });
});

describe('1〜100 のそれぞれ', () => {
  it('割り切れる数と、素数の積', () => {
    for (const n of HUNDRED) {
      expect(divisors(n), `${n}`).toEqual(pairs(n));
      expect(factors(n).reduce((a, b) => a * b, 1), `${n}`).toBe(n);
      expect(factors(n).every((p) => PRIMES.includes(p)), `${n}`).toBe(true);
    }
  });
  it('並べた点の数と、ひとこと', () => {
    for (const n of HUNDRED) {
      const { rows, cols, rest } = arrange(n);
      expect(rows * cols + rest, `${n}`).toBe(n);
      expect(rest < cols, `${n}`).toBe(true);
      const svg = renderToString(<Dots n={n} />);
      expect([count(svg, /<circle/g), count(svg, /--red2/g)], `${n}`).toEqual([n, rest]);
      if (n === 1) continue;
      const prime = PRIMES.includes(n);
      if (!prime) expect([rest, Math.min(...pairs(n).filter((d) => d * d >= n)) === cols], `${n}`).toEqual([0, true]);
      expect([/素数です/.test(say(n)), /正方形/.test(say(n)), /長方形に並びます/.test(say(n))], `${n}`).toEqual([prime, SQUARES.includes(n), !prime && !SQUARES.includes(n)]);
      if (rest) expect(say(n)).toContain(`${rows} × ${cols} に並べると ${rest} 余り`);
      else if (!prime) expect(say(n)).toContain(`${rows} × ${cols} の`);
    }
  });
  it('仲間の札', () => {
    for (const n of HUNDRED) {
      const tags = belongs(n);
      expect([tags.some((t) => t === '素数'), tags.some((t) => t.startsWith('四角の数')), tags.some((t) => t.startsWith('三角の数')), tags.some((t) => t.startsWith('フィボナッチの数'))], `${n}`)
        .toEqual([PRIMES.includes(n), SQUARES.includes(n), TRIANGLES.includes(n), FIB.includes(n)]);
      for (const t of tags) {
        const sum = /\((\d+) \+ (\d+)\)/.exec(t);
        if (sum) expect(Number(sum[1]) + Number(sum[2]), t).toBe(n);
        const times = /\((\d+) × (\d+)\)/.exec(t);
        if (times) expect(Number(times[1]) * Number(times[2]), t).toBe(n);
        const upTo = /1 から (\d+) までの和/.exec(t);
        if (upTo) expect(HUNDRED.slice(0, Number(upTo[1])).reduce((a, b) => a + b), t).toBe(n);
      }
    }
  });
  it('三角の図の点の数', () => {
    for (const n of TRIANGLES) expect(count(renderToString(<Triangle n={n} />), /<circle/g)).toBe(n);
    expect(HUNDRED.filter((n) => triangleAt(n))).toEqual(TRIANGLES);
  });
});

describe('特別な数の話', () => {
  const proper = (n: number) => pairs(n).slice(0, -1);
  const text = (n: number) => STORIES[n].text;
  it('2: 偶数の素数は 2 だけ', () => expect([PRIMES.filter((p) => p % 2 === 0), text(2).includes('2 だけ')]).toEqual([[2], true]));
  it('6 と 28: 100 までの完全数は、この 2 つ', () => {
    expect(HUNDRED.filter((n) => n > 1 && proper(n).reduce((a, b) => a + b, 0) === n)).toEqual([6, 28]);
    for (const n of [6, 28]) expect(text(n)).toContain(`${proper(n).join(' + ')} = ${n}`);
    expect(text(6)).toContain('6 と 28 しか');
  });
  it('36: 四角でも三角でもある数は、ほかに 1 だけ', () => expect([SQUARES.filter((n) => TRIANGLES.includes(n)), text(36).includes('ほかに 1 だけ')]).toEqual([[1, 36], true]));
  it('60: 1〜6 のどれでも割り切れる、いちばん小さい数', () => expect(HUNDRED.find((n) => [1, 2, 3, 4, 5, 6].every((d) => n % d === 0))).toBe(60));
  it('97: 100 までで最大の素数', () => expect(PRIMES.at(-1)).toBe(97));
  it('話のある数は、これだけ', () => expect(Object.keys(STORIES).map(Number)).toEqual([1, 2, 4, 5, 6, 10, 12, 28, 36, 60, 97, 100]));
});

describe('フィボナッチとリズム', () => {
  it('ウサギを 1 組ずつ育てた数と合う', () => {
    // 生まれて 2 か月目から、毎月 1 組を産む。はじめの 1 組は、もう産める
    let ages = [2];
    const got = [ages.length];
    for (let m = 1; m <= 12; m++) {
      ages = ages.map((a) => a + 1);
      ages.push(...ages.filter((a) => a > 2).map(() => 1));
      got.push(ages.length);
    }
    expect(got).toEqual(fibonacci(377).slice(1));
  });
  it('長短のリズムは、合計が合い、重なりが無く、数がフィボナッチになる', () => {
    for (let m = 1; m <= 10; m++) {
      const all = rhythms(m);
      expect(all.every((r) => r.reduce((a, b) => a + b, 0) === m && r.every((v) => v === 1 || v === 2))).toBe(true);
      expect(new Set(all.map(String)).size).toBe(all.length);
      // 1 拍と 2 拍の全部の組み合わせから、合計が m のものを数える
      let ways = 0;
      for (let twos = 0; twos * 2 <= m; twos++) {
        let c = 1;
        for (let i = 0; i < twos; i++) c = (c * (m - twos - i)) / (i + 1);
        ways += c;
      }
      expect(all.length).toBe(ways);
    }
  });
});
