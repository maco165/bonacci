import { DotPlot } from '../lib/charts';
import { frac, n, num, pick, rat, reduce, type Drill, type Rand } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { C, r1, range, Svg, tidy, Tx } from '../lib/svg';

const sum = (vs: number[]) => vs.reduce((s, v) => s + v, 0);
const comb = (all: number, k: number): number => (k ? (comb(all, k - 1) * (all - k + 1)) / k : 1);
/** vs から k 個を選ぶ選び方を、全部 */
const chosen = (vs: number[], k: number): number[][] => (k ? vs.flatMap((v, i) => chosen(vs.slice(i + 1), k - 1).map((rest) => [v, ...rest])) : [[]]);

/** 小さい順に並べた値と、その上に付けた A・B の名札 */
const Tags = ({ values, a }: { values: number[]; a: number[] }) => {
  const x = (i: number) => r1(170 + (i - (values.length - 1) / 2) * 40);
  return (
    <Svg h={66} label={`名札の付いた ${values.length} 個の値。${values.map((v) => `${v} は ${a.includes(v) ? 'A' : 'B'}`).join('、')}`}>
      {values.map((v, i) => (
        <g key={v}>
          <rect x={x(i) - 17} y={4} width="34" height="24" rx="4" fill={a.includes(v) ? C.blue : 'none'} stroke={a.includes(v) ? C.blue : C.soft} stroke-width="1.5" />
          <Tx x={x(i)} y={22} s={a.includes(v) ? 'A' : 'B'} size={16} bold c={a.includes(v) ? 'on' : 'ink'} />
          <Tx x={x(i)} y={54} s={v} size={19} bold />
        </g>
      ))}
    </Svg>
  );
};

/** 差が、とびとびの整数になる値の組。3 つずつなら 3 おき、4 つずつなら 2 おきの数から選ぶ */
const spaced = (r: Rand, each: number) => {
  for (;;) {
    const ks = r.some(each * 2, 0, each === 3 ? 7 : 9).sort((p, q) => p - q);
    const most = sum(ks.slice(each)) - sum(ks.slice(0, each));
    if (each === 3 ? most > 13 : most > 20 || most % 2) continue;
    const base = r.int(2, 6);
    return ks.map((k) => base + k * (each === 3 ? 3 : 2));
  }
};
/** [A の数, B の数] */
const SIZES = [[2, 3], [2, 4], [3, 3], [2, 5], [3, 4], [3, 5], [4, 4], [2, 6], [3, 6], [4, 5], [2, 7], [5, 5]];

/** [両側か, 線 (%), 初めて線より小さくなる回数]。線とちょうど同じになるものは除く */
const LINES: [boolean, number, number][] = [[false, 10, 3], [false, 3, 4], [false, 2, 4], [false, 1, 5], [false, 0.5, 5], [false, 0.2, 6], [true, 5, 4], [true, 4, 4], [true, 2, 5], [true, 1, 5], [true, 0.5, 6], [true, 0.3, 6]];
/** いちばん小さい p 値 (%) を、上から 2 けたで */
const least = (each: number, both: boolean) => { const p = (both ? 200 : 100) / comb(each * 2, each); return `${Number.isInteger(p) ? '' : '約 '}${+p.toPrecision(2)}%`; };

/** [問い, 正解, 誤答, わけ] */
type Talk = [string, string, string[], string];
const TALKS: Talk[] = [
  ...['決まり A と決まり B の成績', '機械 A と機械 B で作った部品の重さ', '畑 A と畑 B でとれたトマトの重さ'].map((what): Talk => [
    `${what}を比べます。「本当は差が無い」と仮定すると、名札を付けかえてよいのは、なぜ？`,
    'どの値も、どちらの名札でも、同じように出たはずだから', ['付けかえても、平均の差は変わらないから', 'A と B の平均が、ぴったり同じになるはずだから', '値の分布が、正規分布に決まるから'],
    '差が無いなら、名札は値の出やすさに関係しません。だから、付けかえたものは、どれも同じくらい起きやすくなります。平均の差は付けかえるたびに変わるので、いまの差が端にあるかを調べられます。',
  ]),
  ...['よい日が続きやすい成績の、前半 20 日と後半 20 日', '毎日はかった気温の、6 月の 30 日と 7 月の 30 日', '毎日はかった川の水位の、はじめの 15 日とあとの 15 日'].map((right): Talk => [
    '名札を 1 つずつ付けかえる検定が、そのままでは使えないのは、どのデータ？',
    right, ['くじで 2 組に分けた 20 人の、テストの点', '無作為に選んだ、2 つの町の 15 人ずつの身長', '2 枚のコインを、30 回ずつ投げた結果'],
    'となり合う日の値がつながっていると、1 つずつ付けかえたものは、もとと同じようには起きません。くじや無作為で選んだ値は、たがいに関係が無いので、付けかえられます。',
  ]),
  ...[8, 10, 12].map((each): Talk => [
    `A と B を ${each} 回ずつ試しました。名札の付け方は ${comb(each * 2, each)} 通りあります。全部は計算しないで、$p$ 値を見積もるには？`,
    '無作為に何千回か付けかえて、いまの差以上になる割合を見る', ['差が大きくなる付け方だけを選んで、割合を見る', 'はじめの 4 回ずつだけを使って、70 通りを調べる', 'いまの平均の差を、付け方の数で割る'],
    '無作為に選べば、どの付け方も同じ確率で入ります。だから、割合は、全部を調べたときの値に近くなります。差が大きいものだけを選ぶと、割合は大きく出すぎます。',
  ]),
  ...[3, 4, 5].map((each): Talk => [
    `A と B を ${each} 回ずつ試した、${each * 2} 個の値があります。並べかえ検定で、名札を付けかえるときの決まりは？`,
    `値は 1 回ずつ使い、名札は A も B も ${each} 枚のまま`, ['値を戻しながら引くので、同じ値を 2 回使うこともある', 'A と B の枚数を、毎回変える', 'A の平均が大きくなる付け方だけを使う'],
    `${each * 2} 個の値は動かさず、名札だけを付けかえます。だから、どの値もちょうど 1 回ずつ使います。戻しながら引いて、同じ値が 2 回入ることもあるのは、ブートストラップ法です。`,
  ]),
  ...[12, 23, 31].map((p): Talk => [
    `線を片側 5% と決めてから、名札を付けかえました。片側の $p$ 値は ${p}% でした。言えることは？`,
    '差があるとは言えない', ['A と B に、差は無い', `A と B に差が無い確率が、${p}%`, 'もう一度試しても、差は出ない'],
    `差が無くても、これ以上の差が ${p}% の確率で出ます。だから、差があるとは言えません。数が少なくて、本当の差を見つけられなかっただけかもしれません。`,
  ]),
];

export default [
  // 名札を付けかえたときの、平均の差
  (r) => {
    const each = r.pick([3, 4]);
    for (;;) {
      const values = r.some(each * 2, 3, 20).sort((p, q) => p - q);
      const a = r.some(each, 0, each * 2 - 1).sort((p, q) => p - q).map((i) => values[i]);
      const b = values.filter((v) => !a.includes(v));
      const [ma, mb] = [sum(a) / each, sum(b) / each];
      if ([ma, mb].some((m) => !Number.isInteger(m * 2)) || ma === mb) continue;
      return num(`${each * 2} 個の成績に、A と B の名札を付けかえました。A の平均から B の平均を引いた差は？`, ma - mb, `A の平均は $(${a.join(' + ')}) ÷ ${each} = ${ma}$ です。B の平均は $(${b.join(' + ')}) ÷ ${each} = ${mb}$ です。差は $${ma} − ${mb} = ${n(ma - mb)}$ です。並べかえ検定では、付けかえるたびに、この計算をします。`, { neg: true, fig: <Tags values={values} a={a} /> });
    }
  },
  // 名札の付け方の数
  (r) => {
    const [a, b] = r.pick(SIZES);
    const all = a + b;
    const [top, low] = [range(0, a - 1).map((i) => all - i), range(0, a - 1).map((i) => a - i)];
    const [p, q] = r.pick([[a, b], [b, a]]);
    return num(`A を ${p} 回、B を ${q} 回試して、${all} 個の成績があります。A の名札 ${p} 枚と、B の名札 ${q} 枚の付け方は、全部で何通り？`, comb(all, a), `${all} 個から、${p > q ? 'B' : 'A'} の名札を付ける ${a} 個を選ぶ数です。残りは ${p > q ? 'A' : 'B'} になります。$_${all}C_${a} = {${top.join(' × ')}|${low.join(' × ')}} = ${comb(all, a)}$ 通りです。`, { unit: '通り' });
  },
  // 全部の付け方の差から、p 値を数える
  (r) => {
    const [each, both] = [r.pick([3, 4, 4]), r.pick([true, false])];
    const values = spaced(r, each);
    const diffs = chosen(values, each).map((a) => tidy((2 * sum(a) - sum(values)) / each));
    const step = each === 3 ? 2 : 1;
    const most = Math.max(...diffs);
    const tops = range(1, most).filter((d) => { const k = diffs.filter((v) => v >= d).length; return diffs.includes(d) && k <= (each === 3 ? 5 : 12); });
    const now = r.pick(tops);
    const columns = range(now, most, step).map((d) => diffs.filter((v) => v === d).length).filter(Boolean).reverse();
    const [one, all] = [sum(columns), diffs.length];
    const hit = both ? one * 2 : one;
    const edge = each === 4 && most % 2 ? most + 1 : most;
    const adds = columns.length > 1 ? `$${columns.join(' + ')} = ${one}$ 個` : `${one} 個`;
    return frac(`図は、名札の付け方 ${all} 通りの、平均の差 (A − B) です。点 1 つが 1 通りです。いまの差は ${now} です。${both ? `${now} 以上と、反対の端の −${now} 以下を数える、両側の` : `A が大きい側だけで ${now} 以上を数える、片側の`} $p$ 値は？`, reduce(hit, all), `差が ${now} 以上の点は、${adds}です。${both ? `−${now} 以下の点も ${one} 個で、合わせて ${hit} 個です。` : ''}$p$ 値は $${reduce(hit, all)[1] === all ? '' : `{${hit}|${all}} = `}${rat(hit, all)}$ です。差が無いなら、どの付け方も同じくらい起きやすいので、点の割合が確率になります。`, {
      fig: <DotPlot values={diffs} from={-edge} to={edge} step={step} label={2} />,
    });
  },
  // 仮定と、結果の読み方
  (r) => {
    const [ask, right, wrong, why] = r.pick(TALKS);
    return pick(ask, [right, ...wrong], why);
  },
  // A がどれも上のとき、p 値はいくつか。いくつより小さくできないか
  (r) => {
    if (r.pick([true, false])) {
      const [a, b] = r.pick([[3, 3], [3, 3], [4, 4], [4, 4], [3, 4], [2, 4], [3, 5], [2, 5]]);
      const both = a === b && r.pick([true, false]);
      const values = r.some(a + b, 3, 24).sort((p, q) => p - q);
      const all = comb(a + b, a);
      return frac(`A の成績は ${values.slice(b).join(', ')}、B の成績は ${values.slice(0, b).join(', ')} でした。名札を付けかえて、平均の差 (A − B) を比べます。${both ? 'いまの差以上と、反対の端も数える、両側' : 'いまの差以上を数える、片側'}の $p$ 値は？`, reduce(both ? 2 : 1, all), `A の値は、どれも B より大きくなっています。差がこれ以上になる付け方は、いまの 1 通りだけです。${both ? 'B がどれも大きい、反対の端の 1 通りも数えます。' : ''}付け方は $_${a + b}C_${a} = ${all}$ 通りなので、$p$ 値は $${both ? `{2|${all}} = ` : ''}${rat(both ? 2 : 1, all)}$ です。この数では、これより小さくなりません。`);
    }
    const [both, line, each] = r.pick(LINES);
    return num(`A と B を同じ回数ずつ試して、A の成績は、どれも B の成績より上でした。並べかえ検定で、${both ? '両側' : '片側'}の $p$ 値が ${line}% より小さくなるのは、少なくとも何回ずつ試したとき？`, each, `差がいまの差以上になる付け方は 1 通りだけです。${both ? '両側では、反対の端の 1 通りも数えます。' : ''}$p$ 値は、${each - 1} 回ずつなら $${both ? 2 : 1} ÷ ${comb(each * 2 - 2, each - 1)}$ で${least(each - 1, both)}、${each} 回ずつなら $${both ? 2 : 1} ÷ ${comb(each * 2, each)}$ で${least(each, both)} です。`.replace(/で(\d)/g, 'で $1'), {
      unit: '回ずつ', fig: <Tab head={['回数', ...range(2, 6)]} rows={[['付け方', ...range(2, 6).map((k) => comb(k * 2, k))]]} label={`回数と、名札の付け方の数の表。${range(2, 6).map((k) => `${k} 回ずつなら ${comb(k * 2, k)} 通り`).join('、')}`} />,
    });
  },
] satisfies Drill;
