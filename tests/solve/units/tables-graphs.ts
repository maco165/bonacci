import { type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
/** グラフの説明から、名前ごとの数を取る */
const counts = (label: string) => new Map([...label.split('丸の数は、')[1].matchAll(/([^\s、]+) (\d+)/g)].map((m) => [m[1], Number(m[2])] as const));

export default [
  // 「正」は 5 画。書きかけの字は、書いた画の数
  ({ ask, fig }) => {
    const name = /。(.+)は何人/.exec(ask)![1];
    const line = fig.label.split('。').find((s) => s.startsWith(`${name}は、`))!.slice(name.length + 2);
    const full = Number(/「正」が (\d+) つ/.exec(line)?.[1] ?? 0);
    const part = Number(/書きかけの字が (\d) 画/.exec(line)?.[1] ?? 0);
    if (part > 4 || full + part === 0) throw new Error(line);
    return full * 5 + part;
  },
  ({ fig }) => {
    const row = fig.rows[0].slice(1);
    if (fig.rows.length !== 1 || fig.head.length !== row.length + 1) throw new Error('表の形がちがう');
    return row;
  },
  ({ ask, fig }) => {
    const [, a, b] = /。(.+)は、(.+)より何人多い/.exec(ask)!;
    const n = counts(fig.label);
    if (!(n.get(a)! > n.get(b)!)) throw new Error(`多くない: ${ask} ${fig.label}`);
    return n.get(a)! - n.get(b)!;
  },
  // 1 つずつ、グラフと照らす
  ({ ask, fig, opts }) => {
    const n = counts(fig.label);
    /** 自分より多いもの・少ないものの数 */
    const above = (name: string) => [...n.values()].filter((v) => v > n.get(name)!).length;
    const below = (name: string) => [...n.values()].filter((v) => v < n.get(name)!).length;
    if (new Set(n.values()).size !== n.size) throw new Error(`同じ数があって、順番が決まらない: ${fig.label}`);
    return only(`${ask} ${opts.join(' / ')} ${fig.label}`, opts.map((o) => {
      const more = /^(.+)は、(.+)より (\d+) 人多い$/.exec(o);
      if (more) return n.get(more[1])! - n.get(more[2])! === Number(more[3]);
      const [, rank, name] = /^(いちばん多い|いちばん少ない|2 番目に多い)のは、(.+)$/.exec(o)!;
      if (!n.has(name)) throw new Error(o);
      return rank === 'いちばん多い' ? above(name) === 0 : rank === 'いちばん少ない' ? below(name) === 0 : above(name) === 1;
    }));
  },
  // 合計から、分かっている分を順に引く
  ({ ask, nums: [all], fig }) => {
    const row = fig.rows[0].slice(1) as (number | string)[];
    const total = row.pop();
    if (fig.head.at(-1) !== '合計' || total !== all || row.filter((v) => v === 'ア').length !== 1) throw new Error(`表と問いがちがう: ${ask}`);
    return row.filter((v): v is number => typeof v === 'number').reduce((rest, v) => rest - v, all);
  },
] satisfies Solve[];
