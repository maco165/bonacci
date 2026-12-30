import { frac, pick, plot, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Tree, type Branch } from '../lib/shapes';

/** 約分の前と後を、等号でつなぐ。${4|36} = {1|9}$ */
const share = (a: number, b: number) => { const [p, q] = reduce(a, b); return p === a ? fr(a, b) : `${fr(a, b)} = ${fr(p, q)}`; };
const prime = (v: number) => v > 1 && [2, 3, 5, 7, 11, 13, 17, 19].every((p) => v === p || v % p);
const FACES = [1, 2, 3, 4, 5, 6];
/** 大小 2 つのさいころの、36 通りの目 */
const PAIRS = FACES.flatMap((x) => FACES.map((y): [number, number] => [x, y]));

/** 樹形図の、枝の先まで並べた結果 */
const ways = (items: Branch[]): string[][] => items.flatMap(([name, next]) => (next?.length ? ways(next).map((w) => [name, ...w]) : [[name]]));
const COINS: Branch[] = ['表', '裏'].map((a) => [a, ['表', '裏'].map((b) => [b, [['表'], ['裏']]])]);
const heads = (w: string[]) => w.filter((s) => s === '表').length;

export default [
  // 1 回の引き方で、場合の数の割合を出す
  (r) => {
    const all = r.pick([8, 9, 10, 12, 14, 15, 16, 18, 20]);
    const k = r.int(3, all - 3);
    const [name, ok] = r.pick<[string, (v: number) => boolean]>([['3 の倍数', (v) => v % 3 === 0], ['4 の倍数', (v) => v % 4 === 0], ['偶数', (v) => v % 2 === 0], ['素数', prime], [`${all} の約数`, (v) => all % v === 0], [`${k} 以下の数`, (v) => v <= k]]);
    const hit = Array.from({ length: all }, (_, i) => i + 1).filter(ok);
    return frac(`1 から ${all} までの数を 1 つずつ書いた、${all} 枚のカードがあります。よく切って 1 枚引くとき、${name}が出る確率は？`, reduce(hit.length, all), `引き方は ${all} 通りで、どれも起こりやすさは同じです。${name}は ${hit.length > 6 ? `${hit.slice(0, 3).join('、')} など` : `${hit.join('、')} `}の ${hit.length} 通りなので、$${share(hit.length, all)}$`);
  },
  // 同様に確からしい、の意味
  (r) => {
    const right = r.pick(['ゆがみの無いさいころの、1 から 6 の目', 'よく切った 5 枚のカードから引く、1 枚', '同じ大きさの 4 個の玉から見ないで取る、1 個', 'ゆがみの無い硬貨の、表と裏']);
    const wrong = r.shuffle([
      ['画びょうを投げたときの、上向きと横向き', '画びょうは、向きによって形がちがいます。'],
      ['2 枚の硬貨を投げたときの、表 0 枚・1 枚・2 枚', '硬貨 2 枚で表が 1 枚になる出方は、2 通りあります。'],
      ['2 つのさいころの、目の和の 2 から 12', 'さいころの和が 7 になる出方は 6 通り、2 になる出方は 1 通りです。'],
      ['赤玉 3 個と白玉 1 個から取る、赤と白', '赤玉のほうが多いので、赤のほうが出やすくなります。'],
      ['明日の天気の、晴れ・くもり・雨', '天気の 3 つは、日によって起こりやすさがちがいます。'],
    ]).slice(0, 3);
    return pick('どの結果も同様に確からしい (起こりやすさが同じ) といえるのは？', [right, ...wrong.map((w) => w[0])], `どれか 1 つだけが出やすくなる理由がありません。ほかの 3 つはちがいます。${wrong[0][1]}`);
  },
  // 樹形図で、全部の場合を数える
  (r) => {
    const digits = r.some(3, 1, 9).sort((a, b) => a - b);
    const people = ['A', 'B', 'C', 'D'];
    const who = r.pick(people);
    const cards: Branch[] = digits.map((a) => [`${a}`, digits.filter((b) => b !== a).map((b) => [`${b}`])]);
    const duty: Branch[] = people.slice(0, 3).map((a, i) => [a, people.slice(i + 1).map((b) => [b])]);
    const value = (w: string[]) => +w.join('');
    const [items, what, label, goals] = r.pick<[Branch[], string, string, [string, (w: string[]) => boolean][]]>([
      [COINS, 'ゆがみの無い硬貨を 3 回投げます。', '硬貨を 3 回投げるときの樹形図。どの回も表と裏に分かれ、全部で 8 通り', [['表がちょうど 1 回出る', (w) => heads(w) === 1], ['表がちょうど 2 回出る', (w) => heads(w) === 2], ['3 回とも同じ面が出る', (w) => heads(w) % 3 === 0]]],
      [cards, `${digits.join('、')} の 3 枚のカードをよく切り、1 枚ずつ 2 回、戻さずに引きます。引いた順に並べて 2 けたの整数を作ると、`, `十の位が ${digits.join('、')} のどれかで、一の位が残りの 2 枚に分かれる樹形図。全部で 6 通り`, [['偶数になる', (w) => value(w) % 2 === 0], ['奇数になる', (w) => value(w) % 2 === 1], [`${digits[1] * 10} より大きくなる`, (w) => value(w) > digits[1] * 10]]],
      [duty, 'A、B、C、D の 4 人から、くじで当番を 2 人選びます。', '4 人から 2 人を選ぶ樹形図。A と B、A と C、A と D、B と C、B と D、C と D の 6 通り', [[`${who} が選ばれる`, (w) => w.includes(who)], ['A と B の両方が選ばれる', (w) => w.join('') === 'AB']]],
    ]);
    const all = ways(items);
    const some = goals.map(([name, ok]): [string, string[][]] => [name, all.filter(ok)]).filter(([, w]) => w.length && w.length < all.length);
    const [name, hit] = r.pick(some);
    const list = hit.map((w) => w.join(items === duty ? ' と ' : '')).join('、');
    return frac(`${what}${name}確率は？`, reduce(hit.length, all.length), `樹形図から、全部で ${all.length} 通りで、どれも同様に確からしい出方です。${name}のは${items === COINS ? list : ` ${list} `}の ${hit.length} 通りなので、$${share(hit.length, all.length)}$`, { fig: <Tree items={items} label={label} /> });
  },
  // さいころ 2 つの出方を、点で表す
  (r) => {
    const s = r.int(4, 10);
    const [name, eq, on, show] = r.pick<[string, string, (x: number, y: number) => boolean, ((x: number) => number)[]]>([
      [`目の和が ${s} になる`, `$x + y = ${s}$`, (x, y) => x + y === s, [(x) => s - x]],
      [`目の和が ${s} になる`, `$x + y = ${s}$`, (x, y) => x + y === s, [(x) => s - x]],
      ['同じ目になる', '$y = x$', (x, y) => x === y, [(x) => x]],
      ['小の目が大の目の 2 倍になる', '$y = 2x$', (x, y) => y === 2 * x, [(x) => 2 * x]],
      ['目の差が 3 になる', '差が 3', (x, y) => Math.abs(x - y) === 3, [(x) => x + 3, (x) => x - 3]],
      ['目の積が 12 になる', '$xy = 12$', (x, y) => x * y === 12, [(x) => 12 / x]],
    ]);
    const hit = PAIRS.filter(([x, y]) => on(x, y));
    return plot(`大小 2 つのさいころの、大の目を $x$、小の目を $y$ とします。${name}出方を、点で ${hit.length} つ全部打ってください。`, {
      x: [0, 7], y: [0, 7], need: hit.length, on: (x, y) => Math.min(x, y) >= 1 && Math.max(x, y) <= 6 && on(x, y), show: show.map((f) => ({ f, from: 0.5, to: 6.5 })),
    }, `${eq} に合うのは ${hit.slice(0, hit.length > 3 ? 2 : 3).map(([x, y]) => `$(${x}, ${y})$`).join('、')} ${hit.length > 3 ? 'など' : ''}の ${hit.length} 通りです。全部の 36 通りは同様に確からしいので、確率は $${share(hit.length, 36)}$ です。`);
  },
  // 起こらない確率を、1 から引く
  (r) => {
    if (r.pick([true, false, false])) {
      const k = r.pick([2, 3, 4]);
      return frac(`ゆがみの無い ${k} 枚の硬貨を、同時に投げます。少なくとも 1 枚は表になる確率は？`, [2 ** k - 1, 2 ** k], `「少なくとも 1 枚は表」にならないのは、全部が裏のときだけです。その確率は $${fr(1, 2 ** k)}$ なので、$1 − ${fr(1, 2 ** k)} = ${fr(2 ** k - 1, 2 ** k)}$`);
    }
    const s = r.int(3, 11);
    const k = PAIRS.filter(([x, y]) => x + y === s).length;
    return frac(`ゆがみの無い、大小 2 つのさいころを投げます。目の和が ${s} にならない確率は？`, reduce(36 - k, 36), `和が ${s} になる出方は ${k} 通りで、その確率は $${share(k, 36)}$。「ならない」確率は、1 から引いて $1 − ${fr(...reduce(k, 36))} = ${fr(...reduce(36 - k, 36))}$`);
  },
] satisfies Drill;
