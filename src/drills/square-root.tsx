import { NumLine } from '../lib/charts';
import { n, num, pick, surd, type Drill, type Rand } from '../lib/drill';
import { fr } from '../lib/math';
import { Geo, poly, seg, txt, type Item } from '../lib/shapes';
import { r1 } from '../lib/svg';

/** 近似値。四捨五入する前の値の範囲か、有効数字を使った a × 10ⁿ の形 */
function rough(r: Rand) {
  if (r.int(0, 1)) {
    const [what, unit, place, half, digits] = r.pick([['長さ', 'cm', '小数第二位', 0.05, 1], ['重さ', 'kg', '小数第一位', 0.5, 0], ['重さ', 'g', '一の位', 5, 0]] as const);
    const k = r.int(12, 98);
    const [v, up] = [k, k + 1].map((c) => (c * half * 2).toFixed(digits)); // 3 cm ではなく 3.0 cm のように、四捨五入した位まで書く
    const [lo, hi] = [+(+v - half).toFixed(2), +(+v + half).toFixed(2)];
    return num(`${what}をはかり、${place}を四捨五入すると、${v} ${unit} でした。本当の${what} (真の値) を $a$ ${unit} とすると、$a$ の範囲は？`, [lo, hi], `5 は切り上げるので、${lo} は ${v} に、${hi} は ${up} になります。だから $a$ は ${lo} 以上 ${hi} 未満です。真の値に近い ${v} を近似値、真の値との差を誤差といい、誤差は大きくても ${half} です。`, { parts: [['', '$ ≤ a <$'], ['']] });
  }
  const [a, b, c, zeros] = [r.int(1, 9), r.int(0, 9), r.int(1, 9), r.int(1, 4)];
  const [head, all] = [+`${a}.${b}${c}`, +`${a}${b}${c}${'0'.repeat(zeros)}`];
  return num(`はかった値の ${all} m は、有効数字 (信頼できる数字) が ${a}、${b}、${c} です。$a × 10^n$ の形で表すと？ $a$ の整数の部分は 1 けたにします。`, [head, zeros + 2], `有効数字だけを、整数の部分が 1 けたの小数にして、${head} と書きます。小数点を右へ ${zeros + 2} けた動かすと ${all} になるので、$${head} × 10^${zeros + 2}$ m です。`, { parts: [['$a =$'], ['$n =$']] });
}

export default [
  // 平方根の意味。正と負の 2 つある
  (r) => {
    const k = r.pick([true, true, false]) ? r.int(2, 15) : r.int(2, 9) / 10;
    const sq = +(k * k).toFixed(4);
    return num(`${sq} の平方根 (2 乗すると ${sq} になる数) は 2 つあります。大きいほうと小さいほうは？`, [k, -k], `$${k}^2 = ${sq}$ です。負の数も 2 乗すると正になるので、$(−${k})^2 = ${sq}$ です。平方根は ${k} と ${n(-k)} です。`, { neg: true, parts: [['大きいほう'], ['小さいほう']] });
  },
  // √ の大きさを、数直線で見当づける
  (r) => {
    // 1 と 2、2 と 3、3 と 4、4 と 5 の間に、1 つずつ点を置く
    const list = [1, 2, 3, 4].map((k) => r.int(k * k + 1, (k + 1) ** 2 - 1));
    const i = r.int(0, 3);
    const k = i + 1;
    return pick(`数直線の点のうち、$√${list[i]}$ を表すのは？`, [...'ABCD'], `$${k}^2 = ${k * k}$, $${k + 1}^2 = ${(k + 1) ** 2}$ で、${list[i]} はその間の数です。だから $√${list[i]}$ は、${k} と ${k + 1} の間にあります。`, {
      keep: i, fig: <NumLine from={0} to={5} step={1} points={list.map((v, j) => [Math.sqrt(v), 'ABCD'[j]])} fmt={(v) => (v % 1 ? `約 ${r1(v)}` : `${v}`)} />,
    });
  },
  // 有理数と無理数。または、はかった値を表す近似値
  (r) => {
    if (r.int(0, 1)) return rough(r);
    const root = r.pick([2, 3, 5, 6, 7, 10, 11, 13, 14, 15]);
    const k = r.int(2, 9);
    const right = r.pick([`$√${root}$`, `$−√${root}$`, `$${r.int(2, 5)}√${root}$`, '$π$']);
    return pick('次のうち、無理数は？', [right, `$√${k * k}$`, `$−${fr(r.int(1, 2), r.pick([3, 7, 9, 11]))}$`, r.pick(['$0.5$', '$3.14$', '$−1.7$'])], `無理数は、分数で表せない数です。$√${k * k} = ${k}$ のように整数になるものや、終わりのある小数は、分数で表せるので有理数です。`);
  },
  // √ のかけ算と、分母の有理化
  (r) => {
    const m = r.pick([2, 3, 5, 7]);
    if (r.pick([true, false])) {
      const k = r.int(2, 6);
      return num(`$${fr(k * m, `√${m}`)}$ を、分母に √ の無い形にすると？`, k, `分母と分子に $√${m}$ を掛けます。$${fr(k * m, `√${m}`)} = ${fr(`${k * m}√${m}`, m)} = ${k}√${m}$。これを、分母の有理化といいます。`, { parts: [['', `$√${m}$`]] });
    }
    // √(mp) × √(mq) = m√(pq)
    const [p, q] = r.shuffle(r.pick([[1, 2], [1, 3], [2, 3], [1, 5], [2, 5], [1, 7], [3, 5], [2, 7]].filter((v) => !v.includes(m))));
    return num(`$√${m * p} × √${m * q}$ を計算すると？`, m, `√ の中どうしを掛けて、2 乗の数を外に出します。$√${m * p} × √${m * q} = √{${m}^2 × ${p * q}} = ${m}√${p * q}$`, { parts: [['', `$√${p * q}$`]] });
  },
  // √ の中をそろえて、足す
  (r) => {
    const m = r.pick([2, 3, 5, 6, 7]);
    const [p, q] = r.shuffle(r.pick([[1, 2], [1, 3], [2, 3], [2, 4], [3, 4]]));
    const [a, b] = [p * p * m, q * q * m];
    const [u, v] = [Math.sqrt(a), Math.sqrt(b)];
    const base = -Math.max(u, v) * 0.1;
    const square = (left: number, side: number, area: number): Item[] => [poly([[left, 0], [left + side, 0], [left + side, side], [left, side]], { c: 'blue', fill: 'blue' }), txt([left + side / 2, side / 2], `${area} cm²`)];
    const side = (area: number) => (surd(area) === `√${area}` ? `$√${area}$` : `$√${area} = ${surd(area)}$`);
    return num(`面積が ${a} cm² と ${b} cm² の正方形を、横に並べました。横の長さの合計は？`, p + q, `1 辺は ${side(a)} cm と ${side(b)} cm です。√ の中が同じなら、同類項のようにまとめられます。$${surd(a)} + ${surd(b)} = ${p + q}√${m}$`, {
      parts: [['', `$√${m}$ cm`]],
      fig: <Geo box={[0, base, u + v, Math.max(u, v)]} max={200} label={`面積 ${a} cm² の正方形と、面積 ${b} cm² の正方形が、下の辺をそろえて並ぶ`} items={[...square(0, u, a), ...square(u, v, b), seg([0, base], [u + v, base], { c: 'red', name: '？' })]} />,
    });
  },
] satisfies Drill;
