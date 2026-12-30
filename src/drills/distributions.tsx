import { Bars, Plane, type P2 } from '../lib/charts';
import { look, n, num, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range, tidy } from '../lib/svg';

/** 標準正規分布で、0 から u までの確率 */
const TABLE: [u: number, p: number][] = [[0.5, 0.1915], [1, 0.3413], [1.5, 0.4332], [2, 0.4772], [2.5, 0.4938]];
const dens = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
const choose = (m: number, k: number): number => (k === 0 ? 1 : (choose(m, k - 1) * (m - k + 1)) / k);
/** m 回のうち k 回起こる確率を、k = 0 から順に */
const binom = (m: number, p: number) => range(0, m).map((k) => choose(m, k) * p ** k * (1 - p) ** (m - k));
const p4 = (v: number) => v.toFixed(4);

export default [
  // 平均と分散を、分布のグラフから
  (r) => {
    const bars = (from: number, ps: number[]) => <Bars data={ps.map((p, i): [string, number] => [n(from + i), p])} max={Math.max(...ps)} step={0.1} h={140} />;
    if (r.pick([true, false])) {
      const [from, ps] = [r.int(0, 2), r.pick([[0.1, 0.2, 0.3, 0.4], [0.4, 0.3, 0.2, 0.1], [0.1, 0.4, 0.4, 0.1], [0.1, 0.3, 0.4, 0.2], [0.3, 0.4, 0.2, 0.1], [0.2, 0.5, 0.2, 0.1], [0.5, 0.2, 0.2, 0.1], [0.1, 0.1, 0.3, 0.5]])];
      const mean = tidy(ps.reduce((s, p, i) => s + p * (from + i), 0));
      return num('図は、確率変数 $X$ の確率分布です。$X$ の平均 (期待値) は？', mean, `値に、その確率を掛けて、全部足します。$${ps.map((p, i) => `${from + i} × ${p}`).join(' + ')} = ${mean}$`, { fig: bars(from, ps) });
    }
    const ps = r.pick([[0.1, 0.8, 0.1], [0.2, 0.6, 0.2], [0.3, 0.4, 0.3], [0.4, 0.2, 0.4], [0.1, 0.2, 0.4, 0.2, 0.1], [0.1, 0.1, 0.6, 0.1, 0.1], [0.2, 0.1, 0.4, 0.1, 0.2], [0.1, 0.3, 0.2, 0.3, 0.1]]);
    const [from, half] = [r.int(0, 3), (ps.length - 1) / 2];
    const v = tidy(ps.reduce((s, p, i) => s + p * (i - half) ** 2, 0));
    return num('図は、確率変数 $X$ の確率分布です。$X$ の分散は？', v, `左右が同じ形なので、平均は真ん中の ${from + half} です。平均との差の 2 乗に確率を掛けて、全部足します。$${ps.map((p, i) => `${(i - half) ** 2} × ${p}`).join(' + ')} = ${v}$`, { fig: bars(from, ps) });
  },
  // 平均と標準偏差。aX + b と、二項分布
  (r) => {
    const parts: [string, string?][] = [['平均は'], ['標準偏差は']];
    if (r.pick([true, false])) {
      const [m, s, a, b] = [r.pick([20, 30, 40, 50, 60]), r.int(3, 9), r.pick([2, 3, 4, -2, -3]), r.signed(9)];
      return num(`$X$ の平均が ${m}、標準偏差が ${s} のとき、$${n(a)}X${term(b)}$ の平均と標準偏差は？`, [a * m + b, Math.abs(a) * s], `平均は $${n(a)} × ${m}${term(b)} = ${n(a * m + b)}$ です。標準偏差はちらばりの大きさなので、${n(Math.abs(b))} を${b < 0 ? '引いて' : '足して'}も変わりません。${n(a)} 倍すると ${Math.abs(a)} 倍に広がって、$${Math.abs(a)} × ${s} = ${Math.abs(a) * s}$`, { neg: true, parts });
    }
    const [what, b, m, s] = r.pick<[string, number, number, number]>([
      ...([[36, 3], [64, 4], [100, 5], [400, 10], [900, 15]] as const).map(([m, s]): [string, number, number, number] => [`コインを ${m} 回投げて、表が出る回数`, 2, m, s]),
      ...([[180, 5], [720, 10]] as const).map(([m, s]): [string, number, number, number] => [`さいころを ${m} 回投げて、1 の目が出る回数`, 6, m, s]),
      ...([[25, 2], [100, 4], [225, 6], [400, 8]] as const).map(([m, s]): [string, number, number, number] => [`5 回に 1 回の割合で当たるくじを ${m} 回引いて、当たる回数`, 5, m, s]),
    ]);
    return num(`${what}の、平均と標準偏差は？`, [m / b, s], `二項分布 $B(${m}, ${fr(1, b)})$ です。平均は $np = ${m} × ${fr(1, b)} = ${m / b}$ です。標準偏差は $√{np(1 − p)} = √{${m / b} × ${fr(b - 1, b)}} = √{${s * s}} = ${s}$`, { parts });
  },
  // 二項分布の形を選ぶ
  (r) => {
    const [what, m, a, b] = r.pick<[string, number, number, number]>([
      ...[8, 10, 12].map((m): [string, number, number, number] => [`コインを ${m} 回投げて、表が出る回数`, m, 1, 2]),
      ...[6, 12].map((m): [string, number, number, number] => [`さいころを ${m} 回投げて、1 の目が出る回数`, m, 1, 6]),
      ...[10, 15].map((m): [string, number, number, number] => [`5 本に 4 本入る人が、シュートを ${m} 本打って入る数`, m, 4, 5]),
      ...[10, 15].map((m): [string, number, number, number] => [`5 回に 1 回の割合で当たるくじを ${m} 回引いて、当たる回数`, m, 1, 5]),
    ]);
    const p = a / b;
    const flat = range(0, m).map(() => 1 / (m + 1));
    const shapes = [binom(m, p), ...(p === 0.5 ? [binom(m, 0.2), binom(m, 0.8)] : [binom(m, 1 - p), binom(m, 0.5)]), flat];
    const top = Math.max(...shapes.flat()) * 1.08;
    const draw = (ps: number[]) => {
      const peak = ps.indexOf(Math.max(...ps));
      return <Plane small x={[-1, m + 1]} y={[0, top]} h={120} num={0} grid={0} names={['', '']} yt={[]} xt={[[m, String(m)], ...(m % 2 ? [] : [[m / 2, String(m / 2)] as [number, string]])]} polys={ps.map((v, k) => ({ at: [[k - 0.42, 0], [k - 0.42, v], [k + 0.42, v], [k + 0.42, 0]] as P2[] }))} label={ps === flat ? 'どの回数も、同じ高さ' : `${peak} のあたりがいちばん高い、山の形`} />;
    };
    const mean = m * p;
    return look(`${what}の分布は、どの形？`, shapes.map(draw), `平均は $${m} × ${fr(a, b)} = ${n(mean)}$ です。平均の近くがいちばん起こりやすく、離れるほど起こりにくいので、${n(mean)} のあたりが高い山になります。`);
  },
  // 標準正規分布の面積
  (r) => {
    const [[u, pu], [v, pv]] = r.pick([[0, 1], [0, 3], [1, 2], [1, 3], [2, 3], [1, 4], [0, 2]].map(([i, j]) => [TABLE[i], TABLE[j]]));
    const kind = r.int(0, 3);
    const give = (z: number, p: number) => `$P(0 ≤ Z ≤ ${z}) = ${p4(p)}$`;
    // 2.5 より右は細くて見えないので、小さいほうの数にする
    const [w, pw] = v > 2 ? [u, pu] : [v, pv];
    const [event, ans, why, from, to, use] = ([
      [`Z ≥ ${w}`, 0.5 - pw, `左右が同じ形なので、$Z ≥ 0$ の確率は 0.5 です。$P(Z ≥ ${w}) = 0.5 − ${p4(pw)}`, w, 4, [[w, pw]]],
      [`Z ≤ ${v}`, 0.5 + pv, `左右が同じ形なので、$Z ≤ 0$ の確率は 0.5 です。$P(Z ≤ ${v}) = 0.5 + ${p4(pv)}`, -4, v, [[v, pv]]],
      // 左がわを大きいほうの数にする。−0.5 だと、目もりの字が O に重なる
      [`−${v} ≤ Z ≤ ${u}`, pu + pv, `左右が同じ形なので、$−${v} ≤ Z ≤ 0$ の確率も ${p4(pv)} です。$P(−${v} ≤ Z ≤ ${u}) = ${p4(pv)} + ${p4(pu)}`, -v, u, [[u, pu], [v, pv]]],
      [`${u} ≤ Z ≤ ${v}`, pv - pu, `0 から ${v} までの面積から、0 から ${u} までの面積を引きます。$P(${u} ≤ Z ≤ ${v}) = ${p4(pv)} − ${p4(pu)}`, u, v, [[u, pu], [v, pv]]],
    ] as [string, number, string, number, number, [number, number][]][])[kind];
    const marks = [from, to].filter((z) => Math.abs(z) < 4);
    return num(`図は、$Z$ が従う標準正規分布です。青い所の確率 $P(${event})$ は？ ${use.map(([z, p]) => give(z, p)).join(', ')} とします。`, tidy(ans), `${why} = ${tidy(ans)}$`, {
      fig: <Plane x={[-4, 4]} y={[0, 0.45]} h={140} num={0} grid={0} xt={marks.map((z) => [z, n(z)])} yt={[]} names={['$z$', '']} curves={[{ f: dens, c: 'blue' }]} fill={[{ f: dens, from, to }]} label={`標準正規分布の曲線。$${event}$ の所に色がある`} />,
    });
  },
  // 正規分布を使って、割合や確率を求める
  (r) => {
    const [[u, p], high] = [r.pick(TABLE.filter(([z]) => Number.isInteger(z))), r.pick([true, false])];
    const ans = tidy(0.5 - p);
    const end = (x: number, m: number, s: number) => `平均を引いて標準偏差で割ると (標準化)、$z = ${fr(`${x} − ${m}`, s)} = ${high ? '' : '−'}${u}$ です。${high ? '$Z ≥ 0$ の確率は 0.5 なので、$' : `左右が同じ形なので、$P(Z ≤ −${u}) = `}P(Z ≥ ${u}) = 0.5 − ${p4(p)} = ${ans}$`;
    const given = `$P(0 ≤ Z ≤ ${u}) = ${p4(p)}$ とします。`;
    const sign = high ? 1 : -1;
    if (r.pick([true, false])) {
      const [m, s] = r.pick([[100, 5], [400, 10], [900, 15]]);
      const x = m / 2 + sign * u * s;
      return num(`コインを ${m} 回投げて、表が ${x} 回${high ? '以上' : '以下'}になる確率は、正規分布で見積もるといくつ？ ${given}`, ans, `平均は ${m / 2}、標準偏差は $√{${m} × ${fr(1, 2)} × ${fr(1, 2)}} = ${s}$ です。${end(x, m / 2, s)}`);
    }
    const [what, unit, m, s] = r.pick<[string, string, number, number]>([['部品の重さ', 'g ', 50, 2], ['部品の長さ', 'mm ', 80, 3], ['りんごの重さ', 'g ', 300, 20], ['テストの点', '点', 60, 12], ['ペットボトルの水の量', 'mL ', 502, 4]]);
    const x = m + sign * u * s;
    return num(`${what}が、平均 ${m} ${unit.trim()}、標準偏差 ${s} ${unit}の正規分布に従います。${x} ${unit}${high ? '以上' : '以下'}の割合は？ ${given}`, ans, end(x, m, s));
  },
] satisfies Drill;
