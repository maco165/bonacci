import type { Shown } from '../asked';
import type { Solve } from '../check';
import { must, near, only } from './lib/calc';

/** 同じ起きやすさの n 通りから 1 つに決まるまで、残りを半分ずつにする回数。ちょうど半分にできないときは、問題がおかしい */
const halvings = (n: number) => {
  let times = 0;
  for (let left = n; left > 1; left /= 2) { must(Number.isInteger(left / 2), `${n} は、半分ずつにして 1 にならない`); times++; }
  return times;
};
/** 確率 p で起き、1 − p で起きないことを聞いたときの、情報量の平均。必ず起きること・起きないことは、聞いても 0 */
const average = (p: number) => [p, 1 - p].reduce((s, q) => s + (q > 0 ? (q * Math.log(1 / q)) / Math.LN2 : 0), 0);
const STEPS = Array.from({ length: 101 }, (_, i) => i / 100);

/** 図の曲線の高さが、説明のとおりか。説明の言葉だけでも、情報量の平均の形かどうかを決める */
const shapeOf = ({ label, curves: [{ f, from, to }] }: Shown) => {
  const at = STEPS.filter((p) => p >= from && p <= to);
  const [up, down] = [at.slice(1).every((p, i) => f(p) > f(at[i])), at.slice(1).every((p, i) => f(p) < f(at[i]))];
  const even = at.every((p) => near(f(p), f(1 - p)));
  const top = at.every((p) => near(p, 0.5) || f(p) < f(0.5));
  const low = at.every((p) => near(p, 0.5) || f(p) > f(0.5));
  const SAID: Record<string, [fits: boolean, right: boolean]> = {
    'p = 0 と p = 1 で 0、p = 0.5 でいちばん高い 1 になる、左右対称の山': [f(0) === 0 && f(1) === 0 && near(f(0.5), 1) && even && top, true],
    'p = 0 と p = 1 で 1、p = 0.5 でいちばん低い 0 になる、左右対称の谷': [near(f(0), 1) && near(f(1), 1) && near(f(0.5), 0) && even && low, false],
    'p = 0 で 0、p = 1 で 1 になる、右上がりのまっすぐな線': [at.every((p) => near(f(p), p)) && up, false],
    // 山も、p = 0.5 で 1、p = 1 で 0。ちがいは、p が小さいほど高いか
    'p が小さいほど高く、p = 0.5 で 1、p = 1 で 0 になる、右下がりの曲線': [near(f(0.5), 1) && near(f(1), 0) && down, false],
  };
  must(label in SAID && SAID[label][0], `図の説明と曲線: ${label}`);
  return { byWord: SAID[label][1], byLine: at.length === STEPS.length && at.every((p) => near(f(p), average(p))) };
};

export default [
  ({ ask }) => {
    const heard = /^(\d+) 人の中から、同じ確率で 1 人が係に選ばれました。それがだれかを聞いたときの情報量は、何ビット？ 確率 p の知らせの情報量は、−log₂ p ビットです。$/.exec(ask);
    if (heard) return halvings(Number(heard[1]));
    const [, n] = /^(\d+) (冊|枚|個)の(?:本|カード|箱)から、A さんが 1 \2を選びました。どれを選ぶのも同じ確率です。「はい・いいえ」で答える質問で、残りを半分ずつにしぼると、何回で 1 \2に決まる？$/.exec(ask)!;
    return halvings(Number(n));
  },
  // 情報量は足さない。2 つの知らせの組み合わせを全部並べて、その中の 1 つに決まるまで半分ずつにする
  ({ raw }) => {
    const [, one, p, two, q] = /^たがいに関係の無い、2 つの知らせがあります。「([^」]+)」の確率は \$\{1\|(\d+)\}\$、「([^」]+)」の確率は \$\{1\|(\d+)\}\$ です。両方を聞いたときの情報量は、何ビット？$/.exec(raw)!;
    // 知らせの文の「4 色のペンから」と、確率の 4 分の 1 が合うか
    must([[one, p], [two, q]].every(([s, n]) => (s === 'コインの表が出た' ? n === '2' : /^(\d+) ?(?:色のペンから赤が選ばれた|つの駅から A 駅が選ばれた|枚のカードから星が出た|人から A さんが選ばれた)$/.exec(s)?.[1] === n)) && one !== two, raw);
    const pairs = Array.from({ length: Number(p) }, (_, i) => Array.from({ length: Number(q) }, (__, j) => `${i} ${j}`)).flat();
    return halvings(new Set(pairs).size);
  },
  // 表の割合どおりに並べた字を本当に作り、1 つずつ情報量を足して、字の数で割る
  ({ ask, fig }) => {
    must(/^表は、(?:ある文章の、次の 1 文字の確率です。次の文字を|ある町の、1 日の天気の確率です。天気を|A さんが、朝に飲む物の確率です。飲み物を)聞いたときのエントロピー \(情報量 −log₂ p の平均\) は、何ビット？$/.test(ask), ask);
    const { label } = fig; // 読むたびに図を描くので、1 度だけ読む
    const rows = label.replace(/^確率の表。/, '').split('、').map((s) => { const [, name, down] = /^(.+): (\d+) 分の 1$/.exec(s)!; return { name, down: Number(down) }; });
    must(rows.map((r) => r.name).join() === fig.names.join() && rows.map((r) => r.down).join() === fig.downs.join() && new Set(fig.names).size === rows.length, `表と説明: ${label}`);
    const size = Math.max(...rows.map((r) => r.down));
    const line = rows.flatMap((r) => Array<number>(size / r.down).fill(r.down));
    must(line.length === size, `確率の合計が 1 ではない: ${label}`);
    return line.reduce((s, down) => s + halvings(down), 0) / size;
  },
  ({ ask, fig, figs }) => {
    if (figs.length) {
      const [, yes, no] = /^.+確率を p とします。「(.+?)」か「(.+?)」かを聞いたときの、エントロピー \(情報量の平均\) のグラフは？$/.exec(ask)!;
      must(yes !== no, ask);
      const seen = figs.map(shapeOf);
      const at = only(seen.map((s) => s.byLine));
      must(only(seen.map((s) => s.byWord)) === at && new Set(figs.map((f) => f.label)).size === figs.length && figs.every((f) => f.x.join() === figs[0].x.join() && f.y.join() === figs[0].y.join()), `${figs.map((f) => f.label)}`);
      return at;
    }
    const [, yes, no, told] = /^図は、.+確率が p のとき、「(.+?)」か「(.+?)」かを聞いたときのエントロピー \(情報量の平均\) です。p = ([\d.]+) のときと同じ大きさになる、もう 1 つの p は？$/.exec(ask)!;
    const p = Number(told);
    must(yes !== no, ask);
    must(fig.label === `横が p、たてが情報量の平均の曲線。p = 0 と p = 1 で 0、p = 0.5 でいちばん高い 1 になる、左右対称の山。赤い点は p = ${p} の所`, fig.label);
    const [{ f }] = fig.curves;
    must(STEPS.every((v) => near(f(v), average(v))) && fig.points.length === 1 && near(fig.points[0].at[0], p) && near(fig.points[0].at[1], average(p)), `曲線と点: ${fig.label}`);
    // 0.01 ずつ動かして、同じ高さになる所をさがす
    const same = STEPS.filter((v) => near(average(v), average(p)) && !near(v, p));
    must(same.length === 1, `${ask} 同じ高さの p が ${same}`);
    return same[0];
  },
  // 0 と 1 を本当に並べて、数える
  ({ ask, fig }) => {
    const codes = [.../A を (\d+)、B を (\d+)、C を (\d+)、D を (\d+) と書くと/.exec(ask)!.slice(1)];
    must(ask === `図は、ある文章に出てくる文字の数です。A を ${codes[0]}、B を ${codes[1]}、C を ${codes[2]}、D を ${codes[3]} と書くと、0 と 1 は全部で何個並ぶ？ どの文字も 2 個ずつで書くなら、何個？`, ask);
    must(codes.every((a, i) => /^[01]+$/.test(a) && codes.every((b, j) => i === j || !b.startsWith(a))), `つなげて書くと、区切りが分からない: ${codes}`);
    const { label } = fig;
    const counts = [...label.split('。').at(-1)!.matchAll(/([A-D]) (\d+)/g)].map((m) => [m[1], Number(m[2])] as [string, number]);
    must(counts.map(([name]) => name).join('') === 'ABCD' && JSON.stringify(counts) === JSON.stringify(fig.data) && counts.every(([, v]) => v > 0 && v <= fig.max && v % fig.step === 0), label);
    const text = counts.map(([name, v]) => name.repeat(v)).join('');
    return [[...text].map((c) => codes['ABCD'.indexOf(c)]).join('').length, [...text].map(() => '00').join('').length];
  },
] satisfies Solve[];
