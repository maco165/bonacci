import type { Solve } from '../check';

/** 直径の 3.14 倍。整数で計算してから 100 で割る */
const around = (across: number) => (across * 314) / 100;
const corners = (name: string) => { const [, ten, one] = /正(十?)([一二三四五六七八九]?)角形/.exec(name)!; return (ten ? 10 : 0) + (one ? '一二三四五六七八九'.indexOf(one) + 1 : 0); };
const given = (ask: string) => { if (!ask.includes('円周率は 3.14 とします')) throw new Error(`円周率の値が書いていない: ${ask}`); };

export default [
  ({ ask, fig }) => { given(ask); return around(Number(/^直径 (\d+) cm の円$/.exec(fig.label)![1])); },
  ({ ask, fig }) => { if (corners(fig.label) !== corners(ask)) throw new Error(`問いと図がちがう: ${ask}`); return 360 / corners(ask); },
  // 中心と、となりの 2 つの頂点は正三角形。1 辺が半径と同じ
  ({ fig }) => { const r = Number(/^半径 (\d+) cm の円/.exec(fig.label)![1]); return r + r + r + r + r + r; },
  ({ ask }) => { given(ask); const r = Number(/^半径 (\d+) c?m の/.exec(ask)![1]); return around(r + r); },
  ({ ask, nums: [round] }) => { given(ask); return Math.round(round * 100) / 314; },
] satisfies Solve[];
