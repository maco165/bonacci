// 数の性質。数の図鑑と読み物の図は、ここから作る (tests/numbers.test.tsx が、別の計算で確かめる)

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

export const divisors = (n: number) => upTo(n).filter((d) => n % d === 0);
export const isPrime = (n: number) => divisors(n).length === 2;
export const isSquare = (n: number) => Number.isInteger(Math.sqrt(n));

/** 素数の積に分ける。12 → [2, 2, 3] */
export function factors(n: number) {
  const list: number[] = [];
  for (let p = 2; n > 1; p++) while (n % p === 0) [list[list.length], n] = [p, n / p];
  return list;
}

/** 三角の数なら何番目か。ちがえば 0 */
export function triangleAt(n: number) {
  let k = 0;
  while ((k * (k + 1)) / 2 < n) k++;
  return (k * (k + 1)) / 2 === n ? k : 0;
}

/** フィボナッチの数を、n まで。1, 1, 2, 3, 5, … */
export function fibonacci(n: number) {
  const list = [1, 1];
  while (list.at(-1)! + list.at(-2)! <= n) list.push(list.at(-1)! + list.at(-2)!);
  return list;
}

/** 正方形にいちばん近い長方形の並べ方。素数は長方形にならないので、余りが出る (2 と 3 は 1 列) */
export function arrange(n: number) {
  const root = Math.floor(Math.sqrt(n));
  const rows = isPrime(n) ? root : divisors(n).filter((d) => d <= root).at(-1)!;
  const cols = Math.floor(n / rows);
  return { rows, cols, rest: n - rows * cols };
}

/** 長い音 (2 拍) と短い音 (1 拍) で、ちょうど m 拍を埋める並べ方 */
export const rhythms = (m: number): number[][] =>
  m === 0 ? [[]] : [...rhythms(m - 1).map((r) => [1, ...r]), ...(m > 1 ? rhythms(m - 2).map((r) => [2, ...r]) : [])];

export type Kind = { id: string; label: string; note: string; more: string; has: (n: number) => boolean };

/** 図鑑の表で光らせる仲間。note は表の上に、more は下の一覧に出す */
export const KINDS: Kind[] = [
  { id: 'prime', label: '素数', has: isPrime, note: '1 とその数でしか割り切れない、2 以上の数。', more: '表の 2 段目からは、一の位が 1・3・7・9 の列にしか出ません。ほかの列の数は、2 か 5 で割り切れるからです。' },
  { id: 'square', label: '四角の数', has: isSquare, note: '同じ数を 2 回掛けた数。正方形に並びます。', more: '平方数とも呼びます。となりの四角の数との差は、3・5・7・9 と 2 つずつ広がります。' },
  { id: 'triangle', label: '三角の数', has: (n) => triangleAt(n) > 0, note: '1 + 2 + 3 + … の合計。三角形に並びます。', more: '三角数とも呼びます。となり合う三角の数を足すと、四角の数になります。3 + 6 = 9、6 + 10 = 16 です。' },
  { id: 'fibonacci', label: 'フィボナッチ', has: (n) => fibonacci(n).includes(n), note: '前の 2 つを足していった数。', more: '1, 1, 2, 3, 5, 8 と続きます。間はどんどん広がり、100 までに出る数は、1 を 1 回と数えて 10 個だけです。' },
  { id: 'three', label: '3 の倍数', has: (n) => n % 3 === 0, note: '3 で割り切れる数。ななめの線に並びます。', more: '各けたの数字を足すと、それも 3 の倍数になります。87 なら 8 + 7 = 15 です。' },
  { id: 'nine', label: '9 の倍数', has: (n) => n % 9 === 0, note: '9 で割り切れる数。ななめの線に並びます。', more: '各けたの数字を足すと、それも 9 の倍数になります。90 までは、どれも足すと 9 です。' },
];
