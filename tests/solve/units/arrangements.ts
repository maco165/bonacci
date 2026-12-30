import type { Solve } from '../check';
import type { Branch } from '../../../src/lib/shapes';

/** items から k 個を順に並べる、全部の並べ方 */
const line = <T,>(items: T[], k: number): T[][] => (k ? items.flatMap((x, i) => line(items.filter((_, j) => j !== i), k - 1).map((rest) => [x, ...rest])) : [[]]);
/** items から k 個を選ぶ、全部の選び方 */
const choose = <T,>(items: T[], k: number): T[][] => (k ? items.flatMap((x, i) => choose(items.slice(i + 1), k - 1).map((rest) => [x, ...rest])) : [[]]);
/** 枝分かれの図の、端までの道 */
const paths = (b: Branch): string[][] => (b[1]?.length ? b[1].flatMap(paths).map((p) => [b[0], ...p]) : [[b[0]]]);
const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);

export default [
  // 全部並べて数える。図は、1 番目が A の分だけのはず
  ({ ask, fig }) => {
    const [, who, rest] = /^(.+?) の \d [人色](.+)図は/.exec(ask)!;
    const people = who.split('、');
    const places = rest.match(/副?班長|書記|\d 番目|左|真ん中|右/g)!;
    const all = line(people, places.length);
    const own = all.filter((p) => p[0] === 'A').map(String);
    const drawn = (fig.items as Branch[]).flatMap(paths).map(String);
    return drawn.length === own.length && own.every((p) => drawn.includes(p)) ? all.length : NaN;
  },
  // 2 けたの数を全部作り、条件に合うものを数える (0 から始まるものは、2 けたではない)
  ({ ask, nums }) => {
    const cards = nums.slice(0, Number(/の (\d) 枚のカード/.exec(ask)![1]));
    const made = new Set(line(cards, 2).filter(([a]) => a !== 0).map(([a, b]) => a * 10 + b));
    return [...made].filter((v) => (ask.includes('偶数') ? v % 2 === 0 : ask.includes('奇数') ? v % 2 === 1 : true)).length;
  },
  ({ nums: [n] }) => choose(upTo(n), 2).length,
  ({ ask, nums }) => {
    if (!ask.startsWith('コイン')) return [...ask.matchAll(/が (\d+) 種類/g)].reduce((all, [, n]) => upTo(+n).flatMap(() => all), [0]).length;
    const throws = upTo(nums[0]).reduce<string[]>((all) => all.flatMap((s) => [`${s}表`, `${s}裏`]), ['']);
    const want = /表がちょうど (\d) 回/.exec(ask);
    return want ? throws.filter((s) => s.split('表').length - 1 === +want[1]).length : throws.length;
  },
  ({ nums: [n, k] }) => choose(upTo(n), k).length,
] satisfies Solve[];
