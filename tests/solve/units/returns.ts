import type { Solve } from '../check';
import { must, near } from './lib/calc';
import { exact, num, run, signed, told } from './lib/moves';

export default [
  // 1 年ずつ、その年の始めの額に率を掛けて、増えた分を足す
  ({ ask }) => {
    const [, start, a, up, b, up2] = /^例として、(\d+) 万円の資産が、1 年目に (\d+)% (上がり|下がり)、2 年目に (\d+)% (上がり|下がり)ました。2 年後は何万円？$/.exec(ask)!;
    return exact(run(Number(start), [signed(a, up), signed(b, up2)]), 0, ask);
  },
  // となりあう 2 つの点を読み、増えた額を、始めの額で割る
  ({ ask, fig }) => {
    const [, from, to] = /^図は、ある資産の額の例です。(始め|\d 年後)から (\d 年後)までの 1 年の収益率 \(増えた額 ÷ その 1 年の始めの額\) は何 %？ 減ったときは、− を付けて答えてください。$/.exec(ask)!;
    const list = told(fig);
    const at = list.findIndex(([name]) => name === from);
    must(at >= 0 && list[at + 1][0] === to, ask);
    const [a, b] = [list[at][1], list[at + 1][1]];
    const rate = exact(((b - a) / a) * 100, 0, `${ask} ${fig.label}`);
    must(near(run(a, [rate]), b), ask);
    return rate;
  },
  // 100 から始めて、3 年動かす
  ({ ask, fig }) => {
    must(ask === '図は、ある資産の 1 年ごとの収益率の例です。3 年を通した収益率は何 %？ 減ったときは、− を付けて答えてください。', ask);
    const list = told(fig);
    must(list.map(([name]) => name).join() === '1 年目,2 年目,3 年目', fig.label);
    return exact(run(100, list.map(([, v]) => v)) - 100, 0, fig.label);
  },
  // 同じ率で 2 年動かして、同じ額になる率を、まん中を試しながらさがす
  ({ ask }) => {
    const [, a, up, b, up2] = /^例として、ある資産が 1 年目に (\d+)% (上がり|下がり)、2 年目に (\d+)% (上がり|下がり)ました。2 年とも同じ率で動いたとして、2 年後の額がこれと同じになるのは、1 年あたり何 % のとき？ 減るときは、− を付けて答えてください。$/.exec(ask)!;
    const goal = run(100, [signed(a, up), signed(b, up2)]);
    let [low, high] = [-100, 300];
    for (let k = 0; k < 80; k++) { const mid = (low + high) / 2; if (run(100, [mid, mid]) < goal) low = mid; else high = mid; }
    const rate = Math.round(low);
    must(near(run(100, [rate, rate]), goal), `${ask} ${low}`);
    return rate;
  },
  ({ ask, fig }) => {
    const [, said] = /^表は、2 つの資産の 1 年ごとの収益率の例です。平均は、どちらも (−?\d+)% です。始めの額が同じなら、2 年後の額が大きいのは？$/.exec(ask)!;
    const [a1, a2, b1, b2] = /^1 年目と 2 年目の収益率の表。A は (−?\d+)%、(−?\d+)%。B は (−?\d+)%、(−?\d+)%$/.exec(fig.label)!.slice(1).map(num);
    must([a1, a2].join() === fig.a.join() && [b1, b2].join() === fig.b.join() && (a1 + a2) / 2 === num(said) && (b1 + b2) / 2 === num(said), `${ask} ${fig.label}`);
    const [a, b] = [run(100, [a1, a2]), run(100, [b1, b2])];
    return near(a, b) ? 'どちらも同じ' : a > b ? 'A' : 'B';
  },
] satisfies Solve[];
