import { Plane } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range } from '../lib/svg';

/** 2 つの組に分けて比べる場面。easy は率の高い組、hard は率の低い組。short は、表の見出し */
const SCENES = [
  { who: ['A さん', 'B さん'], easy: 'やさしい問題', hard: '難しい問題', short: ['やさしい', '難しい'], unit: '問', rate: '正答率', did: '解いた', hit: '正解' },
  { who: ['A さん', 'B さん'], easy: '近くからのシュート', hard: '遠くからのシュート', short: ['近く', '遠く'], unit: '本', rate: '成功率', did: '打った', hit: '成功' },
  { who: ['A 病院', 'B 病院'], easy: '軽い患者', hard: '重い患者', short: ['軽い患者', '重い患者'], unit: '人', rate: '治った割合', did: '受け入れた', hit: '治った人' },
];

/** 1 人分の表。組ごとの数と率 */
const Rates = ({ scene, sizes, rates }: { scene: number; sizes: number[]; rates: number[] }) => {
  const { short, unit, rate, did } = SCENES[scene];
  return <Tab head={['', `${did}数`, rate]} rows={short.map((name, i) => [name, `${sizes[i]} ${unit}`, `${rates[i]}%`])} label={`${did}数と${rate}の表。${short.map((name, i) => `${name}は ${sizes[i]} ${unit}で ${rates[i]}%`).join('、')}`} />;
};
/** 組の大きさと率。合わせた率が整数で、2 つの率の真ん中とはちがう組 */
const MIXES = [[20, 80], [80, 20], [10, 40], [40, 10], [30, 20], [20, 30], [60, 40], [40, 60], [30, 70], [70, 30], [150, 50], [50, 150]]
  .flatMap((sizes) => [70, 80, 90].flatMap((e) => [20, 30, 40, 50].map((h) => ({ sizes, rates: [e, h] }))))
  .filter(({ sizes: [a, b], rates: [e, h] }) => (a * e) % 100 === 0 && (b * h) % 100 === 0 && (a * e + b * h) % (a + b) === 0);

/** 平行な 2 本の線。[上の線の、左の端の高さ, 下の線の、左の端の高さ, 上の人の横の位置, 下の人の横の位置]。どちらも、右の端までに 50 下がる */
const LINES = [[90, 80, 80, 20], [90, 80, 80, 40], [90, 80, 60, 20], [90, 70, 80, 20], [80, 70, 80, 20], [80, 70, 80, 40], [80, 70, 60, 20]];

/** 100 ずつのうち、率の高い組の数。[どちらの組でも勝つ人, 負ける人]。合わせると、順番が入れかわる組だけ */
const FLIPS = [10, 20, 30].flatMap((a) => [70, 80, 90].flatMap((b) => [80, 90].flatMap((e) => [30, 40, 50].map((h) => {
  const all = (easy: number, x: number, y: number) => (easy * x + (100 - easy) * y) / 100;
  return { a, b, e, h, win: all(a, e, h), lose: all(b, e - 10, h - 10) };
})))).filter(({ win, lose }) => lose - win >= 8);
/** 2 人分の表。strong は、どちらの組でも勝つ人の番号 */
const Both = ({ scene, strong, easy, rates }: { scene: number; strong: number; easy: number[]; rates: number[][] }) => {
  const { who, short, unit } = SCENES[scene];
  const order = strong ? [1, 0] : [0, 1];
  const hits = order.map((k) => [(easy[k] * rates[k][0]) / 100, ((100 - easy[k]) * rates[k][1]) / 100]);
  const cell = (n: number, hit: number) => `${n} ${unit}中 ${hit}`;
  const rows = [
    [short[0], ...order.map((k, i) => cell(easy[k], hits[i][0]))],
    [short[1], ...order.map((k, i) => cell(100 - easy[k], hits[i][1]))],
    ['合計', ...hits.map(([p, q]) => cell(100, p + q))],
  ];
  return <Tab head={['', ...who]} rows={rows} label={`2 つを比べる表。${who.map((name, i) => `${name}は、${rows.map((row) => `${row[0]} ${row[i + 1]}`).join('、')}`).join('。')}`} />;
};

/** [いっしょに増える 2 つのこと, 両方に関わる原因, ほかの選択肢, わけ] */
const HIDDEN: [string, string, string[], string][] = [
  ['消防車が多く来た火事ほど、被害が大きい', '火事の大きさ', ['消防車の色', 'サイレンの音', '家具の値段'], '火事が大きいほど、消防車は多く来て、被害も大きくなります。消防車が、被害を大きくしているわけではありません。'],
  ['足が大きい小学生ほど、漢字を多く知っている', '年れい', ['くつの値段', '漢字の画数', '好きな給食'], '年れいが上がると、足は大きくなり、習った漢字も増えます。足が大きいから、漢字を覚えるわけではありません。'],
  ['コーヒーをよく飲む人ほど、肺の病気が多い', 'たばこを吸う習慣', ['カップの大きさ', '豆の産地', '病院の広さ'], 'たばこを吸う人に、コーヒーをよく飲む人が多ければ、コーヒーが原因でなくても、この関係が出ます。'],
  ['かさを持つ人が多い日ほど、電車が遅れる', '雨', ['かさの値段', '線路の長さ', '駅の名前'], '雨の日は、かさを持つ人が増え、電車も遅れやすくなります。かさが、電車を遅らせるわけではありません。'],
  ['図書館が多い市ほど、交通事故の件数が多い', '人口', ['本の厚さ', '信号の色', '図書館が開く時間'], '人口が多い市は、図書館も車も多く、事故の件数も増えます。1 万人あたりの件数にすると、比べやすくなります。'],
  ['大きな病院ほど、亡くなる患者の割合が高い', '患者の病気の重さ', ['建物の色', '待合室の広さ', '受付の時間'], '病気の重い患者は、大きな病院に集まりやすく、亡くなる割合も高くなります。治療が下手だとは言えません。'],
  ['手ぶくろをする人が多い月ほど、かぜの人が多い', '寒さ', ['手ぶくろの色', 'かぜ薬の値段', '月の日数'], '寒い月は、手ぶくろをする人も、かぜをひく人も増えます。手ぶくろが、かぜを広げるわけではありません。'],
  ['孫がいる人ほど、血圧が高い', '年れい', ['孫の名前', '血圧計の大きさ', '家の階数'], '年れいが上がると、孫がいる人は増え、血圧も高くなりやすいです。孫が、血圧を上げるわけではありません。'],
  ['テレビの多い国ほど、人の寿命が長い', '国の豊かさ', ['番組の長さ', '国の名前の長さ', '時差'], '豊かな国は、テレビも、病院や薬も多くなります。テレビを配っても、寿命が延びるわけではありません。'],
  ['家庭教師が付いた子ほど、テストの点が低い', 'もともとの苦手さ', ['教科書の厚さ', '机の広さ', 'テストの曜日'], '苦手な子ほど、家庭教師を付けてもらいやすく、点も低くなりやすいです。家庭教師が、点を下げるとは言えません。'],
];

/** 効き目を調べるもの。[名前, 比べる人, もともと結果がよさそうな人, 使う, 使いたい] */
const TRIALS = [['新しい薬', '患者', '体力のある人', '飲む', '飲みたい'], ['新しい勉強の方法', '生徒', '成績のよい人', 'ためす', 'ためしたい'], ['朝の体操', '小学生', '運動が好きな人', 'する', 'したい'], ['新しいくつ', '選手', '足の速い人', 'はく', 'はきたい'], ['ねる前の体操', '大人', 'よくねむれている人', 'する', 'したい']];

export default [
  // 2 つの組を合わせた率
  (r) => {
    const scene = r.int(0, SCENES.length - 1);
    const { easy, hard, short, unit, rate, did, hit } = SCENES[scene];
    const { sizes: [a, b], rates: [e, h] } = r.pick(MIXES);
    const [p, q] = [(a * e) / 100, (b * h) / 100];
    return num(`${easy}と${hard}の表です。2 つを合わせた${rate}は何 %？`, ((p + q) * 100) / (a + b), `${hit}は $${a} × ${e / 100} + ${b} × ${h / 100} = ${p + q}$ ${unit}で、${did}のは ${a + b} ${unit}です。$${p + q} ÷ ${a + b} × 100 = ${((p + q) * 100) / (a + b)}$ で、真ん中の ${(e + h) / 2}% より、数の多い「${short[a > b ? 0 : 1]}」の率に近くなります。`, {
      unit: '%', fig: <Rates scene={scene} sizes={[a, b]} rates={[e, h]} />,
    });
  },
  // 混ざり方で変わる率を、2 本の線から読む
  (r) => {
    const { who, hard, rate } = r.pick(SCENES);
    const [top, low, x, y] = r.pick(LINES);
    const strong = r.int(0, 1);
    // [左の端の高さ, 横の位置]。A が先
    const [a, b] = strong ? [[low, y], [top, x]] : [[top, x], [low, y]];
    const at = ([start, share]: number[]) => start - share / 2;
    return num(`図は、${hard}の割合を変えたときの、合わせた${rate}です。${hard}の割合は、${who[0]}が ${a[1]}%、${who[1]}が ${b[1]}% でした。合わせた${rate}は？`, [at(a), at(b)], `${who[0]}の線を ${a[1]}% の所で、${who[1]}の線を ${b[1]}% の所で読むと、${at(a)}% と ${at(b)}% です。横の同じ所で比べれば、いつも ${who[strong]}が ${top - low} ポイント高いのに、混ざり方がちがうので、順番が入れかわります。`, {
      parts: [[`${who[0]}は`, '%'], [`${who[1]}は`, '%']],
      fig: <Plane x={[0, 100]} y={[0, 100]} h={200} grid={[20, 10]} xt={range(20, 100, 20).map((v) => [v, String(v)])} yt={range(20, 100, 20).map((v) => [v, String(v)])} names={[`${hard}の割合 (%)`, `${rate} (%)`]} curves={[{ f: (v) => a[0] - v / 2, c: 'blue', name: who[0], at: strong ? 0.5 : 0.15 }, { f: (v) => b[0] - v / 2, c: 'red', name: who[1], at: strong ? 0.15 : 0.5 }]} label={`${hard}の割合と、合わせた${rate}のグラフ。${who[0]}の線は、0% で ${a[0]}%、100% で ${a[0] - 50}%。${who[1]}の線は、0% で ${b[0]}%、100% で ${b[0] - 50}%。どちらもまっすぐ下がる`} />,
    });
  },
  // 順番が入れかわるわけ
  (r) => {
    const scene = r.int(0, SCENES.length - 1);
    const { who, easy, hard, unit, rate, did } = SCENES[scene];
    const { a, b, e, h, win, lose } = r.pick(FLIPS);
    const strong = r.int(0, 1);
    const [s, w] = [who[strong], who[1 - strong]];
    return pick(`${easy}でも${hard}でも、${rate}は ${s}が上です。合わせると ${w}が上になるのは、なぜ？`, [`${s}は、${hard}の割合が大きいから`, `${s}は、${did}数の合計が少ないから`, `${w}は、${hard}の${rate}が高いから`, '合わせた率は、いつも逆の順番になるから'], `合わせた率は、数の多い組の率に引かれます。${s}は 100 ${unit}のうち ${100 - a} ${unit}が${hard}で、合わせて ${win}% です。${w}は ${b} ${unit}が${easy}で、合わせて ${lose}% です。`, {
      fig: <Both scene={scene} strong={strong} easy={[a, b]} rates={[[e, h], [e - 10, h - 10]]} />,
    });
  },
  // 両方に関わる、別の原因
  (r) => {
    const [pair, cause, others, why] = r.pick(HIDDEN);
    return pick(`「${pair}」という関係がありました。両方に関わる、別の原因として考えられるのは？`, [cause, ...others], why);
  },
  // くじで分ける
  (r) => {
    const [thing, people, best, use, want] = r.pick(TRIALS);
    const kind = r.int(0, 2);
    if (kind === 0) return pick(`${thing}の効き目を、${people} 200 人を 2 つの組に分けて比べます。${use}人の決め方で、いちばんよいのは？`, ['くじで決める', `${want}人に手を挙げてもらう`, `${best}を選ぶ`, '早く来た人から選ぶ'], `手を挙げた人や${best}は、ほかの人と、もともとちがいます。差が出ても、${thing}のためかどうか分かりません。くじなら、もとのちがいが、両方の組に散らばります。`);
    if (kind === 1) return pick(`${thing}の効き目を調べるために、${use}${people}をくじで決めます。くじにする、いちばんの理由は？`, ['気づいていないちがいも、両方の組に散らばるから', '2 つの組の結果が、同じになるから', '人数が少なくても、必ず正しい答えが出るから', '効き目が、大きくなるから'], `くじは、年れいや習慣に関係なく決まります。名前を挙げられないちがいも、片方の組だけに集まりにくくなります。残る差は、${thing}の効き目か、偶然のかたよりです。`);
    return pick(`${people} 6 人をくじで 3 人ずつに分けて、${thing}の効き目を比べると、差が出ました。まず考えることは？`, [`${best}が、偶然、片方に集まったかもしれない`, 'くじで分けたので、必ず効き目がある', 'くじで分けたので、原因は調べられない'], `くじでも、人数が少ないと、${best}などが片方に集まることがあります。人数を増やすと、偶然のかたよりは小さくなります。`);
  },
] satisfies Drill;
