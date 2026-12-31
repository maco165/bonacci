import { Bars, Plane } from '../lib/charts';
import { frac, look, n, num, pick, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range } from '../lib/svg';

/** 0 から k 歩動いたとき、左の端から順の、それぞれの場所へ着く道すじの数 */
const paths = (k: number): number[] => range(1, k).reduce((row) => [...row, 0].map((v, i) => v + (row[i - 1] ?? 0)), [1]);
/** √n が整数の歩数と、−√n から √n までにいる確率 (%)。道すじを数えて出す */
const WITHIN = range(4, 10).map((root) => {
  const steps = root ** 2;
  const near = paths(steps).filter((_, i) => Math.abs(2 * i - steps) <= root).reduce((s, v) => s + v, 0);
  return [root, Math.round((near / 2 ** steps) * 100)];
});
/** 平均 m、標準偏差 sd の釣り鐘の形。確率に比例する高さ */
const bell = (m: number, sd: number) => (x: number) => Math.exp(-(((x - m) / sd) ** 2) / 2) / sd;
/** 場所の分布。目もりは、もとの標準偏差 base で決めて、どの図も同じにする */
const Spread = (m: number, sd: number, base: number, small = false) => (
  <Plane small={small} x={[-7 * base, 7 * base]} y={[0, 1.12 / base]} h={small ? 96 : 110} grid={[2 * base, 0]} zero names={['', '']} yt={[]} xt={[2, 4].map((k): [number, string] => [k * base, `${k * base}`])} curves={[{ f: bell(m, sd), c: 'blue' }]} fill={[{ f: bell(m, sd), from: m - sd, to: m + sd }]} label={`${n(m)} がいちばん高い山の形。色のある所は ${n(m - sd)} から ${n(m + sd)} まで`} />
);
const square = (v: number) => (v < 0 ? `(${n(v)})^2` : `${v}^2`);
const toss = (c: number) => `公平なコインを投げるたびに、右か左へ ${c} 動きます。`;

export default [
  // 1 歩動いたあとの、場所の 2 乗の平均
  (r) => {
    const [s, c] = [r.int(-9, 9), r.pick([1, 1, 1, 2, 3])];
    const [a, b] = [s + c, s - c];
    const ans = s * s + c * c;
    return num(`数直線の ${n(s)} の所にいます。公平なコインを投げて、表なら右へ ${c}、裏なら左へ ${c} 動きます。動いたあとの場所を 2 乗した数の、平均 (期待値) は？`, ans, `次の場所は ${n(a)} か ${n(b)} で、確率は半分ずつです。$(${square(a)} + ${square(b)}) ÷ 2 = ${ans}$ で、動く前の $${square(s)} = ${s * s}$ より ${c * c} 大きくなります。大きくなる分は、どこにいても同じです。`);
  },
  // n 歩のあとの、平均と標準偏差
  (r) => {
    const [s, c, steps] = [r.int(-9, 9), r.pick([1, 1, 2, 3]), r.pick([4, 9, 16, 25, 36, 49, 64, 100])];
    const [root, all] = [Math.sqrt(steps), c * c * steps];
    return num(`数直線の ${n(s)} から始めて、${toss(c)}${steps} 回投げたあとの場所の、平均と標準偏差は？`, [s, c * root], `右と左は五分五分なので、平均は始めの ${n(s)} のままです。1 回の分散は $${c}^2 = ${c * c}$ で、関係の無い動きの分散は足せるので、${steps} 回で ${all} です。標準偏差は $√{${all}} = ${c * root}$ です。`, { neg: true, parts: [['平均は'], ['標準偏差は']] });
  },
  // k 歩のあとの道すじの数から、次の歩のあとの確率
  (r) => {
    const k = r.int(3, 5);
    const now = paths(k);
    const i = r.int(1, k); // 次の歩の、左から i 番目の場所。両はしは除く
    const at = 2 * i - k - 1;
    const [a, b, all] = [now[i - 1], now[i], 2 ** (k + 1)];
    const ans = reduce(a + b, all);
    const same = ans[1] === all ? '' : ` = ${fr(...ans)}`;
    return frac(`0 から始めて、${toss(1)}図は、${k} 回動いたあとの、それぞれの場所へ着く道すじの数です。${k + 1} 回動いたあとに、${n(at)} にいる確率は？`, ans, `${n(at)} へ着くのは、${n(at - 1)} から右へ動くか、${n(at + 1)} から左へ動くときで、$${a} + ${b} = ${a + b}$ 通りです。全部の道すじは $2^${k + 1} = ${all}$ 通りで、どれも同じ起きやすさなので、$${fr(a + b, all)}${same}$ です。`, {
      fig: <Bars data={now.map((v, j): [string, number] => [`${n(2 * j - k)} へ`, v])} max={k > 3 ? Math.max(...now) : 4} step={k > 4 ? 5 : 2} minor={1} unit="通り" h={130} />,
    });
  },
  // 歩数と、分布の広がり
  (r) => {
    const [root, c, k] = [r.pick([3, 4, 5]), r.pick([1, 2]), r.pick([2, 2, 4])]; // もとの歩数の平方根、1 回の動き、幅の倍率
    const [from, to, base] = [root ** 2, (root * k) ** 2, c * root];
    const wrong = [[0, k === 2 ? 4 : 2], [0, 1], [2 * base, 1]];
    return look(`0 から始めて、${toss(c)}図は、${from} 回動いたあとの場所の分布を、なめらかな曲線で近似したものです。色のある所は、標準偏差 1 つ分までです。同じ目もりで、${to} 回動いたあとの分布は？`, [[0, k], ...wrong].map(([m, w]) => Spread(m, base * w, base, true)), `回数が ${k * k} 倍なので、分散も ${k * k} 倍です。標準偏差は $√{${k * k}} = ${k}$ 倍の ${base * k} になり、幅は ${k} 倍に広がります。真ん中は 0 のままです。広がった分だけ、山は低くなります。`, { fig: Spread(0, base, base) });
  },
  // 歩く前に言えることと、言えないこと
  (r) => {
    const kind = r.int(0, 2);
    const [root, percent] = r.pick(WITHIN);
    const steps = root ** 2;
    if (kind === 0) return pick(`0 から始めて、${toss(1)}${steps} 回動いたあとの場所について、動く前から言えることは？`, [`−${root} から ${root} までにいることが多い`, `−${root} から ${root} までに、必ずいる`, `ちょうど −${root} か ${root} の所にいることが多い`, '1 回目が右なら、最後も 0 より右にいる'], `標準偏差は $√{${steps}} = ${root}$ です。道すじを数えると、−${root} から ${root} までにいる確率は約 ${percent}% です。外に出ることもあります。右と左のどちら側にいるかは、動く前には分かりません。`);
    if (kind === 1) {
      const k = r.int(4, 9);
      return pick(`0 から始めて、${toss(1)}${k} 回続けて右へ動き、いまは ${k} の所にいます。次の 1 回は？`, ['右も左も、確率は半分ずつ', '左へ動く確率のほうが大きい', '右へ動く確率のほうが大きい', '必ず左へ動く'], `コインは、前の結果を覚えていません。次も、右と左の確率は $${fr(1, 2)}$ ずつです。1 回あとの場所の平均も、いまの ${k} のままです。`);
    }
    return pick(`大勢の人が 0 から始めて、1 人ずつ公平なコインを投げ、右か左へ 1 ずつ、${steps} 回動きます。最後に、人がいちばん多く集まると考えられるのは？`, ['0 のあたり', `−${root} と ${root} のあたり`, `−${steps} と ${steps} のあたり`, 'どこも同じくらい'], `右と左が同じくらいずつ出る道すじが、いちばん多いからです。0 から離れるほど、着く道すじは減ります。標準偏差の $√{${steps}} = ${root}$ は広がりの目安で、いちばん多い所ではありません。`);
  },
] satisfies Drill;
