import { numbers, type Asked, type Solve } from '../check';

const only = (list: boolean[]) => { if (list.filter(Boolean).length !== 1) throw new Error(`合う選択肢が ${list.filter(Boolean).length} つ`); return list.indexOf(true); };
/** 棒グラフの説明 (「0 0、1 5、2 25」) から、条件に合う実験の割合 (%) を出す */
const share = (fig: Asked['fig'], times: number, ok: (heads: number) => boolean) => {
  const bars = fig.label.split('。').at(-1)!.split('、').map(numbers);
  const total = bars.reduce((s, [, v]) => s + v, 0);
  if (bars.length !== 11 || total !== times) throw new Error(`棒の合計が ${total}: ${fig.label}`);
  return (bars.filter(([k]) => ok(k)).reduce((s, [, v]) => s + v, 0) / total) * 100;
};
const choose = (n: number, k: number): number => (k ? (choose(n - 1, k - 1) * n) / k : 1);
/** 公平なコインを n 回投げて、表が k 回以上になる確率 (%) */
const tail = (n: number, k: number) => { let s = 0; for (let i = k; i <= n; i++) s += choose(n, i); return (s / 2 ** n) * 100; };

export default [
  ({ ask, fig, nums: [, times, k] }) => share(fig, times, (v) => (ask.includes('回以上') ? v >= k : v <= k)),
  // 決めた割合以下なら、公平という仮定を疑う。公平だと証明できることはない
  ({ fig, nums: [, heads, times, line, limit] }) => {
    if (heads !== line) throw new Error('出た回数と、くらべる回数がちがう');
    return share(fig, times, (v) => v >= line) <= limit ? '公平ではないと判断する' : '公平ではないとは言えない';
  },
  // 調べたいことの反対、つまり「差が無い」「偶然」のほうを仮定する
  ({ opts }) => only(opts.map((o) => /同じ$|変わらない$|あてずっぽう|確率は 1\/6$/.test(o))),
  // 表の確率を計算し直して確かめ、はじめて基準以下になる回数をさがす
  ({ fig, nums: [n, limit] }) => {
    const rows = (fig.rows as string[][]).map(([k, p]) => ({ k: numbers(k)[0], p: numbers(p)[0] }));
    for (const { k, p } of rows) if (Math.abs(tail(n, k) - p) > 0.05 + 1e-9) throw new Error(`${n} 回で ${k} 回以上は ${tail(n, k)}% なのに、表は ${p}%`);
    const first = rows.findIndex(({ p }) => p <= limit);
    if (first < 1 || !(tail(n, rows[first].k) <= limit) || tail(n, rows[first - 1].k) <= limit) throw new Error('表の中に、境目が無い');
    return rows[first].k;
  },
  // 1 問ごとに 1/4 などを掛ける。紅茶は、6 杯から 3 杯の選び方のうち 1 通り
  ({ ask, nums }) => (ask.includes('紅茶') ? 1 / choose(nums[0] * 2, nums[1]) : (nums[1] / nums[0]) ** nums[2]),
] satisfies Solve[];
