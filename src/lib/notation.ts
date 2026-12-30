// 数の書き方。図・問題・読み上げの文は、全部ここから作る (tests/notation.test.tsx が、別の計算で確かめる)

const total = (a: number[]) => a.reduce((x, y) => x + y, 0);
const r1 = (x: number) => Math.round(x * 10) / 10;

/** 5 本で 1 束にしたときの束の数。端数の 1〜4 本も 1 つと数える */
export const bundles = (n: number) => Math.ceil(n / 5);

/** エジプトの数字の、記号ごとの数。[うずまき (100), 門の形 (10), 棒 (1)]。1〜999 */
export const egypt = (n: number) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];

/** base 個たまるごとに位を上げる書き方の、位ごとの数。大きい位から並べる */
export const digits = (n: number, base: number): number[] => (n < base ? [n] : [...digits(Math.floor(n / base), base), n % base]);
/** けたの数だけ、位の大きさを並べる。places(3, 10) は [100, 10, 1] */
export const places = (size: number, base: number) => Array.from({ length: size }, (_, i) => base ** (size - 1 - i));
/** 60 ごとに位を上げる書き方 (バビロニア) */
export const sixties = (n: number) => digits(n, 60);

/** 読むときに目で追う数。[刻み目, 5 本の束, エジプトの数字, 0〜9] */
export const marks = (n: number) => [n, bundles(n), total(egypt(n)), String(n).length];

/** ローマ数字。1〜3999 */
export function roman(n: number) {
  const table: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [value, sign] of table) while (n >= value) [s, n] = [s + sign, n - value];
  return s;
}

/** 刻み目の図の線。幅 W・高さ H に収まる大きさを選ぶ。束にするときは、5 本目を斜めに引く */
export function tally(n: number, W: number, H: number, grouped: boolean) {
  const per = grouped ? 5 : 1;
  const unit = grouped ? 28 : 6;
  let s = 2.2;
  let cols = 1;
  let rows = 1;
  for (; s > 0.2; s -= 0.05) {
    cols = Math.max(1, Math.floor(W / (unit * s)));
    rows = Math.ceil(Math.ceil(n / per) / cols);
    if (rows * 20 * s <= H) break;
  }
  let d = '';
  for (let i = 0; i < n; i++) {
    const g = Math.floor(i / per);
    const left = (g % cols) * unit;
    const y = (Math.floor(g / cols) * 20 + 3) * s;
    d += grouped && i % 5 === 4
      ? `M${r1((left + 1.2) * s)} ${r1(y + 12 * s)}l${r1(18.8 * s)} ${r1(-10 * s)}`
      : `M${r1((left + (grouped ? (i % 5) * 5 : 0) + 3) * s)} ${r1(y)}v${r1(14 * s)}`;
  }
  return { d, width: W, height: r1(rows * 20 * s), stroke: r1(2.3 * s) };
}

/** エジプトの数字を、言葉で言う (図の読み上げ用) */
export const sayEgypt = (n: number) => egypt(n).map((k, i) => `${['うずまき', '門の形', '棒'][i]} ${k} 個`).join('、');

/** 石を置く板を、言葉で言う */
export const sayStones = (counts: number[], base = 10) => places(counts.length, base).map((v, i) => `${v} の溝に ${counts[i]} 個`).join('、');

/** 溝の石の数だけを、続けて書く。空いた溝は、紙には残らない */
export const bare = (counts: number[]) => counts.filter(Boolean).join('');

/** 記号の数を、答えとして書く */
export const spell = (c: number[]) => c.map((k, i) => `${[100, 10, 1][i]} が ${k} つ`).join('、');

/** 4 つの書き方を並べた図の下に出す一言 */
export function compare(n: number) {
  const [a, b, c, d] = marks(n);
  if (n < 5) return 'まだ束になりません。4 つくらいまでなら、どの書き方でもひと目で読めます。';
  if (c > b) return 'この数なら、束のほうがエジプトの数字より短く済みます。記号を変える効き目が出るのは、数が大きくなってからです。';
  if (d >= b) return `この数では、束 ${b} 組と 0〜9 の ${d} 文字で、まだ差がありません。`;
  return `刻み目なら ${a} 本、束でも ${b} 組を目で追いますが、0〜9 なら ${d} 文字です。`;
}
