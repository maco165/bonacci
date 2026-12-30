// 画面の計算 (割り算と余り) とは別に、1 つずつ引いて数え直す
export const count = (text: string, re: RegExp) => (text.match(re) ?? []).length;

const take = (n: number, values: number[]) => {
  const got = values.map(() => 0);
  values.forEach((v, i) => {
    while (n >= v) [n, got[i]] = [n - v, got[i] + 1];
  });
  return got;
};

/** エジプトの記号の数 [100, 10, 1] */
export const signs = (n: number) => take(n, [100, 10, 1]);
/** 5 本の束の数。端数も 1 つ */
export const strokes = (n: number) => {
  let c = 0;
  for (; n > 0; n -= 5) c++;
  return c;
};
/** バビロニアの記号の数。全部の位を合わせた [かぎの形, くさび] */
export const wedges = (n: number) => {
  const [a, b, c, d] = take(n, [600, 60, 10, 1]);
  return [a + c, b + d];
};

/** base ずつまとめたときの、位の大きさと、位ごとの数。大きい位から引いて数える */
export const piles = (n: number, base: number) => {
  const values = [1];
  while (values[0] * base <= n) values.unshift(values[0] * base);
  return { values, counts: take(n, values) };
};

/** 割り切れる数を、組で見つける */
export function pairs(n: number) {
  const found = new Set<number>();
  for (let a = 1; a * a <= n; a++) for (let b = a; a * b <= n; b++) if (a * b === n) found.add(a).add(b);
  return [...found].sort((x, y) => x - y);
}
/** 100 までの素数を、倍数を消して残す */
export const sieve = () => {
  const left = new Set(Array.from({ length: 99 }, (_, i) => i + 2));
  for (const p of left) for (let m = p * 2; m <= 100; m += p) left.delete(m);
  return [...left];
};
