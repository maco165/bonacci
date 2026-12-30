import { Boxes, DotPlot, Scatter, type P2 } from '../lib/charts';
import { n, num, pick, type Drill, type Rand } from '../lib/drill';
import { tidy } from '../lib/svg';

const avg = (vs: number[]) => vs.reduce((s, v) => s + v, 0) / vs.length;
/** 平均との差の 2 乗を足す式。(9 + 1 + 16) の中身 */
const squares = (ds: number[]) => ds.map((d) => d * d).join(' + ');
const corr = (ps: P2[]) => {
  const [mx, my] = [avg(ps.map((p) => p[0])), avg(ps.map((p) => p[1]))];
  const mean = (f: (p: P2) => number) => avg(ps.map(f));
  return mean(([x, y]) => (x - mx) * (y - my)) / Math.sqrt(mean(([x]) => (x - mx) ** 2) * mean(([, y]) => (y - my) ** 2));
};
/** 相関係数が goal に近い、14 個の点。実際に計算して、0.04 より離れた組は使わない。端の 1 点だけで値が決まる組は、見た目とちがうので使わない */
const cloud = (r: Rand, goal: number): P2[] => {
  const wide = 9.5 * Math.sqrt(1 - goal * goal);
  const off = (ps: P2[]) => Math.abs(corr(ps) - goal);
  let best: P2[] = [];
  for (let i = 0; i < 400; i++) {
    const ps = r.some(14, 1, 19).map((x): P2 => [x, Math.min(19, Math.max(1, Math.round(10 + goal * (x - 10) + (wide * r.int(-10, 10)) / 10)))]);
    if (!best.length || off(ps) < off(best)) best = ps;
    if (off(ps) < 0.04 && ps.every((p) => off(ps.filter((o) => o !== p)) < 0.2)) return ps; // どの 1 点を除いても、いちばん近い選択肢は同じ
  }
  return best;
};
const SHAPE: Record<string, string> = {
  '0.9': '点が、右上がりの直線の近くに集まっています。正の相関が強いので、1 に近い 0.9 です。',
  '0.5': '全体は右上がりですが、直線から離れた点も多くあります。正の相関は中くらいなので、0.5 です。',
  '0': '右上がりにも、右下がりにも見えません。相関が無いので、0 に近い値です。',
  '-0.5': '全体は右下がりですが、直線から離れた点も多くあります。負の相関は中くらいなので、−0.5 です。',
  '-0.9': '点が、右下がりの直線の近くに集まっています。負の相関が強いので、−1 に近い −0.9 です。',
};

export default [
  // ドットプロットから分散
  (r) => {
    const base = r.pick([[-2, -1, 0, 1, 2], [-3, -1, 0, 1, 3], [-2, -2, 0, 2, 2], [-3, -2, 1, 2, 2], [-4, 0, 1, 1, 2], [-2, 0, 0, 1, 1], [-3, -1, 1, 1, 2], [-4, -1, 1, 2, 2], [-3, -1, 1, 3], [-2, -2, 1, 3], [-2, 0, 0, 2], [-3, 0, 1, 2], [-4, 0, 2, 2]]);
    const ds = r.pick([true, false]) ? base : base.map((d) => 0 - d).reverse();
    const m = r.int(1 - ds[0], 9 - ds[ds.length - 1]);
    const ans = tidy(avg(ds.map((d) => d * d)));
    return num(`ドットプロットは、${ds.length} 人のクイズの点数です。分散は？`, ans, `平均は ${m} 点で、平均との差は ${ds.map(n).join(', ')} です。差の 2 乗の平均は、$(${squares(ds)}) ÷ ${ds.length} = ${ans}$ です。`, { fig: <DotPlot values={ds.map((d) => m + d)} from={0} to={10} step={1} unit="点" /> });
  },
  // 標準偏差
  (r) => {
    const base = r.pick([[-3, -1, 0, 1, 3], [-4, 1, 1, 1, 1], [-1, -1, 1, 1], [-2, -2, 2, 2], [-3, -3, 3, 3], [-3, -1, -1, 5], [-7, -1, 1, 7], [-6, -2, 0, 2, 6], [-8, 2, 2, 2, 2], [-6, -2, -2, 10]]);
    const ds = r.pick([true, false]) ? base : base.map((d) => 0 - d).reverse();
    const m = r.int(12, 40);
    const v = avg(ds.map((d) => d * d));
    return num(`データ ${ds.map((d) => m + d).join(', ')} の標準偏差は？`, Math.sqrt(v), `平均は ${m} です。分散は、差の 2 乗の平均で $(${squares(ds)}) ÷ ${ds.length} = ${v}$ です。標準偏差は、その正の平方根で $√{${v}} = ${Math.sqrt(v)}$ です。`);
  },
  // 散布図と相関係数
  (r) => {
    const all = [0.9, 0.5, 0, -0.5, -0.9];
    const goal = r.pick(all);
    return pick('この散布図の相関係数に、いちばん近い値は？', [goal, ...r.shuffle(all.filter((v) => v !== goal)).slice(0, 3)], SHAPE[goal], {
      fig: <Scatter points={cloud(r, goal)} x={[0, 20]} y={[0, 20]} xstep={5} ystep={5} xname="$x$" yname="$y$" />,
    });
  },
  // 箱ひげ図と外れ値
  (r) => {
    const w = r.pick([4, 6, 8, 10]);
    const q1 = 2 * r.int(5, 9);
    const q3 = q1 + w;
    const edge = q3 + 1.5 * w;
    const far = r.pick([true, false]);
    const top = far ? Math.ceil((edge + 1) / 2) * 2 + r.pick([0, 2, 4]) : q3 + 2 * r.int(1, Math.floor((1.5 * w - 1) / 2));
    const fig = <Boxes rows={[{ five: [q1 - 2 * r.int(1, w / 2), q1, q1 + 2 * r.int(1, w / 2 - 1), q3, top] }]} from={0} to={50} step={2} label={10} />;
    const rule = '箱の端から、四分位範囲の 1.5 倍より離れた値を、外れ値とします。';
    const how = `四分位範囲は $${q3} − ${q1} = ${w}$ です。`;
    if (r.pick([true, false])) return num(`${rule}大きいほうでは、いくつより大きいと外れ値？`, edge, `${how}箱の右の端から $1.5 × ${w} = ${1.5 * w}$ 離れた所なので、$${q3} + ${1.5 * w} = ${edge}$ より大きい値です。`, { fig });
    return pick(`${rule}図の最大値は、外れ値？`, ['外れ値', '外れ値ではない'], `${how}境目は $${q3} + 1.5 × ${w} = ${edge}$ です。最大値は ${top} で、境目より${far ? '大きいので、外れ値です' : '小さいので、外れ値ではありません'}。`, { keep: far ? 0 : 1, fig });
  },
  // 相関係数の計算と、相関と因果のちがい
  (r) => {
    if (r.pick([true, false])) {
      const [a, b] = [r.pick([2, 4, 5, 8]), r.pick([3, 5, 6, 10])];
      const goal = (r.pick([1, -1]) * r.int(2, 9)) / 10;
      const cov = tidy(goal * a * b);
      return num(`$x$ の標準偏差が ${a}、$y$ の標準偏差が ${b}、$x$ と $y$ の共分散が ${n(cov)} です。相関係数は？`, goal, `共分散を、2 つの標準偏差の積で割ります。$${n(cov)} ÷ (${a} × ${b}) = ${n(goal)}$ です。`, { neg: true });
    }
    const [one, two, third] = r.pick([
      ['アイスの売り上げ', 'プールの利用者', '気温'], ['小学生の靴の大きさ', '漢字テストの点', '年齢'], ['出動した消防車の数', '火事の被害の大きさ', '火事の規模'],
      ['市にあるコンビニの数', '市にある病院の数', '人口'], ['扇風機を使う時間', 'スイカの売り上げ', '気温'],
    ]);
    return pick(`「${one}」と「${two}」に、強い正の相関がありました。ここから言えることは？`, ['2 つは、いっしょに増える傾向がある', `${one}が増えたことが、${two}が増えた原因`, `${two}が増えたことが、${one}が増えた原因`], `相関が表すのは、いっしょに増える傾向だけです。この例では、どちらも${third}につられて増えたとも考えられます。相関だけでは、何が原因かは決められません。`);
  },
] satisfies Drill;
