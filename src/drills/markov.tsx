import { Plane, type P2 } from '../lib/charts';
import { cells, col, frac, look, mat, num, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range, tidy } from '../lib/svg';
import { Web } from '../lib/web';

/** 1 から引いた残り */
const rest = (v: number) => tidy(1 - v);
/** 天気の移り変わりの図。a は晴れの次の日、b は雨の次の日が、晴れる確率 */
const Sky = ({ a, b }: { a: number; b: number }) => (
  <Web arrow max={110} dots={[{ name: '晴れ', at: [0, 0], c: 'blue' }, { name: '雨', at: [1, 0] }]} label="天気と、次の日にそちらへ移る確率"
    links={[{ a: 0, b: 0, name: `${a}` }, { a: 0, b: 1, name: `${rest(a)}` }, { a: 1, b: 0, name: `${b}` }, { a: 1, b: 1, name: `${rest(b)}` }]} />
);

/** 2 つの間を行き来する場面。[場面と始めの状態, 変わり方, 次の状態, 変わり方と聞くこと] */
const SCENES: [string, string, string, string][] = [
  ['ある町の天気は、晴れか雨です。晴れの次の日は', '雨になり', '雨の次の日は', '晴れになります。何日もたつと、晴れる'],
  ['A さんは毎朝、電車かバスに乗ります。電車の次の日は', 'バスに変え', 'バスの次の日は', '電車に変えます。何日もたつと、電車に乗る'],
  ['A さんは毎週、東の店か西の店に行きます。東の次の週は', '西に変え', '西の次の週は', '東に変えます。何週もたつと、東に行く'],
  ['ある機械は毎日、動くか止まるかです。動いた次の日は', '止まり', '止まった次の日は', '動きます。何日もたつと、動く'],
];
/** 出る確率と、入る確率 (どちらも 10 倍した数)。落ち着く割合の分母は、8 まで */
const FLOWS: P2[] = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 1], [2, 3], [2, 4], [2, 5], [3, 1], [3, 2], [3, 4], [3, 5], [4, 1], [4, 2], [4, 3], [5, 1], [5, 2], [5, 3]];

/** 晴れの次の日と、雨の次の日の、晴れの確率。落ち着く割合が、真ん中の 0.5 からはなれている組 */
const TOWNS: P2[] = [[0.9, 0.3], [0.9, 0.4], [0.9, 0.5], [0.8, 0.4], [0.8, 0.5], [0.8, 0.6], [0.7, 0.1], [0.6, 0.1], [0.6, 0.2], [0.5, 0.1], [0.5, 0.2], [0.4, 0.1]];
/** 今日の晴れの確率が x のとき、今日から 6 日後までの、晴れの確率 */
const days = ([a, b]: P2, x: number) => range(1, 6).reduce((all) => [...all, tidy((a - b) * all.at(-1)! + b)], [x]);
const DAY = range(0, 6);
const say = (v: number[]) => v.map((p) => Math.round(p * 100) / 100).join('、');
/** 日ごとの点を、線でつなぐ */
const path = (v: number[], c: 'blue' | 'red') => ({ points: v.map((p, i) => ({ at: [i, p] as P2, c })), segs: v.slice(1).map((p, i) => ({ a: [i, v[i]] as P2, b: [i + 1, p] as P2, c })) });
/** 青は今日が晴れのとき、赤は今日が雨のときの、晴れの確率 */
const Sun = (blue: number[], red: number[], small = false) => {
  const [p, q] = [path(blue, 'blue'), path(red, 'red')];
  return (
    <Plane small={small} x={[0, small ? 7 : 6.6]} y={[0, 1.2]} h={small ? 112 : 160} grid={[1, 0.5]} zero names={['', small ? '確率' : '晴れの確率']} xt={[[2, '2'], [4, '4'], [6, '6 日後']]} yt={[[0.5, '0.5'], [1, '1']]}
      segs={[...p.segs, ...q.segs]} points={[...p.points, ...q.points]} label={`横が何日後か、たてが晴れの確率 (小数第 2 位まで)。今日から順に、青い点は ${say(blue)}、赤い点は ${say(red)}`} />
  );
};
/** 必ず入れかわる町と、必ず同じ天気が続く町 */
const [SWAP, STAY]: P2[] = [[0, 1], [1, 0]];

export default [
  // 今日の確率から、明日の確率
  (r) => {
    const a = r.pick([0.5, 0.6, 0.7, 0.8, 0.9]);
    const b = r.pick([0.1, 0.2, 0.3, 0.4]);
    const x = r.pick([0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9]);
    const ans = tidy(a * x + b * rest(x));
    return num(`図の矢印の数は、次の日にそちらへ移る確率です。明日の確率は、今日の天気だけで決まるとします。今日の晴れの確率が ${x} のとき、明日の晴れの確率は？`, ans, `明日が晴れるのは、晴れから晴れへ進むか、雨から晴れへ進むときです。今日が雨の確率は ${rest(x)} なので、$${x} × ${a} + ${rest(x)} × ${b} = ${ans}$ です。`, { fig: <Sky a={a} b={b} /> });
  },
  // 行列を 2 回掛けて、あさっての確率
  (r) => {
    const [a, b] = [r.pick([0.5, 0.6, 0.7, 0.8, 0.9]), r.pick([0.1, 0.2, 0.3, 0.4])];
    const fine = r.pick([true, false]);
    const [p, q] = fine ? [a, rest(a)] : [b, rest(b)];
    const [sun, rain] = [tidy(a * p + b * q), tidy(rest(a) * p + rest(b) * q)];
    return cells(`明日の確率が、今日の天気だけで決まる町があります。天気は毎日、$A = ${mat([[a, b], [rest(a), rest(b)]])}$ の確率で移ります。列が今日、行が明日で、どちらも晴れ、雨の順です。今日が${fine ? '晴れ' : '雨'}なら、あさっての晴れと雨の確率は？ 上から順に。`, [[sun], [rain]], `明日の確率は、$A${fine ? col(1, 0) : col(0, 1)} = ${col(p, q)}$ です。もう 1 回 $A$ を掛けると、晴れは $${a} × ${p} + ${b} × ${q} = ${sun}$、雨は $${rest(a)} × ${p} + ${rest(b)} × ${q} = ${rain}$ です。`);
  },
  // 落ち着く割合。出る分と、入る分がつり合う所
  (r) => {
    const [[from, out, back, into], [u, v]] = [r.pick(SCENES), r.pick(FLOWS)];
    const ans = reduce(v, u + v);
    return frac(`${from} ${u / 10} の確率で${out}、${back} ${v / 10} の確率で${into}確率は、どんな分数に近づく？`, ans, `近づく先を $p$ とすると、出ていく分 $${u / 10}p$ と、入ってくる分 $${v / 10}(1 − p)$ がつり合います。$${u / 10}p = ${v / 10}(1 − p)$ を解くと、$p = ${fr(...ans)}$ です。`);
  },
  // 何日も先のグラフを選ぶ。どこから始めても、同じ高さに近づく。必ず入れかわる町は、近づかない
  (r) => {
    const tell = (town: string) => `${town}。今日が晴れのとき (青) と、雨のとき (赤) の、晴れの確率のグラフは？ 横は、今日から何日後かです。`;
    if (r.int(0, 3) === 0) return look(tell('晴れの次の日は必ず雨、雨の次の日は必ず晴れる町です'), [
      Sun(days(SWAP, 1), days(SWAP, 0), true),
      Sun(days([0.7, 0.3], 1), days([0.7, 0.3], 0), true),
      Sun(days(STAY, 1), days(STAY, 0), true),
      Sun(DAY.map((d) => 1 - d / 6), DAY.map((d) => d / 6), true),
    ], '今日が晴れなら、明日は必ず雨、あさっては必ず晴れです。晴れの確率は 1、0、1、0、… と行き来して、どこにも近づきません。今日が雨なら、その逆です。');
    const [a, b] = r.pick(TOWNS);
    const [p, q] = reduce(Math.round(b * 10), Math.round((1 - a + b) * 10));
    return look(tell(`明日の確率が、今日の天気だけで決まる町です。晴れの次の日は ${a}、雨の次の日は ${b} の確率で晴れます`), [
      Sun(days([a, b], 1), days([a, b], 0), true),
      Sun(DAY.map((d) => (d ? a : 1)), DAY.map((d) => (d ? b : 0)), true),
      Sun(days([rest(b), rest(a)], 1), days([rest(b), rest(a)], 0), true),
      Sun(days(SWAP, 1), days(SWAP, 0), true),
    ], `明日は、青が ${a}、赤が ${b} です。そのあとも変わり続け、2 本の差は、1 日ごとに $${a} − ${b} = ${tidy(a - b)}$ 倍に縮みます。どちらも、出入りがつり合う $${fr(p, q)}$ に近づきます。`);
  },
  // 始まりのちがいが、1 日ごとに何倍になるか
  (r) => {
    const times = r.int(2, 7);
    const [k, b] = [times / 10, r.int(1, 9 - times) / 10];
    const a = tidy(b + k);
    return num(`明日の確率が、今日の天気だけで決まる町です。晴れの次の日は ${a}、雨の次の日は ${b} の確率で晴れます。図の青は今日が晴れのとき、赤は雨のときの、晴れの確率です。2 本の差は、1 日ごとに何倍になる？ 2 日後の差は？`, [k, tidy(k * k)], `今日の晴れの確率が $p$ なら、明日は $${a}p + ${b}(1 − p) = ${k}p + ${b}$ です。${b} は同じだけ足すので、差は 1 日ごとに ${k} 倍です。今日の差は 1 なので、2 日後は $${k} × ${k} = ${tidy(k * k)}$ です。`, {
      parts: [['1 日ごとに', '倍'], ['2 日後の差は']], fig: Sun(days([a, b], 1), days([a, b], 0)),
    });
  },
] satisfies Drill;
