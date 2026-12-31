// 大学の統計の解き直しで使う道具。単元で習う公式は使わず、データや確率を実際に作って、定義のとおりに計算する

export const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
/** 共分散。2 個ずつの組を全部作り、「x の差 × y の差」を平均して半分にする (平均を使わない道)。同じ列を 2 回渡すと、分散 */
export const cov = (x: number[], y: number[]) => {
  let s = 0;
  for (let i = 0; i < x.length; i++) for (let j = 0; j < i; j++) s += (x[i] - x[j]) * (y[i] - y[j]);
  return s / x.length ** 2;
};
export const spread = (v: number[]) => Math.sqrt(cov(v, v));
/** 標準偏差が sx と sy で、相関係数が r のデータ。向きの関係が無い 2 つの列 (1, 1, −1, −1) と (1, −1, 1, −1) を混ぜる */
export const made = (sx: number, sy: number, r: number): [x: number[], y: number[]] => {
  if (!(Math.abs(r) <= 1)) throw new Error(`相関係数が ${r} になるデータは無い`);
  const [u, v] = [[1, 1, -1, -1], [1, -1, 1, -1]];
  return [u.map((a) => sx * a), u.map((a, i) => sy * (r * a + Math.sqrt(1 - r * r) * v[i]))];
};

/** 直線 y = ax + b と点の、たてのずれの 2 乗の和 */
export const loss = (x: number[], y: number[], a: number, b: number) => x.reduce((s, v, i) => s + (y[i] - a * v - b) ** 2, 0);
/** ずれの 2 乗の和がいちばん小さい直線 [傾き, 切片]。和は a と b の 2 次式なので、前後の値から底を出せる。少しでもずらすと増えることも見る */
export const fit = (x: number[], y: number[]): [a: number, b: number] => {
  const f = (a: number, b: number) => loss(x, y, a, b);
  const [da, db] = [(f(1, 0) - f(-1, 0)) / 2, (f(0, 1) - f(0, -1)) / 2];
  const [aa, bb] = [f(1, 0) + f(-1, 0) - 2 * f(0, 0), f(0, 1) + f(0, -1) - 2 * f(0, 0)];
  const ab = f(1, 1) - f(1, 0) - f(0, 1) + f(0, 0);
  const under = aa * bb - ab * ab;
  const [a, b] = [(ab * db - bb * da) / under, (ab * da - aa * db) / under];
  for (const h of [0.01, 0.1, 1]) for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) if (!(f(a + p * h, b + q * h) > f(a, b))) throw new Error(`傾き ${a}、切片 ${b} より小さくなる直線がある`);
  return [a, b];
};

const kept = new Map<string, number[]>();
/** 0, 1, 2, … が出る確率 one から、たがいに関係なく n 回足した値の確率を、1 回ずつ足して出す */
export const sums = (one: number[], n: number) => {
  const key = `${one.join()}×${n}`;
  if (!kept.has(key)) {
    let all = [1];
    for (let k = 0; k < n; k++) { const next = Array<number>(all.length + one.length - 1).fill(0); all.forEach((p, i) => one.forEach((q, j) => { next[i + j] += p * q; })); all = next; }
    kept.set(key, all);
  }
  return kept.get(key)!;
};

/** t 分布で、−t から t までに入る確率。密度の式 (1 + x² ÷ 自由度)^(−(自由度 + 1) ÷ 2) を細かく刻んで足し、全体の面積で割る。x = tan(角) × √自由度 と置きかえると、右半分は 0° から 90° までの面積になる */
const inside = (df: number, t: number) => {
  const area = (to: number) => { const n = 2000; let s = 0; for (let i = 0; i <= n; i++) s += (i % n ? (i % 2 ? 4 : 2) : 1) * Math.cos((to * i) / n) ** (df - 1); return (s * to) / n / 3; };
  return area(Math.atan(t / Math.sqrt(df))) / area(Math.PI / 2);
};
const lines = new Map<number, number>();
/** 自由度 df の t 分布で、両側 5% の線。−t から t までに 95% が入る t を、はさんでいく */
export const tLine = (df: number) => {
  if (!lines.has(df)) { let [low, high] = [0, 100]; for (let i = 0; i < 60; i++) { const m = (low + high) / 2; if (inside(df, m) < 0.95) low = m; else high = m; } lines.set(df, low); }
  return lines.get(df)!;
};
