import type { Solve } from '../check';
import { must, near } from './lib/calc';
import { run } from './lib/money';
import { crossing } from './lib/trials';

/** 1 年預けるか、1 年借りたあとの額 */
const year = (money: number, rate: number) => run(money, rate, 1).at(-1)!;
/** いまの 1 ドル分の円を、2 つの道で 1 年預けて、着いた円の差 (円のまま − ドルに替えて)。戻す値段が高いほど、差は小さくなる */
const gap = (spot: number, yen: number, dollar: number) => (back: number) => year(spot, yen) - year(spot / spot, dollar) * back;
/** 2 つの道の差が 0 になる、戻す値段。わり算の式は使わず、はさんで探す */
const fair = (spot: number, yen: number, dollar: number) => crossing(gap(spot, yen, dollar), 0, 0, 10 * spot);

export default [
  // 借りたお金と、約束した値段で受け取るお金を別々に出し、差が 0 になる値段をさがす
  ({ ask }) => {
    const [, now, rate] = /^いま (\d+) 円の株を、年 (\d+)% で借りたお金で買い、1 年持って、約束した値段で渡します。配当も手数料も無いとき、損も得もしない約束の値段は何円？$/.exec(ask)!.map(Number);
    const owed = year(now, rate);
    return crossing((price) => owed - price, 0, 0, 10 * now);
  },
  // 2 つの道の着く額を、別々に出す。図の数は、問いの数とも、読み上げの数とも同じはず
  ({ ask, fig }) => {
    const [, spot, yen, dollar] = /^いま 1 ドル (\d+) 円で、1 年の利息は、円が (\d+)%、ドルが (\d+)% とします。円のまま預けても、ドルに替えて預けても、1 年後に同じ額の円になるのは、1 ドル何円で戻す約束のとき？ 手数料は無いとします。$/.exec(ask)!.map(Number);
    const [, start, a, change, b] = /^円から円へ行く、2 本の道の図。左上はいまの (\d+) 円。1 本目は、年 (\d+)% で預けて、右上の 1 年後の円へ。2 本目は、1 ドル (\d+) 円で替えて左下の 1 ドルへ、年 (\d+)% で預けて右下の 1 年後のドルへ、約束した値段で戻して右上へ。約束した値段が、求める値段$/.exec(fig.label)!.map(Number);
    must([start, change, fig.s].every((v) => v === spot) && a === yen && fig.a === yen && b === dollar && fig.b === dollar, `図と問いの数がちがう: ${ask} ${fig.label} ${JSON.stringify([fig.s, fig.a, fig.b])}`);
    const back = fair(spot, yen, dollar);
    // 少しでも高く、または安く約束すると、片方の道が多くなる
    must(gap(spot, yen, dollar)(back + 0.01) < 0 && gap(spot, yen, dollar)(back - 0.01) > 0, ask);
    return back;
  },
  // 元手 0 円から始めて、お金と株の出入りを順に書き、終わりに手元に残る額を見る。株の数は、始めと同じにもどる
  ({ ask }) => {
    const buy = /^いま (\d+) 円の株を、年 (\d+)% で借りたお金で買い、1 年後に (\d+) 円で渡す約束をします。配当と手数料は無いとします。1 年後、借りたお金を返したあとに、何円残る？$/.exec(ask)?.map(Number);
    const sell = /^株を持つ人が、いま (\d+) 円で売って年 (\d+)% で預け、1 年後に (\d+) 円で買いもどす約束をします。配当と手数料は無いとします。1 年後、株がもどったあとに、何円残る？$/.exec(ask)?.map(Number);
    const [, now, rate, later] = (buy ?? sell)!;
    let [cash, bank, shares] = [0, 0, buy ? 0 : 1];
    // いま。借りるときは、bank が負になる
    if (buy) { bank -= now; cash += now; cash -= now; shares += 1; } else { shares -= 1; cash += now; bank += now; cash -= now; }
    must(cash === 0, '元手は 0 円');
    // 1 年後
    bank = year(bank, rate);
    if (buy) { shares -= 1; cash += later; } else { cash -= later; shares += 1; }
    cash += bank;
    must(shares === (buy ? 0 : 1) && cash > 0, `残らない: ${ask} ${cash}`);
    // 約束の値段が、損も得もしない値段からどれだけはなれているかと、同じになる
    must(near(cash, Math.abs(later - crossing((price) => year(now, rate) - price, 0, 0, 10 * now))), ask);
    return cash;
  },
  // 図から読む数と、2 つの道から出した値段が、同じになるか見る
  ({ ask, fig }) => {
    const [, spot, rest] = /^図は、円の 1 年の利息の率 \(横\) と、1 ドルの先渡しの値段 \(1 年後に交換する約束の値段、縦\) です。いまは 1 ドル (\d+) 円です。(.+)$/.exec(ask)!;
    const [, low, end, high] = /^横が円の 1 年の率 \(%\)、縦が 1 ドルの先渡しの値段 \(円\)。右上がりのまっすぐな線で、0% で (\d+) 円、(\d+)% で (\d+) 円を通る$/.exec(fig.label)!.map(Number);
    const now = Number(spot);
    const line = (rate: number) => low + ((high - low) * rate) / end;
    // 円の率が 0% のとき、円の道は額が変わらない。ドルの道も同じ額にする、ドルの率。ドルの率が高いほど、差は小さくなる
    const rate = crossing((r) => gap(now, 0, r)(low), 0, 0, 100);
    const { f } = fig.curves[0];
    must(fig.x.join() === `0,${end}` && Array.from({ length: 2 * end + 1 }, (_, i) => i / 2).every((r) => near(f(r), line(r)) && near(line(r), fair(now, r, rate)) && f(r) >= fig.y[0] && f(r) <= fig.y[1]), `図の線が、2 つの道の値段とちがう: ${ask} ${fig.label}`);
    const asked = /^円の率が (\d+)% のとき、先渡しの値段は何円？$/.exec(rest);
    const [x, y] = asked ? [Number(asked[1]), line(Number(asked[1]))] : [rate, now];
    must(!!asked || rest === '円とドルのどちらで預けても、1 年後に同じ額になるとすると、ドルの 1 年の利息の率は何 %？', rest);
    // 読む点が、ます目の線の交わる所にあり、図の横の範囲に入っている
    must(x >= 0 && x <= end && near(x / fig.grid[0], Math.round(x / fig.grid[0])) && near(y / fig.grid[1], Math.round(y / fig.grid[1])), `目もりの上に無い: ${ask} (${x}, ${y})`);
    return asked ? y : rate;
  },
  // 2 年続けて預ける道と、1 年ずつ預ける道の、着く額をくらべる
  ({ ask }) => {
    const [, start, one, two] = /^(\d+) 円は、1 年預けると ([\d.]+) 円、2 年預けると ([\d.]+) 円になるとします。1 年預けてから、もう 1 年預けても同じ額になるのは、2 年目の率が何 % のとき？$/.exec(ask)!.map(Number);
    must(start < one && one < two, ask);
    return crossing((rate) => two - year(one, rate), 0, 0, 100);
  },
] satisfies Solve[];
