import { Plane, type P2 } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** 割り引く率 (%) と、いまの額と、年数と、そのときの先の額 (万円)。先の額が小数第 2 位までに収まる組 */
const AHEAD = [2, 4, 5, 10, 20].flatMap((i) => [100, 200, 300, 400, 500].flatMap((now) => [1, 2].map((t) => [i, now, t, tidy(now * (1 + i / 100) ** t)])));
/** 割り引く率 (%) と、毎年もらう額と、1 年後の分から順に並べたいまの額 (万円)。どれも割り切れる組 */
const EVERY = ([[5, [20, 40, 80, 400]], [10, [10, 20, 30, 50, 100]], [20, [10, 20, 50, 100]], [25, [16, 32, 64, 80]]] as [number, number[]][])
  .flatMap(([i, lasts]) => [2, 3].flatMap((years) => lasts.map((last): [number, number, number[]] => { const back = (t: number) => tidy(last * (1 + i / 100) ** t); return [i, back(years), range(1, years).map((t) => back(years - t))]; })))
  .filter(([, each, now]) => [each, ...now].every((v) => Number.isInteger(tidy(v * 100))));
/** 2 本の曲線が交わる率 (%) と、A をもらう年と、B をもらう年 */
const CROSS = [5, 6, 8, 10, 12].flatMap((i) => ([[1, 5], [1, 6], [2, 8], [1, 9], [2, 10]] as const).map(([a, b]) => [i, a, b] as const));

export default [
  // 先の額を、いまの額に直す
  (r) => {
    const [i, now, t, ahead] = r.pick(AHEAD);
    const k = tidy(1 + i / 100);
    const one = tidy(now * k);
    return num(`いまの 1 万円が、1 年後の ${k} 万円と同じ値打ちだとします (年 ${i}% で割り引く)。${t} 年後の ${ahead} 万円は、いまの何万円に当たる？`, now, t === 1 ? `1 年もどすには、${k} で割ります。$${ahead} ÷ ${k} = ${now}$ 万円です。` : `1 年もどすごとに、${k} で割ります。1 年後の額にすると $${ahead} ÷ ${k} = ${one}$ 万円です。もう 1 回割って、$${one} ÷ ${k} = ${now}$ 万円です。`, { unit: '万円' });
  },
  // もらう時期のちがう 2 つを比べる
  (r) => {
    const [i, t] = r.pick([[4, 2], [5, 2], [6, 2], [10, 2], [10, 3], [20, 2]]);
    const now = r.pick([100, 200, 400, 500, 1000]);
    const k = tidy((1 + i / 100) ** t);
    const same = tidy(now * k);
    const kind = r.pick(Number.isInteger(same) ? [0, 1, 2] : [0, 1]);
    const ahead = [Math.round(same * (1 - r.pick([3, 4, 6]) / 100)), Math.round(same * (1 + r.pick([3, 5, 8]) / 100)), same][kind];
    const opts = [`いまの ${now} 万円`, `${t} 年後の ${ahead} 万円`, 'どちらも同じ'];
    return pick(`いまの ${now} 万円と、${t} 年後の ${ahead} 万円を比べます。年 ${i}% で割り引くと、いまの額が大きいのは？ $${tidy(1 + i / 100)}^${t} = ${k}$ です。`, opts, `いまの ${now} 万円は、${t} 年後の $${now} × ${k} = ${same}$ 万円と同じ値打ちです。${kind === 2 ? '比べる額とちょうど同じなので、いまの額も同じです。' : `${ahead} 万円はそれより${kind ? '多い' : '少ない'}ので、大きいのは「${opts[kind]}」です。`}`, { keep: kind });
  },
  // 毎年もらう約束の、いまの額
  (r) => {
    const [i, each, now] = r.pick(EVERY);
    const k = tidy(1 + i / 100);
    const total = tidy(now.reduce((s, v) => s + v, 0));
    return num(`${now.length === 2 ? '1 年後と 2 年後' : '1 年後、2 年後、3 年後'}に、${each} 万円ずつもらう約束があります。年 ${i}% で割り引くと、いまの額は合わせて何万円？`, total, `もらうのが 1 年先になるごとに、${k} で 1 回多く割ります。1 年後の分から順に、${now.join('、')} 万円です。合わせて $${now.join(' + ')} = ${total}$ 万円です。`, { unit: '万円' });
  },
  // 割り引く率を上げると、どちらが大きいかが入れかわる
  (r) => {
    const [i, a, b] = r.pick(CROSS);
    const big = Math.round(1000 * (1 + i / 100) ** (b - a)) / 10; // 率 i% で、A の 100 万円と同じいまの額になる
    const now = (v: number, t: number) => (x: number) => v / (1 + x / 100) ** t;
    const [near, far] = [now(100, a), now(big, b)];
    const top = Math.ceil(big / 50) * 50;
    const low = r.pick([true, false]);
    const [under, over] = [`${i}% より低いとき`, `${i}% より高いとき`];
    const read = (f: (x: number) => number) => [0, i, 20].map((x) => `${x}% で約 ${Math.round(f(x))}`).join('、');
    return pick(`図は、A「${a} 年後の 100 万円」と B「${b} 年後の ${big} 万円」の、いまの額です。${low ? 'B' : 'A'} のほうが大きいのは、割り引く率がどんなとき？`, [low ? under : over, low ? over : under, 'どんな率でも大きい', 'どんな率でも大きくならない'], `2 本は ${i}% で交わります。遠い先の B は、割る回数が多いので、率を上げると大きく下がります。だから、${i}% より低い所では B が上、高い所では A が上です。`, {
      fig: <Plane x={[0, 20]} y={[0, top]} h={170} grid={[1, 50]} names={['率 (%)', 'いまの額 (万円)']} xt={range(5, 20, 5).map((v) => [v, String(v)])} yt={range(50, top, 50).map((v) => [v, String(v)])} curves={[{ f: near, c: 'blue' }, { f: far, c: 'red' }]} segs={([['A', 18.5, near], ['B', 4.5, far]] as const).map(([name, x, f]) => { const at: P2 = [x, f(x) + top * 0.075]; return { a: at, b: at, name }; })} label={`横が割り引く率、縦がいまの額のグラフ。どちらも右下がり。A は ${read(near)}。B は ${read(far)}`} />,
    });
  },
  // 同じ値打ちになる、割り引く率
  (r) => {
    const [i, t] = r.pick([[2, 2], [3, 2], [4, 2], [5, 2], [10, 2], [20, 2], [30, 2], [10, 3], [20, 3]]);
    const now = r.pick([100, 200, 500, 1000]);
    const k = tidy(1 + i / 100);
    const all = tidy(k ** t);
    const ahead = tidy(now * all);
    return num(`いまの ${now} 万円と、${t} 年後の ${ahead} 万円があります。年何 % で割り引くと、同じ値打ちになる？`, i, `1 年で $k$ 倍とすると、$${now} × k^${t} = ${ahead}$ より $k^${t} = ${all}$ です。$k = ${k}$ なので、年 ${i}% です。`, { unit: '%' });
  },
] satisfies Drill;
