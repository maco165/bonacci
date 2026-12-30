import { Plane, type Curve } from '../lib/charts';
import { look, n, num, plot, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Tab } from '../lib/shapes';
import { range, tidy } from '../lib/svg';

/** 比例する 2 つの量。[文, x の名前, 単位, y の名前, 単位, 1 あたりの量の候補] */
const PAIRS: [string, string, string, string, string, number[]][] = [
  ['水そうに水を入れた時間と、水の深さ', '時間', '分', '深さ', 'cm', [2, 3, 4, 5]],
  ['針金の長さと、重さ', '長さ', 'm', '重さ', 'g', [10, 15, 20, 25, 30]],
  ['リボンの長さと、代金', '長さ', 'm', '代金', '円', [50, 60, 80, 100, 120]],
  ['歩いた時間と、進んだ道のり', '時間', '分', '道のり', 'm', [50, 60, 75, 80]],
  ['ガソリンの量と、車が走る道のり', '量', 'L', '道のり', 'km', [10, 12, 15, 20]],
];
/** 数と単位。cm のような英字の単位は、後ろの字との間を空ける */
const of = (v: number, u: string) => `${n(v)} ${u}${/[a-z]/i.test(u) ? ' ' : ''}`;
const what = (u: string) => `何${/[a-z]/i.test(u) ? ' ' : ''}${u}`;
/** 横が 8 までのグラフの、たての目もりの間隔 s と、目もりの線がちょうど交わる横の値 good。目もりは 12 本までで、交わる所がいちばん多い間隔にする */
const marks = (a: number) => [1, 2, 5, 10, 20, 50, 100, 200].filter((s) => (a * 8) / s <= 12).map((s) => ({ s, good: range(2, 8).filter((x) => (a * x) % s === 0) })).sort((p, q) => q.good.length - p.good.length)[0];

export default [
  // 比例の決まった数を見つけて、表をうめる
  (r) => {
    const [pair, xname, xu, yname, yu, rate] = r.pick(PAIRS);
    const a = r.pick(rate);
    const xs = r.some(4, 2, 12).sort((p, q) => p - q);
    const hole = r.int(1, 3);
    return num(`${pair}は比例します。表の「？」に当てはまる数は？`, a * xs[hole], `${yname} ÷ ${xname}は、どの列も $${a * xs[0]} ÷ ${xs[0]} = ${a}$ です。$${a} × ${xs[hole]} = ${a * xs[hole]}$`, {
      unit: yu, fig: <Tab rows={[[`${xname} (${xu})`, ...xs], [`${yname} (${yu})`, ...xs.map((x, i) => (i === hole ? '？' : a * x))]]} label={`${pair}の表`} />,
    });
  },
  // 比例のグラフを読む
  (r) => {
    const [pair, xname, xu, yname, yu, rate] = r.pick(PAIRS);
    // 目もりの線がちょうど交わる点だけを問うので、そういう点が 4 つより少ない量は使わない
    const [a, top] = [r.pick(rate.filter((v) => marks(v).good.length > 3)), 8];
    const { s, good } = marks(a);
    const high = Math.ceil((a * top) / s) * s;
    const x = r.pick(good);
    const told = good.filter((v) => v !== x).pop()!; // 図の説明には、問う点とは別の点を書く
    const back = r.pick([true, false]);
    return num(`${pair}のグラフです。${back ? `${yname}が ${of(a * x, yu)}のとき、${xname}は${what(xu)}？` : `${xname}が ${of(x, xu)}のとき、${yname}は${what(yu)}？`}`, back ? x : a * x, back ? `たての ${a * x} の目もりから横へ進み、グラフに当たった所で下の目もりを読みます。${of(x, xu)}です。` : `横の ${x} の目もりから上へ進み、グラフに当たった所で左の目もりを読みます。${of(a * x, yu)}です。`, {
      unit: back ? xu : yu,
      fig: <Plane zero x={[0, top]} y={[0, high]} h={200} grid={[1, s]} xt={range(1, top).map((v) => [v, n(v)])} yt={range(s, high, s).map((v) => [v, n(v)])} names={[`(${xu})`, `(${yu})`]} curves={[{ f: (v) => a * v }]} label={`比例のグラフ。横は${xname} (${xu})、たては${yname} (${yu})。0 の点と、横が ${told}、たてが ${a * told} の点を通る直線`} />,
    });
  },
  // 比例のグラフをかく
  (r) => {
    const a = r.pick([2, 3, 4, 5, 0.5, 1.5, 2.5]);
    const x = r.pick(range(1, Math.floor(10 / a)).filter((v) => v <= 10 && Number.isInteger(v * a)));
    const told = r.pick(['', `深さが 1 分に ${n(a)} cm ずつ増える水そうの、$x$ 分後の深さは $y$ cm です。`, `1 m の重さが ${n(a)} g のひもの、$x$ m の重さは $y$ g です。`]);
    return plot(`${told}$y = ${n(a)} × x$ のグラフが通る点を、2 つ打ってください。`, { x: [0, 10], y: [0, 10], zero: true, need: 2, on: (u, v) => Math.abs(v - a * u) < 1e-9, show: [{ f: (u) => a * u }] }, `$x$ が 0 のとき $y$ も 0 です。$x = ${x}$ のときは $y = ${n(a)} × ${x} = ${n(a * x)}$ で、この 2 つの点を直線で結びます。`);
  },
  // 反比例のグラフを、ほかの変わり方と見分ける
  (r) => {
    const [c, a] = [r.pick([6, 8, 12]), r.pick([0.5, 1, 1.5])];
    const pair = r.pick([`面積が ${c} cm² の長方形があります。たて $x$ cm と、横 $y$ cm の`, `${c} km の道のりを進みます。時速 $x$ km と、かかる時間 $y$ 時間の`, `水そうに ${c} L の水を入れます。1 分あたりの量 $x$ L と、かかる時間 $y$ 分の`]);
    const draw = (curve: Curve, label: string) => <Plane zero small x={[0, 12]} y={[0, 12]} grid={2} num={0} curves={[curve]} label={label} />;
    return look(`${pair}関係を表すグラフは？`, [
      draw({ f: (x) => c / x, from: c / 10.5, to: 10.5 }, '右へ行くほど下がる曲線。始めは急に下がり、だんだんゆるやかになる'),
      draw({ f: (x) => a * x }, '0 の点から、右上がりの直線'), draw({ f: (x) => 11 - x }, '左上から右下へ、まっすぐ下がる直線'), draw({ f: () => c / 2 }, '横にまっすぐな直線'),
    ], `$x$ と $y$ を掛けると、いつも ${c} です。$x$ が 2 倍になると $y$ は $${fr(1, 2)}$ になる、反比例の関係です。減り方がだんだんゆるやかになり、直線にはなりません。`);
  },
  // 比例や反比例を使って、全部を調べずに求める
  (r) => {
    if (r.pick([true, false])) {
      const [thing, u, few, some, count] = r.pick<[string, string, number, number[], string]>([['くぎ', '本', 10, [20, 30, 40, 50], '本数'], ['クリップ', '個', 20, [10, 12, 15], '個数'], ['画用紙', '枚', 10, [45, 50, 60], '枚数'], ['ビー玉', '個', 5, [30, 35, 40], '個数']]);
      const [w, k] = [r.pick(some), r.int(4, 15)];
      return num(`同じ${thing}がたくさんあります。${few} ${u}の重さは ${w} g で、全部の重さは ${w * k} g です。${thing}は全部で何${u}？`, few * k, `重さは、${count}に比例します。重さが $${w * k} ÷ ${w} = ${k}$ 倍なので、${count}も ${k} 倍です。$${few} × ${k} = ${few * k}$`, { unit: u });
    }
    const all = r.pick([60, 72, 120, 180, 240]);
    const [p, q] = r.shuffle(range(3, 15).filter((v) => all % v === 0)).slice(0, 2);
    const [head, tail, till, ask, u, time] = r.pick([['水そうに、', 'L ずつ水を入れ', 'いっぱいになるまで', 'でいっぱいになりますか？', '分', '時間'], ['ある本を、', 'ページずつ読む', '読み終わるまで', 'で読み終わりますか？', '日', '日数']]);
    const plain = u === '分' ? 'る' : '';
    return num(`${head}1 ${u}に ${p} ${tail}${plain}と、${till} ${all / p} ${u}かかります。1 ${u}に ${q} ${tail}${plain}とき、何${u}${ask}`, tidy(all / q), `全部の量は $${p} × ${all / p} = ${all}$ で変わらないので、1 ${u}の量と${time}は反比例します。$${all} ÷ ${q} = ${all / q}$`, { unit: u });
  },
] satisfies Drill;
