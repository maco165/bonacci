// 問題の答えを、問題文と図だけから計算し直して比べる。
// 計算は tests/solve/units/<単元>.ts に、練習を書いた人とは別の人が書く (答えの出し方を写さない)。
// 答えをわざとまちがえた問題も作り、それに気付くことも毎回確かめる
import { describe, expect, it } from 'vitest';
import { isOpen } from '../../src/content/open';
import { UNIT } from '../../src/content/units';
import { answer, makeSet, type Drill, type Q } from '../../src/lib/drill';
import { plain } from '../../src/lib/math';
import { askedOf, numbers, type Asked } from './asked';

export { numbers, type Asked };
type P2 = [number, number];
/**
 * 答え。num は数か数の配列、frac は数 (3 / 4 のように書く)、pick は選択肢の文か番号、look は番号、rods は数の配列。
 * plot は y = f(x) の f か、合う点を全部並べたもの
 */
export type Solve = (q: Asked) => number | number[] | string | ((x: number) => number) | P2[];

const DRILLS = Object.entries(import.meta.glob<{ default: Drill }>('../../src/drills/*.tsx', { eager: true })).map(([file, mod]) => [/([\w-]+)\.tsx$/.exec(file)![1], mod.default] as const);
const SOLVERS = new Map(Object.entries(import.meta.glob<{ default: Solve[] }>('./units/*.ts', { eager: true })).map(([file, mod]) => [/([\w-]+)\.ts$/.exec(file)![1], mod.default]));
const TIMES = 200;

const same = (a: number, b: number) => Math.abs(a - b) < 1e-6;
/** サイトの答えと合っているか。点の問題で合わないときは、その点を返す */
const agree = (q: Q, got: ReturnType<Solve>, opts: string[]): boolean | P2 => {
  if (q.t === 'num' || q.t === 'rods') { const all = [got].flat() as number[]; return all.length === q.ans.length && all.every((v, k) => same(v, q.ans[k])); }
  if (q.t === 'frac') return same(got as number, q.ans[0] / q.ans[1]);
  if (q.t !== 'plot') return (typeof got === 'string' ? opts.indexOf(got) : got) === q.ans;
  for (let x = Math.ceil(q.x[0]); x <= q.x[1]; x++) for (let y = Math.ceil(q.y[0]); y <= q.y[1]; y++) {
    const mine = typeof got === 'function' ? same(got(x), y) : (got as P2[]).some((p) => p[0] === x && p[1] === y);
    if (q.on(x, y) !== mine) return [x, y];
  }
  return true;
};
/** 答えを、わざとまちがえた問題。欄が 2 つ以上あれば、欄ごとに 1 つずつ */
const broken = (q: Q): Q[] => {
  if (q.t === 'num' || q.t === 'rods') return q.ans.map((_, k) => ({ ...q, ans: q.ans.map((v, i) => (i === k ? v + 1 : v)) }));
  if (q.t === 'frac') return [{ ...q, ans: [q.ans[0] + 1, q.ans[1]] }];
  if (q.t === 'plot') return [{ ...q, on: (x, y) => q.on(x, y - 1) }];
  return [{ ...q, ans: (q.ans + 1) % q.opts.length }];
};

export const checkAnswers = (school: string) => {
  describe.each(DRILLS.filter(([id]) => (UNIT.get(id)?.grade ?? 'e')[0] === school))('解き直し %s', (id, drill) => {
    // まだ公開していない単元は、計算が書かれるまで飛ばす。公開すると、無ければ落ちる
    it.skipIf(!SOLVERS.has(id) && !isOpen(id)).each(drill.map((make, i) => [i + 1, make] as const))('%i 番目', (i, make) => {
      const solve = SOLVERS.get(id)?.[i - 1];
      expect(solve, `tests/solve/units/${id}.ts に、${i} 番目の計算が無い`).toBeDefined();
      for (let seed = 1; seed <= TIMES; seed++) {
        const [q] = makeSet([make], seed * 31, 1); // 選択肢の並びも、画面と同じように混ざる
        const given = askedOf(q);
        const got = solve!(given);
        const ok = agree(q, got, given.opts);
        if (ok !== true) expect.unreachable(`${given.ask} ${given.fig.label} [${given.opts.join(' / ')}] サイトの答え: ${plain(answer(q))}、計算し直した答え: ${typeof got === 'function' ? '式' : JSON.stringify(got)}${ok ? ` 点 (${ok.join(', ')})` : ''}`);
        for (const wrong of broken(q)) if (agree(wrong, got, given.opts) === true) expect.unreachable(`${given.ask}: 答えを ${plain(answer(wrong))} にまちがえても、気付かない`);
      }
    });
  });
};
