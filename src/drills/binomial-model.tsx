import { Plane } from '../lib/charts';
import { n, num, pick, type Drill } from '../lib/drill';
import { C, range, Svg, tidy, Tx } from '../lib/svg';

/** いまの株価、1 年後の高いほうと低いほうの株価、行使価格 (円)。権利と同じ組の、株の数と借りるお金と、いまの値段。m は、いまの株価 100 円の何倍か */
type Case = { m: number; now: number; up: number; down: number; k: number; share: number; debt: number; price: number };
/** 株の数が、打ちやすい小数になる組。借りるお金と値段も、小数第 1 位までに収まる */
const CASES: Case[] = [1, 2, 5, 10].flatMap((m) => range(110, 150, 10).flatMap((up) => range(60, 90, 10).flatMap((down) => range(down + 10, up - 10, 10).map((k): Case => {
  const share = tidy((up - k) / (up - down));
  return { m, now: 100 * m, up: up * m, down: down * m, k: k * m, share, debt: tidy(share * down * m), price: tidy(share * (100 - down) * m) };
})))).filter(({ share }) => [0.25, 0.4, 0.5, 0.6, 0.75, 0.8].includes(share));
/** 図から値段を読む組。いまの株価は、高いほうと低いほうのあいだの、どの目もりでもよい */
const LINES = CASES.filter(({ m, up, down }) => m <= 2 && up - down >= 30 * m && up - down <= 60 * m).flatMap((c) => range(c.down + 10 * c.m, c.up - 10 * c.m, 10 * c.m).map((now) => ({ ...c, now, price: tidy(c.share * (now - c.down)) })));
/** いまの株価だけが、s 円動く組。新しい株価も、1 年後の 2 つの株価のあいだにある */
const MOVED = CASES.flatMap((c) => [-8, -6, -5, -4, 4, 5, 6, 8, 10].map((s) => ({ ...c, later: c.now + s * c.m, value: tidy(c.price + c.share * s * c.m) })))
  .filter(({ up, down, later, value }) => later > down && later < up && Number.isInteger(value));

/** 株価が、1 年後に 2 つに分かれる図。ends は、そのときの組の額。無ければ、権利の値打ちを聞く形にする */
const Fork = ({ now, up, down, ends }: { now: number; up: number; down: number; ends?: [number, number] }) => (
  <Svg h={118} label={`いま ${now} 円の株が、1 年後に ${up} 円か ${down} 円に分かれる図${ends ? `。組の 1 年後の額は、${up} 円なら ${ends[0]} 円、${down} 円なら ${ends[1]} 円` : ''}`}>
    <path d="M92 66L150 44M92 72L150 94" stroke={C.green} stroke-width="2.5" stroke-linecap="round" />
    {([[8, 54, now], [154, 28, up], [154, 80, down]] as const).map(([x, y, v]) => <g key={v}><rect x={x} y={y} width="80" height="30" rx="4" fill="none" stroke={C.green} stroke-width="2" /><Tx x={x + 40} y={y + 20.5} s={`${v} 円`} size={15} /></g>)}
    {[43, 95].map((y, i) => <g key={y}><path d={`M240 ${y}h16`} stroke={C.soft} stroke-width="1.5" stroke-dasharray="3 3" /><Tx x={294} y={y + 5.5} s={ends ? `${ends[i]} 円` : '？ 円'} size={16} bold c="blue" /></g>)}
    <Tx x={48} y={44} s="いまの株価" size={12.5} c="soft" /><Tx x={194} y={16} s="1 年後の株価" size={12.5} c="soft" /><Tx x={294} y={16} s={ends ? '組の額' : '権利の値打ち'} size={12.5} c="soft" />
  </Svg>
);

export default [
  // 満期の値打ち
  (r) => {
    const { now, up, down, k } = r.pick(CASES);
    return num(`いま ${now} 円の株が、1 年後に ${up} 円か ${down} 円になるとします。1 年後に ${k} 円で買う権利の、そのときの値打ちは？`, [up - k, 0], `${up} 円なら権利を使い、値打ちは $${up} − ${k} = ${up - k}$ 円です。${down} 円なら、${k} 円で買う権利は使いません。使わなくてもよいのが権利なので、値打ちは 0 円です。`, { parts: [[`${up} 円なら`, '円'], [`${down} 円なら`, '円']], fig: <Fork now={now} up={up} down={down} /> });
  },
  // 権利と同じ額になる組を、連立方程式で
  (r) => {
    const { now, up, down, k, share, debt } = r.pick(CASES);
    return num(`株 $x$ 株とお金 $y$ 円の組を作ります。$y$ が負なら、借りるお金です。1 年後の額が、株価 ${up} 円なら ${up - k} 円、${down} 円なら 0 円になる $x$ と $y$ は？ 利息は無いとします。`, [share, -debt], `$${up}x + y = ${up - k}$ と $${down}x + y = 0$ を解きます。1 つ目から 2 つ目を引くと $${up - down}x = ${up - k}$ で、$x = ${share}$ です。$y = −${down} × ${share} = ${n(-debt)}$ なので、${debt} 円を借ります。1 年後に返すと、権利の値打ちと同じ額になります。`, { neg: true, parts: [['$x =$', '株'], ['$y =$', '円']], fig: <Fork now={now} up={up} down={down} ends={[up - k, 0]} /> });
  },
  // 2 点を結ぶ直線から、いまの値段を読む
  (r) => {
    const { m, now, up, down, k, share, price } = r.pick(LINES);
    const [each, top] = [tidy(10 * m * share), up - k];
    const line = (s: number) => share * (s - down);
    return num(`図の直線は、1 年後に権利と同じ額になる、株とお金の組の額です。利息も手数料も無いとします。いまの株価が ${now} 円のとき、権利のいまの値段は何円？`, price, `1 年後に同じ額になるものは、いまの値段も同じです。直線の、株価 ${now} 円の所の高さは ${price} 円です。計算でも、傾きは $${top} ÷ ${up - down} = ${share}$ で、$${share} × ${now - down} = ${price}$ 円になります。`, {
      unit: '円', fig: <Plane x={[down - 10 * m, up + 10 * m]} y={[0, top + each]} h={160} grid={[10 * m, each]} names={['株価 (円)', '組の額 (円)']} xt={[...new Set([down, now, up])].map((v) => [v, String(v)])} yt={range(0, top, each).filter((_, i, all) => all.length < 6 || i % 2 === 0).map((v) => [v, String(v)])} curves={[{ f: line, from: down, to: up, c: 'green' }]} segs={[{ a: [now, 0], b: [now, line(now)], c: 'red', dash: true }]} points={[{ at: [down, 0], c: 'ink' }, { at: [up, top], c: 'ink' }]} label={`横が株価、縦が組の額のグラフ。直線が、(${down}, 0) と (${up}, ${top}) を結ぶ。株価 ${now} 円の所に、縦の点線`} />,
    });
  },
  // 組を作るお金と、権利を売った値段との差
  (r) => {
    const { m, now, share, debt, price } = r.pick(CASES);
    const sold = tidy(price + r.pick([-4, -3, -2, -1, 1, 2, 3, 4, 5].filter((d) => price + d * m > 0)) * m);
    const rest = tidy(sold - price);
    return num(`株 ${share} 株を持ち、${debt} 円を借りた組は、1 年後に、ある権利と同じ額になります。いまの株価は ${now} 円で、利息と手数料は無いとします。権利を ${sold} 円で売り、同時に組を作ると、いま残るのは何円？ 足りなければ負の数で答えます。`, rest, `組を作るお金は、$${now} × ${share} − ${debt} = ${price}$ 円です。$${sold} − ${price} = ${n(rest)}$ で、${Math.abs(rest)} 円${rest > 0 ? '残ります' : '足りません'}。1 年後は、組の額をそのまま、権利を買った人に渡せます。株価がどちらでも、この${rest > 0 ? '残り' : '不足'}は変わりません。`, { unit: '円', neg: true });
  },
  // 上がる確率の見方がちがうとき
  (r) => {
    if (r.pick([true, false])) {
      const { now, up, down, k } = r.pick(CASES);
      const [a, b] = r.shuffle(r.pick([[80, 20], [90, 10], [70, 30], [60, 40], [75, 25]]));
      const [high, low] = a > b ? ['A', 'B'] : ['B', 'A'];
      return pick(`いま ${now} 円の株が、1 年後に ${up} 円か ${down} 円になります。${up} 円になる確率を、A さんは ${a}%、B さんは ${b}% と考えています。利息は無いとし、株とお金で、権利と同じ額になる組を作って決めると、${k} 円で買う権利の値段は？`, ['2 人とも同じ', `${high} さんのほうが高い`, `${low} さんのほうが高い`, '確率が分かるまで決まらない'], `組を作る式に入るのは、1 年後の 2 つの株価と、行使価格です。上がる確率は出てきません。どちらの人も、同じ組を、同じお金で作れるので、値段も同じです。`);
    }
    const { now, later, share, debt, value } = r.pick(MOVED);
    return num(`1 年後に、ある権利と同じ額になる組は、株 ${share} 株を持ち、${debt} 円を借りて作れます。${later > now ? '上がる' : '下がる'}と思う人が増えて、いまの株価だけが ${now} 円から ${later} 円に変わりました。利息と手数料は無いとすると、権利の値段は何円になる？`, value, `1 年後の 2 つの株価が同じなら、組の中身も同じです。作るお金は $${later} × ${share} − ${debt} = ${value}$ 円に変わります。確率は式に出てきませんが、見方が変わると、株価を通して、権利の値段も変わります。`, { unit: '円' });
  },
] satisfies Drill;
