import { Band, Pie } from '../lib/charts';
import { look, n, num, pick, type Drill } from '../lib/drill';
import { arc, Geo, polar, seg, Tab, txt } from '../lib/shapes';
import { range, TURNS } from '../lib/svg';

type Part = [string, number];
const VOTES = [
  { what: '好きな給食', names: ['カレー', 'からあげ', 'ラーメン', 'その他'] },
  { what: '好きな教科', names: ['体育', '算数', '図工', 'その他'] },
  { what: '好きなスポーツ', names: ['サッカー', '野球', '水泳', 'その他'] },
  { what: '好きな動物', names: ['犬', 'ねこ', 'うさぎ', 'その他'] },
];
const SHARES = [[40, 25, 20, 15], [35, 30, 20, 15], [38, 27, 20, 15], [42, 28, 18, 12], [45, 25, 18, 12], [36, 24, 22, 18], [44, 23, 18, 15]];
/** 3 つの年の割合。[増え続ける, 減り続ける, 行ったり来たり, 変わらない] の順で、年ごとに足すと 100 */
const TRENDS = [
  [[15, 20, 30], [40, 30, 25], [25, 30, 25], [20, 20, 20]],
  [[20, 30, 35], [35, 30, 20], [25, 20, 25], [20, 20, 20]],
  [[15, 25, 30], [40, 35, 25], [25, 20, 25], [20, 20, 20]],
  [[20, 25, 35], [40, 30, 25], [20, 25, 20], [20, 20, 20]],
  [[15, 20, 35], [45, 35, 25], [20, 25, 20], [20, 20, 20]],
];
const YEARS = ['10 年前', '5 年前', '今年'];
const CHANGES = [
  { what: '町の畑で作っている作物', names: ['米', '野菜', '果物', '花'] },
  { what: '図書館で借りられた本', names: ['物語', '図かん', '伝記', '絵本'] },
  { what: '町の人が通勤に使う乗り物', names: ['電車', '車', 'バス', '自転車'] },
];
/** 人数の表。[場面, 3 つの名前] */
const TABLES = [
  { what: '通学の方法', names: ['徒歩', 'バス', '電車'] },
  { what: '朝ごはんの主食', names: ['米', 'パン', 'めん'] },
  { what: 'けがをした場所', names: ['校庭', '教室', '階段'] },
];
const COUNTS = [[20, 12, 8], [25, 15, 10], [24, 16, 10], [27, 18, 15], [30, 12, 8], [44, 20, 16], [36, 15, 9], [22, 10, 8]];
/** 伝えたいことと、合うグラフ。棒グラフの文は、数そのものを聞く (「いちばん多いのはどこか」だと、円グラフの広さでも分かる) */
const AIMS = [
  { graph: '折れ線グラフ', why: '時間とともに変わる様子は、線のかたむきで見せる折れ線グラフが合います。', tells: ['気温が、1 年の間にどう変わったか', '身長が、1 年生から 5 年生までにどうのびたか', 'プールの水温が、朝から夕方までにどう変わったか'] },
  { graph: '棒グラフ', why: '別々のものの数や量を比べるときは、棒の長さで見せる棒グラフが合います。円グラフで見えるのは、割合です。', tells: ['5 つの図書館に、本がそれぞれ何さつあるか', '4 つの川の長さが、それぞれ何 km か', '6 つの学級で、欠席した人がそれぞれ何人いたか'] },
  { graph: '円グラフ', why: '全体の中の割合は、1 つの円を分けて見せる円グラフが合います。', tells: ['好きな給食ごとの人数が、それぞれ全体の何 % か', '町の土地のうち、畑や林が占める割合はどれだけか', '図書館の本のうち、物語が占める割合はどれだけか'] },
];
const total = (vs: number[]) => vs.reduce((s, v) => s + v, 0);
/** 選択肢に使う、小さい円グラフ。ふちの内がわに、10% ごとの印を付ける */
const mini = (parts: Part[]) => {
  const at = (p: number) => 90 - p * 3.6;
  const from = (i: number) => total(parts.slice(0, i).map((v) => v[1]));
  return (
    <Geo w={200} max={200} box={[-1.5, -1.45, 1.5, 1.45]} label={`円グラフ。${parts.map(([name, p]) => `${name} ${p}%`).join('、')}`} items={[
      ...parts.map(([, p], i) => arc([0, 0], 1, at(from(i)), at(from(i) + p), { pie: true, fill: TURNS[i], c: TURNS[i] })),
      ...range(0, 90, 10).map((p) => seg(polar([0, 0], 0.9, at(p)), polar([0, 0], 1, at(p)), { w: 1.2 })),
      ...parts.map(([name, p], i) => { const [x, y] = polar([0, 0], 1, at(from(i) + p / 2)); return txt([x * 1.44, y * 1.27], name, { size: 17 }); }),
    ]} />
  );
};
/** 割合の変わり方と、人数の変わり方がちがう組 [前の人数, 前の割合, 今の人数, 今の割合] */
const TWISTS = [100, 200, 300, 400, 500].flatMap((v) => [100, 200, 300, 400, 500].filter((w) => w !== v).flatMap((w) => range(20, 50, 5).flatMap((p) => range(20, 50, 5).filter((q) => (q - p) * (w * q - v * p) < 0 || (p !== q && w * q === v * p)).map((q) => [v, p, w, q]))));
const PEOPLE = [
  { who: '本が好きと答えた人', names: ['好き', 'ふつう', 'きらい'] },
  { who: 'バスで通うと答えた人', names: ['バス', '徒歩', '自転車'] },
  { who: '犬をかいたいと答えた人', names: ['犬', 'ねこ', 'その他'] },
];

export default [
  // 円グラフの目もりを読む
  (r) => {
    const { what, names } = r.pick(VOTES);
    const ps = r.pick(SHARES);
    const i = r.int(0, 2);
    const [from, to] = [total(ps.slice(0, i)), total(ps.slice(0, i + 1))];
    return num(`${what}を聞いた結果です。${names[i]}の割合は何 %？`, ps[i], i ? `${names[i]}は、${from} の目もりから ${to} の目もりまでです。$${to} − ${from} = ${ps[i]}$` : `${names[i]}は 0 から ${to} の目もりまでなので、${to}% です。`, { unit: '%', fig: <Pie hide parts={ps.map((p, k): Part => [names[k], p])} /> });
  },
  // 割合のちがいから、人数のちがいを出す
  (r) => {
    const { what, names } = r.pick(VOTES);
    const ps = r.pick(SHARES);
    const whole = r.pick([200, 300, 400, 500]);
    const [i, j] = r.pick([[0, 1], [0, 2], [1, 2]]);
    const gap = ps[i] - ps[j];
    return num(`${whole} 人に、${what}を聞きました。${names[i]}と答えた人は、${names[j]}と答えた人より何人多い？`, (whole * gap) / 100, `割合のちがいは $${ps[i]} − ${ps[j]} = ${gap}$ で、${gap}% です。全体の ${n(gap / 100)} 倍なので、$${whole} × ${n(gap / 100)} = ${(whole * gap) / 100}$`, { unit: '人', fig: <Band rows={[{ parts: ps.map((p, k): Part => [names[k], p]) }]} /> });
  },
  // 帯を上下に並べて、変化を見る
  (r) => {
    const { what, names } = r.pick(CHANGES);
    const trend = r.pick(TRENDS);
    const own = r.shuffle(names); // own[0] が増え続け、own[1] が減り続ける
    const k = r.int(0, 1);
    const rows = YEARS.map((name, y) => ({ name, parts: names.map((s): Part => [s, trend[own.indexOf(s)][y]]) }));
    const [up, moved] = [k === 0 ? '増え' : '減り', trend[k]];
    return pick(`${what}の、割合の変化です。割合が${up}続けているのは、どれ？`, [own[k], ...own.filter((_, i) => i !== k)], `${own[k]}は ${moved.map((v) => `${v}%`).join('、')} と、${up}続けています。ほかの 3 つは、${k === 0 ? '減ったり' : '増えたり'}、変わらなかったりした年があります。`, { fig: <Band rows={rows} /> });
  },
  // 人数の表を割合に直して、合う円グラフを選ぶ。または、伝えたいことに合うグラフを選ぶ
  (r) => {
    if (r.int(0, 1)) {
      const best = r.pick(AIMS);
      return pick(`${r.pick(best.tells)}を伝えます。いちばん合うグラフは、どれ？`, [best.graph, ...AIMS.filter((v) => v !== best).map((v) => v.graph)], best.why);
    }
    const { what, names } = r.pick(TABLES);
    const cs = r.pick(COUNTS);
    const all = total(cs);
    const [a, b, c] = cs.map((v) => (v * 100) / all);
    const others = r.shuffle([[b, a, c], [a, c, b], [40, 40, 20], [cs[0], cs[1], 100 - cs[0] - cs[1]], [70, 20, 10]].filter((ps) => ps.every((p, i) => Math.abs(p - [a, b, c][i]) < 4) === false)).slice(0, 3);
    return look(`${what}を調べた表です。合う円グラフは、どれ？`, [[a, b, c], ...others].map((ps) => mini(ps.map((p, i): Part => [names[i], p]))), `全部で $${cs.join(' + ')} = ${all}$ 人です。${names[0]}は $${cs[0]} ÷ ${all} = ${n(a / 100)}$ で、${n(a)}% です。${names[1]}は $${cs[1]} ÷ ${all} = ${n(b / 100)}$ で、${n(b)}% です。`, { fig: <Tab head={['', ...names]} rows={[['人数 (人)', ...cs]]} label={`${what}。${names.map((s, i) => `${s} ${cs[i]} 人`).join('、')}`} /> });
  },
  // 割合が減っても、人数が減ったとは限らない
  (r) => {
    const [v, p, w, q] = r.pick(TWISTS);
    const { who, names } = r.pick(PEOPLE);
    const rest = (first: number): Part[] => { const mid = Math.ceil((100 - first) / 10) * 5; return [[names[0], first], [names[1], mid], [names[2], 100 - first - mid]]; };
    const [a, b] = [(v * p) / 100, (w * q) / 100];
    const best = a < b ? 0 : a > b ? 1 : 2;
    return pick(`5 年前は ${v} 人、今年は ${w} 人に聞きました。${who}の数は、どう変わった？`, ['増えた', '減った', '変わらない'], `5 年前は $${v} × ${n(p / 100)} = ${n(a)}$ 人、今年は $${w} × ${n(q / 100)} = ${n(b)}$ 人です。割合は${q > p ? '増えましたが' : '減りましたが'}、人数は${['増えています', '減っています', '同じです'][best]}。`, {
      keep: best,
      fig: <Band rows={[{ name: '5 年前', parts: rest(p) }, { name: '今年', parts: rest(q) }]} />,
    });
  },
] satisfies Drill;
