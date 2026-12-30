import { Plane } from '../lib/charts';
import { n, num, pick, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** 勝つと賭けた分の b 倍だけ増え、負けると賭けた分だけ減るときの、1 回あたりの増え方 (対数) */
const growth = (p: number, f: number, b = 1) => (p / 100) * Math.log(1 + b * f) + (1 - p / 100) * Math.log(1 - f);
/** 勝率 (%) ごとの、賭ける割合。[いちばん速い割合, 増えるがいちばん速くはない割合, 減っていく割合]。0 に近くて見分けにくい所は外す */
const RATES: [number, number, number[], number[]][] = [[55, 0.1, [], [0.3]], [60, 0.2, [0.1, 0.3], [0.5]], [65, 0.3, [0.1, 0.2, 0.4, 0.5], [0.7]], [70, 0.4, [0.2, 0.3, 0.5, 0.6], [0.8]], [75, 0.5, [0.2, 0.3, 0.6, 0.7], [0.9]]];
/** 図から頂点を読む組。[勝率 (%), 勝ったときの倍率, いちばん速い割合]。山がなだらかで、頂点を読みにくい組 (勝率 80% で 2 倍など) は外す */
const PEAKS = [[55, 1, 0.1], [60, 1, 0.2], [65, 1, 0.3], [70, 1, 0.4], [75, 1, 0.5], [80, 1, 0.6], [85, 1, 0.7], [40, 2, 0.1], [60, 2, 0.4], [40, 3, 0.2], [55, 3, 0.4], [60, 4, 0.5], [25, 5, 0.1], [50, 5, 0.4]];
/** 増え方のグラフ。山の頂点と、軸より下がる所の両方が見える高さにする。曲線が目もりの字を横切る所だけ、字を書かない */
const Growth = (p: number, best: number, last: number, b = 1) => {
  const top = growth(p, best, b);
  const low = Math.max(top * 0.9, -growth(p, last, b) * 1.2);
  const crossed = (v: number) => growth(p, Math.min(v + 0.035, 0.999), b) < 0 && growth(p, v - 0.035, b) > -0.1 * (low + top * 1.3);
  const seen = range(0.1, 0.9, 0.1).filter((f) => growth(p, f, b) >= -low).map((f) => `${f} で ${n(+growth(p, f, b).toFixed(3))}`);
  return <Plane x={[0, 1]} y={[-low, top * 1.3]} h={170} grid={[0.1, 0]} names={['$f$', '増え方']} xt={range(0.1, 1, 0.1).filter((v) => !crossed(v)).map((v) => [v, String(v)])} yt={[]} curves={[{ f: (f) => growth(p, f, b), c: 'blue', to: 0.999 }]} label={`横が賭ける割合 f、縦が 1 回あたりの増え方のグラフ。f が 0 で 0、${seen.join('、')}。その右は、さらに下がる`} />;
};
/** 勝率 (%) と、勝ったときの倍率と、いちばん速く増える割合 */
const ODDS = [2, 3, 4, 5].flatMap((b) => range(25, 80, 5).map((p) => [p, b, tidy(p / 100 - (100 - p) / 100 / b)])).filter(([, , f]) => f >= 0.1 && Number.isInteger(tidy(f * 1000)));

export default [
  // 全部を賭け続けて、残る確率
  (r) => {
    const [p, times] = [r.pick([50, 60, 70, 80, 90]), r.int(2, 4)];
    const left = tidy((p / 100) ** times);
    return num(`勝率 ${p}% のゲームで、毎回、持ち点を全部賭けます。負けると 0 点です。どの回も、ほかの回に関係なく決まるとすると、${times} 回のあとに持ち点が残っている確率は何 %？`, tidy(left * 100), `残るのは、${times} 回とも勝ったときだけです。$${p / 100}^${times} = ${left}$ なので、${tidy(left * 100)}% です。1 回でも負けると 0 点になり、そのあとは賭ける点がありません。`, { unit: '%' });
  },
  // 割合で賭けると、倍率のかけ算
  (r) => {
    const [start, f] = [r.pick([100, 200, 500, 1000]), r.pick([10, 20, 30, 40, 50, 60, 80, 90])];
    const [win, lose] = r.pick([[1, 1], [1, 1], [2, 1], [1, 2]]);
    const [up, down] = [tidy(1 + f / 100), tidy(1 - f / 100)];
    const end = tidy(start * up ** win * down ** lose);
    const power = (k: number, m: number) => (m > 1 ? `${k}^${m}` : `${k}`);
    return num(`${start} 点から始め、毎回、そのときの持ち点の ${f}% を賭けます。勝つと賭けた分だけ増え、負けると賭けた分だけ減ります。${win} 勝 ${lose} 敗のあとは何点？`, end, `勝つと ${up} 倍、負けると ${down} 倍です。$${start} × ${power(up, win)} × ${power(down, lose)} = ${end}$ 点です。かけ算なので、勝ち負けの順番が変わっても同じです。`, { unit: '点' });
  },
  // いちばん速く増える割合を、グラフから読む
  (r) => {
    const [p, b, best] = r.pick(PEAKS);
    const q = tidy(1 - p / 100);
    const why = b > 1 ? `計算でも、勝率から、負ける率を ${b} で割った数を引いて、$${p / 100} − ${q} ÷ ${b} = ${best}$ です。` : `勝つ額と負ける額が同じときは、勝率から負ける率を引いた数になります。$${p / 100} − ${q} = ${best}$ です。`;
    return num(`勝率 ${p}% で、勝つと賭けた分${b > 1 ? `の ${b} 倍` : ''}だけ増え、負けると賭けた分だけ減ります。図は、持ち点の割合 $f$ を賭け続けるときの、1 回あたりの増え方です。いちばん速く増える $f$ は？`, best, `グラフのいちばん高い所を読みます。${why}`, { fig: Growth(p, best, best, b) });
  },
  // 勝ちのほうが大きいときの割合
  (r) => {
    const [p, b, f] = r.pick(ODDS);
    const q = tidy(1 - p / 100);
    return num(`勝率 ${p}% で、勝つと賭けた分の ${b} 倍だけ増え、負けると賭けた分だけ減ります。持ち点の割合 $f$ を賭け続けて、いちばん速く増えるのは $f = p − {q|b}$ のときです。$p$ は勝率、$q$ は負ける率、$b$ は増える倍率です。$f$ は？`, f, `$q = 1 − ${p / 100} = ${q}$ です。$f = ${p / 100} − ${q} ÷ ${b} = ${f}$ です。${p < 50 ? '勝率は半分より低くても、勝ったときに増える額が大きいので、$f$ はプラスになります。' : `持ち点の ${tidy(f * 100)}% ずつを賭けるときに、いちばん速く増えます。`}`);
  },
  // 賭けすぎると、減っていく
  (r) => {
    const [p, best, ok, over] = r.pick(RATES);
    const kind = ok.length ? r.pick([0, 0, 1, 2]) : r.pick([0, 0, 1]);
    const f = [r.pick(over), best, ok.length ? r.pick(ok) : best][kind];
    const all = ['減っていく', 'いちばん速く増える', '増えるが、いちばん速くはない'];
    const why = [
      `$f = ${f}$ では、グラフが横の軸より下にあります。1 回あたりの増え方がマイナスなので、勝つほうが多くても、減っていきます。`,
      `$f = ${f}$ は、グラフのいちばん高い所です。これより大きく賭けても小さく賭けても、増え方は遅くなります。`,
      `$f = ${f}$ では、グラフは横の軸より上なので、増えます。けれども、いちばん高い $f = ${best}$ の所より低くなっています。`,
    ][kind];
    return pick(`勝率 ${p}% で、勝つと賭けた分だけ増え、負けると賭けた分だけ減ります。図は、持ち点の割合 $f$ を賭け続けるときの増え方です。毎回 ${tidy(f * 100)}% を賭けると、長い目で見て持ち点は？`, [all[kind], ...all.filter((_, k) => k !== kind), 'ずっと変わらない'], why, { fig: Growth(p, best, over.at(-1)!) });
  },
] satisfies Drill;
