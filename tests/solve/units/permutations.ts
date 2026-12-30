import { numbers, type Solve } from '../check';

/** 0 から n − 1 までから、順番を付けて k 個選ぶ並びを、全部作る */
const lines = (n: number, k: number, head: number[] = []): number[][] => (k ? Array.from({ length: n }, (_, i) => i).filter((i) => !head.includes(i)).flatMap((i) => lines(n, k - 1, [...head, i])) : [head]);
/** 順番の無い選び方。小さい順に並んでいるものだけを数える */
const picks = (n: number, k: number) => lines(n, k).filter((l) => l.every((v, i) => !i || v > l[i - 1])).length;
/** 右か上にだけ進む道順を、交差点ごとに足していく */
const walks = (right: number, up: number) => {
  const at = Array.from({ length: up + 1 }, () => Array<number>(right + 1).fill(1));
  for (let y = 1; y <= up; y++) for (let x = 1; x <= right; x++) at[y][x] = at[y - 1][x] + at[y][x - 1];
  return at[up][right];
};
const only = (list: boolean[]) => { if (list.filter(Boolean).length !== 1) throw new Error(`合う選択肢が ${list.filter(Boolean).length} つ`); return list.indexOf(true); };

export default [
  ({ ask, fig, nums }) => {
    if (ask.startsWith('A 町')) return nums[0] * nums[1] + nums[2];
    if (ask.includes('さいころ')) { let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b === nums[1] || a + b === nums[2]) n++; return n; }
    // 樹形図の枝の先を数える
    const [, left, right] = /。\S+ (.+?) のそれぞれから、\S+ (.+?) へ枝が出る/.exec(fig.label)!;
    const [a, b] = [left, right].map((s) => s.split('、').length);
    const [p, q] = /の (\d+) \S+?、.+の (\d+) /.exec(ask)!.slice(1).map(Number);
    if (a !== p || b !== q) throw new Error(`図と数が合わない: ${ask}`);
    return a * b;
  },
  ({ ask, nums }) => {
    if (ask.startsWith('A さん')) return lines(nums[0], nums[0]).filter((l) => l[0] === 0).length;
    if (!ask.includes('カード')) return lines(nums[0], nums[1]).length;
    // 整数を小さい順に全部見て、カードで作れるものを数える
    const [from, to, , k] = nums;
    let n = 0;
    for (let v = 10 ** (k - 1); v < 10 ** k; v++) { const d = [...String(v)].map(Number); if (new Set(d).size === k && d.every((x) => x >= from && x <= to)) n++; }
    return n;
  },
  ({ raw, nums, opts }) => {
    const c = /\$_(\d)C_(\d)\$/.exec(raw);
    if (!c) return picks(nums[0], nums[1]);
    // 順番を区別せず、同じものを 2 度選ばないもの
    return only(opts.map((o) => { const [n, k] = numbers(o); return n === Number(c[1]) && k === Number(c[2]) && !/位まで|くり返し|委員長/.test(o); }));
  },
  ({ ask, nums }) => {
    if (ask.includes('テーブル')) return lines(nums[0], nums[0]).filter((l) => l[0] === 0).length; // 回して、1 人目をいつも同じ席にそろえる
    if (ask.includes('じゃんけん')) return 3 ** nums[0];
    if (ask.includes('鍵')) return (nums[1] - nums[0] + 1) ** nums[2];
    if (ask.includes('○')) return 2 ** nums[0];
    if (ask.includes('答えを')) return nums[0] ** nums[2];
    return picks(nums[0] + nums[1], nums[0]); // 並ぶ場所のうち、片方の色の玉を置く場所を選ぶ
  },
  ({ ask, fig }) => {
    const [w, h, x, y] = numbers(fig.label);
    return ask.includes('P を通る') ? walks(x, y) * walks(w - x, h - y) : walks(w, h);
  },
] satisfies Solve[];
