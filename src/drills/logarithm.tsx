import { Plane } from '../lib/charts';
import { look, n, num, pick, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { tidy } from '../lib/svg';

const [HALF, THIRD] = [1 / 2, 1 / 3];
/** 対数の底の書き方。log の右下に付ける */
const sub = (a: number) => (a < 1 ? `{${fr(1, Math.round(1 / a))}}` : `${a}`);
/** 指数の底の書き方 */
const base = (a: number) => (a < 1 ? `(${bare(a)})` : `${a}`);
const bare = (a: number) => (a < 1 ? fr(1, Math.round(1 / a)) : `${a}`);

export default [
  // 対数の意味。y = a^x のグラフを、高さから横に読む
  (r) => {
    const [a, k] = r.pick([[2, 1], [2, 2], [2, 3], [2, -1], [3, 1], [3, 2], [HALF, 1], [HALF, -1], [HALF, -2], [HALF, -3], [THIRD, -1], [THIRD, -2]]);
    const M = a ** k;
    const m = M < 1 ? fr(1, Math.round(1 / M)) : String(Math.round(M));
    return num(`図は $y = ${base(a)}^x$ のグラフです。$log_${sub(a)} ${m}$ の値は？`, k, `$log_${sub(a)} ${m}$ は、$${bare(a)}$ を何乗すると $${m}$ になるかを表す数です。グラフの高さが $${m}$ になる $x$ を読みます。$${base(a)}^{${n(k)}} = ${m}$ なので、${n(k)}`, {
      neg: true,
      fig: <Plane x={[-4, 4]} y={[0, 10]} h={230} num={1} yt={[]} curves={[{ f: (x) => a ** x, c: 'blue' }]} points={[{ at: [k, M], name: `高さ $${m}$`, d: [a > 1 ? -8 : 8, -8] }]} label={`$y = ${base(a)}^x$ のグラフ。高さが $${m}$ の点に印がある`} />,
    });
  },
  // グラフを選ぶ
  (r) => {
    const a = r.pick([2, 3, HALF, THIRD]);
    const b = a > 1 ? a : Math.round(1 / a);
    const log = (x: number) => Math.log(x) / Math.log(a);
    const draw = (curve: { f: (x: number) => number; from?: number; to?: number }, label: string) => <Plane small x={[-4, 4]} y={[-4, 4]} num={0} xt={[[1, '1']]} yt={[[1, '1']]} curves={[{ ...curve, c: 'blue' }]} label={label} />;
    const way = (up: boolean) => (up ? '右上がり' : '右下がり');
    return look(`$y = log_${sub(a)} x$ のグラフは？`, [
      draw({ f: log, from: 0.004 }, `$x > 0$ の所だけにあり、$(1, 0)$ を通る、${way(a > 1)}の曲線`),
      draw({ f: (x) => -log(x), from: 0.004 }, `$x > 0$ の所だけにあり、$(1, 0)$ を通る、${way(a < 1)}の曲線`),
      draw({ f: (x) => a ** x }, `いつも $x$ 軸より上にあり、$(0, 1)$ を通る、${way(a > 1)}の曲線`),
      draw({ f: (x) => log(-x), to: -0.004 }, `$x < 0$ の所だけにあり、$(−1, 0)$ を通る、${way(a < 1)}の曲線`),
    ], `$log_${sub(a)} 1 = 0$, $log_${sub(a)} ${b} = ${a > 1 ? 1 : '−1'}$ です。だから、$(1, 0)$ と $(${b}, ${a > 1 ? 1 : '−1'})$ を通ります。正の数を何乗しても正なので、$x$ は正の所だけです。`);
  },
  // グラフで不等式を解く。log の中は正
  (r) => {
    const [a, k] = r.pick([[2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [HALF, -1], [HALF, -2], [HALF, -3], [THIRD, -1], [THIRD, -2]]);
    const [low, M, m] = [r.pick([true, false]), Math.round(a ** k), Math.abs(k)];
    const inside = a > 1 === low; // 0 と M のあいだか
    const [near, far] = [`$0 < x < ${M}$`, `$x > ${M}$`];
    return pick(`図を見て、$log_${sub(a)} x ${low ? '<' : '>'} ${n(k)}$ となる $x$ の範囲を選んでください。`, [inside ? near : far, inside ? far : near, `$x < ${M}$`, inside ? `$0 < x < ${m}$` : `$x > ${m}$`], `$log_${sub(a)} x = ${n(k)}$ となるのは、$x = ${base(a)}^{${n(k)}} = ${M}$。グラフが直線より${low ? '下' : '上'}にあるのは、その${inside ? '左側です。$x$ は正の数なので' : '右側なので'}、${inside ? near : far}`, {
      fig: <Plane x={[-1, 10]} y={[-4, 4]} h={220} num={1} yt={[]} curves={[{ f: (x) => Math.log(x) / Math.log(a), from: 0.004, c: 'blue' }, { f: () => k, c: 'red', name: `$y = ${n(k)}$`, at: M > 7 ? 0.24 : 0.92 }]} label={`$y = log_${sub(a)} x$ のグラフと、直線 $y = ${n(k)}$`} />,
    });
  },
  // 対数の性質
  (r) => {
    if (r.pick([true, false])) {
      const [a, p, q, k] = r.pick([[6, 4, 9, 2], [6, 2, 3, 1], [6, 3, 12, 2], [6, 2, 18, 2], [6, 9, 24, 3], [10, 4, 25, 2], [10, 2, 5, 1], [10, 5, 20, 2], [10, 2, 50, 2], [10, 8, 125, 3], [12, 3, 4, 1], [12, 3, 48, 2], [12, 9, 16, 2], [15, 9, 25, 2]]);
      return num(`$log_{${a}} ${p} + log_{${a}} ${q}$ の値は？`, k, `たし算は、log の中のかけ算にまとめられます。$log_{${a}} (${p} × ${q}) = log_{${a}} ${p * q}$ で、$${a}^${k} = ${p * q}$ なので、${k}`);
    }
    const [a, k, q] = [r.pick([2, 3]), r.int(2, 4), r.pick([5, 7, 11, 10])];
    const p = a ** k * q;
    return num(`$log_${a} ${p} − log_${a} ${q}$ の値は？`, k, `ひき算は、log の中のわり算にまとめられます。$log_${a} (${p} ÷ ${q}) = log_${a} ${a ** k}$ で、$${a}^${k} = ${a ** k}$ なので、${k}`);
  },
  // 常用対数と、けた数
  (r) => {
    const [a, one] = r.pick([[2, 0.301], [3, 0.4771]]);
    const k = r.pick([20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100]);
    const v = tidy(k * one);
    const digits = Math.floor(v) + 1;
    const show = one.toFixed(4);
    return num(`$${a}^{${k}}$ は何けたの数？ $log_{10} ${a} = ${show}$ とします。`, digits, `底が 10 の対数 (常用対数) で考えます。$log_{10} ${a}^{${k}} = ${k} × ${show} = ${v}$ です。$10^{${digits - 1}}$ 以上、$10^{${digits}}$ より小さい数なので、${digits} けたです。`, { unit: 'けた' });
  },
] satisfies Drill;
