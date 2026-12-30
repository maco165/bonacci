// 確率の解き直しで使う道具。公式を使わず、分布そのものを足し合わせて求める

/** n 回のうち k 回起きる確率を、k = 0 から n まで。1 回で起きる確率は p */
export const binomial = (n: number, p: number) => {
  const all: number[] = [];
  for (let k = 0, ways = 0; k <= n; k++) { all.push(Math.exp(ways + k * Math.log(p) + (n - k) * Math.log(1 - p))); ways += Math.log(n - k) - Math.log(k + 1); }
  return all;
};
/** 確率 chance で value になるときの、平均と分散 */
export const moments = (value: number[], chance: number[]) => {
  const mean = value.reduce((s, v, i) => s + v * chance[i], 0);
  return [mean, value.reduce((s, v, i) => s + (v - mean) ** 2 * chance[i], 0)];
};
/** 標準正規分布の曲線の下の、from から to までの面積 */
export const normal = (from: number, to: number) => {
  const [n, y] = [2000, (x: number) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI)];
  const w = (to - from) / n;
  let sum = y(from) + y(to);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * y(from + w * i);
  return (sum * w) / 3;
};
