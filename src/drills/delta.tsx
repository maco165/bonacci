import { Plane } from '../lib/charts';
import { look, num, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';
import { bell, call, N } from '../plays/bell-price';

const near = (v: number, digits: number) => Math.round(v * 10 ** digits) / 10 ** digits;
/** 株価 s 円、行使価格 k 円の、買う権利のデルタ。wide は、1 年の揺れ × √年数 */
const slope = (s: number, k: number, wide: number) => N(Math.log(s / k) / wide + wide / 2);
/** 式の答えが want になる x を、a と b のあいだで、半分ずつにしてさがす */
const seek = (f: (x: number) => number, want: number, a: number, b: number) => {
  for (let i = 0; i < 45; i++) { const mid = (a + b) / 2; if (f(mid) < want) a = mid; else b = mid; }
  return (a + b) / 2;
};

/** 株価を gap 円ずつ下と上に動かした、2 つの値段。0.01 円まで書いた値段から出した傾きが、くわしいデルタの小数第 2 位までと同じになる組だけ */
const PAIRS = range(80, 120, 5).flatMap((s) => [0.1, 0.15, 0.2, 0.25, 0.3, 0.4].flatMap((wide) => [1, 2].map((gap) => {
  const [low, high] = [near(call(s - gap, 100, wide), 2), near(call(s + gap, 100, wide), 2)];
  return { s, gap, low, high, delta: tidy((high - low) / (2 * gap)), exact: slope(s, 100, wide) };
}))).filter(({ low, delta, exact }) => low > 0.5 && delta < 0.95 && Number.isInteger(tidy(delta * 100)) && delta === near(exact, 2));

/** 株価 100 円での値段が p 円、接線の傾きが d になる、行使価格と揺れ。接線は (100, p) と (120, p + 20d) を通り、どちらも目もりの上にある */
const TANGENTS = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].flatMap((d) => [4, 6, 8, 10].map((p) => {
  const z = seek(N, d, -3, 3);
  const strike = (wide: number) => 100 * Math.exp((wide * wide) / 2 - wide * z);
  const wide = seek((v) => call(100, strike(v), v), p, 0.01, 1);
  return { d, p, wide, k: strike(wide) };
})).filter(({ d, p, wide }) => p + 20 * d <= 22 && wide > 0.12 && wide < 0.4);

/** 株価が動いて、デルタが変わる組 (小数第 2 位まで)。権利 100 個分の株の数が、くわしいデルタで計算しても同じになるものだけ */
const TURNS = [0.1, 0.15, 0.2, 0.25, 0.3].flatMap((wide) => [90, 95, 100, 105, 110].flatMap((from) => [-15, -10, -5, 5, 10, 15].map((move) => {
  const [a, b] = [slope(from, 100, wide), slope(from + move, 100, wide)];
  return { from, to: from + move, before: near(a, 2), after: near(b, 2), change: tidy(Math.abs(near(b, 2) - near(a, 2)) * 100), exact: Math.abs(b - a) * 100 };
}))).filter(({ before, after, change, exact }) => before > 0.05 && before < 0.95 && after > 0.02 && after < 0.98 && change >= 5 && Math.abs(change - exact) < 0.49);

/** 権利を 100 個売り、株を own 株持ったまま、株価が 100 円から to 円に動いたときの損 (円)。書いた値段で計算しても、くわしい値段でも同じになる組だけ */
const LEFT = [90, 100, 110].flatMap((k) => [0.15, 0.2, 0.25, 0.3].flatMap((wide) => [80, 85, 90, 95, 105, 110, 115, 120].map((to) => {
  const own = Math.round(slope(100, k, wide) * 100);
  const [a, b] = [call(100, k, wide), call(to, k, wide)];
  const [old, now] = [near(a, 2), near(b, 2)];
  return { k, to, own, old, now, option: tidy(Math.abs(now - old) * 100), stock: own * Math.abs(to - 100), loss: tidy((now - old) * 100 - own * (to - 100)), exact: (b - a) * 100 - own * (to - 100) };
}))).filter(({ loss, exact, now }) => now > 0.3 && loss >= 10 && Math.abs(loss - exact) < 0.45);

export default [
  // 2 つの値段から、傾きを出す
  (r) => {
    const { s, gap, low, high, delta } = r.pick(PAIRS);
    return num(`ほかを変えずに株価だけを動かすと、ある買う権利の値段は、株価 ${s - gap} 円で ${low.toFixed(2)} 円、${s + gap} 円で ${high.toFixed(2)} 円です。株価が 1 円上がるごとに、権利の値段は平均で何円上がる？`, delta, `株価が $${s + gap} − ${s - gap} = ${2 * gap}$ 円ちがうと、値段は $${high.toFixed(2)} − ${low.toFixed(2)} = ${tidy(high - low)}$ 円ちがいます。$${tidy(high - low)} ÷ ${2 * gap} = ${delta}$ で、1 円につき ${delta} 円です。これが、株価 ${s} 円のデルタです。`, { unit: '円' });
  },
  // 接線から読む
  (r) => {
    const { d, p, wide, k } = r.pick(TANGENTS);
    const up = tidy(20 * d);
    const touch = (s: number) => p + d * (s - 100);
    return num(`曲線は、株価と、買う権利の値段の関係です。直線は、株価 100 円の所での接線です。デルタ (株価が 1 円上がると、権利の値段が何円上がるか) を、接線の傾きで読むと？`, d, `接線は、株価 100 円で ${p} 円、120 円で ${p + up} 円の所を通ります。横に 20 円進むと ${up} 円上がるので、$${up} ÷ 20 = ${d}$ です。株価だけを動かした傾きです。`, {
      fig: <Plane x={[70, 130]} y={[0, 28]} h={190} grid={[10, 2]} names={['株価 (円)', '値段 (円)']} xt={range(80, 120, 10).map((v) => [v, String(v)])} yt={range(4, 24, 4).map((v) => [v, String(v)])} curves={[{ f: (s) => call(s, k, wide), c: 'blue' }, { f: touch, from: Math.max(70, 100 - p / d), to: Math.min(130, 100 + (28 - p) / d), c: 'green' }]} points={[{ at: [100, p], c: 'ink' }, { at: [120, p + up], c: 'green', open: true }]}
        label={`横が株価、縦が権利の値段のグラフ。青い曲線は、右へ行くほど急に上がる。緑の接線が、点 (100, ${p}) で曲線に触れ、(120, ${p + up}) を通る`} />,
    });
  },
  // 何株持つか、何株直すか
  (r) => {
    if (r.int(0, 2) === 0) {
      const [many, d] = [r.pick([100, 200, 300, 500]), r.int(20, 85) / 100];
      const own = tidy(many * d);
      return num(`株価が 1 円動くと値段が ${d} 円動く (デルタが ${d} の) 買う権利を、${many} 個売りました。株価の小さい動きで損益がほとんど変わらないようにするには、もとの株を何株持つ？`, own, `株価が 1 円上がると、売った権利は $${many} × ${d} = ${own}$ 円の損になります。株を ${own} 株持っていれば、${own} 円の得で消し合います。1 円下がったときは、得と損が入れかわって、やはり消し合います。`, { unit: '株' });
    }
    const { from, to, before, after, change } = r.pick(TURNS);
    const [have, want, rise] = [tidy(before * 100), tidy(after * 100), to > from];
    return num(`買う権利を 100 個売り、株を ${have} 株持っています。株価が ${from} 円から ${to} 円に${rise ? '上がり' : '下がり'}、デルタが ${before} から ${after} に変わりました。小さい動きをまた消し合わせるには、株を何株${rise ? '買い足す' : '売る'}？`, change, `権利 100 個と消し合う株は、いまは $100 × ${after} = ${want}$ 株です。${have} 株持っているので、$${rise ? `${want} − ${have}` : `${have} − ${want}`} = ${change}$ 株を${rise ? '買い足します' : '売ります'}。株価が${rise ? '上がると、デルタも大きく' : '下がると、デルタも小さく'}なります。`, { unit: '株' });
  },
  // デルタのグラフの形
  (r) => {
    const [k, wide] = [r.pick([50, 100, 200, 500, 1000]), r.pick([0.1, 0.15, 0.2])];
    const top = r.pick([1, 100]);
    const plane = (f: (s: number) => number, label: string) => <Plane small x={[0.6 * k, 1.4 * k]} y={[0, 1.2 * top]} h={150} grid={[0.2 * k, 0.5 * top]} names={['円', top === 1 ? 'デルタ' : '株']} xt={[0.8 * k, k, 1.2 * k].map((v) => [tidy(v), String(tidy(v))])} yt={[[0.5 * top, String(0.5 * top)], [top, String(top)]]} curves={[{ f: (s) => top * f(s), c: 'blue' }]} label={label} />;
    return look(top === 1 ? `行使価格が ${k} 円の、買う権利のデルタを、株価ごとに表したグラフは？ 横は株価 (円)、縦はデルタです。` : `行使価格が ${k} 円の買う権利を 100 個売り、値動きを消すように株を持ちます。株価ごとの、持つ株の数のグラフは？ 横は株価 (円)、縦は株の数です。`, [
      plane((s) => slope(s, k, wide), `株価が低い所では 0 に近く、${k} 円のあたりで急に上がり、高い所では ${top} に近づく曲線`),
      plane((s) => 1 - slope(s, k, wide), `株価が低い所では ${top} に近く、${k} 円のあたりで急に下がり、高い所では 0 に近づく曲線`),
      plane((s) => bell(Math.log(s / k) / wide) / bell(0), `${k} 円のあたりで ${top} まで高くなり、低い所と高い所では 0 に近い、山の形の曲線`),
      plane((s) => ((s / k - 0.6) / 0.8) ** 2 * 1.2, `株価が低い所の 0 から、だんだん急に上がり、高い所では ${top} を超える曲線`),
    ], `株価が行使価格よりずっと低いと、値段はほとんど動かず、デルタは 0 に近くなります。ずっと高いと、ほぼ必ず使うので、株と同じだけ動き、1 に近づきます。1 を超えることはありません。${top === 1 ? '' : '持つ株は、100 個分なので、0 株から 100 株のあいだです。'}`);
  },
  // 大きく動いたときの、差し引き
  (r) => {
    const { k, to, own, old, now, option, stock, loss } = r.pick(LEFT);
    const rise = to > 100;
    return num(`行使価格 ${k} 円の買う権利を 100 個売り、株を ${own} 株持っています。株価が 100 円から ${to} 円に${rise ? '上がり' : '下がり'}、権利の値段は ${old.toFixed(2)} 円から ${now.toFixed(2)} 円になりました。差し引きの損は何円？`, loss, `権利は $(${rise ? `${now.toFixed(2)} − ${old.toFixed(2)}` : `${old.toFixed(2)} − ${now.toFixed(2)}`}) × 100 = ${option}$ 円の${rise ? '損' : '得'}、株は $${own} × ${Math.abs(to - 100)} = ${stock}$ 円の${rise ? '得' : '損'}です。差し引きは $${rise ? `${option} − ${stock}` : `${stock} − ${option}`} = ${loss}$ 円の損です。大きく動くと、上がっても下がっても損が残ります。`, { unit: '円' });
  },
] satisfies Drill;
