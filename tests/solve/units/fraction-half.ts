import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

export default [
  // 説明を聞いて選んだものと、切った場所から量った大きさが、どちらも合うか
  ({ ask, nums: [one, n], figs }) => {
    const heard = only(ask, figs.map((f) => f.label === `同じ大きさに ${n} つに分けた ${one} つ分`));
    const seen = only(ask, figs.map(({ cuts, on, label }) => {
      const ends = [0, ...cuts, 1];
      const parts = ends.slice(1).map((v, i) => v - ends[i]);
      if (numbers(label)[0] !== parts.length || label.startsWith('同じ大きさに') !== parts.every((v) => near(v, parts[0]))) throw new Error(`説明と図がちがう: ${label} ${cuts}`);
      return near(parts[on], one / n);
    }));
    if (heard !== seen) throw new Error(`説明と図で、答えがちがう: ${ask}`);
    return seen;
  },
  ({ fig }) => { const [n, k] = numbers(fig.label); return k / n; },
  ({ ask, nums: [all, one, n] }) => { if (one !== 1 || all % n) throw new Error(ask); return all / n; },
  // もとの大きさがちがえば、同じ分数でも、大きさはちがう
  ({ ask, nums: [a, b, c, d], opts }) => {
    const [, big, small] = /^大きい(.+?)の .+小さい(.+?)の /.exec(ask)!;
    if (big !== small || a !== c || b !== d) throw new Error(ask);
    return only(ask, opts.map((o) => {
      if (o.startsWith('いえる')) return false;
      if (o === 'いえない。もとの大きさがちがうから') return true;
      if (o === 'いえない。分けた数がちがうから') return b !== d;
      throw new Error(`知らない選択肢: ${o}`);
    }));
  },
  // 同じ大きさのものが n 個で、全部になる
  ({ ask, nums: [one, n, part] }) => { if (one !== 1) throw new Error(ask); return part * n; },
] satisfies Solve[];
