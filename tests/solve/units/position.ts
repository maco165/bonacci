import type { Solve } from '../check';

/** 図の説明から、点の場所を [右への目もり, 上への目もり] で取る */
const points = (label: string) => new Map([...label.matchAll(/点 ([A-D]) は、もとの点から、右へ (\d+) 目もり、上へ (\d+) 目もり/g)].map((m) => [m[1], [Number(m[2]), Number(m[3])]]));

export default [
  // 点 A の言い方で、目もりと位置の数が同じこと (1 目もり 1 m) を確かめてから、B を読む
  ({ fig, nums: [x, y] }) => {
    const at = points(fig.label);
    if (String(at.get('A')) !== String([x, y])) throw new Error(`点 A が、問いの位置に無い: ${fig.label}`);
    return at.get('B')!;
  },
  ({ fig, nums, opts }) => {
    const at = points(fig.label);
    const right = opts.filter((o) => String(at.get(o.at(-1)!)) === String(nums));
    if (right.length !== 1) throw new Error(`あてはまる点が ${right.length} 個: ${fig.label}`);
    return right[0];
  },
  ({ ask }) => {
    const [, east, north] = /\(東 (\d+) m, 北 (\d+) m\)/.exec(ask)!.map(Number);
    const move = (way: string) => Number(new RegExp(`${way}へ (\\d+) m`).exec(ask)?.[1] ?? 0);
    const to = [east + move('東') - move('西'), north + move('北') - move('南')];
    if (to.some((v) => v < 0)) throw new Error(`駅より西か南になり、東と北では言えない: ${ask}`);
    return to;
  },
  // 四角形 ABCD では、B から C への動き方と、A から D への動き方が同じ
  ({ ask, fig }) => {
    const [a, b, c] = ['A', 'B', 'C'].map((k) => points(fig.label).get(k)!);
    const [ab, bc] = [[b[0] - a[0], b[1] - a[1]], [c[0] - b[0], c[1] - b[1]]];
    const square = ab[0] * bc[0] + ab[1] * bc[1] === 0;
    if (ask.includes('長方形') !== square) throw new Error(`角 B が、問いの形と合わない: ${ask} ${fig.label}`);
    return [a[0] + bc[0], a[1] + bc[1]];
  },
  // もとの点は「下・手前・左」。P がちがう側にある向きだけ、その長さになる
  ({ fig }) => {
    const [, x, y, z] = /横 (\d+) cm、たて \(奥行き\) (\d+) cm、高さ (\d+) cm の箱。もとの点は、下の面の手前の左の頂点/.exec(fig.label)!.map(Number);
    const p = fig.label.split('P は、')[1];
    return [p.includes('右') ? x : 0, p.includes('奥') ? y : 0, p.includes('上の面') ? z : 0];
  },
] satisfies Solve[];
