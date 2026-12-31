import { Plane } from '../lib/charts';
import { num, type Drill } from '../lib/drill';
import { C, range, Svg, tidy, Tx } from '../lib/svg';

/** 1 年の倍率。年 5% なら 1.05 */
const up = (p: number) => tidy(1 + p / 100);
/** 1 ドル s 円、円の率 a%、ドルの率 b% で、先渡しの値段 f 円が割り切れる組。両方の率が同じ組は、別に選ぶ */
const RATES = [0, 1, 2, 3, 4, 5, 10];
const CLEAN = range(80, 160).flatMap((s) => RATES.flatMap((a) => RATES.filter((b) => b !== a && (s * (100 + a)) % (100 + b) === 0).map((b) => [s, a, b])));

/** 円のまま預ける道と、ドルに替えて預ける道。s は 1 ドル何円か、a と b は、円とドルの 1 年の率 (%) */
const Roads = ({ s, a, b }: { s: number; a: number; b: number }) => {
  const box = (x: number, y: number, name: string) => <><rect x={x} y={y} width="96" height="32" rx="6" fill="none" stroke={C.soft} stroke-width="1.5" /><Tx x={x + 48} y={y + 21} s={name} size={14.5} bold /></>;
  return (
    <Svg h={146} label={`円から円へ行く、2 本の道の図。左上はいまの ${s} 円。1 本目は、年 ${a}% で預けて、右上の 1 年後の円へ。2 本目は、1 ドル ${s} 円で替えて左下の 1 ドルへ、年 ${b}% で預けて右下の 1 年後のドルへ、約束した値段で戻して右上へ。約束した値段が、求める値段`}>
      <path d="M104 24H232l-8-4.500m8 4.500l-8 4.500" fill="none" stroke={C.blue} stroke-width="3" />
      <path d="M52 44V104l-4.500-8m4.500 8l4.500-8M104 124H232l-8-4.500m8 4.500l-8 4.500M288 108V48l-4.500 8m4.500-8l4.500 8" fill="none" stroke={C.gold} stroke-width="3" />
      {box(4, 8, `${s} 円`)}{box(240, 8, '1 年後の円')}{box(4, 108, '1 ドル')}{box(240, 108, '1 年後のドル')}
      <Tx x={168} y={16} s={`円で 年 ${a}%`} size={13.5} /><Tx x={168} y={116} s={`ドルで 年 ${b}%`} size={13.5} />
      <Tx x={62} y={79} s={`1 ドル ${s} 円`} at="start" size={13.5} /><Tx x={278} y={79} s="1 ドル □ 円" at="end" size={14.5} c="red" bold />
    </Svg>
  );
};

export default [
  // 借りて買い、1 年持って渡す
  (r) => {
    const [s, p] = [r.pick([100, 200, 300, 400, 500, 600, 800]), r.pick([1, 2, 3, 4, 5, 10])];
    const back = tidy(s * up(p));
    return num(`いま ${s} 円の株を、年 ${p}% で借りたお金で買い、1 年持って、約束した値段で渡します。配当も手数料も無いとき、損も得もしない約束の値段は何円？`, back,
      `1 年後に返す額は、$${s} × ${up(p)} = ${back}$ 円です。渡して受け取る額も ${back} 円なら、損も得もしません。1 年後の株価がいくらになっても、返す額と受け取る額は同じなので、予想は要りません。`, { unit: '円' });
  },
  // 2 つの通貨の、先渡しの値段
  (r) => {
    const same = r.int(1, 6) === 1;
    const p = r.int(1, 5);
    const [s, a, b] = same ? [r.int(90, 150), p, p] : r.pick(CLEAN);
    const [yen, f] = [tidy(s * up(a)), tidy((s * up(a)) / up(b))];
    return num(`いま 1 ドル ${s} 円で、1 年の利息は、円が ${a}%、ドルが ${b}% とします。円のまま預けても、ドルに替えて預けても、1 年後に同じ額の円になるのは、1 ドル何円で戻す約束のとき？ 手数料は無いとします。`, f,
      `円のままなら ${a ? `$${s} × ${up(a)} = ${yen}$ 円` : `${s} 円のまま`}、1 ドルに替えて預けると ${up(b)} ドルです。${b ? `$${yen} ÷ ${up(b)} = ${f}$ なので、1 ドル ${f} 円で戻せば同じ額です。` : `1 ドル ${f} 円で戻せば同じ額です。`}${a === b ? '率が同じなら、いまと同じ値段になります。' : `${a > b ? '円' : 'ドル'}の率のほうが高い分、いまより${a > b ? '高い' : '低い'}値段です。`}`,
      { unit: '円', fig: <Roads s={s} a={a} b={b} /> });
  },
  // 約束の値段がちがうとき、残る額
  (r) => {
    const [s, p, left, over] = [r.pick([100, 200, 300, 400]), r.pick([2, 3, 4, 5, 6]), r.int(1, 6), r.pick([true, false])];
    const grown = tidy(s * up(p));
    const sale = over ? grown + left : grown - left;
    return over
      ? num(`いま ${s} 円の株を、年 ${p}% で借りたお金で買い、1 年後に ${sale} 円で渡す約束をします。配当と手数料は無いとします。1 年後、借りたお金を返したあとに、何円残る？`, left,
        `返すのは $${s} × ${up(p)} = ${grown}$ 円、受け取るのは ${sale} 円なので、$${sale} − ${grown} = ${left}$ 円残ります。自分のお金は、使っていません。1 年後の株価がいくらになっても、残る額は同じです。`, { unit: '円' })
      : num(`株を持つ人が、いま ${s} 円で売って年 ${p}% で預け、1 年後に ${sale} 円で買いもどす約束をします。配当と手数料は無いとします。1 年後、株がもどったあとに、何円残る？`, left,
        `預けたお金は $${s} × ${up(p)} = ${grown}$ 円になり、${sale} 円で株を買いもどすので、$${grown} − ${sale} = ${left}$ 円残ります。1 年後の株価がいくらになっても、残る額は同じです。`, { unit: '円' });
  },
  // 円の率と、先渡しの値段のグラフ
  (r) => {
    const [k, b] = [r.pick([100, 200]), r.int(2, 6)];
    const s = tidy(k * up(b)); // いまの値段。円の率が a% のとき、先渡しの値段は k × (1 + a/100) になる
    const f = (a: number) => tidy(k * (1 + a / 100));
    const a = r.int(1, 7, [b]);
    const rate = r.pick([true, true, false]); // 率から値段を読むか、値段からドルの率を見ぬくか
    const step = k / 100;
    const fig = <Plane x={[0, 8]} y={[f(-1), f(9)]} h={215} grid={[1, step]} xt={range(0, 8).map((v) => [v, `${v}`])} yt={range(k, f(8), step * 2).map((v) => [v, `${v}`])} names={['円の率 (%)', '先渡しの値段 (円)']} curves={[{ f, c: 'blue' }]} label={`横が円の 1 年の率 (%)、縦が 1 ドルの先渡しの値段 (円)。右上がりのまっすぐな線で、0% で ${k} 円、8% で ${f(8)} 円を通る`} />;
    const ask = `図は、円の 1 年の利息の率 (横) と、1 ドルの先渡しの値段 (1 年後に交換する約束の値段、縦) です。いまは 1 ドル ${s} 円です。`;
    return rate
      ? num(`${ask}円の率が ${a}% のとき、先渡しの値段は何円？`, f(a), `横が ${a}% の所で、線の高さは ${f(a)} 円です。円の率が高いほど、先渡しの値段は高くなります。円の率がドルの率と同じ ${b}% なら、いまと同じ ${s} 円です。`, { unit: '円', fig })
      : num(`${ask}円とドルのどちらで預けても、1 年後に同じ額になるとすると、ドルの 1 年の利息の率は何 %？`, b, `円とドルの率が同じなら、先渡しの値段は、いまと同じ ${s} 円になります。線の高さが ${s} 円になるのは、横が ${b}% の所です。だから、ドルの率は ${b}% です。`, { unit: '%', fig });
  },
  // 1 年分と 2 年分から、2 年目の率
  (r) => {
    const [base, p] = [r.pick([100, 1000]), r.int(1, 5)];
    const q = r.int(1, 8, [p]);
    const [one, two] = [tidy(base * up(p)), tidy(base * up(p) * up(q))];
    return num(`${base} 円は、1 年預けると ${one} 円、2 年預けると ${two} 円になるとします。1 年預けてから、もう 1 年預けても同じ額になるのは、2 年目の率が何 % のとき？`, q,
      `${one} 円が、もう 1 年で ${two} 円になればよいので、$${two} ÷ ${one} = ${up(q)}$ より、${q}% です。1 年ずつの道と、2 年まとめての道の、着く額が同じになります。`, { unit: '%' });
  },
] satisfies Drill;
