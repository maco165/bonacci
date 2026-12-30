import type { Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
/** 「犬 35%、ねこ 30%」を、名前と割合の表にする。合わせて 100% になることも確かめる */
const shares = (s: string) => {
  const all = new Map([...s.matchAll(/([^、。:\s]+) (\d+)%/g)].map((m) => [m[1], Number(m[2])]));
  if ([...all.values()].reduce((a, b) => a + b, 0) !== 100) throw new Error(`合わせて 100% にならない: ${s}`);
  return all;
};
/** 帯グラフの行。「5 年前: …」ごとに分ける */
const rows = (label: string) => label.replace('帯グラフ。', '').split('。').map(shares);

/**
 * 伝えたいことの言葉から、合うグラフを決める。
 * 1 つの量が時間とともに変わる様子なら折れ線、全体の中の割合なら円、別々のものの数や長さそのものなら棒
 */
const FITS: Record<string, RegExp> = {
  折れ線グラフ: /(の間に|から.+までに)どう(変わった|のびた)か/,
  円グラフ: /割合|全体の何 %/,
  棒グラフ: /^\d つの.+それぞれ何(さつ|人| km)/,
};

export default [
  // 目もりは 1 周で 100。区切りの始めと終わりの目もりの差を読む
  ({ ask, fig }) => {
    const name = /。(.+)の割合は何 %？$/.exec(ask)![1];
    const parts = [...fig.label.replace('円グラフ。', '').matchAll(/([^、]+)は (\d+) から (\d+) の目もりまで/g)].map((m) => ({ name: m[1], from: Number(m[2]), to: Number(m[3]) }));
    if (parts[0].from !== 0 || parts.at(-1)!.to !== 100 || parts.some((p, i) => i && p.from !== parts[i - 1].to)) throw new Error(`1 周がつながらない: ${fig.label}`);
    const part = parts.find((p) => p.name === name)!;
    return part.to - part.from;
  },
  ({ ask, nums: [all], fig }) => {
    const [, more, less] = /。(.+)と答えた人は、(.+)と答えた人より何人多い？$/.exec(ask)!;
    const part = shares(fig.label);
    return (all * part.get(more)!) / 100 - (all * part.get(less)!) / 100;
  },
  // 10 年前、5 年前、今年と、ずっと同じ向きに変わるもの
  ({ ask, fig, opts }) => {
    const [old, mid, now] = rows(fig.label);
    const up = ask.includes('増え続けている');
    if (up === ask.includes('減り続けている') || !/^帯グラフ。10 年前: .+。5 年前: .+。今年: /.test(fig.label)) throw new Error(ask);
    return only(ask, opts.map((o) => { const [a, b, c] = [old, mid, now].map((r) => r.get(o)!); return up ? a < b && b < c : a > b && b > c; }));
  },
  // 表の人数を、全体の何 % かに直して、3 つとも合うものを選ぶ。「○○を伝えます」は、当てはまるグラフがちょうど 1 つかも確かめる
  ({ ask, fig, figs, opts }) => {
    if (ask.endsWith('を伝えます。いちばん合うグラフは、どれ？')) return only(ask, opts.map((o) => FITS[o].test(ask)));
    const men = [...fig.label.matchAll(/([^、。]+) (\d+) 人/g)].map((m) => [m[1], Number(m[2])] as const);
    const all = men.reduce((s, m) => s + m[1], 0);
    return only(ask, figs.map((f) => { const part = shares(f.label); return men.length === part.size && men.every(([k, v]) => v * 100 === part.get(k)! * all); }));
  },
  // 割合ではなく、人数に直して比べる
  ({ ask, nums: [, before, after], fig, opts }) => {
    const name = ask.includes('本が好き') ? '好き' : ask.includes('犬をかいたい') ? '犬' : ask.includes('バスで通う') ? 'バス' : '';
    const [old, now] = rows(fig.label);
    const [a, b] = [before * old.get(name)!, after * now.get(name)!];
    return only(ask, opts.map((o) => { if (!['増えた', '減った', '変わらない'].includes(o)) throw new Error(o); return o === (b > a ? '増えた' : b < a ? '減った' : '変わらない'); }));
  },
] satisfies Solve[];
