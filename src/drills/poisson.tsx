import { Plane, type P2 } from '../lib/charts';
import { look, num, pick, rods, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Tab } from '../lib/shapes';
import { range, tidy } from '../lib/svg';

/** e^(−x) を、3 けたの小数で */
const drop = (x: number) => Math.exp(-x).toFixed(3);
const Powers = ({ xs }: { xs: number[] }) => <Tab head={['$x$', ...xs]} rows={[['$e^{−x}$', ...xs.map(drop)]]} label={`e の −x 乗の、およその値の表。${xs.map((x) => `x が ${x} のとき ${drop(x)}`).join('、')}`} />;

/** 数えるもの。spans は、もとの長さの何倍か */
type Topic = { what: string; base: string; unit: string; verb: string; none: string; even: string; count: string; spans: [string, number][] };
const HOURS: Topic['spans'] = [['15 分間', 0.25], ['30 分間', 0.5], ['90 分間', 1.5], ['2 時間', 2]];
const TOPICS: Topic[] = [
  { what: '電話', base: '1 時間', unit: '件', verb: '来ます', none: '1 件も来ない', even: 'どの時刻も同じ来やすさで、電話どうしに関係はありません。', count: '件数', spans: HOURS },
  { what: '流れ星', base: '1 時間', unit: '個', verb: '見えます', none: '1 個も見えない', even: 'どの時刻も同じ見えやすさで、たがいに関係はありません。', count: '個数', spans: HOURS },
  { what: '機械の故障', base: '10 日間', unit: '回', verb: '起きます', none: '1 回も起きない', even: 'どの日も同じ起きやすさで、故障どうしに関係はありません。', count: '回数', spans: [['5 日間', 0.5], ['15 日間', 1.5], ['20 日間', 2], ['30 日間', 3]] },
  { what: '落とし物', base: '1 週間', unit: '個', verb: '届きます', none: '1 個も届かない', even: 'どの日も同じ届きやすさで、たがいに関係はありません。', count: '個数', spans: [['2 週間', 2], ['3 週間', 3], ['4 週間', 4]] },
  { what: '打ちまちがい', base: '10 ページ', unit: '個', verb: '見つかります', none: '1 個も見つからない', even: 'どのページも同じ見つかりやすさで、たがいに関係はありません。', count: '個数', spans: [['5 ページ', 0.5], ['15 ページ', 1.5], ['20 ページ', 2], ['30 ページ', 3]] },
];
/** 期間を変えたあとの平均が、1 から 4 までの整数になる組。[数えるもの, もとの平均, 期間, 倍率] */
const MOVES = TOPICS.flatMap((t) => t.spans.flatMap(([span, times]) => range(1, 8).filter((a) => [1, 2, 3, 4].includes(a * times)).map((a): [Topic, number, string, number] => [t, a, span, times])));

/** 平均が lam のポアソン分布。0 件から順に */
const poisson = (lam: number) => range(1, 9).reduce((all, k) => [...all, (all[k - 1] * lam) / k], [Math.exp(-lam)]);
const shape = (lam: number) => {
  const ps = poisson(lam);
  // 0 の棒が縦の軸に重ならないように、右へ 1 つずらして描く
  return <Plane small x={[0.3, 10.7]} y={[0, 0.4]} h={120} num={0} grid={0} names={['', '']} yt={[]} xt={ps.map((_, k) => [k + 1, String(k)])} polys={ps.map((p, k) => ({ at: [[k + 0.6, 0], [k + 0.6, p], [k + 1.4, p], [k + 1.4, 0]] as P2[] }))} label={`棒グラフ。横は 0 から 9 まで。棒の高さは、0 から順に ${ps.map((p) => p.toFixed(2)).join('、')}`} />;
};

/** 日数の棒。[1 日の平均, 0 件の日数, 1 目もり, 目もりの上限]。1 件から 3 件までの日数が、どれも目もりの上に来る */
const DAYS: [number, number, number, number][] = [[1, 60, 10, 70], [1, 30, 5, 35], [1, 12, 2, 14], [1, 120, 20, 140], [2, 30, 10, 70], [2, 15, 5, 35], [2, 60, 20, 140], [2, 6, 2, 14], [3, 20, 10, 100], [3, 10, 5, 50], [3, 4, 2, 20], [3, 40, 20, 200], [4, 15, 20, 180], [4, 3, 4, 36]];

/** 待ち時間の曲線に付ける点。平均の間隔の 1 倍、2 倍、3 倍まで待つ確率 */
const LEFT = [1, 2, 3].map((k) => Math.exp(-k).toFixed(2));
/** 待つもの。[名前, 数え方, 来ます, 来る, 来やすさ] */
const WAITS = [['電話', '件', '来ます', '来る', '来やすさ'], ['流れ星', '個', '見えます', '見える', '見えやすさ'], ['店の客', '人', '来ます', '来る', '来やすさ'], ['受付への質問', '件', '来ます', '来る', '来やすさ']];

/** [起きる場面, 条件のどこが合わないか (0 起きやすさ、1 関係、2 合う)] */
const SCENES: [string, number][] = [
  ['昼休みに集中し、夜は少ない、食堂に来る客の数', 0], ['夏に多く、冬は少ない、週ごとの雷の回数', 0], ['雨の日だけ増える、1 日ごとのかさの忘れ物の数', 0], ['朝と夕方だけ増える、1 時間ごとの駅の落とし物の数', 0],
  ['1 人がかかると、まわりにうつる、かぜの人数', 1], ['1 台が止まると、後ろの車も続けてぶつかる、事故の台数', 1], ['1 つ書きこむと、次々と返事が付く、掲示板の書きこみの数', 1], ['1 人が来ると、友だちもいっしょに来る、店の客の数', 1],
  ['どの時刻も同じくらい少なく、別々の人からかかる、まちがい電話の数', 2], ['どのページも同じ見つかりやすさで、別々に起きた、打ちまちがいの数', 2], ['どの日も同じ起きやすさで、別々の機械に起きる、故障の回数', 2], ['どの秒も同じ鳴りやすさで、1 回ごとに関係の無い、検出器の音の回数', 2],
];
const JUDGES = ['起きやすさが変わるので、合わない', '1 つが次を呼ぶので、合わない', '2 つの条件に、合っている'];
const REASONS = [
  '「いつも同じ起きやすさ」が、成り立ちません。時間帯や季節、天気で分けて、別々の平均を使えば、合いやすくなります。',
  '「たがいに関係が無い」が、成り立ちません。まとまって起きるので、0 の回と、とても多い回が、見積もりより出やすくなります。',
  'ポアソン分布の条件は、「いつも同じ起きやすさ」と「たがいに関係が無い」の 2 つです。どちらにも合っています。',
];

export default [
  // 期間に合わせて平均を直し、0 件の確率を出す
  (r) => {
    const [t, a, span, times] = r.pick(MOVES);
    const m = tidy(a * times);
    return num(`${t.what}が、${t.base}に平均 ${a} ${t.unit}${t.verb}。${t.even}${span}の平均と、${t.none}確率は？ 値は表から選びます。`, [m, Number(drop(m))], `平均は長さに比例するので、$${a} × ${times} = ${m}$ ${t.unit}です。平均が $λ$ のとき、${t.none}確率は $e^{−λ}$ です。$e^{−${m}}$ を表から読んで、${drop(m)} です。`, {
      parts: [['平均は', t.unit], ['確率は']], fig: <Powers xs={[1, 2, 3, 4]} />,
    });
  },
  // 平均から、分布の形を選ぶ
  (r) => {
    const [t, m] = [r.pick(TOPICS), r.int(1, 5)];
    const others = r.shuffle([1, 2, 3, 4, 5].filter((v) => v !== m)).slice(0, 3);
    return look(`${t.what}が、${t.base}に平均 ${m} ${t.unit}${t.verb}。${t.even}${t.base}の${t.count}ごとの確率を表すグラフは？`, [m, ...others].map(shape), `$k$ ${t.unit}の棒は、左どなりの棒の $${fr(m, 'k')}$ 倍です。$k = ${m}$ で 1 倍になるので、${m - 1} と ${m} の棒が同じ高さで、そこがいちばん高くなります。右へ行くと、倍率は 1 より小さくなり、棒は低くなります。`);
  },
  // 0 件の日数から、順に掛けて棒をかく
  (r) => {
    const [m, none, step, max] = r.pick(DAYS);
    const [what, unit] = r.pick([['電話', '件'], ['落とし物', '個'], ['機械の故障', '回'], ['忘れ物', '個']]);
    const ans = [1, 2, 3].reduce((all, k) => [...all, tidy((all[k - 1] * m) / k)], [none]);
    return rods(`1 日の${what}の数を、平均 ${m} ${unit}のポアソン分布で見積もります。$k$ ${unit}の日数は、$k − 1$ ${unit}の日数の $${fr(m, 'k')}$ 倍です。0 ${unit}が ${none} 日なら、1 ${unit}、2 ${unit}、3 ${unit}の日数は？`, { names: [1, 2, 3].map((k) => `${k} ${unit}`), ans: ans.slice(1), max, step, unit: '日' }, `順に掛けます。${[1, 2, 3].map((k) => `${k} ${unit}は $${ans[k - 1]} × ${fr(m, k)} = ${ans[k]}$`).join('、')} です。${m < 4 ? `$k = ${m}$ で 1 倍なので、${m - 1} ${unit}と ${m} ${unit}の日数は同じです。` : '倍率は、だんだん小さくなります。'}`);
  },
  // 待ち時間。もう待った時間は、これからに関係しない
  (r) => {
    const [what, unit, verb, come, ease] = r.pick(WAITS);
    const a = r.pick([1, 2, 3, 4, 6]);
    const u = 60 / a;
    const [waited, k] = r.pick<[number, number]>([[0, 1], [0, 2], [0, 3], [1, 1], [1, 2], [2, 1]]);
    const long = waited > 0 && r.pick([true, false]);
    const [stay, soon] = [Number(LEFT[k - 1]), tidy(1 - Number(LEFT[k - 1]))];
    const ask = long ? `さらに ${k * u} 分より長く待つ確率は？` : `${k * u} 分以内に${come}確率は？`;
    const same = `いつも同じ${ease}で、たがいに関係が無ければ、もう何分待ったかは、これからに関係しません。はじめから ${k * u} 分より長く待つ確率と同じ`;
    const why = `${waited ? same : `図から、${k * u} 分より長く待つ確率は`} ${stay} です。${long ? '' : `残りが、${k * u} 分以内に${come}確率です。$1 − ${stay} = ${soon}$`}`;
    return num(`${what}が、いつも同じ${ease}で、たがいに関係なく、1 時間に平均 ${a} ${unit}${verb}。図は、次の 1 ${unit}まで $t$ 分より長く待つ確率です。${waited ? `もう ${waited * u} 分待ちました。ここから${long ? '' : ' '}` : ''}${ask} 値は図から読みます。`, long ? stay : soon, why, {
      fig: <Plane x={[0, 4.2 * u]} y={[0, 1.1]} h={170} grid={[u, 0.5]} xt={[1, 2, 3].map((v) => [v * u, String(v * u)])} yt={[[0.5, '0.5'], [1, '1']]} names={['$t$ (分)', '確率']} curves={[{ f: (t) => Math.exp(-t / u), c: 'blue' }]} points={LEFT.map((v, i) => ({ at: [(i + 1) * u, Math.exp(-i - 1)] as P2, name: v, d: [6, -9] as P2 }))} label={`$t$ 分より長く待つ確率の曲線。0 分で 1、${LEFT.map((v, i) => `${(i + 1) * u} 分で ${v}`).join('、')} と、右へ行くほど 0 に近づく`} />,
    });
  },
  // 2 つの条件に合うか
  (r) => {
    const [scene, k] = r.pick(SCENES);
    return pick(`「${scene}」を、いつも同じ平均のポアソン分布で見積もります。この見積もりは？`, JUDGES, REASONS[k], { keep: k });
  },
] satisfies Drill;
