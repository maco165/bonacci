import { numbers, type Solve } from '../check';
import { must, near, theOne } from '../j1-calc';

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const prime = (v: number) => v > 1 && upTo(v).filter((d) => v % d === 0).length === 2;
/** 大小 2 つのさいころの、36 通りの出方 */
const DICE = upTo(6).flatMap((x) => upTo(6).map((y): [number, number] => [x, y]));
/** 硬貨を n 枚投げたときの、表の枚数。2 の n 乗通りを全部並べる */
const heads = (n: number) => Array.from({ length: 2 ** n }, (_, i) => [...i.toString(2)].filter((c) => c === '1').length);
const share = <T>(all: T[], ok: (v: T) => boolean) => all.filter(ok).length / all.length;

export default [
  ({ ask, nums: [, n, , cards] }) => {
    must(cards === n, 'カードの枚数が、いちばん大きい数と同じか');
    const [, what] = /1 枚引くとき、(.+)が出る確率は？/.exec(ask)!;
    const [k] = numbers(what);
    const ok = what.endsWith('の倍数') ? (v: number) => v % k === 0 : what.endsWith('の約数') ? (v: number) => k % v === 0 : what.endsWith('以下の数') ? (v: number) => v <= k
      : what === '偶数' ? (v: number) => v % 2 === 0 : what === '奇数' ? (v: number) => v % 2 === 1 : what === '素数' ? prime : undefined;
    must(ok, `条件が読めるか: ${what}`);
    return share(upTo(n), ok);
  },
  // それぞれの結果の起こりやすさを出し、全部同じになるもの。画びょうと天気は、同じといえる理由が無い
  ({ opts }) => theOne(opts, (o) => {
    const v = numbers(o);
    const even = (ways: number[]) => ways.every((w) => w === ways[0]);
    if (/^赤玉/.test(o)) return even([v[0], v[1]]);
    if (/枚の硬貨を投げたときの、表/.test(o)) return even(v.slice(1).map((k) => heads(v[0]).filter((h) => h === k).length));
    if (/目の和の 2 から 12/.test(o)) return even(upTo(11).map((i) => DICE.filter(([x, y]) => x + y === i + 1).length));
    if (/^(画びょう|明日の天気)/.test(o)) return false;
    must(/^(ゆがみの無い(硬貨|さいころ)|よく切った \d+ 枚のカードから引く、1 枚|同じ大きさの \d+ 個の玉から見ないで取る、1 個)/.test(o), `読めない選択肢: ${o}`);
    return true;
  }),
  ({ ask, nums, fig }) => {
    const said = numbers(fig.label).at(-1)!;
    if (/硬貨を \d+ 回投げます/.test(ask)) {
      const all = heads(nums[0]);
      must(said === all.length, '樹形図の通り数か');
      return share(all, /同じ面が出る/.test(ask) ? (h) => h === 0 || h === nums[0] : (h) => h === nums[1]);
    }
    if (ask.includes('くじで当番')) {
      const people = [...'ABCD'];
      must(nums[0] === 4 && nums[1] === 2, '4 人から 2 人か');
      const pairs = people.flatMap((a, i) => people.slice(i + 1).map((b) => a + b));
      must(said === pairs.length, '樹形図の通り数か');
      const who = [.../。(.+)が選ばれる確率/.exec(ask)![1].matchAll(/[A-D]/g)].map((m) => m[0]);
      return share(pairs, (p) => who.every((w) => p.includes(w)));
    }
    // 引いたカードは戻さないので、十の位と一の位はちがうカード
    const cards = nums.slice(0, 3);
    const all = cards.flatMap((a) => cards.filter((b) => b !== a).map((b) => a * 10 + b));
    must(said === all.length && !cards.includes(0), '樹形図の通り数か');
    const over = /(\d+) より大きくなる確率/.exec(ask);
    if (over) return share(all, (v) => v > Number(over[1]));
    must(/(偶数|奇数)になる確率/.test(ask), '条件が読めるか');
    return share(all, (v) => v % 2 === (ask.includes('奇数') ? 1 : 0));
  },
  ({ ask, nums }) => {
    const k = nums[1];
    const ok = /目の和が/.test(ask) ? ([x, y]: [number, number]) => x + y === k : /目の積が/.test(ask) ? ([x, y]: [number, number]) => x * y === k : /目の差が/.test(ask) ? ([x, y]: [number, number]) => Math.abs(x - y) === k
      : /小の目が大の目の \d 倍/.test(ask) ? ([x, y]: [number, number]) => y === k * x : /同じ目に/.test(ask) ? ([x, y]: [number, number]) => x === y : undefined;
    must(ok, '条件が読めるか');
    const hits = DICE.filter(ok);
    must(hits.length === nums.at(-1), '出方の数が、問いと同じか');
    return hits;
  },
  ({ ask, nums }) => {
    if (/少なくとも 1 枚は表/.test(ask)) return share(heads(nums[0]), (h) => h >= 1);
    must(/目の和が \d+ にならない/.test(ask), '条件が読めるか');
    const p = share(DICE, ([x, y]) => x + y !== nums[1]);
    must(!near(p, 1), '起こることがあるか');
    return p;
  },
] satisfies Solve[];
