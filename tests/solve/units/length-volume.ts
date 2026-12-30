import { type Solve } from '../check';

/** 1 つの大きい単位が、小さい単位のいくつ分か */
const IN: Record<string, number> = { 'cm mm': 10, 'm cm': 100, 'L dL': 10, 'dL mL': 100, 'L mL': 1000 };
/** 身の回りの物の、だいたいの大きさ。長さは mm、かさは mL (先に自分で決めた値) */
const ABOUT: Record<string, [low: number, high: number]> = {
  '米つぶの長さ': [4, 8],
  'ノートの厚さ': [2, 10],
  'はがきの横の長さ': [95, 110],
  '鉛筆の長さ': [100, 190],
  '教室の横の長さ': [6000, 11000],
  '電柱の高さ': [7000, 16000],
  'プールの長さ': [20000, 50000],
  '大さじ 1 ぱいの水': [15, 15],
  '小さい紙パックのジュース': [100, 250],
  'コップの水のかさ': [100, 350],
  '小さいペットボトルのお茶': [280, 600],
  'バケツの水のかさ': [4000, 15000],
  'ふろの水のかさ': [150000, 350000],
};
const SIZE: Record<string, number> = { mm: 1, cm: 10, m: 1000, mL: 1, dL: 100, L: 1000 };

export default [
  // 左の端は、ものさしの 0 にそろっている
  ({ fig }) => {
    const [, cm, mm] = /数字は 1 cm ごとで、その間は 10 目もり。テープの左の端は 0、右の端は (\d+) から (\d) 目もり進んだ所$/.exec(fig.label)!.map(Number);
    if (cm * 10 + mm !== fig.mm) throw new Error(`説明と図がちがう: ${fig.label}`);
    return [cm, mm];
  },
  // 1 目もりは 1 dL。10 dL で 1 L
  ({ fig }) => {
    const [, waters] = /^10 dL のます。1 つは 10 目もり。(.+)$/.exec(fig.label)!;
    const all = waters.split('、').reduce((sum, water) => sum + (water === 'いっぱい' ? 10 : Number(/^下から (\d) 目もり$/.exec(water)![1])), 0);
    if (all !== fig.cups.reduce((a: number, b: number) => a + b, 0)) throw new Error(fig.label);
    return [Math.floor(all / IN['L dL']), all % IN['L dL']];
  },
  ({ ask }) => {
    const [, a, big, b, small, want] = /^(\d+) (\w+) (\d+) (\w+) は、何 (\w+)？$/.exec(ask)!;
    const each = IN[`${big} ${small}`];
    if (!each || want !== small || Number(b) >= each) throw new Error(ask);
    return Number(a) * each + Number(b);
  },
  // それぞれの単位を当てはめて、身の回りの大きさに合うものを選ぶ
  ({ ask, opts }) => {
    const [, what, n] = /^(.+)は (\d+) □ です/.exec(ask)!;
    if (!ABOUT[what]) throw new Error(`大きさの表に無い: ${what}`);
    const fit = opts.filter((o) => Number(n) * SIZE[o] >= ABOUT[what][0] && Number(n) * SIZE[o] <= ABOUT[what][1]);
    if (fit.length !== 1) throw new Error(`合う単位が ${fit.length} 個: ${ask}`);
    return fit[0];
  },
  ({ ask, nums: [a, b, c, d] }) => {
    const [, big, small] = /全部で何 (\w+) 何 (\w+)？$/.exec(ask)!;
    const each = IN[`${big} ${small}`];
    const all = a * each + b + c * each + d;
    return [Math.floor(all / each), all % each];
  },
] satisfies Solve[];
