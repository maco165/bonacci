import { numbers, type Solve } from '../check';

/** 目が 1 から faces までのものを、times 回投げた結果を全部作る */
const throws = (faces: number, times: number): number[][] => (times ? throws(faces, times - 1).flatMap((l) => Array.from({ length: faces }, (_, i) => [...l, i + 1])) : [[]]);
const share = <X,>(all: X[], ok: (x: X) => boolean) => all.filter(ok).length / all.length;
/** 番号を付けたくじを、順に 2 本引く引き方の全部。番号が win 以下なら当たり */
const draws = (n: number) => throws(n, 2).filter(([a, b]) => a !== b);
/** 「3 の倍数の目」「6 の目」「表」に当たるか */
const hit = (ask: string): [number, (face: number) => boolean] => {
  if (ask.startsWith('コイン')) return [2, (v) => v === 1];
  const m = /(\d) の(倍数の)?目が/.exec(ask)!;
  return [6, (v) => (m[2] ? v % Number(m[1]) === 0 : v === Number(m[1]))];
};

export default [
  // 全部の結果を書き出して、合うものを数える
  ({ ask, nums }) => {
    if (ask.includes('カード')) { const [from, to, , a, b] = nums; return share(Array.from({ length: to - from + 1 }, (_, i) => from + i), (v) => v % a === 0 || v % b === 0); }
    if (ask.includes('くじ')) return share(draws(nums[0]), ([a, b]) => a <= nums[1] || b <= nums[1]);
    const [faces, ok] = hit(ask);
    return share(throws(faces, nums[0]), (l) => l.some(ok));
  },
  ({ ask, nums }) => {
    if (ask.startsWith('的')) { const [p, q] = [nums[0] / nums[1], nums[2] / nums[3]]; return p * (1 - q) + (1 - p) * q; }
    const [faces, ok] = hit(ask);
    const times = Number(/ちょうど (\d) 回/.exec(ask)![1]);
    return share(throws(faces, nums[0]), (l) => l.filter(ok).length === times);
  },
  // 表の、分かっている行か列だけを見る
  ({ ask, fig }) => {
    const [, given, want] = /「(.+?)」でした。それが「(.+?)」でもある/.exec(ask)!;
    const [head, rows] = [fig.head as string[], fig.rows as (string | number)[][]];
    const cell = (r: string, c: string) => rows.find((l) => l[0] === r)![head.indexOf(c)] as number;
    for (const r of ['計', ...rows.slice(0, 2).map((l) => l[0] as string)]) if (cell(r, head[1]) + cell(r, head[2]) !== cell(r, '計')) throw new Error('表の計が合わない');
    return head.includes(given) ? cell(want, given) / cell('計', given) : cell(given, want) / cell(given, '計');
  },
  // 1 % ずつに分けて、100 個の平均を出す
  ({ fig }) => {
    const parts = [...fig.label.matchAll(/(\d+) 点 (\d+)%/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const all = parts.flatMap(([v, p]) => Array<number>(p).fill(v));
    if (all.length !== 100) throw new Error(`合わせて ${all.length}%`);
    return all.reduce((s, v) => s + v, 0) / 100;
  },
  // 「不良」とされた製品の数を数えて、その中の割合を出す
  ({ ask, nums }) => {
    if (ask.startsWith('製品')) { const [all, bad, p, q] = nums; const [real, wrong] = [(bad * p) / 100, ((all - bad) * q) / 100]; return real / (real + wrong); }
    return share(draws(nums[0]), ([a, b]) => b <= nums[1] && (!ask.includes('2 人とも') || a <= nums[1]));
  },
] satisfies Solve[];
