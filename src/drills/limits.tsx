import { Plane, type P2 } from '../lib/charts';
import { expr, frac, look, n, num, pick, rat, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range } from '../lib/svg';

const round = (v: number) => Math.round(v * 100) / 100;

export default [
  // 分数の形の数列。いちばん高い次数で割る
  (r) => {
    const [k, c, d] = [r.signed(6, [1]), r.int(1, 4), r.signed(5)];
    const b = r.signed(5, [k * d]); // 約分して数だけになる組を避ける
    const two = r.pick([true, false]);
    const [top, low] = two ? [expr([k * c, b, 0], 'n'), expr([c, 0, d], 'n')] : [expr([k * c, b], 'n'), expr([c, d], 'n')];
    const small = two ? `$${fr(Math.abs(b), 'n')}$ と $${fr(Math.abs(d), 'n^2')}$` : `$${fr(Math.abs(b), 'n')}$ と $${fr(Math.abs(d), 'n')}$`;
    return num(`数列の極限 $lim_{n→∞} ${fr(top, low)}$ は？`, k, `分母と分子を $${two ? 'n^2' : 'n'}$ で割ります。残りの項は、${small} の形になって 0 に近づくので、$${n(k * c)} ÷ ${c} = ${n(k)}$`, { neg: true });
  },
  // r^n のグラフを選ぶ
  (r) => {
    const [s, big] = [r.pick([0.6, 0.7, 0.8]), r.pick([1.1, 1.15])];
    const right = r.pick([s, -s, s, -s, big, -big]);
    const draw = (v: number) => {
      const all = range(1, 8).map((k): P2 => [k, v ** k]);
      return <Plane small x={[0, 8.6]} y={[-2, 2]} h={130} xt={[[4, '4'], [8, '8']]} yt={[[1, '1'], [-1, '−1']]} names={['$n$', '$r^n$']} points={all.filter((p) => Math.abs(p[1]) <= 2).map((at) => ({ at, c: 'blue' }))} label={`$n = 1, 2, 3, 4$ の点の高さが、${all.slice(0, 4).map((p) => n(round(p[1]))).join('、')} のグラフ`} />;
    };
    const why = right > 1 ? '1 より大きいので、$r^n$ は限りなく大きくなります。収束しないことを、発散といいます。'
      : right < -1 ? '−1 より小さいので、$r^n$ は正と負を交互にとり、0 から離れていきます。収束しないことを、発散といいます。'
      : `−1 と 1 の間にあるので、$r^n$ は 0 に近づきます。${right > 0 ? '$r$ が正なので、値はいつも正です。' : '$r$ が負なので、正と負を交互にとります。'}`;
    return look(`$r = ${n(right)}$ のとき、$n$ と $r^n$ の関係を点で表したグラフは？`, [right, ...[s, -s, big, -big].filter((v) => v !== right)].map(draw), `$r$ が ${why}`);
  },
  // 無限等比級数の和。和が整数になる組
  (r) => {
    const [a, p, q] = r.pick([[1, 1, 2], [2, 1, 2], [3, 1, 2], [4, 1, 2], [2, 1, 3], [4, 1, 3], [6, 1, 3], [1, 2, 3], [2, 2, 3], [3, 1, 4], [6, 1, 4], [3, -1, 2], [6, -1, 2], [9, -1, 2], [4, -1, 3], [8, -1, 3]]);
    const sum = (a * q) / (q - p);
    const sign = p < 0 ? '−' : '+';
    const part = range(1, 8).map((k): P2 => [k, sum * (1 - (p / q) ** k)]);
    return num(`無限等比級数 $${a} ${sign} ${rat(a * Math.abs(p), q)} + ${rat(a * p * p, q * q)} ${sign} …$ の和は？ 図は、初めの $n$ 個の和 $S_n$ のグラフです。`, sum, `最初の数が ${a}、公比が $${rat(p, q)}$ です。公比が −1 と 1 の間にあるので、和は $${a} ÷ (1 ${p < 0 ? '+' : '−'} ${rat(Math.abs(p), q)}) = ${sum}$`, { fig: <Plane x={[0, 8.6]} y={[0, 10]} h={190} xt={[2, 4, 6, 8].map((v) => [v, n(v)])} yt={[2, 4, 6, 8, 10].map((v) => [v, n(v)])} names={['$n$', '$S_n$']} points={part.map((at) => ({ at, c: 'blue' }))} label={`初めの $n$ 個の和 $S_n$ のグラフ。$n = 1, 2, 3, 4$ の点の高さは、${part.slice(0, 4).map((v) => n(round(v[1]))).join('、')}`} /> });
  },
  // 収束の条件
  (r) => {
    const kind = r.pick(['over', 'shift', 'times']);
    const k = r.int(2, 5);
    const between = (a: string, b: string, or = '<') => `$${a} ${or} x ${or} ${b}$`;
    if (kind === 'over') return pick(`無限等比級数 $1 + ${fr('x', k)} + ${fr('x^2', k * k)} + …$ が収束する、$x$ の範囲は？`, [between(n(-k), n(k)), between(n(-k), n(k), '≤'), between('0', n(k)), `$x < ${n(-k)}$, $x > ${k}$`], `公比は $${fr('x', k)}$ です。収束するのは、公比が −1 より大きく 1 より小さいときです (ほかは発散します)。$−1 < ${fr('x', k)} < 1$ から ${between(n(-k), n(k))}`);
    if (kind === 'shift') return pick(`無限等比級数 $1 + (x − ${k}) + (x − ${k})^2 + …$ が収束する、$x$ の範囲は？`, [between(n(k - 1), n(k + 1)), between(n(k - 1), n(k + 1), '≤'), between('−1', '1'), `$x < ${k - 1}$, $x > ${k + 1}$`], `公比は $x − ${k}$ です。収束するのは、公比が −1 より大きく 1 より小さいときです (ほかは発散します)。$−1 < x − ${k} < 1$ から ${between(n(k - 1), n(k + 1))}`);
    const one = fr(1, k);
    return pick(`無限等比級数 $1 + ${k}x + ${k * k}x^2 + …$ が収束する、$x$ の範囲は？`, [between(`−${one}`, one), between(`−${one}`, one, '≤'), between(n(-k), n(k)), between('−1', '1')], `公比は $${k}x$ です。収束するのは、公比が −1 より大きく 1 より小さいときです (ほかは発散します)。$−1 < ${k}x < 1$ から ${between(`−${one}`, one)}`);
  },
  // 循環小数を分数に直す
  (r) => {
    const [top, len] = r.pick([[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [9, 2], [12, 2], [15, 2], [18, 2], [21, 2], [24, 2], [27, 2], [36, 2], [45, 2], [54, 2], [63, 2], [72, 2], [81, 2]]);
    const [ten, nine] = [10 ** len, 10 ** len - 1];
    const ans = reduce(top, nine);
    return frac(`循環小数 $0.${String(top).padStart(len, '0').repeat(len === 1 ? 4 : 3)}…$ を、分数で表すと？`, ans, `最初の数が ${n(top / ten)}、公比が ${n(1 / ten)} の無限等比級数です。$${n(top / ten)} ÷ (1 − ${n(1 / ten)}) = ${fr(top, nine)}${ans[1] === nine ? '' : ` = ${fr(...ans)}`}$`);
  },
] satisfies Drill;
