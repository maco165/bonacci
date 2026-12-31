import { Plane } from '../lib/charts';
import { frac, look, num, rat, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range, tidy } from '../lib/svg';

/** 1 点減ることが、いつか起きる確率 [分子, 分母] と、始めの持ち点の上限 */
const FALLS = [[1, 2, 5], [1, 3, 4], [2, 3, 4], [1, 4, 3], [3, 4, 3], [2, 5, 3], [3, 5, 3], [4, 5, 3], [3, 7, 2]];
/** 勝率 p% で 1 点ずつ動き、goal 点か 0 点で終わるゲーム。いまの持ち点ごとの、0 点で終わる確率 (%) */
const ends = (p: number, goal: number) => {
  const r = (100 - p) / p;
  return range(0, goal).map((a) => tidy(100 * (r === 1 ? 1 - a / goal : (r ** a - r ** goal) / (1 - r ** goal))));
};
/** 確率が割り切れる組。[勝率 (%), 終わりの点] */
const GOALS = [[75, 4], [25, 4], [50, 4], [50, 5]];
/** 始めの持ち点 1〜8 点と、いつか 0 点になる確率 (%) のグラフ */
const Chance = (vs: number[], shape: string) => (
  <Plane small x={[0, 8.6]} y={[0, 115]} h={110} grid={[0, 50]} zero xt={[2, 4, 6, 8].map((v) => [v, `${v}`])} yt={[[50, '50%'], [100, '100%']]} names={['', '']} points={vs.map((v, i) => ({ at: [i + 1, v], c: 'blue' }))} label={`${shape}。始めの持ち点が 1 点から 8 点まで、順に ${vs.map((v) => `${Number.isInteger(v) ? '' : '約 '}${Math.round(v)}%`).join(', ')}`} />
);

export default [
  // 1 点減ることが、何回も要る
  (r) => {
    const [a, b, most] = r.pick(FALLS);
    const start = r.int(2, most);
    const ans = reduce(a ** start, b ** start);
    return frac(`勝つと 1 点増え、負けると 1 点減るゲームを、やめずに続けます。勝率はいつも同じで、前の結果に関係しません。1 点から始めて、いつか 0 点になる確率は $${fr(a, b)}$ です。${start} 点から始めて、いつか 0 点になる確率は？`, ans, `いまより 1 点少ない所へ、いつか着く確率は、どこにいても $${fr(a, b)}$ です。${start} 点から 0 点へは、これが ${start} 回要るので、$(${fr(a, b)})^${start} = ${fr(...ans)}$ です。`);
  },
  // 1 回目で場合を分けた式を解く
  (r) => {
    const p = r.pick([55, 60, 64, 65, 70, 72, 75, 80, 85, 90]);
    const [win, lose] = [p / 100, tidy(1 - p / 100)];
    const ans = reduce(100 - p, p);
    return frac(`勝率 ${p}% で、勝つと 1 点増え、負けると 1 点減ります。前の結果に関係なく決まるゲームを、やめずに続けます。1 点から始めて、いつか 0 点になる確率 $r$ は、$r = ${lose} + ${win}r^2$ を満たし、1 ではありません。$r$ は？`, ans, `負ければ 0 点、勝てば 2 点で、2 点からは 1 点減ることが 2 回要る、という式です。整理すると $(r − 1)(${win}r − ${lose}) = 0$ です。1 でないほうは $${lose} ÷ ${win} = ${fr(...ans)}$ で、負ける率を勝率で割った数です。`);
  },
  // 次の 1 回で場合を分けて、空いた所をうめる
  (r) => {
    const [p, goal] = r.pick(GOALS);
    const at = r.int(1, goal - 1);
    const all = ends(p, goal);
    const [win, lose] = [p / 100, tidy(1 - p / 100)];
    const why = p === 50 ? '公平なゲームでは、両どなりのちょうど真ん中になり、点はまっすぐに並びます。' : '両どなりの確率を、勝率と負ける率で混ぜた数です。';
    return num(`勝つと 1 点増え、負けると 1 点減るゲームを、${goal} 点か 0 点になるまで続けます。勝率は、前の結果に関係なく ${p}% です。図は、いまの持ち点ごとの、0 点で終わる確率です。空けてある ${at} 点の所は何 %？`, all[at], `次の 1 回で、${p}% は ${at + 1} 点へ、${100 - p}% は ${at - 1} 点へ移ります。$${win} × ${all[at + 1]} + ${lose} × ${all[at - 1]} = ${all[at]}$ なので、${all[at]}% です。${why}`, {
      unit: '%',
      fig: <Plane x={[0, goal + 0.55]} y={[0, 125]} h={160} grid={[1, 50]} zero xt={range(1, goal).map((v) => [v, `${v} 点`])} yt={[]} names={['', '0 点で終わる確率']} segs={[{ a: [at, 0], b: [at, 100], c: 'red', dash: true, name: '？' }]} points={all.flatMap((v, k) => (k === at ? [] : [{ at: [k, v] as [number, number], name: `${v}%`, c: 'blue' as const }]))} label={`横がいまの持ち点、縦が 0 点で終わる確率のグラフ。${all.map((v, k) => (k === at ? `${k} 点は空いている` : `${k} 点は ${v}%`)).join('、')}`} />,
    });
  },
  // 始めの持ち点と、いつか 0 点になる確率のグラフ
  (r) => {
    const p = r.pick([60, 65, 70, 75, 80, 60, 65, 70, 75, 80, 40, 45, 50]);
    const fall = (100 - p) / p;
    const steps = range(1, 8);
    const [curve, flat, line, low] = [
      Chance(steps.map((a) => 100 * (fall < 1 ? fall : 1 / 1.5) ** a), '始めは大きく、だんだんゆるやかに下がる'),
      Chance(steps.map(() => 100), '100% のまま変わらない'),
      Chance(steps.map((a) => 100 - 12.5 * a), 'まっすぐに下がって、8 点で 0% になる'),
      Chance(steps.map(() => 100 - p), `${100 - p}% のまま変わらない`),
    ];
    const ask = `勝率 ${p}% で、勝つと 1 点増え、負けると 1 点減ります。前の結果に関係なく決まり、持ち点に上限は無く、0 点にならないかぎり続けます。横が始めの持ち点、縦がいつか 0 点になる確率のグラフは？`;
    if (p <= 50) return look(ask, [flat, curve, line, low], '勝率が 50% 以下のゲームをやめずに続けると、いつか 0 点になる確率は 1 です。始めの持ち点が多いと、0 点になるまでは長くなりやすいですが、確率は 100% のままです。');
    const one = rat(100 - p, p);
    return look(ask, [curve, line, flat, low], `1 点から始めて、いつか 0 点になる確率は、負ける率を勝率で割った $${one}$ です。$n$ 点からなら $(${one})^n$ で、1 点増えるごとに $${one}$ 倍になります。同じ量ではなく、同じ割合で減る形です。`);
  },
  // 公平でも、元手の少ないほうが 0 点になりやすい
  (r) => {
    const a = r.int(1, 9);
    const b = r.int(1, 12, [a]);
    const all = a + b;
    const ans = reduce(b, all);
    const after = a < b ? '1 回ごとは公平でも、元手の少ない A さんのほうが、0 点になりやすくなります。' : '1 回ごとは公平でも、元手の少ない B さんのほうが、0 点になりやすくなります。';
    return frac(`A さんは ${a} 点、B さんは ${b} 点を持っています。1 回ごとに公平なコインを投げ、負けた人が勝った人に 1 点わたします。どちらかが 0 点になるまで続けると、A さんが 0 点になる確率は？`, ans, `公平なので、A さんの持ち点の平均は ${a} 点のままです。最後は ${all} 点か 0 点なので、${all} 点になる確率は $${a} ÷ ${all}$ で、0 点になる確率は、残りの $${fr(...ans)}$ です。${after}`);
  },
] satisfies Drill;
