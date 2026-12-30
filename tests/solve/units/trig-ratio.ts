import { numbers, type Solve } from '../check';

const rad = (deg: number) => (deg * Math.PI) / 180;
const FN: Record<string, (t: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
/** 選択肢の式 (−√3/2、1/√2、−cos 40°) を、小数にする */
const value = (s: string): number => {
  const t = s.replace('−', '-');
  const m = /^(-?)(sin|cos|tan) (\d+)°$/.exec(t);
  if (m) return (m[1] ? -1 : 1) * FN[m[2]](rad(Number(m[3])));
  return Function(`return ${t.replace(/√(\d+)/g, 'Math.sqrt($1)')}`)();
};
const only = (list: boolean[]) => { if (list.filter(Boolean).length !== 1) throw new Error(`合う選択肢が ${list.filter(Boolean).length} つ`); return list.indexOf(true); };

export default [
  // sin は 高さ ÷ 斜辺、cos は 底辺 ÷ 斜辺、tan は 高さ ÷ 底辺
  ({ ask, fig }) => {
    const [base, high, slope] = numbers(fig.label);
    if (Math.abs(Math.hypot(base, high) - slope) > 1e-9) throw new Error(`直角三角形にならない: ${fig.label}`);
    return ask.includes('sin') ? high / slope : ask.includes('cos') ? base / slope : high / base;
  },
  // 角を求めてから、別の三角比を計算する (鋭角なので 1 つに決まる)
  ({ ask, nums: [a, b] }) => {
    const [, given, want] = /(sin|cos|tan) θ = .+(sin|cos|tan) θ の値/.exec(ask)!;
    const t = { sin: Math.asin, cos: Math.acos, tan: Math.atan }[given]!(a / b);
    return FN[want](t);
  },
  // 半径 r の円の上の点 (x, y) なら、sin は y/r、cos は x/r、tan は y/x
  ({ ask, fig }) => {
    const [r] = numbers(ask);
    const [x, y] = numbers(/\((.+?)\)/.exec(fig.label)![1]);
    if (Math.abs(Math.hypot(x, y) - r) > 1e-9) throw new Error(`円の上に無い: ${fig.label}`);
    return ask.includes('sin') ? y / r : ask.includes('cos') ? x / r : y / x;
  },
  ({ ask, opts }) => { const v = value(/^(\w+ \d+°)/.exec(ask)![1]); return only(opts.map((o) => Math.abs(value(o) - v) < 1e-9)); },
  // 使う値は、問いの文に書いてあるものを使う
  ({ ask, nums }) => {
    if (ask.includes('リフト')) { const [, slope, , sin] = nums; return slope * sin; }
    const [far, , eye, , tan] = nums;
    return far * tan + eye;
  },
] satisfies Solve[];
