import { type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
/** 「丸の数は、赤 8」「赤 8 個」「赤の列に 2 つ」「赤の列は、小さい絵が 4 つ」から、名前ごとの数を取る */
const counts = (text: string) => new Map([...text.replace(/^.*丸の数は、/, '').matchAll(/([^\s、。]+?)(?:の列に| の列に|の列は、(?:大きい|小さい)絵が)? (\d+)(?= (?:個|枚|匹|つ)|、|$)/g)].map((m) => [m[1], Number(m[2])] as const));

export default [
  ({ ask, fig }) => counts(fig.label).get(/。(.+)は何/.exec(ask)![1])!,
  ({ ask, fig }) => {
    const all = [...counts(fig.label).values()].sort((a, b) => a - b);
    if (all.length < 3 || all[0] === all[1] || all.at(-1) === all.at(-2)) throw new Error(`いちばんが 1 つに決まらない: ${ask} ${fig.label}`);
    return all.at(-1)! - all[0];
  },
  ({ fig }) => {
    const seen = fig.label.split('左上から順に、')[1].split('、');
    if (seen.some((s) => !['丸', '三角', '四角'].includes(s))) throw new Error(fig.label);
    return ['丸', '三角', '四角'].map((s) => seen.filter((v) => v === s).length);
  },
  ({ ask, figs }) => {
    const want = counts(ask);
    return only(ask, figs.map((f) => {
      const got = counts(f.label);
      if (want.size !== 3 || [...got.keys()].join() !== [...want.keys()].join()) throw new Error(`図の名前が問いとちがう: ${ask} ${f.label}`);
      return [...want].every(([name, n]) => got.get(name) === n);
    }));
  },
  // 絵の大きさではなく、絵の数で比べる
  ({ ask, fig, opts }) => {
    const [, a, b] = /。(.+?)と(.+?)は、どちらが多い/.exec(ask)!;
    const got = counts(fig.label);
    const [na, nb] = [got.get(a)!, got.get(b)!];
    if (na === undefined || nb === undefined) throw new Error(fig.label);
    return only(ask, opts.map((o) => (o === a ? na > nb : o === b ? nb > na : na === nb)));
  },
] satisfies Solve[];
