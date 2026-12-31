import { Bars, Plane } from '../lib/charts';
import { look, num, pick, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** 借りた額 (万円) と年の利率 (%) と、1 年分の利息 (万円)。利息が整数になる組 */
const LOANS = [50, 80, 100, 150, 200, 300, 400, 500].flatMap((L) => [2, 3, 4, 5, 6, 8, 10].map((i) => [L, i, tidy((L * i) / 100)])).filter(([, , I]) => Number.isInteger(I) && I >= 2);
/** 2 回返したあとの残りが、小数第 2 位までに収まる組。[借りた額, 利率, 毎年返す額, 1 回目のあとの残り, 2 回目のあとの残り] */
const TWICE = [100, 200, 300].flatMap((L) => [2, 4, 5, 10, 20].flatMap((i) => range(L * 0.6, L * 0.95, 5).map((one) => {
  const back = tidy(L * (1 + i / 100) - one);
  return [L, i, back, one, tidy(one * (1 + i / 100) - back)];
}))).filter(([L, , , , two]) => two >= L * 0.2);
/** 1 年目の利息と返す額が、目もりの線に乗る組。[借りた額, 利率, 毎年返す額, 1 年目の利息] */
const SPLITS = [2, 4, 5, 8, 10].flatMap((i) => range(15, 45, 5).flatMap((I) => range(I + 5, Math.min(2 * I, 60), 5).map((back) => [(I * 100) / i, i, back, I]))).filter(([L]) => L % 50 === 0 && L <= 1000);

export default [
  // 1 回目に返す額を、利息と元の額に分ける
  (r) => {
    const [L, i, I] = r.pick(LOANS);
    const back = r.pick(range(5, 100, 5).filter((v) => v > I && v <= I * 4));
    return num(`${L} 万円を借りました。1 年ごとに ${i}% の利息が付き、年の終わりに ${back} 万円ずつ返します。1 回目の ${back} 万円のうち、利息の分と、元の額を返す分は？`, [I, back - I], `1 年分の利息は、借りた ${L} 万円の ${i}% で、$${L} × ${i / 100} = ${I}$ 万円です。残りの $${back} − ${I} = ${back - I}$ 万円が、元の額を返す分です。`, { parts: [['利息', '万円'], ['元の額を返す分', '万円']] });
  },
  // 2 回返したあとの残り
  (r) => {
    const [L, i, back, one, two] = r.pick(TWICE);
    const k = tidy(1 + i / 100);
    return num(`${L} 万円を借りました。1 年ごとに ${i}% の利息が付き、年の終わりに ${back} 万円ずつ返します。2 回返したあとの残りは何万円？`, two, `残りは 1 年で ${k} 倍になり、そこから ${back} 万円を返します。1 回目のあとは $${L} × ${k} − ${back} = ${one}$ 万円です。2 回目のあとは $${one} × ${k} − ${back} = ${two}$ 万円です。`, { unit: '万円' });
  },
  // 残り・利息・元の額を返す分の、グラフの形
  (r) => {
    const [L, [i, years]] = [r.pick([100, 200, 300, 500, 1000]), r.pick([[4, 30], [5, 25], [5, 30], [6, 20], [6, 25], [8, 20], [10, 15]])];
    const k = tidy(1 + i / 100);
    const grown = (x: number) => (k ** ((years * x) / 10) - 1) / (k ** years - 1); // 返し終わりまでに、どれだけ返したか。x は 0 から 10
    const slow = { f: (x: number) => 9.2 * (1 - grown(x)), label: '右下がりの曲線。はじめはゆっくり減り、だんだん速くなる' };
    const fast = { f: (x: number) => 9.2 * grown(10 - x), label: '右下がりの曲線。はじめに速く減り、だんだんゆっくりになる' };
    const line = { f: (x: number) => 9.2 - 0.92 * x, label: '右下がりの直線。いつも同じ速さで減る' };
    const up = { f: (x: number) => 9.2 * k ** (years * (x / 10 - 1)), label: '右上がりの曲線。はじめはゆっくり増え、だんだん速くなる' };
    const [what, right, why] = r.pick([
      ['残っている額', slow, '残りが多いうちは利息も多く、元の額はゆっくりしか減りません。残りが減ると利息も減るので、元の額を返す分が増えて、減り方がだんだん速くなります。'],
      ['毎年の利息', slow, '利息は、そのとき残っている額に付きます。残りは、はじめはゆっくり、だんだん速く減ります。利息も、それと同じ形で減ります。'],
      ['毎年、元の額を返す分', up, `返す額から、利息を引いた分です。利息がだんだん速く減るので、この分はだんだん速く増えます。年 ${i}% なら、毎年 ${k} 倍です。`],
    ] as const);
    return look(`${L} 万円を年 ${i}% で借り、毎年同じ額を返して、${years} 年で返し終わります。横を年数にした、「${what}」のグラフは？`, [right, ...[slow, fast, line, up].filter((s) => s !== right)].map(({ f, label }) => <Plane small x={[0, 10]} y={[0, 10]} h={120} num={0} grid={0} names={['', '']} curves={[{ f, c: 'blue' }]} label={label} />), why);
  },
  // 1 年目の利息を図から読み、借りた額へ戻る
  (r) => {
    const [L, i, back, I] = r.pick(SPLITS);
    const paid = range(0, 5).map((n) => +((back - I) * (1 + i / 100) ** n).toFixed(1));
    return num(`図は、毎年同じ額を返すときの内わけです。残っている額に、1 年ごとに ${i}% の利息が付きます。はじめに借りたのは何万円？`, L, `1 年目の利息は、棒の ${back - I} から ${back} までの $${back} − ${back - I} = ${I}$ 万円です。これは、借りた額の ${i}% に当たります。$${I} ÷ ${i / 100} = ${L}$ 万円です。`, { unit: '万円', fig: <Bars stack data={paid.map((v, n): [string, number, number] => [`${n + 1} 年目`, v, tidy(back - v)])} names={['元の額を返す分', '利息']} max={60} step={10} minor={5} unit="万円" /> });
  },
  // 返す額が、利息と同じ・少ない・多いとき
  (r) => {
    const [L, i, I] = r.pick(LOANS.filter(([, , v]) => v >= 4));
    const kind = r.pick([0, 0, 1, 2]);
    const gap = r.int(1, Math.min(I - 1, 5));
    const back = [I, I - gap, I + gap][kind];
    const all = [`${L} 万円のまま、減らない`, 'だんだん増えていく', '減っていく。はじめはゆっくりで、だんだん速くなる'];
    const why = [
      `返す ${back} 万円は全部利息になり、元の額を返す分は 0 です。次の年も同じことが起こるので、残りは減りません。`,
      `返す ${back} 万円では、利息に ${gap} 万円足りません。足りない分が残りに加わるので、次の年の利息も増えます。`,
      `元の額は、差の ${gap} 万円だけ減ります。残りが減ると利息も減るので、元の額を返す分は、毎年少しずつ増えます。`,
    ];
    return pick(`${L} 万円を借りました。1 年ごとに ${i}% の利息が付き、年の終わりに ${back} 万円ずつ返します。このまま続けると、残りの額は？`, [all[kind], ...all.filter((_, k) => k !== kind), `毎年 ${back} 万円ずつ減っていく`], `1 年目の利息は $${L} × ${i / 100} = ${I}$ 万円です。${why[kind]}`);
  },
] satisfies Drill;
