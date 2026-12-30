import type { Solve } from '../check';
import { alike, calc, maths, must, near, only, rule } from './lib/calc';

type F = (x: number) => number;
const AT = [0.13, 0.62, 1.37, 2.9, 3.8];
/** 図の説明が、その曲線に合っているか。x の範囲、通る点、上がるか下がるか */
const fits = (label: string, { f, from, to }: { f: F; from?: number; to?: number }) => {
  const up = label.includes('右上がり');
  if (label.startsWith('x > 0')) return from! > 0 && near(f(1), 0) && f(2) > f(1) === up;
  if (label.startsWith('x < 0')) return to! < 0 && near(f(-1), 0) && f(-1) > f(-2) === up;
  return from === undefined && near(f(0), 1) && f(-9) > 0 && f(9) > 0 && f(1) > f(0) === up;
};
/** 「x > 4」「0 < x < 4」の範囲に、その x が入るか */
const inside = (s: string, x: number) => {
  const m = s.split(/ ([<>]) /);
  return m.every((sign, i) => i % 2 === 0 || (sign === '<' ? calc(m[i - 1], { x }) < calc(m[i + 1], { x }) : calc(m[i - 1], { x }) > calc(m[i + 1], { x })));
};

export default [
  // log_a M は、a を何乗すると M になるか
  ({ raw, fig }) => {
    const [curve, ask] = maths(raw);
    const v = calc(ask);
    const y = rule(curve);
    const [px, py] = fig.points[0].at;
    must(alike(fig.curves[0].f, y) && near(py, y(v)) && near(px, v), `図の点と合わない: ${fig.label}`);
    return v;
  },
  // 真数は正だけ。(1, 0) を通り、底が 1 より大きければ右上がり
  ({ raw, figs }) => {
    const y = rule(maths(raw)[0]);
    figs.forEach((f) => must(fits(f.label, f.curves[0]), f.label));
    const said = only(figs.map((f) => f.label === `x > 0 の所だけにあり、(1, 0) を通る、右${y(2) > y(1) ? '上' : '下'}がりの曲線`));
    must(said === only(figs.map((f) => f.curves[0].from > 0 && alike(f.curves[0].f, y, AT))), '説明と図がちがう');
    return said;
  },
  // x が 0 以下では、対数が無い。境目を避けた x を順に入れて、選択肢の範囲をくらべる
  ({ raw, fig, rawOpts }) => {
    const [, left, sign, right] = /^(.+) ([<>]) (.+)$/.exec(maths(raw)[0])!;
    const [f, line] = [rule(left), calc(right)];
    must(alike(fig.curves[0].f, f, AT) && near(fig.curves[1].f(0), line) && fig.label.endsWith(`直線 y = ${right}`), fig.label);
    const xs = [-20, -1.5, -0.2, 0.04, 0.3, 0.45, 0.8, 1.5, 2.5, 3.5, 5, 7, 8.5, 9.5, 12, 30];
    return only(rawOpts.map((o) => xs.every((x) => inside(maths(o)[0], x) === (x > 0 && (sign === '<' ? f(x) < line : f(x) > line)))));
  },
  // 和は積、差は商の対数
  ({ raw }) => calc(maths(raw)[0]),
  // けた数は、数をそのまま計算して数える。与えられた対数の値からも、同じ答えになるはず
  ({ raw }) => {
    const [power, given] = maths(raw);
    const [, a, k] = /^(\d)\^\{(\d+)\}$/.exec(power)!;
    const digits = String(BigInt(a) ** BigInt(k)).length;
    must(given.startsWith(`log_{10} ${a} = `) && Math.floor(Number(k) * Number(given.split(' = ')[1])) + 1 === digits, given);
    return digits;
  },
] satisfies Solve[];
