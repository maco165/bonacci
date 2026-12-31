import type { Asked, Solve } from '../check';
import { must, near } from './lib/calc';
import { border } from './lib/money';
import { treeWorth } from './lib/prices';

/** 満期に k 円で買う権利の値打ち。使うときと使わないときの、多いほう */
const pays = (price: number, k: number) => Math.max(price - k, 0);
/**
 * 1 年後の額が、株価 up 円なら high 円、down 円なら low 円になる、株 x 株とお金 y 円の組。連立方程式は解かない。
 * 株の数を変えるたびに、下がったときの額が合うようにお金を決め直し、上がったときの額も合う所をはさんでさがす
 */
const copy = (up: number, high: number, down: number, low: number) => {
  const cash = (x: number) => low - x * down;
  const x = border((v) => v * up + cash(v) >= high, -1, 2);
  must(near(x * up + cash(x), high) && near(x * down + cash(x), low), `1 年後の額が合う組が無い: ${x} 株と ${cash(x)} 円`);
  return { x, y: cash(x) };
};
/** 権利の、いまの値段。組を作るのにかかる額と、1 年後の 2 つの額を重みで混ぜて戻した額を、別々に出して照らす */
const priceOf = (now: number, up: number, high: number, down: number, low: number) => {
  const { x, y } = copy(up, high, down, low);
  const mixed = treeWorth(now, up / now, down / now, 1, (s) => (near(s, up) ? high : low));
  must(down < now && now < up && near(x * now + y, mixed), `いまの株価 ${now} 円で、組を作る額は ${x * now + y} 円、重みで混ぜた額は ${mixed} 円`);
  return x * now + y;
};
/** 株 x 株を持って debt 円を借りた組と同じ額になる権利の、いまの値段。組の額が 0 になる株価と、うんと高い株価の 2 つを、1 年後の値段と見て出す */
const priceLike = (x: number, debt: number, now: number) => { const high = now * 10; return priceOf(now, high, x * high - debt, debt / x, 0); };
/** 枝分かれの図の説明が、図に渡した値と同じか。[いま, 上がったとき, 下がったとき, 上がったときの組の額, 下がったときの組の額] */
const fork = (fig: Asked['fig']) => {
  const { label } = fig; // 読むたびに図を描くので、1 回だけ読む
  const [, now, up, down, pair, up2, high, down2, low] = /^いま (\d+) 円の株が、1 年後に (\d+) 円か (\d+) 円に分かれる図(。組の 1 年後の額は、(\d+) 円なら ([\d.]+) 円、(\d+) 円なら ([\d.]+) 円)?$/.exec(label)!;
  const told = [now, up, down, ...(pair ? [high, low] : [])].map(Number);
  const given = [fig.now, fig.up, fig.down, ...(fig.ends ?? [])];
  must(fig.name === 'Fork' && told.length === given.length && told.every((v, i) => v === given[i]) && (!pair || (up === up2 && down === down2)), `${label} と、図に渡した値 ${given}`);
  must(told[2] < told[0] && told[0] < told[1], `いまの株価が、1 年後の 2 つの株価のあいだに無い: ${label}`);
  return told;
};

export default [
  // 1 年後の株価ごとに、使うときと使わないときをくらべる
  ({ ask, fig }) => {
    const [, now, up, down, k] = /^いま (\d+) 円の株が、1 年後に (\d+) 円か (\d+) 円になるとします。1 年後に (\d+) 円で買う権利の、そのときの値打ちは？$/.exec(ask)!.map(Number);
    must(fork(fig).join() === [now, up, down].join(), `${ask} 図の数がちがう`);
    return [up, down].map((s) => pays(s, k));
  },
  // 株の数を動かして、上がったときと下がったときの両方が合う組をさがす
  ({ ask, fig }) => {
    const [, up, high, down, low] = /^株 x 株とお金 y 円の組を作ります。y が負なら、借りるお金です。1 年後の額が、株価 (\d+) 円なら (\d+) 円、(\d+) 円なら (\d+) 円になる x と y は？ 利息は無いとします。$/.exec(ask)!.map(Number);
    must(fork(fig).slice(1).join() === [up, down, high, low].join(), `${ask} 図の数がちがう`);
    const { x, y } = copy(up, high, down, low);
    return [x, y];
  },
  // 直線の両端を、1 年後の 2 つの場合と見て、組を作り直す。図の直線の高さとも照らす
  ({ ask, fig }) => {
    const [, now] = /^図の直線は、1 年後に権利と同じ額になる、株とお金の組の額です。利息も手数料も無いとします。いまの株価が (\d+) 円のとき、権利のいまの値段は何円？$/.exec(ask)!.map(Number);
    const { label } = fig;
    const [, down, low, up, high, at] = /^横が株価、縦が組の額のグラフ。直線が、\((\d+), (\d+)\) と \((\d+), (\d+)\) を結ぶ。株価 (\d+) 円の所に、縦の点線$/.exec(label)!.map(Number);
    const price = priceOf(now, up, high, down, low);
    const [{ f, from, to }, ...others] = fig.curves;
    must(others.length === 0 && from === down && to === up && near(f(down), low) && near(f(up), high) && near(f(now), price), `${label} と、図の直線`);
    must(at === now && fig.points.map((p: { at: number[] }) => p.at.join()).join(' ') === `${down},${low} ${up},${high}`, `${label} と、図の点`);
    must(fig.segs.length === 1 && fig.segs[0].a.join() === `${now},0` && fig.segs[0].b[0] === now && near(fig.segs[0].b[1], price), `${label} と、図の点線`);
    // 読み取る高さは、ます目の線の上にある
    must(near(price / fig.grid[1], Math.round(price / fig.grid[1])), `${price} 円は、ます目の線の上に無い`);
    return price;
  },
  // 何も持たずに始めて、お金の出入りを 1 つずつ数える。権利の値段との差とも照らす
  ({ ask }) => {
    const [, x, debt, now, sold] = /^株 ([\d.]+) 株を持ち、([\d.]+) 円を借りた組は、1 年後に、ある権利と同じ額になります。いまの株価は (\d+) 円で、利息と手数料は無いとします。権利を ([\d.]+) 円で売り、同時に組を作ると、いま残るのは何円？ 足りなければ負の数で答えます。$/.exec(ask)!.map(Number);
    let hand = 0;
    hand += sold;
    hand += debt;
    hand -= x * now;
    must(near(hand, sold - priceLike(x, debt, now)), `${ask} 出入りを数えると ${hand} 円`);
    return hand;
  },
  ({ ask, opts }) => {
    const moved = /^1 年後に、ある権利と同じ額になる組は、株 ([\d.]+) 株を持ち、([\d.]+) 円を借りて作れます。(上がる|下がる)と思う人が増えて、いまの株価だけが (\d+) 円から (\d+) 円に変わりました。利息と手数料は無いとすると、権利の値段は何円になる？$/.exec(ask);
    if (moved) {
      // 1 年後の額は変わらないので、同じ組を、新しい株価で作り直す
      const [x, debt, before, after] = [moved[1], moved[2], moved[4], moved[5]].map(Number);
      const [old, now] = [before, after].map((s) => priceLike(x, debt, s));
      must(old > 0 && now > 0 && (moved[3] === '上がる') === now > old, ask);
      return now;
    }
    const [, now, up, down, same, a, b, k] = /^いま (\d+) 円の株が、1 年後に (\d+) 円か (\d+) 円になります。(\d+) 円になる確率を、A さんは (\d+)%、B さんは (\d+)% と考えています。利息は無いとし、株とお金で、権利と同じ額になる組を作って決めると、(\d+) 円で買う権利の値段は？$/.exec(ask)!.map(Number);
    must(same === up && a !== b && opts.length === 4, `${ask} ${opts.join(' / ')}`);
    const { x, y } = copy(up, pays(up, k), down, pays(down, k));
    must(near(x * now + y, priceOf(now, up, pays(up, k), down, pays(down, k))), ask);
    /** 権利を p 円で売って、組を作る。いま残る額と、1 年後に残る額の、その人の確率での平均が、0 円になる p */
    const fair = (chance: number) => border((p) => p - (x * now + y) + (chance * (x * up + y - pays(up, k)) + (100 - chance) * (x * down + y - pays(down, k))) / 100 >= 0, -up, up);
    const [forA, forB] = [fair(a), fair(b)];
    return near(forA, forB) ? '2 人とも同じ' : forA > forB ? 'A さんのほうが高い' : 'B さんのほうが高い';
  },
] satisfies Solve[];
