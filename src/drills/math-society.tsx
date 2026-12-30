import { Plane, Scatter } from '../lib/charts';
import { look, n, num, pick, term, type Drill, type Rand } from '../lib/drill';
import { fr } from '../lib/math';
import { tidy } from '../lib/svg';

type Axes = Omit<Parameters<typeof Scatter>[0], 'points'>;
/** 場面、単位、直線の a と b、予測する x、点の x、点のずれの幅、軸 */
type Fit = [scene: string, unit: string, a: number, b: number, at: number, xs: number[], wide: number, axes: Axes];
/** 直線 ax + b の近くに散らばる点。ずれは、たての幅 wide の中 */
const near = (r: Rand, xs: number[], a: number, b: number, wide: number) => xs.map((x, i): [number, number] => [x, a * x + b + ((i % 2 ? 1 : -1) * r.int(2, 10) * wide) / 10]);

export default [
  // 複利の計算
  (r) => {
    const [i, y] = r.pick([[2, 2], [3, 2], [4, 2], [5, 2], [10, 2], [10, 3], [20, 2], [20, 3]]);
    const [man, k] = [r.pick([10, 20, 50, 100]), tidy(1 + i / 100)];
    const ans = tidy(man * k ** y);
    return num(`例として、年利 ${i}% の複利で ${man} 万円を${r.pick(['借ります。返さずにいると', '預けます。引き出さずにいると'])}、${y} 年後には何万円になる？`, ans, `複利では、利息にも次の年の利息が付くので、1 年ごとに ${k} 倍になります。${y} 年では $${k}^${y}$ 倍です。$${man} × ${k}^${y} = ${ans}$`, { unit: '万円' });
  },
  // 増え方と減り方の形
  (r) => {
    const [what, kind] = r.pick<[string, number]>([
      ['複利で借りたまま、返さずにいるお金', 0], ['1 時間ごとに 2 倍に増える菌の数', 0], ['毎年 1.2 倍に増える、湖の魚の数', 0],
      ['毎月 1 万円ずつためるお金', 1], ['1 分に 3 L ずつ水を入れる水そうの水の量', 1],
      ['毎年 20% ずつ値打ちが下がる車の値段', 2], ['6 時間ごとに半分になる、体の中の薬の量', 2],
      ['毎日 8 ページずつ読む本の、残りのページ数', 3], ['1 分に 5 L ずつ水を抜く水そうの水の量', 3],
    ]);
    const shapes: [(x: number) => number, string, string][] = [
      [(x) => 0.8 * 1.28 ** x, '右へ行くほど急になる、右上がりの曲線', '同じ時間ごとに、同じ倍率で増えます。元が大きくなるほど、1 回に増える量も大きくなるので、右へ行くほど急になる曲線です。'],
      [(x) => 0.8 + 0.86 * x, '右上がりの直線', '同じ時間ごとに、同じ量だけ増えます。増え方がいつも同じなので、右上がりの直線です。'],
      [(x) => 9.4 * 0.77 ** x, '右へ行くほどゆるやかになる、右下がりの曲線', '同じ時間ごとに、同じ倍率で減ります。残りが少なくなるほど、1 回に減る量も小さくなるので、右へ行くほどゆるやかになる曲線です。'],
      [(x) => 9.4 - 0.86 * x, '右下がりの直線', '同じ時間ごとに、同じ量だけ減ります。減り方がいつも同じなので、右下がりの直線です。'],
    ];
    const order = [shapes[kind], ...shapes.filter((_, i) => i !== kind)];
    return look(`横に時間を取ったグラフで、「${what}」に合うのは？`, order.map(([f, label]) => <Plane small x={[0, 10]} y={[0, 10]} h={120} num={0} grid={0} names={['', '']} curves={[{ f, c: 'blue' }]} label={label} />), order[0][2]);
  },
  // 直線とみなして予測する
  (r) => {
    const [scene, unit, a, b, at, xs, wide, axes] = r.pick<Fit>([
      ...([[5, -60], [6, -80], [7, -100]] as const).map(([a, b]): Fit => ['ある店の気温と、アイスの売れた数の例です。{x} 度の日に売れる数は', '個', a, b, r.pick([23, 25, 27, 29, 31]), [20, 22, 24, 26, 28, 30, 32, 34], 9, { x: [16, 36], y: [0, 160], xstep: 4, ystep: 40, xname: '気温 (度)', yname: 'アイスの数 (個)' }]),
      ...[24, 26, 28].map((b): Fit => ['ある山の標高と、気温の例です。標高 {x} km の気温は', '度', -6, b, r.pick([0.5, 1, 1.5, 2]), [0.2, 0.6, 0.9, 1.2, 1.6, 1.9, 2.3, 2.6], 1.4, { x: [0, 3], y: [0, 30], xstep: 0.5, ystep: 10, xname: '標高 (km)', yname: '気温 (度)' }]),
      ...[1, 2, 3].map((b): Fit => ['ある町の部屋の広さと、家賃の例です。広さ {x} m² の家賃は', '万円', 0.2, b, r.pick([20, 25, 30, 35, 40]), [14, 18, 22, 27, 32, 36, 41, 46], 0.8, { x: [10, 50], y: [0, 14], xstep: 10, ystep: 2, xname: '広さ (m²)', yname: '家賃 (万円)' }]),
    ]);
    const y = tidy(a * at + b);
    return num(`図は、${scene.replace('{x}', String(at))}、直線 $y = ${n(a)}x${term(b)}$ で予測するといくつ？`, y, `$x = ${at}$ を直線の式に入れます。$y = ${n(a)} × ${at}${term(b)} = ${y}$ です。点は直線の近くに散らばっているので、${y} は目安の値です。`, { unit, fig: <Scatter {...axes} points={near(r, xs, a, b, wide)} line={(x) => a * x + b} /> });
  },
  // その予測は、使えるか
  (r) => {
    const [scene, unit, a, b, xs, inner, outer, when, axes] = r.pick<[string, string, number, number, number[], number, number, string, Axes]>([
      ['ある子の、6 歳から 12 歳までの身長の記録', ' cm ', 6, 80, [6, 7, 8, 10, 11, 12], 9, 30, ' 歳', { x: [5, 13], y: [100, 160], xstep: 1, ystep: 10, xname: '年齢 (歳)', yname: '身長 (cm)' }],
      ['ある店の、20 度から 34 度までの日に売れた、アイスの数', ' 個', 6, -80, [20, 22, 24, 28, 30, 32, 34], 26, 10, ' 度の日', { x: [16, 36], y: [0, 160], xstep: 4, ystep: 40, xname: '気温 (度)', yname: 'アイスの数 (個)' }],
      ['ある町の、スマホを持つ人の割合の、1 年目から 9 年目まで', '% ', 5, 40, [1, 2, 3, 4, 6, 7, 8, 9], 5, 20, ' 年目', { x: [0, 10], y: [0, 100], xstep: 1, ystep: 20, xname: '調べ始めてからの年数 (年)', yname: '割合 (%)' }],
      ['いれたお茶の、1 分後から 8 分後までの冷め方の記録', ' 度', -4, 80, [1, 2, 3, 4, 6, 7, 8], 5, 60, ' 分後', { x: [0, 10], y: [0, 100], xstep: 1, ystep: 20, xname: '時間 (分)', yname: '温度 (度)' }],
    ]);
    const far = r.pick([true, false]);
    const x = far ? outer : inner;
    const y = a * x + b;
    const [ends, wide] = [`${xs[0]} から ${xs[xs.length - 1]} まで`, (axes.y[1] - axes.y[0]) * 0.03];
    const [use, not] = ['データの範囲の中なので、目安として使える', 'データの範囲の外なので、このまま信じてはいけない'];
    return pick(`図は、${scene}の例です。直線の式で計算すると、${x}${when}は ${n(y)}${unit}になりました。この予測は？`, [far ? not : use, far ? use : not, '式で計算したので、必ずこの値になる', '点が直線から少しずれているので、まったく使えない'],
      far ? `点があるのは、横の値が ${ends}の所だけです。${x} はその外で、同じ変わり方が続くとは限りません。${n(y)}${unit}という、ありえない値になったことからも分かります。` : `点があるのは、横の値が ${ends}の所で、${x} はその中です。点は直線の近くに並んでいるので、目安になります。ぴったりその値になるとは限りません。`, { fig: <Scatter {...axes} points={near(r, xs, a, b, wide)} line={(v) => a * v + b} /> });
  },
  // 何年後に、何倍を超えるか
  (r) => {
    if (r.pick([true, false])) {
      const [i, lg] = r.pick([[3, 0.0128], [4, 0.017], [5, 0.0212], [6, 0.0253], [7, 0.0294], [10, 0.0414]]);
      const [k, top] = r.pick([[2, 0.301], [3, 0.4771]]);
      const [rate, need] = [tidy(1 + i / 100), top / lg];
      return num(`例として、年利 ${i}% の複利で借りたまま返さないと、初めて元の ${k} 倍を超えるのは何年後？ $log_{10} ${k} = ${top.toFixed(4)}$, $log_{10} ${rate} = ${lg.toFixed(4)}$ とします。`, Math.floor(need) + 1, `$${rate}^n > ${k}$ の両辺の対数を取ると、$${lg.toFixed(4)}n > ${top.toFixed(4)}$ です。$n > ${top.toFixed(4)} ÷ ${lg.toFixed(4)} ≒ ${need.toFixed(1)}$ なので、初めて超えるのは ${Math.floor(need) + 1} 年後です。`, { unit: '年後' });
    }
    const [i, lg] = r.pick([[5, 0.0223], [10, 0.0458], [15, 0.0706], [20, 0.0969], [30, 0.1549]]);
    const [rate, need] = [tidy(1 - i / 100), 0.301 / lg];
    return num(`例として、値段が毎年 ${i}% ずつ下がる中古の車があります。初めて元の半分より安くなるのは何年後？ $log_{10} 2 = 0.3010$, $log_{10} ${rate} = −${lg.toFixed(4)}$ とします。`, Math.floor(need) + 1, `$${rate}^n < ${fr(1, 2)}$ の両辺の対数を取ると、$−${lg.toFixed(4)}n < −0.3010$ です。負の数で割ると不等号の向きが変わり、$n > 0.3010 ÷ ${lg.toFixed(4)} ≒ ${need.toFixed(1)}$ なので、初めて半分より安くなるのは ${Math.floor(need) + 1} 年後です。`, { unit: '年後' });
  },
] satisfies Drill;
