import { DotPlot, NumLine } from '../lib/charts';
import { n, num, pick, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range, tidy } from '../lib/svg';

/** 平均からの差の組。差の 2 乗の和を n − 1 で割ると、平方数になる */
const GAPS = [
  [-3, 1, 1, 1], [-1, -1, -1, 3],
  [-3, -1, 1, 1, 2], [-2, -2, 0, 2, 2], [-2, -1, -1, 1, 3], [-4, -1, -1, 3, 3], [-3, -3, 0, 3, 3], [-3, -3, 1, 1, 4], [-3, -1, -1, 0, 5], [-4, -4, 0, 4, 4],
  [-3, -2, 1, 1, 1, 2], [-3, -1, -1, 1, 2, 2], [-3, -1, 0, 0, 1, 3], [-2, -2, -1, 1, 1, 3], [-2, -1, -1, -1, 2, 3],
];
/** 両側 5% の線。自由度 2 から 10 */
const LINE: Record<number, number> = { 2: 4.303, 3: 3.182, 4: 2.776, 5: 2.571, 6: 2.447, 7: 2.365, 8: 2.306, 9: 2.262, 10: 2.228 };
/** [個数, t の大きさ]。となりの自由度の線を使うと、判断が変わる値も入れる */
const CASES: [number, number][] = [[4, 2.9], [4, 3.1], [4, 3.6], [5, 2.6], [5, 2.7], [5, 2.9], [5, 3.1], [6, 2.2], [6, 2.5], [6, 2.7], [6, 3.4], [7, 2.1], [7, 2.4], [7, 2.5], [8, 2.33], [8, 2.42], [8, 3.2]];
/** 決まりの値と比べる物。[名前, 数え方, 単位, 決まりの値] */
const GOODS: [string, string, string, number][] = [['50 g のはずの袋', '個', 'g', 50], ['200 mL のはずのびん', '本', 'mL', 200], ['30 cm のはずの棒', '本', 'cm', 30], ['80 g のはずのパン', '個', 'g', 80], ['120 g のはずの石けん', '個', 'g', 120]];
const verdicts = (goal: number) => [`${goal} とちがうと判断する`, `${goal} とちがうとは言えない`, `${goal} だと証明できた`];
/** [初めの個数, その線, 4 倍の個数の線] */
const WIDER: [number, number, number][] = [[4, 3.18, 2.13], [5, 2.78, 2.09], [6, 2.57, 2.07], [9, 2.31, 2.03], [10, 2.26, 2.02]];

export default [
  // ドットプロットから、n − 1 で割る標準偏差
  (r) => {
    const gaps = r.pick(GAPS);
    const [k, flip] = [gaps.length, r.pick([1, -1])];
    const [what, count, unit, low, high] = r.pick<[string, string, string, number, number]>([['部品', '個', 'g', 10, 60], ['卵', '個', 'g', 52, 66], ['くぎ', '本', 'mm', 25, 60], ['葉', '枚', 'cm', 8, 20]]);
    const mean = r.int(low, high);
    const values = gaps.map((g) => mean + flip * g);
    const sum = gaps.reduce((s, g) => s + g * g, 0);
    const from = Math.min(...values) - r.int(0, 2);
    const size = unit === 'g' ? '重さ' : '長さ';
    return num(`図は、${what} ${k} ${count}の${size}です。平均との差の 2 乗の和を $n − 1$ で割る標準偏差は？ $n$ は、データの個数です。`, Math.sqrt(sum / (k - 1)), `平均は ${mean} ${unit} です。平均との差の 2 乗の和は $${gaps.filter(Boolean).map((g) => g * g).join(' + ')} = ${sum}$ です。$${sum} ÷ (${k} − 1) = ${sum / (k - 1)}$ の平方根なので、${Math.sqrt(sum / (k - 1))} ${unit} です。`, {
      unit, fig: <DotPlot values={values} from={from} to={from + 12} step={1} label={2} unit={unit} />,
    });
  },
  // t の値と自由度
  (r) => {
    const [what, count, unit, goal] = r.pick(GOODS);
    const [root, se, t] = [r.pick([2, 3, 4, 5]), r.pick(unit === 'cm' ? [0.2, 0.4, 0.6] : [0.2, 0.5, 1, 2]), r.pick([1, 1.5, 2, 2.5, 3, 4]) * r.pick([1, -1])];
    const [k, s, mean] = [root ** 2, tidy(root * se), tidy(goal + t * se)];
    return num(`${what}を ${k} ${count}はかりました。平均は ${mean} ${unit}、標準偏差は ${s} ${unit} ($n − 1$ で割る方) です。${goal} ${unit} とのちがいを調べる $t$ の値と、自由度は？`, [t, k - 1], `平均の標準偏差は $${s} ÷ √{${k}} = ${se}$ です。$t = (${mean} − ${goal}) ÷ ${se} = ${n(t)}$、自由度は $${k} − 1 = ${k - 1}$ です。`, { parts: [['$t =$'], ['自由度は']], neg: true });
  },
  // 表の線、または信頼区間から判断する
  (r) => {
    if (r.pick([true, true, false])) {
      const [k, size] = r.pick(CASES);
      const [t, goal] = [size * r.pick([1, -1]), r.pick([20, 50, 80, 100])];
      const first = Math.max(2, k - 1 - r.int(0, 3));
      const over = size > LINE[k - 1];
      return pick(`${k} 個のデータから $t = ${n(t)}$ が出ました。「本当の平均は ${goal}」という仮説を、両側 5% で調べます。表の線と比べた判断は？`, verdicts(goal), `自由度は $${k} − 1 = ${k - 1}$ で、線は ${LINE[k - 1]} です。$t$ の大きさ ${size} は、線より${over ? '大きいので、ちがうと判断します。' : `小さいので、ちがうとは言えません。${goal} だと証明できたわけでもありません。`}`, {
        keep: over ? 0 : 1,
        fig: <Tab head={['自由度', '両側 5% の線']} rows={range(first, first + 3).map((v) => [v, LINE[v].toFixed(3)])} label="自由度ごとの、両側 5% の線の表" />,
      });
    }
    const [goal, k] = [r.pick([20, 30, 40, 50, 60]), r.int(4, 12)];
    const inside = r.pick([true, false]);
    const [near, wide] = [r.int(1, 2), r.int(4, 7)];
    const span = inside ? [goal - near, goal - near + wide] : [goal + near, goal + near + wide];
    const [lo, hi] = r.pick([true, false]) ? span : [2 * goal - span[1], 2 * goal - span[0]];
    return pick(`青い範囲は、${k} 個のデータから作った、本当の平均の 95% 信頼区間です。「本当の平均は ${goal}」という仮説を、両側 5% で調べた判断は？`, verdicts(goal), inside ? `${goal} は区間の中なので、ちがうとは言えません。区間の中には、ほかの値もあります。${goal} だという証明にはなりません。` : `${goal} は区間の外です。区間の外にある値は、両側 5% の検定で「ちがう」と判断する値と、同じです。`, {
      keep: inside ? 1 : 0, fig: <NumLine from={goal - 10} to={goal + 10} step={1} label={5} spans={[[lo, hi]]} />,
    });
  },
  // 信頼区間を作る
  (r) => {
    const [root, line] = r.pick<[number, number]>([[2, 3.18], [3, 2.31], [4, 2.13], [5, 2.06]]);
    const [se, mean] = [r.int(1, 5), r.int(30, 90)];
    const [k, s, e] = [root ** 2, root * se, tidy(line * se)];
    const [what, count, unit] = r.pick([['みかん', '個', 'g'], ['電池', '個', '時間'], ['枝', '本', 'cm'], ['荷物', '個', 'kg']]);
    return num(`${what} ${k} ${count}の平均は ${mean} ${unit}、標準偏差は ${s} ${unit} ($n − 1$ で割る方) です。本当の平均の 95% 信頼区間は？ 自由度 ${k - 1} の線は ${line} とします。`, [tidy(mean - e), tidy(mean + e)], `平均の標準偏差は $${s} ÷ √{${k}} = ${se}$ です。幅は片側で $${line} × ${se} = ${e}$ です。${mean} から引いて ${tidy(mean - e)}、足して ${tidy(mean + e)} です。`, { parts: [['', '以上'], ['', '以下']] });
  },
  // 個数と幅 / 線をきびしくするわけ / n − 1 で割るわけ / 使える条件
  (r) => {
    const kind = r.int(0, 3);
    if (kind === 0) {
      const [k, one, four] = r.pick(WIDER);
      return pick(`標準偏差が同じなら、個数を ${k} 個から ${4 * k} 個に増やすと、95% 信頼区間の幅は？ 線は ${one} から ${four} に変わります。`, ['半分より小さくなる', 'ちょうど半分になる', '4 分の 1 になる', '変わらない'], `個数が 4 倍なので、平均の標準偏差は半分になります。線も ${one} から ${four} に下がります。2 つが重なって、幅は半分より小さくなります。`);
    }
    if (kind === 1) {
      const k = r.int(4, 10);
      return pick(`データが ${k} 個のときは、線を 1.96 ではなく ${LINE[k - 1]} にします。きびしくするのは、なぜ？`, [`${k} 個から出した標準偏差は、本当の値から外れやすいから`, `${k} 個の平均は、本当の平均より大きく出やすいから`, `${k} 個しか取らないと、もとの分布の幅が広がるから`, `${k} 個では、計算の丸めの誤差が大きいから`], `標準偏差も、${k} 個から推した値です。本当より小さく外れると、$t$ が大きく出すぎるので、その分、線をきびしくします。個数を増やすと、線は 1.96 に近づきます。`);
    }
    if (kind === 2) {
      const k = r.int(4, 10);
      return pick(`データ ${k} 個から標準偏差を推すとき、差の 2 乗の和を ${k} ではなく ${k - 1} で割ります。なぜ？`, ['差を、本当の平均ではなく、データの平均から測るから', 'データのうち 1 個は、はかりまちがいと見なすから', '分散を、本当の値より大きめに見積もるため', '個数が 0 のときに、0 で割らないようにするため'], `データの平均は、データの真ん中にあります。そこから測るので、差は小さめに出ます。${k - 1} で割ると、何度も試したときの分散の平均が、本当の値に合います。`);
    }
    const k = r.int(3, 8);
    return pick(`無作為に選んだ ${k} 個のデータで $t$ 検定をします。表の線がそのまま使えるのは、どんなとき？`, ['もとの分布が、正規分布に近いとき', 'もとの平均が、0 に近いとき', 'もとの標準偏差が、1 に近いとき', `${k} 個の値が、どれも同じくらいのとき`], `表の線は、もとの分布が正規分布だとして計算した値です。少ない個数で形が大きくちがうと、まちがえる割合が 5% からずれます。平均や標準偏差は、どんな値でもかまいません。`);
  },
] satisfies Drill;
