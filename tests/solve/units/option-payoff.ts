import type { Asked, Solve } from '../check';
import { must, near, only } from './lib/calc';
import { num } from './lib/moves';
import { crossing } from './lib/trials';

type Kind = '買う' | '売る';
/** 満期の株価を、1 円ずつ */
const PRICES = Array.from({ length: 401 }, (_, s) => s);
/** 図の横の範囲 */
const SHOWN = PRICES.filter((s) => s >= 60 && s <= 140);

/** 権利を買った人の損益。使わなければ、払った額だけ減る。使えば、そのうえ K 円と株 1 株を取りかえる。両方を計算して、多く残るほうを選ぶ */
const bought = (kind: Kind, k: number, paid: number, s: number) => {
  const skip = -paid;
  const use = kind === '買う' ? -paid - k + s : -paid - s + k;
  return { skip, used: use > skip, left: Math.max(use, skip) };
};
/** 権利を売った人の損益。使うかどうかは、買った人が決める。使われたら、買う権利なら s 円の株を K 円で渡し、売る権利なら s 円の株を K 円で引き取る */
const sold = (kind: Kind, k: number, got: number, s: number) => got + (bought(kind, k, got, s).used ? (kind === '買う' ? k - s : s - k) : 0);
/** 買う約束か、売る約束。株価が何円でも、K 円で取りかえる */
const promised = (kind: Kind, k: number, s: number) => (kind === '買う' ? s - k : k - s);

/** 図の説明を、折れ線の点の並びにする */
const bends = (label: string): number[][] => {
  const flat = /^60 円から 100 円までは (−?\d+) 円で横にまっすぐ。そこから右(上|下)がりで、140 円で (−?\d+) 円$/.exec(label);
  const steep = /^60 円で (−?\d+) 円。そこから右(上|下)がりで、100 円から 140 円までは (−?\d+) 円で横にまっすぐ$/.exec(label);
  const line = /^60 円で (−?\d+) 円、100 円で (−?\d+) 円、140 円で (−?\d+) 円を通る、右(上|下)がりのまっすぐな線$/.exec(label);
  must(!!(flat ?? steep ?? line), `読めない説明: ${label}`);
  const [from, middle, to, way] = flat ? [flat[1], flat[1], flat[3], flat[2]] : steep ? [steep[1], steep[3], steep[3], steep[2]] : [line![1], line![2], line![3], line![4]];
  must(num(to) > num(from) === (way === '上') && (!line || near(num(middle), (num(from) + num(to)) / 2)), `向きがちがう: ${label}`);
  return [[60, num(from)], [100, num(middle)], [140, num(to)]];
};
/** 折れ線の、横が s の所の高さ */
const height = (all: number[][], s: number) => {
  const i = all.findIndex(([x], j) => j > 0 && s <= x);
  const [[a, p], [b, q]] = [all[i - 1], all[i]];
  return p + ((q - p) * (s - a)) / (b - a);
};
/** 図の線が、どの株価でも want と同じ高さで、図の中に入っているか */
const drawn = (fig: Asked['fig'], want: (s: number) => number) => {
  must(fig.x.join() === '60,140' && fig.curves.length === 1, `図の範囲: ${fig.x}`);
  return SHOWN.every((s) => near(fig.curves[0].f(s), want(s)));
};
const inside = (fig: Asked['fig']) => SHOWN.every((s) => fig.curves[0].f(s) >= fig.y[0] && fig.curves[0].f(s) <= fig.y[1]);

export default [
  // 使うときと使わないときの、手に残る額を比べる。使わないときより多く残る分が、権利の値打ち
  ({ ask }) => {
    const [, k, kind, paid, s] = /^1 年後に株を (\d+) 円で(買う|売る)権利を、(\d+) 円で買いました。1 年後の株価が (\d+) 円のとき、権利の値打ち \(使って得られる額\) と、損益 \(値打ち − 払った額\) は何円？$/.exec(ask)!;
    const { left, skip } = bought(kind as Kind, Number(k), Number(paid), Number(s));
    return [left - skip, left];
  },
  // 株価を 1 円ずつ動かして、売った側が損も得もしない所をさがす
  ({ ask }) => {
    const [, k, kind, got, s] = /^1 年後に株を (\d+) 円で(買う|売る)権利を、(\d+) 円で売りました。利息は無いとします。1 年後の株価が (\d+) 円のとき、売った側の損益は何円？ 損も得もしないのは、株価が何円のとき？$/.exec(ask)!;
    const at = (price: number) => sold(kind as Kind, Number(k), Number(got), price);
    const even = PRICES.filter((price) => near(at(price), 0));
    must(even.length === 1, `損も得もしない株価が ${even.length} つ: ${ask}`);
    return [at(Number(s)), even[0]];
  },
  // 行使価格と権利の値段を 1 円ずつ動かして、説明の高さに合う組をさがす。その組の損益が、図の線とも同じになるか見る
  ({ ask, fig }) => {
    const kind = /^図は、1 年後に株を(買う|売る)権利を買った人の、1 年後の株価 \(横\) と損益 \(縦\) です。利息は無いとします。行使価格 \(権利を使うときの値段\) と、権利の値段は何円？$/.exec(ask)![1] as Kind;
    const { label } = fig;
    const [from, to, flat, bend, way, end, top] = /^横が 1 年後の株価、縦が損益の折れ線。(\d+) 円から (\d+) 円までは、(−?\d+) 円の高さで横にまっすぐ。(\d+) 円で折れて、(左|右)へ行くほど上がり、(\d+) 円で (−?\d+) 円$/.exec(label)!.slice(1).map((v) => (/\d/.test(v) ? num(v) : v)) as [number, number, number, number, string, number, number];
    const points = [[from, flat], [to, flat], [bend, flat], [end, top]];
    const pairs = SHOWN.flatMap((k) => Array.from({ length: 45 }, (_, paid) => [k, paid])).filter(([k, paid]) => points.every(([s, v]) => bought(kind, k, paid, s).left === v));
    must(pairs.length === 1, `説明に合う組が ${pairs.length} つ: ${ask} ${label}`);
    const [k, paid] = pairs[0];
    must(k === bend && Math.min(from, end) === 60 && Math.max(to, end) === 140 && (way === '右') === end > bend, `説明の向き: ${ask} ${label}`);
    must(drawn(fig, (s) => bought(kind, k, paid, s).left) && inside(fig), `図の線がちがうか、図からはみ出す: ${ask} ${label}`);
    // 折れる所と、平らな高さが、ます目の線の上にある
    must(near(k / fig.grid[0], Math.round(k / fig.grid[0])) && near(paid / fig.grid[1], Math.round(paid / fig.grid[1])), `目もりの上に無い: ${label}`);
    return [k, paid];
  },
  // 株価を 1 円ずつ動かした損益と、線の高さが、全部同じになる図を選ぶ
  ({ ask, figs }) => {
    const [, k, kind, , price, side] = /^1 年後に株を (\d+) 円で(買う|売る)(約束をし|権利を、(\d+) 円で(買い|売り))ました。1 年後の株価 \(横\) と損益 \(縦\) のグラフは？$/.exec(ask)! as unknown as [string, string, Kind, string, string?, string?];
    const want = (s: number) => (!side ? promised(kind, Number(k), s) : side === '買い' ? bought(kind, Number(k), Number(price), s).left : sold(kind, Number(k), Number(price), s));
    must(figs.length === 4 && figs.every((f) => { const all = bends(f.label); return drawn(f, (s) => height(all, s)) && inside(f); }), `図と説明がちがうか、図からはみ出す: ${figs.map((f) => f.label).join(' / ')}`);
    // 色で答えが分からず、ほかの図とは、どこかで 15 円より大きくちがう
    const right = only(figs.map((f) => drawn(f, want)));
    must(new Set(figs.map((f) => f.curves[0].c)).size === 1 && figs.every((f, i) => i === right || SHOWN.some((s) => Math.abs(f.curves[0].f(s) - want(s)) > 15)), `見分けにくい: ${ask}`);
    return right;
  },
  // 「買う権利を買って、売る権利を売る」と「株を買って、K 円を借りる」は、満期の株価が何円でも同じ額になる。だから、かかるお金も同じになる値段をさがす
  ({ ask }) => {
    const [, now, strike, given, said, other] = /^利息も配当も無く、行使価格と満期が同じなら「買う権利の値段 − 売る権利の値段 = いまの株価 − 行使価格」です。いまの株価が (\d+) 円、行使価格が (\d+) 円、(買う|売る)権利が (\d+) 円なら、(買う|売る)権利は何円？$/.exec(ask)!;
    const [s0, k, price] = [now, strike, said].map(Number);
    must(given !== other && PRICES.every((s) => near(bought('買う', k, 0, s).left + sold('売る', k, 0, s), s - k)), ask);
    const more = (call: number, put: number) => call - put - (s0 - k);
    const found = given === '買う' ? crossing((put) => more(price, put), 0, 0, 400) : crossing((call) => -more(call, price), 0, 0, 400);
    const [call, put] = given === '買う' ? [price, found] : [found, price];
    // すぐに使ったときの額より安い値段は、元手なしで残りが出るので、ありえない
    must(call > Math.max(s0 - k, 0) && put > Math.max(k - s0, 0) && call < s0 && put < k, `ありえない値段: ${ask} 買う権利 ${call} 円、売る権利 ${put} 円`);
    return found;
  },
] satisfies Solve[];
