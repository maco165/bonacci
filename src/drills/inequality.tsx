import { NumLine } from '../lib/charts';
import { co, n, num, pick, term, type Drill } from '../lib/drill';

const FLIP = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' } as const;
type Sign = keyof typeof FLIP;

export default [
  // 数直線から、不等式を読む
  (r) => {
    if (r.pick([true, false])) {
      const [a, right, open] = [r.int(-3, 3), r.pick([true, false]), r.pick([true, false])];
      const [s, t] = right ? (['>', '≥'] as const) : (['<', '≤'] as const);
      const [yes, no] = open ? [s, t] : [t, s];
      return pick('数直線の青い所を表す不等式は？', [`$x ${yes} ${n(a)}$`, `$x ${no} ${n(a)}$`, `$x ${FLIP[yes]} ${n(a)}$`, `$x ${FLIP[no]} ${n(a)}$`], `${open ? '白丸は、その数を含まない印' : '黒丸は、その数を含む印'}です。${n(a)} ${open ? `より${right ? '大きい' : '小さい'}` : right ? '以上の' : '以下の'}数なので、$x ${yes} ${n(a)}$ です。`, { fig: <NumLine from={-5} to={5} step={1} spans={[right ? [a, null, open] : [null, a, false, open]]} /> });
    }
    const a = r.int(-4, 1);
    const b = a + r.int(2, 4);
    const [p, q] = r.pick([[true, false], [false, true], [true, true], [false, false]]);
    const say = (o: boolean, u: boolean) => `$${n(a)} ${o ? '<' : '≤'} x ${u ? '<' : '≤'} ${n(b)}$`;
    return pick('数直線の青い所を表す不等式は？', [say(p, q), say(!p, !q), say(p, !q), say(!p, q)], `白丸はその数を含まず、黒丸は含みます。左の端の ${n(a)} は${p ? '含まず' : '含み'}、右の端の ${n(b)} は${q ? '含みません' : '含みます'}。だから ${say(p, q)} です。`, { fig: <NumLine from={-5} to={5} step={1} spans={[[a, b, p, q]]} /> });
  },
  // 負の数で割ると、向きが変わる
  (r) => {
    const [a, x, b] = [r.int(2, 6), r.signed(6), r.signed(9)];
    const sign = r.pick(['<', '>', '≤', '≥'] as Sign[]);
    const c = -a * x + b;
    return pick(`$−${a}x${term(b)} ${sign} ${n(c)}$ の解は？`, [`$x ${FLIP[sign]} ${n(x)}$`, `$x ${sign} ${n(x)}$`, `$x ${FLIP[sign]} ${n(-x)}$`, `$x ${sign} ${n(-x)}$`], `両辺${b > 0 ? `から ${b} を引いて` : `に ${-b} を足して`} $−${a}x ${sign} ${n(-a * x)}$。両辺を負の数 −${a} で割ると、不等号の向きが変わって $x ${FLIP[sign]} ${n(x)}$ です。`);
  },
  // 2 つの不等式の解の重なりを、数直線で見る
  (r) => {
    const a = r.int(-4, 0);
    const b = a + r.int(2, 5);
    const [p, q] = [r.pick([true, false]), r.pick([true, false])];
    const all = Array.from({ length: b - a + 1 }, (_, i) => a + i).filter((v) => (v > a || !p) && (v < b || !q));
    return num('2 つの不等式の解を、1 つの数直線に重ねました。両方の解に入る整数は、何個？', all.length, `色の濃い所が、重なる範囲 $${n(a)} ${p ? '<' : '≤'} x ${q ? '<' : '≤'} ${n(b)}$ です。${p || q ? '白丸の数は入りません。' : '黒丸の数も入ります。'}整数は ${all.map(n).join('、')} の ${all.length} 個です。`, { unit: '個', fig: <NumLine from={-5} to={5} step={1} spans={[[a, null, p], [null, b, false, q]]} /> });
  },
  // 連立不等式を解く
  (r) => {
    const x = r.pick([-4, -3, -2, 0, 2, 3]); // ±1 は、答えの表示で係数と見なされて消える
    const y = x + r.int(2, 7);
    const [a, c] = [r.int(2, 5), r.int(1, 3)];
    const [b, d] = [r.signed(9), r.signed(9)];
    const [p, q] = [r.pick(['<', '≤'] as const), r.pick(['<', '≤'] as const)];
    // 1 つ目は左の端、2 つ目は負の係数で右の端を決める
    const [e, f] = [a * x + b, -c * y + d];
    return num(`$${co(a)}x${term(b)} ${FLIP[p]} ${n(e)}$ と $${co(-c)}x${term(d)} ${FLIP[q]} ${n(f)}$ を両方とも満たす $x$ の範囲は？`, [x, y], `1 つ目は $${a}x ${FLIP[p]} ${n(a * x)}$ なので $x ${FLIP[p]} ${n(x)}$。2 つ目は $${co(-c)}x ${FLIP[q]} ${n(-c * y)}$ で、負の数で割るので $x ${q} ${n(y)}$。重なる所が答えです。`, { neg: true, parts: [['', `$ ${p} x ${q} $`], ['']] });
  },
  // 場面を不等式にして、整数で答える
  (r) => {
    if (r.pick([true, false])) {
      const [price, box, money] = [r.pick([120, 130, 140, 150, 160, 180]), r.pick([200, 250, 300]), r.pick([1000, 1500, 2000])];
      const most = Math.floor((money - box) / price);
      const [thing, extra] = r.pick([['パン', '飲み物'], ['おかし', '箱'], ['花', '花びん']]);
      const unit = thing === '花' ? '本' : '個';
      return num(`1 ${unit} ${price} 円の${thing}を何${unit}かと、${box} 円の${extra}を 1 つ買います。${money} 円以内で、${thing}は最大で何${unit}買える？`, most, `$x$ ${unit}買うとすると $${price}x + ${box} ≤ ${money}$。$${price}x ≤ ${money - box}$ で、$${price} × ${most} = ${price * most}$、$${price} × ${most + 1} = ${price * (most + 1)}$ なので、最大で ${most} ${unit}です。`, { unit });
    }
    const [group, off] = r.pick([[20, 2], [20, 3], [30, 1], [30, 2], [40, 2], [50, 1], [50, 2]]);
    const price = r.pick([400, 500, 600, 800]);
    const same = (group * (10 - off)) / 10;
    return num(`入園料は 1 人 ${price} 円で、${group} 人以上の団体は ${off} 割引きです。${group} 人より少なくても、${group} 人分の団体料金を払うほうが安くなるのは、何人から？`, same + 1, `$x$ 人とすると、$${price}x$ が $${price} × ${n((10 - off) / 10)} × ${group} = ${price * same}$ 円より高いときです。$${price}x > ${price * same}$ から $x > ${same}$ なので、${same + 1} 人からです。`, { unit: '人' });
  },
] satisfies Drill;
