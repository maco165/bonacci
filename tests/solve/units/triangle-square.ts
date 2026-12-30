import { numbers, type Solve } from '../check';

type P2 = [number, number];
/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** 頂点を順に見て、辺の長さと、直角の数を数える */
const measure = (pts: P2[]) => {
  const side = pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
  const right = pts.filter((p, i) => {
    const [q, r] = [pts[(i + 1) % pts.length], pts[(i + pts.length - 1) % pts.length]];
    return near((q[0] - p[0]) * (r[0] - p[0]) + (q[1] - p[1]) * (r[1] - p[1]), 0);
  }).length;
  if (side.some((v) => v < 1e-9)) throw new Error('長さが 0 の辺がある');
  return { corners: pts.length, right, same: side.every((v) => near(v, side[0])) };
};
/** その名前で呼べる形か。正方形は長方形の、直角三角形は三角形の仲間でもある */
const isA = (name: string, pts: P2[]) => {
  const { corners, right, same } = measure(pts);
  if (name === '三角形') return corners === 3;
  if (name === '直角三角形') return corners === 3 && right === 1;
  if (name === '四角形') return corners === 4;
  if (name === '長方形') return corners === 4 && right === 4;
  if (name === '正方形') return corners === 4 && right === 4 && same;
  throw new Error(`知らない形: ${name}`);
};
/** 形を、まわりの 2 点を結ぶ線で 2 つに分ける */
const split = (pts: P2[], cut: [P2, P2]): [P2[], P2[]] => {
  const on = ([x, y]: P2, a: P2, b: P2) => near((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]), 0) && (x - a[0]) * (x - b[0]) + (y - a[1]) * (y - b[1]) <= 1e-9;
  const ring: P2[] = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    ring.push(p);
    for (const c of cut) if (on(c, p, q) && ![p, q].some((v) => near(v[0], c[0]) && near(v[1], c[1]))) ring.push(c);
  });
  const [i, j] = cut.map((c) => ring.findIndex((v) => near(v[0], c[0]) && near(v[1], c[1]))).sort((a, b) => a - b);
  if (i < 0 || j < 0) throw new Error('点線の端が、辺の上に無い');
  return [ring.slice(i, j + 1), [...ring.slice(j), ...ring.slice(0, i + 1)]];
};

export default [
  ({ ask, figs }) => {
    const n = { 三角形: 3, 四角形: 4 }[/^(.+)は、どれ/.exec(ask)![1]]!;
    return only(ask, figs.map(({ label, pts, flaw }) => {
      if (numbers(label)[0] !== pts.length || label.endsWith('本の直線で囲まれた形') !== (flaw === 'none')) throw new Error(`説明と図がちがう: ${label}`);
      return label === `${n} 本の直線で囲まれた形`;
    }));
  },
  ({ ask, figs }) => {
    const name = /^(.+)は、どれ/.exec(ask)![1];
    return only(`${ask} ${figs.map((f) => f.label).join(' / ')}`, figs.map(({ label, pts }) => {
      const xy = numbers(label);
      if (xy.join() !== pts.flat().join()) throw new Error(`説明と図がちがう: ${label}`);
      return isA(name, pts);
    }));
  },
  ({ nums: [down, across] }) => down + across + down + across,
  ({ ask, fig, opts }) => {
    const base = /^(.+?)と、/.exec(fig.label)![1];
    if (!isA(base, fig.pts)) throw new Error(`説明と図の形がちがう: ${fig.label}`);
    const [p, q] = split(fig.pts, fig.cut);
    return only(`${ask} ${fig.label}`, opts.map((o) => {
      const two = /^(.+)が 2 つ$/.exec(o);
      if (two) return isA(two[1], p) && isA(two[1], q);
      const [, a, b] = /^(.+)と(.+)$/.exec(o)!;
      return (isA(a, p) && isA(b, q)) || (isA(a, q) && isA(b, p));
    }));
  },
  // 1 cm から順に当てはめて、まわりの長さが合う辺をさがす
  ({ ask, nums: [around, second] }) => {
    const tall = ask.includes('正方形') ? null : second;
    const hit = Array.from({ length: around }, (_, i) => i + 1).filter((v) => (tall ?? v) * 2 + v * 2 === around);
    if (hit.length !== 1) throw new Error(ask);
    return hit[0];
  },
] satisfies Solve[];
