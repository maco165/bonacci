import type { Solve } from '../check';
import { calc, maths, must, near, only } from './lib/calc';

type Bag = { red: number; white: number };
/** 「袋 A は赤 5 個と白 1 個、袋 B は赤 1 個と白 5 個です」 */
const bags = (ask: string): Bag[] => {
  const v = /袋 A は赤 (\d+) 個と白 (\d+) 個、袋 B は赤 (\d+) 個と白 (\d+) 個です。/.exec(ask)!.slice(1).map(Number);
  return [{ red: v[0], white: v[1] }, { red: v[2], white: v[3] }];
};
/**
 * 袋を選んでから玉を 1 個ずつ出す出し方を全部書き出し、出た色が合うものだけを残して、袋 A の割合を出す。
 * 1 通りの重みは「その袋の確率 ÷ 玉の数」を、出した回数だけ割ったもの
 */
const after = ([a, b]: Bag[], start: number, seen: ('赤' | '白')[]) => {
  const weight = [a, b].map((bag, i) => {
    const balls = [...Array<string>(bag.red).fill('赤'), ...Array<string>(bag.white).fill('白')];
    let ways: string[][] = [[]];
    for (let k = 0; k < seen.length; k++) ways = ways.flatMap((w) => balls.map((c) => [...w, c]));
    return (ways.filter((w) => w.join() === seen.join()).length * (i ? 1 - start : start)) / balls.length ** seen.length;
  });
  return weight[0] / (weight[0] + weight[1]);
};
/** 1 回ごとに直す。前の答えを、次の始まりにする。pa と pb は、その色が出る確率 */
const step = (now: number, pa: number, pb: number) => (now * pa) / (now * pa + (1 - now) * pb);

export default [
  ({ ask, raw }) => {
    const [, color] = /どちらの袋かは、1\/2 ずつの確率です。1 個出すと、(赤|白)でした。袋 A の確率は？$/.exec(ask)!;
    must(calc(maths(raw)[0]) === 0.5, raw);
    return after(bags(ask), 0.5, [color as '赤']);
  },
  // はじめから 2 回分をまとめて数えても、途中の値から 1 回だけ直しても、同じになる
  ({ ask, raw }) => {
    const [, color] = /玉を戻してもう 1 回出すと、(また赤|白)でした。A の確率は？$/.exec(ask)!;
    const [both, second] = [bags(ask), color === '白' ? '白' as const : '赤' as const];
    const now = calc(/1 回目は赤で、A の確率は \$(.+?)\$ になりました。/.exec(raw)![1]);
    must(near(now, after(both, 0.5, ['赤'])), `${ask} 1 回目のあとは ${after(both, 0.5, ['赤'])}`);
    must(near(after(both, 0.5, ['赤', second]), after(both, now, [second])), ask);
    return after(both, 0.5, ['赤', second]);
  },
  // 長方形を細かいますに分けて、塗ったますを数える
  ({ ask, raw, fig }) => {
    must(/^図の横の幅は、はじめの確率で、袋 A が .+?、袋 B が .+? です。塗った高さは、赤が出る確率です。赤が出たとき、袋 A の確率は？$/.test(ask), ask);
    const [, wb, wa, wb2, wb3, ha, hb, ka, kb] = /^長方形を、横の幅で、袋 A の (\d+) 分の (\d+) と袋 B の (\d+) 分の (\d+) に分けた図。赤が出る所として、A は下から (\d+) 分の (\d+)、B は下から (\d+) 分の (\d+) の高さまで塗ってある$/.exec(fig.label)!.map(Number);
    const [pa, pb] = maths(raw).map((m) => calc(m));
    must(near(pa, wa / wb) && near(pb, wb3 / wb2) && near(pa + pb, 1), `${ask} ${fig.label}`);
    const [wide, high] = [wb * wb2, ha * ka];
    let [a, all] = [0, 0];
    for (let x = 0; x < wide; x++) for (let y = 0; y < high; y++) {
      const inA = x + 0.5 < (wide * wa) / wb;
      if (y + 0.5 < high * (inA ? hb / ha : kb / ka)) { all++; if (inA) a++; }
    }
    return a / all;
  },
  // はじめの確率を 2 通り置いて、どちらでも同じ結果が、いちばん大きく上げるか
  ({ ask, opts }) => {
    const [, bag] = /^袋が A か B かを見分けます。([AB]) の確率をいちばん大きく上げるのは、どの結果が出たとき？$/.exec(ask)!;
    const rates = opts.map((o) => /^A で (\d+)%、B で (\d+)% の確率で出る結果$/.exec(o)!.slice(1).map((v) => Number(v) / 100));
    const [one, two] = [0.5, 0.1].map((start) => {
      const now = rates.map(([pa, pb]) => { const a = step(bag === 'A' ? start : 1 - start, pa, pb); return bag === 'A' ? a : 1 - a; });
      const best = only(now.map((v) => near(v, Math.max(...now))));
      must(now[best] > start, ask);
      return best;
    });
    must(one === two, ask);
    return one;
  },
  ({ ask, raw }) => {
    const zero = /^はじめに「袋 A のはずは無い」と決めて、A の確率を 0 にしました。赤が出る確率は、A で .+?、B で .+? です。赤が (\d+) 回続けて出たあとの、A の確率は？$/.exec(ask);
    if (zero) {
      const [pa, pb] = maths(raw).map((m) => calc(m));
      let [never, tiny] = [0, 1e-9];
      for (let i = 0; i < Number(zero[1]); i++) { never = step(never, pa, pb); tiny = step(tiny, pa, pb); }
      must(pa > pb && tiny > 1e-9, `${ask} 0 でなければ上がる証拠なのに、上がらない`);
      return never;
    }
    // 1 回ずつ直す。赤が先でも、白が先でも、かわるがわるでも、同じになる
    const [, reds, whites] = /はじめは 1\/2 ずつです。1 個出して戻すのをくり返すと、赤が (\d+) 回、白が (\d+) 回でした。A の確率は？$/.exec(ask)!.map(Number);
    must(calc(maths(raw)[0]) === 0.5, raw);
    const [a, b] = bags(ask).map((g) => g.red / (g.red + g.white));
    const run = (order: string[]) => order.reduce((now, c) => (c === '赤' ? step(now, a, b) : step(now, 1 - a, 1 - b)), 0.5);
    const [r, w] = [Array<string>(reds).fill('赤'), Array<string>(whites).fill('白')];
    const mixed = Array.from({ length: Math.max(reds, whites) }, (_, i) => [w[i], r[i]]).flat().filter(Boolean);
    must(near(run([...r, ...w]), run([...w, ...r])) && near(run([...r, ...w]), run(mixed)), ask);
    return run(mixed);
  },
] satisfies Solve[];
