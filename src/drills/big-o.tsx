import { Plane } from '../lib/charts';
import { co, num, pick, type Drill } from '../lib/drill';
import { range } from '../lib/svg';

/** 真ん中の 1 つを見て、多いほうの半分へ進むときの、残りの数の並び。0 になるまで */
const halves = (m: number): number[] => (m ? [m, ...halves(Math.floor(m / 2))] : [0]);
/** さがす物: [前の言葉, 数え方, 入れ物, さがす 1 つ, 真ん中, のぞく物] */
const LISTS = [['名前の順に並んだ', '人', 'の名簿', '1 人', '真ん中の人', 'その人'], ['番号の順に並んだ', '枚', 'のカード', '1 枚', '真ん中のカード', 'それ'], ['五十音順に並んだ', '語', 'の単語帳', '1 語', '真ん中の言葉', 'それ']];

/** 見分ける 3 つの増え方: [式, 高さ, 件数が 2 倍になったときのこと, そのわけ] */
const GROWTH: [string, (x: number) => number, string, string][] = [
  ['log_2 n', Math.log2, '件数が 2 倍になるたびに、回数が 1 回しか増えない', '$log_2 2n = log_2 n + 1$ なので、件数が 2 倍になっても 1 しか増えません。グラフは、だんだんゆるやかになります。'],
  ['n', (x) => x, '件数が 2 倍になるたびに、回数も 2 倍になる', '$n$ が 2 倍になると、$n$ 回はちょうど 2 倍になります。グラフは、原点を通るまっすぐな線です。'],
  ['n^2', (x) => x * x, '件数が 2 倍になるたびに、回数が 4 倍になる', '$(2n)^2 = 4n^2$ なので、件数が 2 倍になると 4 倍になります。グラフは、だんだん急になります。'],
];
const NAMES = ['ア', 'イ', 'ウ'];
const TOP = 16;

/** O で表す回数: [式, いちばんきつい表し方, 上から押さえる計算] */
const ORDERS: [string, string, string][] = [
  ['3n^2 + 5n', 'n^2', '3n^2 + 5n ≤ 3n^2 + 5n^2 = 8n^2'],
  ['n^2 + 100n', 'n^2', 'n^2 + 100n ≤ n^2 + 100n^2 = 101n^2'],
  ['2n^2 + 50', 'n^2', '2n^2 + 50 ≤ 2n^2 + 50n^2 = 52n^2'],
  ['2n + 100', 'n', '2n + 100 ≤ 2n + 100n = 102n'],
  ['20n + 3', 'n', '20n + 3 ≤ 20n + 3n = 23n'],
];

export default [
  // 半分ずつにしぼる回数
  (r) => {
    const [[order, unit, what, one, middle, it], n] = [r.pick(LISTS), r.pick([30, 50, 60, 100, 200, 300, 500, 1000, 2000, 3000])];
    const seq = halves(n);
    return num(`${order} ${n} ${unit}${what}から、${one}をさがします。${middle}を見て、ちがえば、${it}をのぞいた前か後ろの半分に進みます。見つかるか、残りが 0 ${unit}になるまで続けると、見るのは多くて何回？`, seq.length - 1, `見たものをのぞくので、残りは多くて半分 (端数は切り捨て) です。${seq.join(' → ')} と減るので、多くて ${seq.length - 1} 回です。`, { unit: '回' });
  },
  // 比例と、2 乗に比例
  (r) => {
    const [n, k, t] = [r.pick([100, 200, 500, 1000, 2000]), r.pick([2, 3, 4, 5, 10]), r.int(1, 6)];
    return num(`方法 A の時間は件数 $n$ に比例し、方法 B の時間は $n^2$ に比例します。どちらも ${n} 件で ${t} 秒でした。${n * k} 件では、それぞれ何秒？`, [t * k, t * k * k], `件数は ${k} 倍です。A の時間も ${k} 倍で、$${t} × ${k} = ${t * k}$ 秒です。B の時間は $${k}^2 = ${k * k}$ 倍で、$${t} × ${k * k} = ${t * k * k}$ 秒です。`, { parts: [['A は', '秒'], ['B は', '秒']] });
  },
  // 3 本の曲線を、増え方で見分ける
  (r) => {
    const [order, ask] = [r.shuffle([0, 1, 2]), r.int(0, 2)];
    const at = order.indexOf(ask);
    const told = order.map((g, i) => `${NAMES[i]}は、${[2, 4, 8].filter((x) => GROWTH[g][1](x) <= TOP).map((x) => `$n = ${x}$ で高さ ${GROWTH[g][1](x)}`).join('、')}`);
    return pick(`図は、件数 $n$ と、計算の回数のグラフです。ア、イ、ウは、$log_2 n$、$n$、$n^2$ のどれかです。${GROWTH[ask][2]}のは？`, NAMES, `${GROWTH[ask][3]}図では${NAMES[at]}です。`, {
      keep: at, fig: <Plane x={[0, 8]} y={[0, TOP]} h={200} num={2} grid={2} zero names={['$n$', '回数']} curves={order.map((g, i) => ({ f: GROWTH[g][1], from: g ? 0 : 1, name: NAMES[i], at: 0.86, c: (['blue', 'red', 'green'] as const)[i] }))} label={`横が件数 $n$、たてが回数の、3 本の線。${told.join('。')}`} />,
    });
  },
  // 全員どうしを比べる回数。または、O で表す
  (r) => {
    if (r.pick([true, false])) {
      const n = r.pick([10, 12, 15, 20, 30, 40, 50, 60, 100]);
      return num(`${n} 人の中から、誕生日が同じ 2 人の組を全部見つけます。全員どうしを 1 組ずつ比べると、比べるのは全部で何組？`, (n * (n - 1)) / 2, `1 人の相手は ${n - 1} 人です。A さんと B さんの組は、A さんからも B さんからも数えるので、2 で割ります。$${n} × ${n - 1} ÷ 2 = ${(n * (n - 1)) / 2}$`, { unit: '組' });
    }
    const [f, right, bound] = r.pick(ORDERS);
    return pick(`データが $n$ 件のとき、計算は多くて $${f}$ 回です。増え方を O で表すと？ いちばんきつい表し方を選びます。`, [right, ...['log n', 'n', 'n^2', 'n^3'].filter((g) => g !== right)].map((g) => `$O(${g})$`), `$n$ が 1 以上なら、$${bound}$ です。$${right}$ の決まった倍率を超えないので、$O(${right})$ です。$O(n^${right === 'n' ? 2 : 3})$ とも言えますが、それはゆるい表し方で、$O(${right === 'n' ? 'log n' : 'n'})$ では押さえられません。`);
  },
  // 件数が少ないうちは、2 乗のほうが少ない
  (r) => {
    const [b, c] = [r.pick([1, 1, 2, 3, 5]), r.pick([10, 20, 30, 40, 50, 60, 80])];
    const [line, curve, end] = [`${b * c}n`, `${co(b)}n^2`, c * 1.4];
    const top = b * end * end;
    return num(`図のとおり、方法 A は $${line}$ 回、方法 B は $${curve}$ 回の計算をします。B のほうが回数が少ないのは、件数 $n$ がいくつより小さいとき？`, c, `線が交わる所で、回数が同じになります。$${curve} = ${line}$ から、$n = ${c}$ です。それより少ないうちは、$O(n^2)$ の B のほうが少なく済みます。O で分かるのは、件数が増えたときの増え方です。`, {
      fig: <Plane x={[0, end]} y={[0, top]} h={190} grid={[c / 5, top / 7]} zero names={['$n$', '回数']} yt={[]} xt={range(1, 6).map((k) => [(c / 5) * k, String((c / 5) * k)])} curves={[{ f: (x) => b * c * x, c: 'blue', name: 'A', at: 0.6 }, { f: (x) => b * x * x, c: 'red', name: 'B', at: 0.97 }]} label={`横が件数 $n$、たてが回数のグラフ。A は直線 $${line}$、B は曲線 $${curve}$。はじめは B が下にあり、途中で交わって、そのあとは B が上になる`} />,
    });
  },
] satisfies Drill;
