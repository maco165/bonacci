import { numbers, type Solve } from '../check';

type P2 = [number, number];
/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
/** 説明の「(横 5, たて 0)」から、3 つの辺の長さを 2 回掛けた数を、小さい順に出す。3 つとも同じなら、ぴったり重なる */
const sides = (label: string) => {
  const p = [...label.matchAll(/\(横 (\d+), たて (\d+)\)/g)].map((m): P2 => [Number(m[1]), Number(m[2])]);
  const [[a, b], [c, d], [e, f]] = p;
  if (p.length !== 3 || (c - a) * (f - b) === (e - a) * (d - b)) throw new Error(`三角形になっていない: ${label}`);
  return p.map(([x, y], i) => { const [u, v] = p[(i + 1) % 3]; return (x - u) ** 2 + (y - v) ** 2; }).sort((s, t) => s - t).join();
};
/** 「B と E、C と F が対応する」から、問いの文の頂点に対応する頂点を引く */
const pairs = (label: string) => new Map([...label.matchAll(/([A-D]) と ([D-H])(?=、|が| )/g)].map((m) => [m[2], m[1]]));
const canClose = (len: number[]) => { const [a, b, c] = [...len].sort((s, t) => s - t); return a + b > c; };

export default [
  ({ ask, fig, figs }) => only(ask, figs.map((f) => sides(f.label) === sides(fig.label))),
  ({ ask, fig }) => {
    const to = pairs(fig.label);
    const want = [.../辺 (\w)(\w) の/.exec(ask)!.slice(1)].map((v) => to.get(v)).sort().join('');
    const len = [...fig.label.matchAll(/([A-C]{2}) が (\d+) cm/g)].map((m) => [[...m[1]].sort().join(''), Number(m[2])] as const);
    if (len.length !== 3 || !canClose(len.map((v) => v[1]))) throw new Error(`三角形になっていない: ${fig.label}`);
    return len.find((v) => v[0] === want)![1];
  },
  ({ ask, fig }) => {
    const want = pairs(fig.label).get(/角 (\w) の/.exec(ask)![1]);
    const deg = [...fig.label.matchAll(/角 ([A-D]) が (\d+) 度/g)].map((m) => [m[1], Number(m[2])] as const);
    if (deg.length !== 4 || deg.reduce((s, v) => s + v[1], 0) !== 360) throw new Error(`四角形になっていない: ${fig.label}`);
    return deg.find((v) => v[0] === want)![1];
  },
  // 決め方ごとに、1 通りに決まるかを判定する。決まるはずのものは、三角形ができる数かも見る
  ({ ask, opts }) => only(ask, opts.map((o) => {
    const v = numbers(o);
    if (/^3 つの辺が/.test(o)) { if (!canClose(v.slice(1))) throw new Error(`三角形ができない: ${o}`); return false; }
    if (/^1 つの辺が .+ cm で、その両端の角が/.test(o)) { if (v[2] + v[3] >= 180) throw new Error(`三角形ができない: ${o}`); return false; }
    if (/^2 つの辺が .+ で、その間の角が/.test(o)) { if (v[3] >= 180) throw new Error(`三角形ができない: ${o}`); return false; }
    if (/^1 つの辺が .+ cm で、その片方の端の角が/.test(o)) return true; // もう 1 つの辺の長さが、いくつでもよい
    if (/^2 つの辺が \d+ cm と \d+ cm$/.test(o)) return true; // 間の角が、いくつでもよい
    if (/^3 つの角が/.test(o)) { if (v[1] + v[2] + v[3] !== 180) throw new Error(`三角形ができない: ${o}`); return true; } // 大きさが決まらない
    throw new Error(`知らない選択肢: ${o}`);
  })),
  ({ ask, opts }) => only(ask, opts.map((o) => !canClose(numbers(o)))),
] satisfies Solve[];
