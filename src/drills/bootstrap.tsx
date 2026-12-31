import { Bars, type P2 } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { C, r1, range, Svg, tidy, Tx } from '../lib/svg';

const sum = (vs: number[]) => vs.reduce((s, v) => s + v, 0);
/** 単位の前と後ろ。英字の単位には空白を付け、「分」には付けない */
const [what, tail] = [(unit: string) => (unit === '分' ? unit : ` ${unit}`), (unit: string) => (unit === '分' ? unit : `${unit} `)];

/** [調べた物, 単位, 値の範囲] */
const FIVES: [string, string, number, number][] = [['5 人の通学時間', '分', 5, 40], ['5 本の枝の長さ', 'cm', 10, 60], ['5 個のみかんの重さ', 'g', 80, 130], ['5 冊の本の厚さ', 'mm', 8, 40], ['5 回分の待ち時間', '分', 2, 30]];
/** 引かれた回数。合わせて 5 回で、1 回も引かれない値と、2 回以上引かれる値がある */
const TIMES = [[2, 1, 1, 1, 0], [2, 1, 1, 1, 0], [2, 2, 1, 0, 0], [3, 1, 1, 0, 0]];

/** 引き直した平均の割合 (%)。[除く割合, 端の棒 (外から内へ), 真ん中の棒]。端の合計は、ちょうど除く割合になる */
const CUTS: [number, number[][], number[][]][] = [
  [5, [[5], [1, 4], [2, 3], [1, 4]], [[9, 16, 22, 20, 14, 9], [7, 13, 18, 19, 15, 11, 7], [10, 18, 24, 22, 16], [11, 20, 25, 20, 14], [6, 11, 17, 20, 17, 12, 7]]],
  [10, [[4, 6], [3, 7], [1, 3, 6], [2, 8], [1, 2, 7]], [[12, 20, 22, 16, 10], [9, 14, 19, 17, 12, 9], [11, 18, 21, 18, 12], [10, 16, 20, 19, 15]]],
];
/** [個数, 数え方, 調べた物, 単位, いちばん左の棒の範囲] */
const MANY: [number, string, string, string, number, number][] = [[20, '人', '通学時間', '分', 10, 25], [30, '個', 'みかんの重さ', 'g', 85, 105], [25, '人', '握力', 'kg', 18, 35], [40, '枚', '葉の長さ', 'mm', 40, 70]];

const ring = (f: (t: number) => P2) => range(0, 47).map((k) => f((k * Math.PI) / 24));
const row = (f: (x: number) => number) => range(0, 24).map((k): P2 => [(k * 10) / 24, f((k * 10) / 24)]);
/** 1 辺 10 の正方形の中の図形。[名前, ふちの点の並び] */
const SHAPES: [string, P2[]][] = [
  ['円', ring((t) => [5 + 4 * Math.cos(t), 5 + 4 * Math.sin(t)])],
  ['だ円', ring((t) => [5 + 4.6 * Math.cos(t), 5 + 3 * Math.sin(t)])],
  ['葉の形', [...row((x) => Math.sqrt(10 * x)), ...row((x) => (x * x) / 10).reverse()]],
  ['山の形', row((x) => 9 - 0.36 * (x - 5) ** 2)],
  ['おうぎ形', [[0, 0], ...range(0, 24).map((k): P2 => [9 * Math.cos((k * Math.PI) / 48), 9 * Math.sin((k * Math.PI) / 48)])]],
];
const edges = (at: P2[]) => at.map((p, i): [P2, P2] => [p, at[(i + 1) % at.length]]);
/** 点が、図形の中にあるか */
const inside = (at: P2[], [x, y]: P2) => edges(at).reduce((on, [[a, b], [c, d]]) => (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a ? !on : on), false);
/** 点から、図形のふちまでの近さ */
const near = (at: P2[], [x, y]: P2) => Math.min(...edges(at).map(([[a, b], [c, d]]) => {
  const long = (c - a) ** 2 + (d - b) ** 2;
  const t = long ? Math.min(Math.max(((x - a) * (c - a) + (y - b) * (d - b)) / long, 0), 1) : 0;
  return Math.hypot(a + t * (c - a) - x, b + t * (d - b) - y);
}));
/** 正方形と、中の図形と、打った点 */
const Shots = ({ name, at, dots, hit }: { name: string; at: P2[]; dots: P2[]; hit: number }) => {
  const [X, Y] = [(v: number) => r1(70 + v * 20), (v: number) => r1(206 - v * 20)];
  return (
    <Svg h={228} label={`1 辺 10 cm の正方形の中に、青い${name}がある。点は全部で ${dots.length} 個で、そのうち ${hit} 個が、青い${name}の中にある`}>
      <path d={`M${at.map(([a, b]) => `${X(a)} ${Y(b)}`).join('L')}z`} fill={C.blue} fill-opacity="0.25" stroke={C.blue} stroke-width="2" />
      <rect x={X(0)} y={Y(10)} width="200" height="200" fill="none" stroke={C.ink} stroke-width="1.8" />
      {dots.map(([a, b]) => <circle key={`${a} ${b}`} cx={X(a)} cy={Y(b)} r="4" fill={C.ink} />)}
      <Tx x={X(5)} y={224} s="10 cm" size={14} />
    </Svg>
  );
};

/** 引き直して分かることと、直らないこと。[問い, 正解, 誤答, わけ] */
type Talk = [string, string, string[], string];
const TALKS: Talk[] = [
  ...[[8, 1000, 10000], [10, 500, 5000], [20, 1000, 4000]].map(([k, a, b]): Talk => [
    `${k} 個のデータで、引き直す回数を ${a} 回から ${b} 回に増やしました。もとの集まりの平均を見積もる誤差は？`,
    `小さくならない。データは ${k} 個のままだから`, ['回数の平方根に反比例して、小さくなる', '回数に反比例して、小さくなる', '引き直すたびに、大きくなっていく'],
    `引き直しても、新しいデータは増えません。回数を増やすと、散らばりの計算は落ち着きますが、${k} 個しか無いことの誤差は残ります。小さくするには、もとの集まりから取るデータを増やします。`,
  ]),
  ...[[5, 14], [8, 30], [12, 52]].map(([k, m]): Talk => [
    `平均が ${m} の、${k} 個のデータがあります。戻さずに ${k} 個を引いて平均を出すのを、くり返します。平均は？`,
    `毎回、ちょうど ${m} になる`, [`${m} のまわりに散らばる`, '引くたびに、小さくなっていく', '毎回ちがい、どんな値にもなる'],
    `戻さずに ${k} 個を引くと、順番が変わるだけで、毎回同じ ${k} 個がそろいます。平均は動きません。戻しながら引くと、同じ値が 2 回入ったり、入らなかったりして、平均が動きます。`,
  ]),
  ...([['図書室にいた 20 人に、1 日の読書時間', 20, '読書時間', '本をよく読む人'], ['駅の前で 30 人に、1 週間に電車に乗る回数', 30, '乗る回数', '電車によく乗る人'], ['運動場にいた 15 人に、1 週間の運動時間', 15, '運動時間', 'よく運動する人']] as const).map(([start, k, about, who]): Talk => [
    `${start}を聞きました。町の全員の平均を知りたいので、引き直して誤差を見積もります。見積もりに入らないずれは？`,
    `${who}に、かたよっていることによるずれ`, [`${k} 人だけに聞いたことによるずれ`, `人によって、${about}がちがうことによるずれ`],
    `引き直しで分かるのは、同じ選び方で ${k} 人を取り直したときの散らばりです。選び方がかたよっていると、何回引き直しても、かたよったままです。直すには、町の全員から無作為に選びます。`,
  ]),
  ...[['30 日続けてはかった、毎日の気温', '暑い日が続く'], ['60 日続けてはかった、川の水位', '水位の高い日が続く'], ['40 日続けてはかった、毎日の湿度', 'しめった日が続く']].map(([right, how]): Talk => [
    'データを 1 個ずつ、戻しながら引き直します。この方法が、そのままでは合わないのは、どのデータ？',
    right, ['無作為に選んだ 30 人の身長', 'さいころを 40 回投げて出た目', '無作為に選んだ 25 軒の家の、部屋の数'],
    `${how}ように、となり合う日どうしがつながっています。1 個ずつ引くと、つながりがこわれて、平均の誤差を小さく見積もりすぎます。この方法は、たがいに関係の無いデータで使います。`,
  ]),
  ...[[5, 2.7], [12, 1.3], [30, 0.8]].map(([k, s]): Talk => [
    `${k} 個のデータから ${k} 個を引き直して平均を出すのを、何度もくり返しました。平均の標準偏差は ${s} です。これは、何の見積もり？`,
    `もとの集まりから ${k} 個を取り直したときの、平均の散らばり`, ['もとの集まりの、値 1 つ 1 つの散らばり', 'もとの集まりの、本当の平均', 'データをはかりまちがえた割合'],
    '引き直しは、もとの集まりから取り直す代わりです。だから、平均の散らばりは、取り直したときの平均の散らばり、つまり平均の誤差の見積もりになります。本当の平均が分かるわけではありません。',
  ]),
  ...([[[8, 10, 12, 15, 25], 26], [[3, 4, 6, 9, 18], 19], [[20, 22, 27, 31, 40], 42]] as [number[], number][]).map(([data, over]): Talk => [
    `${data.join(', ')} の 5 個から、戻しながら 5 個を引き直します。平均が ${over} より大きくなることは？`,
    `無い。いちばん大きくても ${data[4]} だから`, ['ある。何回も引けば、いつかは出るから', 'ある。もとの集まりには、もっと大きい値もあるから'],
    `引き直しで出るのは、手もとにある値だけです。平均がいちばん大きいのは、${data[4]} を 5 回引いたときの ${data[4]} です。もとの集まりにもっと大きい値があっても、引き直しには出てきません。`,
  ]),
];

export default [
  // 引かれた回数の図から、引き直した 5 個の平均
  (r) => {
    const [name, unit, low, high] = r.pick(FIVES);
    for (;;) {
      const [data, times] = [r.some(5, low, high).sort((a, b) => a - b), r.shuffle(r.pick(TIMES))];
      const [mean, ans] = [tidy(sum(data) / 5), tidy(sum(data.map((v, i) => v * times[i])) / 5)];
      if (ans === mean) continue;
      const parts = data.flatMap((v, i) => (times[i] > 1 ? [`${v} × ${times[i]}`] : times[i] ? [`${v}`] : []));
      return num(`${name}のデータから、戻しながら 5 個を引き直しました。図は、それぞれの値が引かれた回数です。引き直した 5 個の平均は何${what(unit)}？`, ans, `2 回以上引かれた値は、その回数だけ足します。$(${parts.join(' + ')}) ÷ 5 = ${ans}$ なので、${ans} ${tail(unit)}です。もとの 5 個の平均 ${mean} ${tail(unit)}から、${tidy(Math.abs(ans - mean))} ${tail(unit)}だけ動きました。`, {
        unit, fig: <Bars data={data.map((v, i) => [`${v} ${unit}`, times[i]])} max={4} step={1} unit="回" h={120} />,
      });
    }
  },
  // 引き直し方の数と、ある 1 個が入らない引き方の数
  (r) => {
    const n = r.pick([3, 3, 4, 4, 5]);
    const data = r.some(n, 6, 30).sort((a, b) => a - b);
    const out = r.pick(data);
    const [all, without] = [n ** n, (n - 1) ** n];
    return num(`${n} 個のデータ ${data.join(', ')} から、戻しながら ${n} 個を引きます。引いた順番も区別すると、引き方は全部で何通り？ そのうち、${out} が 1 回も入らないのは何通り？`, [all, without], `1 回ごとに ${n} 通りなので、$${n}^${n} = ${all}$ 通りです。${out} のほかの ${n - 1} 個だけを引くのは、$${n - 1}^${n} = ${without}$ 通りです。${out} が 1 回も入らない確率は約 ${Math.round((100 * without) / all)}% で、データの数を増やすと、約 37% に近づきます。`, { parts: [['全部で', '通り'], [`${out} が入らないのは`, '通り']] });
  },
  // 引き直した平均の分布から、真ん中の範囲を読む
  (r) => {
    const [cut, tails, mids] = r.pick(CUTS);
    const [left, right, mid] = [r.pick(tails), r.pick(tails), r.pick(mids)];
    const [size, count, name, unit, low, high] = r.pick(MANY);
    const from = r.int(low, high);
    const all = [...left, ...(r.pick([true, false]) ? mid : [...mid].reverse()), ...[...right].reverse()];
    const [lo, hi] = [from + left.length, from + all.length - right.length - 1];
    const off = (vs: number[]) => (vs.length > 1 ? `$${vs.join(' + ')} = ${cut}$% ` : `${cut}% `);
    return num(`${size} ${count}の${name}から、戻しながら ${size} ${count}分を引き直し、平均を出します。これを 1000 回くり返しました。図は、整数に四捨五入した平均の割合です。両端の ${cut}% ずつを除いた、真ん中の ${100 - 2 * cut}% の範囲は？`, [lo, hi], `左の端から ${off(left)}が、${lo - 1} ${tail(unit)}までです。右の端から ${off(right)}が、${hi + 1} ${tail(unit)}からです。両方を除くと、${lo} ${tail(unit)}以上 ${hi} ${tail(unit)}以下が残ります。これが、平均の ${100 - 2 * cut}% 信頼区間の見積もりです。`, {
      parts: [['', `${tail(unit)}以上`], ['', `${tail(unit)}以下`]], fig: <Bars data={all.map((v, i) => [`${from + i}`, v])} max={25} step={5} minor={1} unit="%" />,
    });
  },
  // 点を打って、面積を見積もる
  (r) => {
    const [name, at] = r.pick(SHAPES);
    const [size, [ratio, times]] = [r.pick([20, 25]), r.pick<[string, number]>([['半分', 4], ['半分', 4], [' 3 分の 1 ', 9]])];
    for (;;) {
      // 中に入る数は、どこにでも同じ起きやすさで落ちる点で決める。図では、中と外の数を変えずに、ふちやほかの点から離して置く (近い点を捨てるだけだと、中の点が多くなり、面積を大きく見積もる)
      const hit = range(1, size).filter(() => inside(at, [r.int(1, 100) / 10 - 0.05, r.int(1, 100) / 10 - 0.05])).length;
      if (hit < 4 || hit > size - 3) continue;
      const left = [size - hit, hit];
      const dots: P2[] = [];
      for (let k = 0; k < 500 && dots.length < size; k++) {
        const p: P2 = [r.int(5, 95) / 10, r.int(5, 95) / 10];
        if (dots.some(([x, y]) => Math.hypot(x - p[0], y - p[1]) <= 0.9)) continue;
        const side = Number(inside(at, p));
        if (left[side] && near(at, p) > 0.45) { dots.push(p); left[side]--; }
      }
      if (dots.length < size) continue;
      const area = tidy((100 * hit) / size);
      return num(`1 辺 10 cm の正方形の中に、無作為に ${size} 個の点を打ちました。青い図形の面積は、およそ何 cm²？ また、見積もりの誤差を約${ratio}にするには、点を全部で何個打つ？`, [area, size * times], `青い図形の中の点は、${size} 個のうち ${hit} 個です。$100 × ${hit} ÷ ${size} = ${area}$ なので、約 ${area} cm² です。誤差は、点の数の平方根に反比例します。${ratio.trimStart()}にするには ${times} 倍の、$${size} × ${times} = ${size * times}$ 個を打ちます。`, {
        parts: [['面積は約', 'cm²'], ['点は', '個']], fig: <Shots name={name} at={at} dots={dots} hit={hit} />,
      });
    }
  },
  // 引き直して分かることと、直らないこと
  (r) => {
    const [ask, right, wrong, why] = r.pick(TALKS);
    return pick(ask, [right, ...wrong], why);
  },
] satisfies Drill;
