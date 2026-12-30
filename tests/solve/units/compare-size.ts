import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};

export default [
  // 2 本ともまっすぐで、左か右の端がそろっていれば、反対の端で比べられる
  ({ ask, figs }) => only(ask, figs.map(({ label }) => {
    if (label.includes('ななめ')) return false;
    const [red, blue, shift = 0] = numbers(label);
    const [r, b] = [label.includes('赤が、右へ') ? shift : 0, label.includes('青が、右へ') ? shift : 0];
    if (label.includes('左の端がそろっている') !== (r === b)) throw new Error(`ずれの説明が無い: ${label}`);
    return r === b || r + red === b + blue;
  })),
  ({ ask, fig }) => {
    const [, first, second] = numbers(fig.label);
    const names = [...fig.label.matchAll(/([^。、]+)のテープは/g)].map((m) => m[1]);
    if (!ask.startsWith(`${names[0]}の幅と${names[1]}の幅`)) throw new Error(`図の名前が問いとちがう: ${ask}`);
    return Math.abs(first - second);
  },
  // 赤と青を、段ごとに足す
  ({ ask, fig }) => {
    const sum = (color: string) => [...fig.label.matchAll(new RegExp(`${color} (\\d+) 個`, 'g'))].reduce((n, m) => n + Number(m[1]), 0);
    const [red, blue] = [sum('赤'), sum('青')];
    if (red === blue) throw new Error(`同じ広さになっている: ${ask}`);
    if (red !== fig.hi.length || red + blue !== fig.at.length) throw new Error('図と説明の数がちがう');
    return Math.max(red, blue);
  },
  // まだ入るなら、移した先のほうが大きい。あふれたなら、元のほうが大きい
  ({ ask, opts }) => {
    const [, from, to] = /^(.+)いっぱいの水を、空の(.+?)に(?:全部移|移す)/.exec(ask)!;
    const big = ask.includes('まだ水が入ります') ? to : ask.includes('途中であふれました') ? from : '';
    return only(ask, opts.map((o) => o === big));
  },
  // 歩幅や手の大きさは人によってちがうので、数だけでは決まらない
  ({ ask, opts }) => { if (!/それぞれ自分の(手|歩幅)で/.test(ask)) throw new Error(ask); return opts.indexOf('これだけでは、分からない'); },
] satisfies Solve[];
