import type { Solve } from '../check';

const num = (s: string) => Number(s.replace('−', '-'));
type Side = { at: number; closed: boolean };
/** 数直線の説明 (「−3 の塗った丸から、2 の空いた丸まで」「4 の空いた丸から左へ続く」) から、左の端と右の端。塗った丸はその数を含み、空いた丸は含まない */
const ends = (label: string) => {
  const side = (m: RegExpExecArray | null): Side | null => m && { at: num(m[1]), closed: m[2] === '塗った丸' };
  return { low: side(/(−?\d+) の(塗った丸|空いた丸)から(?:、|右へ)/.exec(label)), high: side(/(−?\d+) の(塗った丸|空いた丸)(?:まで|から左へ)/.exec(label)) };
};
const inside = (x: number, low: Side | null, high: Side | null) => (!low || x > low.at || (low.closed && x === low.at)) && (!high || x < high.at || (high.closed && x === high.at));
/** ax + b > c を解く。負の数で割ると、向きが変わる */
const solve = (s: string) => {
  const m = /^(−?\d*)x(?: ([+−]) (\d+))? ([<>≤≥]) (−?\d+)$/.exec(s);
  if (!m) throw new Error(`読めない不等式: ${s}`);
  const a = m[1] === '' ? 1 : m[1] === '−' ? -1 : num(m[1]);
  const b = m[2] ? (m[2] === '+' ? 1 : -1) * Number(m[3]) : 0;
  const turned = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' }[m[4]]!;
  return { sign: a < 0 ? turned : m[4], at: (num(m[5]) - b) / a };
};

export default [
  // 端の丸の種類から、不等号を決める
  ({ fig }) => {
    const { low, high } = ends(fig.label);
    const n = (v: number) => String(v).replace('-', '−');
    if (low && high) return `${n(low.at)} ${low.closed ? '≤' : '<'} x ${high.closed ? '≤' : '<'} ${n(high.at)}`;
    return low ? `x ${low.closed ? '≥' : '>'} ${n(low.at)}` : `x ${high!.closed ? '≤' : '<'} ${n(high!.at)}`;
  },
  ({ ask }) => { const { sign, at } = solve(ask.replace(' の解は？', '')); return `x ${sign} ${String(at).replace('-', '−')}`; },
  // −5 から 5 までの整数で、両方に入るものを数える
  ({ fig }) => { const { low, high } = ends(fig.label); return Array.from({ length: 11 }, (_, i) => i - 5).filter((x) => inside(x, low, high)).length; },
  // 2 つを別々に解いて、重なりの両端
  ({ ask }) => {
    const both = /^(.+) と (.+) を両方とも満たす/.exec(ask)!.slice(1).map(solve);
    const [low, high] = [both.find((s) => /[>≥]/.test(s.sign))!, both.find((s) => /[<≤]/.test(s.sign))!];
    if (!(low.at < high.at)) throw new Error(`重ならない: ${ask}`);
    return [low.at, high.at];
  },
  // 1 つずつ増やして、条件に合うかを見る
  ({ ask, nums }) => {
    if (ask.startsWith('入園料')) {
      const [, fee, group, off] = nums;
      const pay = (fee * group * (10 - off)) / 10;
      for (let n = 1; n < group; n++) if (n * fee > pay) return n;
      throw new Error('団体のほうが安くなる人数が無い');
    }
    const [, each, fixed, , limit] = nums;
    let n = 0;
    while (each * (n + 1) + fixed <= limit) n++;
    return n;
  },
] satisfies Solve[];
