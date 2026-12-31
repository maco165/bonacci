import { Bars, Plane } from '../lib/charts';
import { look, num, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Tab } from '../lib/shapes';
import { tidy } from '../lib/svg';

/** 関係の無い知らせ。[中身, 確率は 1/いくつか] */
const NEWS: [string, number][] = [['コインの表が出た', 2], ['4 色のペンから赤が選ばれた', 4], ['8 つの駅から A 駅が選ばれた', 8], ['16 枚のカードから星が出た', 16], ['32 人から A さんが選ばれた', 32]];
/** 平均を求める場面。[何の確率か, 聞くこと, 起きること] */
const SCENES: [string, string, string[]][] = [
  ['ある町の、1 日の天気', '天気', ['晴れ', 'くもり', '雨', '雪', 'きり']],
  ['A さんが、朝に飲む物', '飲み物', ['お茶', '水', '牛乳', 'ココア', '紅茶']],
  ['ある文章の、次の 1 文字', '次の文字', ['A', 'B', 'C', 'D', 'E']],
];
/** 確率の分け方。どれも 1/2, 1/4, 1/8 だけで、合計は 1 */
const SPLITS = [[2, 4, 4], [2, 4, 8, 8], [4, 4, 4, 4], [2, 8, 8, 8, 8], [4, 4, 4, 8, 8]];
/** 確率の表。確率は 1/downs */
const Chances = ({ names, downs }: { names: string[]; downs: number[] }) => <Tab head={['', ...names]} rows={[['確率', ...downs.map((d) => `$${fr(1, d)}$`)]]} label={`確率の表。${names.map((name, i) => `${name}: ${downs[i]} 分の 1`).join('、')}`} />;

/** 2 択のできごと。[起きること, 起きたとき, 起きないとき] */
const EVENTS: [string, string, string][] = [['雨が降る', '降る', '降らない'], ['コインの表が出る', '表', '裏'], ['バスが遅れる', '遅れる', '遅れない'], ['荷物が今日届く', '届く', '届かない'], ['シュートが入る', '入る', '入らない'], ['店が混む', '混む', '混まない'], ['花が今日咲く', '咲く', '咲かない'], ['電車で座れる', '座れる', '座れない']];
/** 確率が p と 1 − p の 2 択の、エントロピー */
const two = (p: number) => (p > 0 && p < 1 ? -p * Math.log2(p) - (1 - p) * Math.log2(1 - p) : 0);
/** 選ぶ曲線。[高さ, 始まりの p, 形の説明]。先頭が正しい */
const SHAPES: [(p: number) => number, number, string][] = [
  [two, 0, '$p = 0$ と $p = 1$ で 0、$p = 0.5$ でいちばん高い 1 になる、左右対称の山'],
  [(p) => 1 - two(p), 0, '$p = 0$ と $p = 1$ で 1、$p = 0.5$ でいちばん低い 0 になる、左右対称の谷'],
  [(p) => -Math.log2(p), 0.25, '$p$ が小さいほど高く、$p = 0.5$ で 1、$p = 1$ で 0 になる、右下がりの曲線'],
  [(p) => p, 0, '$p = 0$ で 0、$p = 1$ で 1 になる、右上がりのまっすぐな線'],
];

const CODE = [1, 2, 3, 3]; // 0、10、110、111 の長さ

export default [
  // 半分ずつにしぼる質問の回数。または、同じ確率の中の 1 つを聞いたときの情報量
  (r) => {
    const k = r.int(2, 7);
    const all = 2 ** k;
    if (r.pick([true, false])) {
      const [unit, what] = r.pick([['冊', '本'], ['枚', 'カード'], ['個', '箱']]);
      return num(`${all} ${unit}の${what}から、A さんが 1 ${unit}を選びました。どれを選ぶのも同じ確率です。「はい・いいえ」で答える質問で、残りを半分ずつにしぼると、何回で 1 ${unit}に決まる？`, k, `質問のたびに、${Array.from({ length: k + 1 }, (_, i) => all / 2 ** i).join(' → ')} と半分になります。$log_2 ${all} = ${k}$ なので、${k} 回です。1 回の答えが、1 ビットの情報です。`, { unit: '回' });
    }
    return num(`${all} 人の中から、同じ確率で 1 人が係に選ばれました。それがだれかを聞いたときの情報量は、何ビット？ 確率 $p$ の知らせの情報量は、$−log_2 p$ ビットです。`, k, `どの人も、選ばれる確率は $${fr(1, all)}$ です。$${all} = 2^${k}$ なので、$−log_2 ${fr(1, all)} = ${k}$ です。半分ずつにしぼる質問の、${k} 回分です。`, { unit: 'ビット' });
  },
  // 関係の無い 2 つの知らせ。確率はかけ算、情報量はたし算
  (r) => {
    const [[one, a], [other, b]] = r.shuffle(NEWS);
    const [s, t] = [Math.log2(a), Math.log2(b)];
    return num(`たがいに関係の無い、2 つの知らせがあります。「${one}」の確率は $${fr(1, a)}$、「${other}」の確率は $${fr(1, b)}$ です。両方を聞いたときの情報量は、何ビット？`, s + t, `両方が起きる確率は $${fr(1, a)} × ${fr(1, b)} = ${fr(1, a * b)}$ で、情報量は $−log_2 ${fr(1, a * b)} = ${s + t}$ ビットです。1 つずつの和 $${s} + ${t}$ と同じです。確率のかけ算が、情報量のたし算になります。`, { unit: 'ビット' });
  },
  // 情報量の平均
  (r) => {
    const [[what, heard, all], downs] = [r.pick(SCENES), r.shuffle(r.pick(SPLITS))];
    const names = all.slice(0, downs.length);
    const mean = tidy(downs.reduce((sum, d) => sum + Math.log2(d) / d, 0));
    return num(`表は、${what}の確率です。${heard}を聞いたときのエントロピー (情報量 $−log_2 p$ の平均) は、何ビット？`, mean, `情報量は、${[...new Set(downs)].sort((x, y) => x - y).map((d) => `確率 $${fr(1, d)}$ なら ${Math.log2(d)} ビット`).join('、')}です。確率を掛けて足すと、$${downs.map((d) => `${fr(1, d)} × ${Math.log2(d)}`).join(' + ')} = ${mean}$ です。`, { unit: 'ビット', fig: <Chances names={names} downs={downs} /> });
  },
  // 2 択のエントロピーの曲線を、選ぶか読む
  (r) => {
    const [what, yes, no] = r.pick(EVENTS);
    if (r.pick([true, false])) return look(`${what}確率を $p$ とします。「${yes}」か「${no}」かを聞いたときの、エントロピー (情報量の平均) のグラフは？`, SHAPES.map(([f, from, label]) => (
      <Plane small x={[0, 1.2]} y={[0, 2]} h={110} grid={[0.5, 1]} zero names={['$p$', 'ビット']} xt={[[0.5, '0.5'], [1, '1']]} yt={[[1, '1'], [2, '2']]} curves={[{ f, from, to: 1, c: 'blue' }]} label={label} />
    )), `$p$ が 0 か 1 なら、聞く前から分かっているので 0 ビットです。見当がいちばんつかない $p = 0.5$ で、いちばん高い 1 ビットになります。$p$ が小さいとき、「${yes}」の情報量は多くても、めったに聞かないので、平均は小さくなります。`);
    const p = r.pick([0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9]);
    const q = tidy(1 - p);
    return num(`図は、${what}確率が $p$ のとき、「${yes}」か「${no}」かを聞いたときのエントロピー (情報量の平均) です。$p = ${p}$ のときと同じ大きさになる、もう 1 つの $p$ は？`, q, `$p = ${q}$ なら、「${no}」の確率が $1 − ${q} = ${p}$ です。2 つの確率が入れかわるだけなので、平均は同じです。曲線は、$p = 0.5$ を真ん中にして左右対称です。`, {
      fig: <Plane x={[0, 1.1]} y={[0, 1.2]} h={150} grid={[0.1, 0.5]} zero names={['$p$', 'ビット']} xt={[[0.5, '0.5'], [1, '1']]} yt={[[0.5, '0.5'], [1, '1']]} curves={[{ f: two, to: 1, c: 'blue' }]} points={[{ at: [p, two(p)], c: 'red' }]} label={`横が $p$、たてが情報量の平均の曲線。$p = 0$ と $p = 1$ で 0、$p = 0.5$ でいちばん高い 1 になる、左右対称の山。赤い点は $p = ${p}$ の所`} />,
    });
  },
  // 符号の長さ
  (r) => {
    let count: number[];
    do count = CODE.map((_, i) => r.int(1, i ? 4 : 6) * 10); while (count[0] === count[2] + count[3]); // 同じ長さになる組は使わない
    const sum = count.reduce((s, v) => s + v, 0);
    const bits = count.reduce((s, v, i) => s + v * CODE[i], 0);
    return num('図は、ある文章に出てくる文字の数です。A を 0、B を 10、C を 110、D を 111 と書くと、0 と 1 は全部で何個並ぶ？ どの文字も 2 個ずつで書くなら、何個？', [bits, 2 * sum], `1 文字の長さは、A が 1、B が 2、C と D が 3 です。$${count.map((v, i) => `${v} × ${CODE[i]}`).join(' + ')} = ${bits}$ 個と、$${sum} × 2 = ${2 * sum}$ 個です。${bits < 2 * sum ? '1 個で書ける A が多いので、短く済みます。' : '3 個で書く C と D が多いので、かえって長くなります。'}`, {
      parts: [['この書き方だと', '個'], ['2 個ずつなら', '個']], fig: <Bars data={count.map((v, i): [string, number] => ['ABCD'[i], v])} max={60} step={10} unit="個" h={150} />,
    });
  },
] satisfies Drill;
