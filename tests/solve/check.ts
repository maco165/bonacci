// 問題の答えを、問題文と図だけから計算し直して比べる。
// 計算は tests/solve/units/<単元>.ts に、練習を書いた人とは別の人が書く (答えの出し方を写さない)
import type { VNode } from 'preact';
import { describe, expect, it } from 'vitest';
import '../../src/content/open';
import { UNIT } from '../../src/content/units';
import { answer, makeSet, type Drill } from '../../src/lib/drill';
import { plain } from '../../src/lib/math';

/** 図の部品の名前と、渡した値。Geo の中の線は読めないので、label (読み上げの説明) を使う */
export type Shown = { name: string; label: string; [prop: string]: any };
/** 解く人に渡すもの。答えと、わけは入っていない */
export type Asked = {
  /** 問いの文。式は、ふつうの文字になる (x²、1/2、√3、−5) */
  ask: string;
  /** 問いの文に出てくる数。− の付いた数は負の数 */
  nums: number[];
  fig: Shown;
  /** 選択肢の文 */
  opts: string[];
  /** 選択肢の図 */
  figs: Shown[];
};
type P2 = [number, number];
/**
 * 答え。num は数か数の配列、frac は数 (3 / 4 のように書く)、pick は選択肢の文か番号、look は番号、rods は数の配列。
 * plot は y = f(x) の f か、合う点を全部並べたもの
 */
export type Solve = (q: Asked) => number | number[] | string | ((x: number) => number) | P2[];

export const numbers = (s: string) => [...s.replaceAll(',', '').matchAll(/(?<![\d)a-z] ?)−?\d+(?:\.\d+)?|\d+(?:\.\d+)?/g)].map((m) => Number(m[0].replace('−', '-')));
const shown = (v?: VNode): Shown => {
  if (!v) return { name: '', label: '' };
  const { figs, ...props } = v.props as Record<string, any>;
  return { label: '', ...props, name: (v.type as { name: string }).name, ...(figs && { figs: figs.map(shown) }) };
};

const DRILLS = Object.entries(import.meta.glob<{ default: Drill }>('../../src/drills/*.tsx', { eager: true })).map(([file, mod]) => [/([\w-]+)\.tsx$/.exec(file)![1], mod.default] as const);
const SOLVERS = new Map(Object.entries(import.meta.glob<{ default: Solve[] }>('./units/*.ts', { eager: true })).map(([file, mod]) => [/([\w-]+)\.ts$/.exec(file)![1], mod.default]));
const TIMES = 200;

export const checkAnswers = (school: string) => {
  describe.each(DRILLS.filter(([id]) => (UNIT.get(id)?.grade ?? 'e')[0] === school))('解き直し %s', (id, drill) => {
    it.each(drill.map((make, i) => [i + 1, make] as const))('%i 番目', (i, make) => {
      const solve = SOLVERS.get(id)?.[i - 1];
      expect(solve, `tests/solve/units/${id}.ts に、${i} 番目の計算が無い`).toBeDefined();
      for (let seed = 1; seed <= TIMES; seed++) {
        const [q] = makeSet([make], seed * 31, 1); // 選択肢の並びも、画面と同じように混ざる
        const ask = plain(q.ask);
        const given: Asked = { ask, nums: numbers(ask), fig: shown(q.fig), opts: q.t === 'pick' ? q.opts.map(plain) : [], figs: q.t === 'look' ? q.opts.map(shown) : [] };
        const got = solve!(given);
        const note = `${ask} ${given.fig.label} [${given.opts.join(' / ')}] サイトの答え: ${plain(answer(q))}、計算し直した答え: ${typeof got === 'function' ? '式' : JSON.stringify(got)}`;
        const same = (a: number, b: number) => Math.abs(a - b) < 1e-6;
        if (q.t === 'num' || q.t === 'rods') {
          const all = [got].flat() as number[];
          expect(all.length === q.ans.length && all.every((v, k) => same(v, q.ans[k])), note).toBe(true);
        } else if (q.t === 'frac') expect(same(got as number, q.ans[0] / q.ans[1]), note).toBe(true);
        else if (q.t === 'plot') {
          for (let x = Math.ceil(q.x[0]); x <= q.x[1]; x++) for (let y = Math.ceil(q.y[0]); y <= q.y[1]; y++) {
            const mine = typeof got === 'function' ? same(got(x), y) : (got as P2[]).some((p) => p[0] === x && p[1] === y);
            expect(q.on(x, y), `${note} 点 (${x}, ${y})`).toBe(mine);
          }
        } else expect(typeof got === 'string' ? given.opts.indexOf(got) : got, note).toBe(q.ans);
      }
    });
  });
};
