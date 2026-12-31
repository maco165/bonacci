// 検定・引き直し・勝負の解き直しで使う道具。公式を使わず、全部数え上げるか、1 歩ずつ進めて求める

/** 0 から n − 1 までの番号から、k 個を選ぶ選び方を全部 */
export const choose = (n: number, k: number): number[][] => {
  const all: number[][] = [];
  const go = (from: number, got: number[]) => {
    if (got.length === k) { all.push(got); return; }
    for (let i = from; i <= n - (k - got.length); i++) go(i + 1, [...got, i]);
  };
  go(0, []);
  return all;
};
/** xs から、戻しながら k 個を引く引き方を全部。同じ値があっても、別のものとして数える */
export const redraws = <T>(xs: T[], k = xs.length): T[][] => {
  let all: T[][] = [[]];
  for (let i = 0; i < k; i++) all = all.flatMap((got) => xs.map((x) => [...got, x]));
  return all;
};
/** 1 歩の動きが [幅, 確率] のどれかのとき、start から n 歩進んだ場所ごとの確率 */
export const places = (steps: [move: number, chance: number][], n: number, start = 0) => {
  let at = new Map([[start, 1]]);
  for (let k = 0; k < n; k++) {
    const next = new Map<number, number>();
    for (const [x, p] of at) for (const [move, chance] of steps) next.set(x + move, (next.get(x + move) ?? 0) + p * chance);
    at = next;
  }
  return at;
};
/**
 * 1 回ごとに、確率 p で 1 点増え、残りの確率で 1 点減る。start 点から始めて、goal 点より先に 0 点になる確率。
 * goal を書かなければ、とても遠い所。p が 1/2 からはなれていれば、ずっと続けるのとほとんど同じ。五分五分に近いときは、goal を必ず書く
 * 0 点での確率 1 と、1 点での確率 t から、「n 点での確率 = p × (n + 1 点での確率) + (1 − p) × (n − 1 点での確率)」で先へ進み、goal 点で 0 になる t を探す
 */
export const ruined = (p: number, start: number, goal = 300) => {
  const go = (t: number, to: number) => { let [before, now] = [1, t]; for (let n = 1; n < to; n++) [before, now] = [now, (now - (1 - p) * before) / p]; return to ? now : 1; };
  const [zero, one] = [go(0, goal), go(1, goal)];
  return go(zero / (zero - one), start);
};
/** 平均 rate 件のことが、いつでも同じ起きやすさで、たがいに関係なく起きるとき、k = 0, 1, 2, … 件の確率。時間を 100 に分け、少しずつ進める */
export const arrivals = (rate: number, most = 40) => {
  const flow = (p: number[]) => p.map((v, k) => rate * ((k ? p[k - 1] : 0) - v));
  const add = (p: number[], d: number[], h: number) => p.map((v, k) => v + d[k] * h);
  let p: number[] = Array.from({ length: most + 1 }, (_, k) => (k ? 0 : 1));
  for (let i = 0, h = 1 / 100; i < 100; i++) {
    const [a, b] = [flow(p), flow(add(p, flow(p), h / 2))];
    const c = flow(add(p, b, h / 2));
    const d = flow(add(p, c, h));
    p = p.map((v, k) => v + (h / 6) * (a[k] + 2 * b[k] + 2 * c[k] + d[k]));
  }
  return p;
};
/** f の、from から to までの面積 (シンプソンの公式) */
const area = (f: (x: number) => number, from: number, to: number, n = 1000) => { let s = 0; for (let i = 0; i <= n; i++) s += (i % n ? (i % 2 ? 4 : 2) : 1) * f(from + ((to - from) * i) / n); return (s * (to - from)) / n / 3; };
const tails = new Map<string, number>();
/** 自由度 df のカイ二乗分布で、x より大きくなる確率。正規分布に従う df 個の値の 2 乗の和なので、中心からの距離 r の分布 $r^{df−1} e^{−r²/2}$ を足す */
export const chiTail = (x: number, df: number) => {
  const key = `${x}/${df}`;
  if (!tails.has(key)) { const f = (r: number) => r ** (df - 1) * Math.exp((-r * r) / 2); tails.set(key, area(f, Math.sqrt(x), 14) / area(f, 0, 14)); }
  return tails.get(key)!;
};
/** 右へ行くほど小さくなる f が、ちょうど target になる所を、low から high のあいだではさむ */
export const crossing = (f: (x: number) => number, target: number, low: number, high: number) => { for (let i = 0; i < 60; i++) { const m = (low + high) / 2; if (f(m) > target) low = m; else high = m; } return (low + high) / 2; };
/** 標準正規分布で、x より大きくなる確率 */
export const zTail = (x: number) => area((v) => Math.exp((-v * v) / 2), x, 12) / Math.sqrt(2 * Math.PI);
/** f がいちばん大きくなる所。a から b までを細かく見て、いちばん高い所のまわりをせばめる */
export const peak = (f: (x: number) => number, a: number, b: number, parts = 400) => {
  const at = (k: number) => a + ((b - a) * k) / parts;
  let k = 0;
  for (let j = 1; j <= parts; j++) if (f(at(j)) > f(at(k))) k = j;
  let [p, q] = [at(Math.max(0, k - 1)), at(Math.min(parts, k + 1))];
  for (let j = 0; j < 80; j++) { const [u, v] = [p + (q - p) / 3, q - (q - p) / 3]; if (f(u) >= f(v)) q = v; else p = u; }
  return (p + q) / 2;
};
/** y = w0 + w1 x1 + w2 x2 + … の、ずれの 2 乗の和がいちばん小さい [w0, w1, w2, …]。x を順に「前の列では表せない残り」に直し、残りどうしで傾きを出す。行列や連立方程式は使わない */
export const weights = (y: number[], ...xs: number[][]) => {
  const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
  const cols = [y.map(() => 1), ...xs];
  // k 番目の重みは、ほかの全部の列で表せない残りを使って出す
  return cols.map((col, k) => {
    const base: number[][] = [];
    const rest = (v: number[]) => base.reduce((r, b) => { const c = dot(r, b) / dot(b, b); return r.map((e, i) => e - c * b[i]); }, v);
    cols.forEach((other, j) => { const r = j === k ? [] : rest(other); if (dot(r, r) > 1e-9) base.push(r); });
    const r = rest(col);
    if (dot(r, r) < 1e-9) throw new Error(`${k} 番目の列は、ほかの列で表せる。重みが 1 つに決まらない`);
    return dot(r, y) / dot(r, r);
  });
};
