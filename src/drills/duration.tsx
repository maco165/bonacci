import { Bars, Plane } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** 1 年ごとに c 万円を n 回、n 年後に 100 万円も受け取る債券の、年 i% で割り引いた、受け取りごとのいまの額 (万円) */
const parts = (c: number, n: number, i: number) => range(1, n).map((t) => (c + (t === n ? 100 : 0)) / (1 + i / 100) ** t);
const price = (c: number, n: number, i: number) => parts(c, n, i).reduce((s, v) => s + v, 0);
/** デュレーション (年) */
const years = (c: number, n: number, i: number) => parts(c, n, i).reduce((s, v, t) => s + (t + 1) * v, 0) / price(c, n, i);
/** 率 at% の所の接線の、率 i% での高さ (万円) */
const line = (c: number, n: number, at: number, i: number) => price(c, n, at) * (1 - (years(c, n, at) / (1 + at / 100)) * ((i - at) / 100));
const one = (v: number) => Math.round(v * 10) / 10;
/** 1 年後からの、いまの額の割合 (合わせて 10) */
const SHAPES = [[1, 1, 8], [2, 1, 7], [2, 2, 6], [3, 3, 4], [5, 3, 2], [1, 1, 1, 7], [2, 1, 1, 6], [1, 2, 2, 5], [4, 3, 2, 1]];
/** 率 (%) と、率が 1 ポイント動いたときに値段が動く割合 (%)。デュレーションが、小数第 1 位までに収まる組 */
const MOVES = [[2, 5], [2, 10], [3, 10], [4, 2.5], [4, 5], [4, 7.5], [4, 10], [5, 2], [5, 4], [5, 6], [5, 8], [5, 10], [10, 3], [10, 5], [10, 8]];

export default [
  // 年数を、いまの額の重みで平均する
  (r) => {
    const [s, t] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [2, 5], [1, 5]]);
    const all = r.pick([100, 200, 500]);
    const k = r.int(1, 9, [5]);
    const [u, v] = [tidy(1 - k / 10), k / 10];
    const ans = tidy(s * u + t * v);
    return num(`${s} 年後と ${t} 年後に受け取る約束があります。いまの額に直すと、${s} 年後の分は ${tidy(all * u)} 万円、${t} 年後の分は ${tidy(all * v)} 万円です。年数を、いまの額の重みで平均したもの (デュレーション) は何年？`, ans, `いまの額の合計は ${all} 万円なので、重みは ${u} と ${v} です。$${s} × ${u} + ${t} × ${v} = ${ans}$ 年で、額の大きい ${k > 5 ? t : s} 年後に近い年数になります。`, { unit: '年' });
  },
  // 棒グラフから、重みを読んで平均する
  (r) => {
    const shape = r.pick(SHAPES);
    const u = r.pick([5, 10, 20]);
    const all = u * 10;
    const top = Math.max(...shape) > 6 ? 10 : 8;
    const ans = tidy(shape.reduce((s, v, i) => s + (i + 1) * v, 0) / 10);
    const sum = shape.map((v, i) => `${i + 1} × ${v / 10}`).join(' + ');
    return num('棒グラフは、ある約束で受け取る額を、年ごとに、いまの額に直したものです。年数を、いまの額の重みで平均したデュレーションは何年？', ans, `いまの額の合計は ${all} 万円です。それぞれを合計で割った割合を重みにして、$${sum} = ${ans}$ 年です。`, {
      unit: '年', fig: <Bars data={shape.map((v, i) => [`${i + 1} 年後`, v * u])} max={top * u} step={2 * u} minor={u} unit="万円" />,
    });
  },
  // デュレーションから、値段の動きを見積もる
  (r) => {
    const [i, m] = r.pick(MOVES);
    const up = r.pick([true, false]);
    const by = r.pick([1, 1, 0.5]);
    const k = tidy(1 + i / 100);
    const [d, ans] = [tidy(m * k), tidy(m * by)];
    return num(`デュレーションが ${d} 年の債券があります。割り引く率が、年 ${i}% から ${tidy(i + (up ? by : -by))}% に${up ? '上がり' : '下がり'}ます。デュレーションを、動く前の「1 + 率」で割る見積もりでは、値段は約何 % ${up ? '下がる' : '上がる'}？`, ans, `$${d} ÷ ${k} = ${m}$ なので、率が 1 ポイント動くと、値段は約 ${m}% 動きます。${by === 1 ? '' : `0.5 ポイントなら半分の、約 ${ans}% です。`}率が${up ? '上がると、いまの額は小さくなるので、値段は下がります' : '下がると、いまの額は大きくなるので、値段は上がります'}。`, { unit: '%' });
  },
  // 接線の見積もりと、本当の値段
  (r) => {
    const [c, n] = [r.pick([2, 3, 4]), r.pick([25, 30])];
    const up = r.pick([true, false]);
    const to = up ? c + 3 : Math.max(0, c - 3);
    const f = (x: number) => price(c, n, x);
    const g = (x: number) => line(c, n, c, x);
    const top = Math.ceil((100 + c * n) / 50) * 50 + 20;
    const far = Math.min(8, c + (70 + 0.7 * c) / years(c, n, c)); // 接線は、軸の名前に掛からないように、30 万円の高さで止める
    const [real, guess] = [one(f(to)), one(g(to))];
    const way = up ? '下げ幅' : '上げ幅';
    return pick(`青は、満期まで ${n} 年の債券の値段。赤の点線は、率 ${c}% の所の接線です。率が ${c}% から ${to}% に${up ? '上がった' : '下がった'}ときの値段の${way}を、接線で見積もると、本当の${way}と比べて？`, ['大きい', '小さい', '同じ'], `${to}% での値段は、本当は約 ${real} 万円、接線では約 ${guess} 万円です。曲線は下にふくらんでいるので、本当の値段は接線より上です。100 万円からの${way}は、接線の見積もりのほうが${up ? '大きく' : '小さく'}なります。`, {
      keep: up ? 0 : 1, fig: <Plane zero x={[0, 8]} y={[0, top]} h={190} grid={[1, 50]} names={['割り引く率 (%)', '値段 (万円)']} xt={range(1, 8).map((v) => [v, `${v}`])} yt={range(50, top, 50).map((v) => [v, `${v}`])} curves={[{ f, c: 'blue' }]} segs={[{ a: [0, g(0)], b: [far, g(far)], dash: true, c: 'red' }]}
        points={[{ at: [c, 100], c: 'ink' }, { at: [to, f(to)], c: 'blue' }, { at: [to, g(to)], c: 'red' }]}
        label={`横が割り引く率、縦が値段のグラフ。青い曲線は右下がりで、下にふくらんでいる。赤い点線は、${c}% で 100 の点での接線。${to}% での高さは、曲線が約 ${real}、接線が約 ${guess}`} />,
    });
  },
  // 満期が同じなら、途中の受け取りが少ないほうが長い
  (r) => {
    const [n, i] = [r.pick([5, 10, 20, 30]), r.pick([2, 3, 4])];
    const [a, b, c] = r.some(3, 1, 8).sort((p, q) => p - q);
    const long = r.pick([true, false]);
    const opts = ['利息は無い', `毎年 ${a} 万円`, `毎年 ${b} 万円`, `毎年 ${c} 万円`];
    return pick(`満期まで ${n} 年の債券が、4 つあります。どれも ${n} 年後に 100 万円を受け取り、年 ${i}% で割り引きます。ちがうのは、毎年の利息だけです。デュレーションがいちばん${long ? '長い' : '短い'}のは？`, long ? opts : opts.toReversed(), long ? `毎年の利息が少ないほど、いまの額の重みは、最後の ${n} 年後に集まります。利息が無ければ、デュレーションは満期と同じ ${n} 年です。` : `毎年の利息が多いほど、早い年の重みが大きくなって、平均の年数は短くなります。毎年 ${c} 万円なら約 ${one(years(c, n, i))} 年、利息が無ければ ${n} 年です。`);
  },
] satisfies Drill;
