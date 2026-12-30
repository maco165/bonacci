import type { Solve } from '../check';
import { calc, maths, must, near, only } from './lib/calc';

const int = (s: string) => Number(s.replace('−', '-'));
/** 「3, 6, 9, 12, …」や「3 だけ」に書いてある番号 */
const written = (s: string) => s.split(/, | だけ/).filter((t) => /^\d+$/.test(t)).map(Number);
/** 「a_1 = 3」と「a_{n+1} = −2a_n + 3n」から、初めの 5 項 */
const listed = (first: string, next: string) => {
  const step = /^a_\{n\+1\} = (.+)$/.exec(next)![1].replace('a_n', 'x');
  const a = [int(/^a_1 = (.+)$/.exec(first)![1])];
  for (let n = 1; n < 5; n++) a.push(calc(step, { x: a[n - 1], n }));
  return a;
};

export default [
  ({ raw }) => {
    const [first, next, ask] = maths(raw);
    must(ask === 'a_4', raw);
    return listed(first, next)[3];
  },
  // 初めの 5 項が合う式
  ({ raw, rawOpts }) => {
    const [first, next] = maths(raw);
    const a = listed(first, next);
    return only(rawOpts.map((o) => a.every((v, i) => near(calc(maths(o)[0].split(' = ')[1], { n: i + 1 }), v))));
  },
  // 前の量が 0 と 100 のとき、次の量がどうなるかを、書いてある順にたどる
  ({ raw }) => {
    const tank = /^水そうの水を、毎日 (\d+)% 捨ててから、(\d+) L 入れます。\$n\$ 日目に入れたすぐあとの量を/.exec(raw);
    const pond = /^池の魚は、1 年で (\d) 倍にふえます。ふえたあとに、毎年 (\d+) 匹をとります。\$n\$ 年目の終わりの数を/.exec(raw);
    const dose = /^体に入った薬は、1 日たつと (\d+)% だけ残ります。毎日 1 回、(\d+) mg を飲みます。\$n\$ 回目に飲んだすぐあとの量を/.exec(raw);
    const after = (v: number) => {
      if (tank) return v - (v * Number(tank[1])) / 100 + Number(tank[2]);
      if (pond) return v * Number(pond[1]) - Number(pond[2]);
      return (v * Number(dose![1])) / 100 + Number(dose![2]);
    };
    return [(after(100) - after(0)) / 100, after(0)];
  },
  // 左辺の項を最後の項の式から作り、等式そのものも n = 6 まで確かめる
  ({ raw, rawOpts }) => {
    const [claim, ...rest] = maths(raw);
    const [left, right] = claim.split(' = ');
    const [head, last] = left.split(' + … + ');
    const term = (n: number) => calc(last, { n });
    head.split(' + ').forEach((t, i) => must(near(calc(t), term(i + 1)), claim));
    for (let n = 1, sum = 0; n <= 6; n++) must(near(sum += term(n), calc(right, { n })), claim);
    const want = raw.includes('のときの右辺は？') ? (k: number) => calc(right, { n: k + 1 }) : (k: number) => term(k + 1);
    must(rest.at(-1) === 'n = k + 1', raw);
    return only(rawOpts.map((o) => [1, 2, 3, 4, 5].every((k) => near(calc(maths(o)[0], { k }), want(k)))));
  },
  // 倒れたドミノの次を、順に倒していく
  ({ raw, fig, opts }) => {
    const [first, , next] = maths(raw);
    const s = int(/^P\((\d)\)$/.exec(first)![1]);
    const d = int(/^P\(k \+ (\d)\)$/.exec(next)![1]);
    must(fig.label === `1 番から 12 番までのドミノ。${s} 番に色があり、そこから ${s + d} 番へ矢印がある`, fig.label);
    const down = new Set([s]);
    for (let k = 1; k <= 60; k++) if (down.has(k)) down.add(k + d);
    return only(opts.map((o) => {
      const a = written(o);
      const listed = o.endsWith('だけ') ? a : Array.from({ length: 60 }, (_, i) => a[0] + i * (a[1] - a[0]));
      must(a.every((v, i) => v === listed[i]), o);
      return Array.from({ length: 40 }, (_, i) => i + 1).every((k) => listed.includes(k) === down.has(k));
    }));
  },
] satisfies Solve[];
