import { numbers, type Solve } from '../check';

type P2 = [number, number];
/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
/** 説明の「左から 2・上から 1」を、ますの場所に直す */
const cells = (label: string) => [...label.matchAll(/左から (\d+)・上から (\d+)/g)].map((m): P2 => [Number(m[1]), Number(m[2])]);
/** さいころを図の上で転がし、それぞれのますに付く面の番号を返す。0 と 1、2 と 3、4 と 5 が向かい合う */
const roll = (at: P2[]) => {
  const face = new Map<string, number>();
  const go = (x: number, y: number, [d, u, n, s, e, w]: number[]) => {
    if (face.has(`${x},${y}`) || !at.some((p) => p[0] === x && p[1] === y)) return;
    face.set(`${x},${y}`, d);
    go(x + 1, y, [e, w, n, s, u, d]);
    go(x - 1, y, [w, e, n, s, d, u]);
    go(x, y - 1, [n, s, u, d, e, w]);
    go(x, y + 1, [s, n, d, u, e, w]);
  };
  go(at[0][0], at[0][1], [0, 1, 2, 3, 4, 5]);
  if (face.size !== 6) throw new Error('6 つのますが、つながっていない');
  return at.map((p) => face.get(p.join())!);
};
/** 箱の面を 6 つ、辺を 12 本、頂点を 8 つ、場所から数え上げる */
const spots = [0, 1, 2].flatMap((x) => [0, 1, 2].flatMap((y) => [0, 1, 2].map((z) => [x, y, z].filter((v) => v === 1).length)));
const counts = { 面: 2, 辺: 1, 頂点: 0 }; // 真ん中にある向きの数

export default [
  ({ ask }) => { const what = /。(.+)は、全部で/.exec(ask)![1] as keyof typeof counts; return spots.filter((v) => v === counts[what]).length; },
  ({ ask, nums: [p, q], fig }) => {
    const [x, y, z] = numbers(fig.label);
    const want = ask.includes('正方形') ? [q, q] : [p, q].sort((a, b) => a - b);
    if (ask.includes('正方形') !== (want[0] === want[1])) throw new Error(ask);
    return [[x, y], [x, y], [x, z], [x, z], [y, z], [y, z]].filter((f) => f.sort((a, b) => a - b).join() === want.join()).length;
  },
  ({ ask, figs }) => only(ask, figs.map(({ label }) => new Set(roll(cells(label))).size === 6)),
  // たて・横・高さの向きに、辺は 4 本ずつ
  ({ nums: [len], fig }) => numbers(fig.label).flatMap((v) => [v, v, v, v]).filter((v) => v === len).length,
  ({ ask, nums: [sum], fig }) => {
    const face = roll(cells(fig.label));
    if (new Set(face).size !== 6) throw new Error(`さいころの形にならない: ${fig.label}`);
    const names = [...fig.label.matchAll(/上から \d+ は ?([^、]+)/g)].map((m) => m[1]);
    const eyes = new Map(face.map((f, i) => [f, names[i]]));
    const back = (f: number) => f ^ 1;
    // 見えている目が、決まりと食いちがっていないか
    const seen = names.filter((n) => /^\d$/.test(n)).map(Number);
    if (names.length !== 6 || new Set(seen).size !== seen.length || names.filter((n) => n === 'ア').length !== 1) throw new Error(fig.label);
    for (const [f, n] of eyes) {
      const other = eyes.get(back(f))!;
      if (/^\d$/.test(n) && ((/^\d$/.test(other) && Number(n) + Number(other) !== sum) || (!/^\d$/.test(other) && seen.includes(sum - Number(n))))) throw new Error(`目が、決まりに合わない: ${fig.label}`);
    }
    const across = eyes.get(back(face[names.indexOf('ア')]))!;
    if (!/^\d$/.test(across)) throw new Error(`ア の向かいの目が分からない: ${ask} ${fig.label}`);
    return sum - Number(across);
  },
] satisfies Solve[];
