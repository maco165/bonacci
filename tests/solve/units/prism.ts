import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
const corners = (s: string) => { const [, ten, one] = /(十?)([一二三四五六七八九]?)角/.exec(s)!; const n = (ten ? 10 : 0) + (one ? '一二三四五六七八九'.indexOf(one) + 1 : 0); if (n < 3) throw new Error(s); return n; };
/** n 角柱。底面が上と下に 1 つずつ、そのあいだを n 個の側面と、n 本の辺がつなぐ */
const parts = (n: number) => ({ 頂点: n + n, 辺: n + n + n, 面: 2 + n });

export default [
  ({ ask, fig, opts }) => {
    const [, shape] = /^角柱の見取り図。合同で平行な 2 つの面は(.)角形、ほかの面は長方形。/.exec(fig.label)!;
    return only(ask, opts.map((o) => o === `${shape}角柱`));
  },
  ({ ask, nums }) => {
    if (/^.+角柱の頂点、辺、面の数は、それぞれいくつ？$/.test(ask)) { const p = parts(corners(ask)); return [p.頂点, p.辺, p.面]; }
    const [, what] = /^(頂点|辺|面)の数が \d+ の角柱は、何角柱？$/.exec(ask)!;
    for (let n = 3; n < 50; n++) if (parts(n)[what as '辺'] === nums[0]) return n;
    throw new Error(`そうなる角柱が無い: ${ask}`);
  },
  // 組み立てられるのは、側面が底面を 1 周する長さで、底面が上と下に 1 つずつのとき
  ({ ask, figs }) => only(ask, figs.map(({ label }) => {
    const ends = /上の辺に 1 つ、下の辺に 1 つ付いている$/.test(label);
    if (ask.startsWith('円柱')) {
      const [, , wide, across] = [0, ...numbers(label)];
      return ends && Math.abs(wide * 100 - across * 314) < 1e-6;
    }
    const [, count, shape] = /^同じ長方形が横に (\d+) つ並び、(.角形)が/.exec(label)!;
    if (!ask.startsWith(`底面が正${shape}の角柱`)) throw new Error(`底面の形がちがう: ${ask} ${label}`);
    return ends && Number(count) === corners(shape);
  })),
  // 横の長さは、底面を 1 周する長さ
  ({ ask, fig }) => { if (!ask.includes('円周率は 3.14')) throw new Error(ask); const r = Number(/^底面の半径が (\d+) cm/.exec(fig.label)![1]); return ((r + r) * 314) / 100; },
  ({ ask, fig }) => { if (!ask.includes('円周率は 3.14')) throw new Error(ask); return Math.round(Number(/横 ([\d.]+) cm/.exec(fig.label)![1]) * 100) / 314 / 2; },
] satisfies Solve[];
