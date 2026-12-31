import type { Solve } from '../check';
import { calc, must, near, only } from './lib/calc';

const upTo = (n: number) => Array.from({ length: n }, (_, k) => k + 1);
/** 「1 + 4 = 5」の 3 つの数。たし算が合っているかも見る */
const terms = (s: string) => {
  const [a, b, c] = /^(\d+) \+ (\d+) = (\d+)$/.exec(s)!.slice(1).map(Number);
  must(a >= 1 && b >= 1 && a + b === c, `たし算が合わない: ${s}`);
  return [a, b, c];
};
/** 塗ってある数だけで、a + b = c の 3 つが全部同じ色になる式があるか。a と b は、同じ数でもよい */
const breaks = (paint: Map<number, string>) => [...paint.keys()].some((a) => [...paint.keys()].some((b) => paint.get(a) === paint.get(b) && paint.get(a + b) === paint.get(a)));
const MANY: Record<string, number> = { 万: 10 ** 4, 億: 10 ** 8 };

export default [
  // 塗り方を、1 つ残らず書き出して数える
  ({ ask }) => {
    const [, to, names] = /^1 から (\d+) までの数を、1 つずつ(青か赤|青か赤か緑)に塗ります。塗り方を、コンピューターで全部調べると、何通り？ 色を入れかえた塗り方も、別に数えます。$/.exec(ask)!;
    let all = [''];
    for (let v = 1; v <= Number(to); v++) all = all.flatMap((s) => names.split('か').map((c) => s + c));
    return new Set(all).size;
  },
  // 色は図の説明から読み、図に渡した値とも照らす。どの式も、本当のたし算で、塗った数だけでできていることも見る
  ({ raw, opts, fig }) => {
    const last = Number(/^1 から (\d+) までの数を、青と赤に塗りました。\$a \+ b = c\$ \(\$a\$ と \$b\$ は、同じ数でもよい\) の 3 つの数が、全部同じ色になっている式は？$/.exec(raw)![1]);
    const { label } = fig;
    const paint = new Map([...label.matchAll(/(\d+) が(青|赤)/g)].map((m) => [Number(m[1]), m[2]]));
    must(fig.name === 'Painted' && label === `塗った色は、${upTo(last).map((v) => `${v} が${paint.get(v)}`).join('、')}`, label);
    must(fig.paint.length === last && upTo(last).every((v) => ['青', '赤'][fig.paint[v - 1]] === paint.get(v)), `図の色と、説明の色がちがう: ${label} ${fig.paint}`);
    must(new Set(opts).size === 4 && opts.every((o) => terms(o)[2] <= last), opts.join(' / '));
    return only(opts.map((o) => new Set(terms(o).map((v) => paint.get(v))).size === 1));
  },
  // 決まる数を、わざともう一方の色にしてみる。それで本当に破れる式が、理由になる式
  ({ raw, opts }) => {
    const [, one, two, was, goal, now] = /^\$a \+ b = c\$ \(\$a\$ と \$b\$ は、同じ数でもよい\) の 3 つの数を、全部同じ色にはしない決まりで、青と赤に塗ります。「(\d+)(?: と (\d+))? は(青|赤)。だから (\d+) は(青|赤)」の、理由になる式は？$/.exec(raw)!;
    const paint = new Map([one, two].filter(Boolean).map((v) => [Number(v), was]));
    must(was !== now && !paint.has(Number(goal)) && paint.size === (two ? 2 : 1), raw);
    must(!breaks(paint) && !breaks(new Map([...paint, [Number(goal), now]])), `始めから、決まりが破れている: ${raw}`);
    paint.set(Number(goal), was);
    must(new Set(opts).size === 4, opts.join(' / '));
    return only(opts.map((o) => terms(o).every((v) => paint.get(v) === was)));
  },
  // どの行の式も、別々に解く。すぐ前の行と答えが変わる行が、正しく出ていない行
  ({ ask, fig }) => {
    must(ask === '方程式を、5 行で解きました。すぐ前の行から正しく出ていない行が、1 つだけあります。何行目？' && fig.name === 'Work' && fig.lines.length === 5, ask);
    const roots = fig.lines.map((line: string) => {
      const [left, right] = /^\$([^=$]+) = ([^=$]+)\$$/.exec(line)!.slice(1);
      const gap = (x: number) => calc(left, { x }) - calc(right, { x });
      const slope = gap(1) - gap(0);
      must(slope !== 0 && near(gap(5), gap(0) + 5 * slope), `1 次方程式ではない: ${line}`);
      return -gap(0) / slope;
    });
    must(/^\$x = \d+\$$/.test(fig.lines[4]) && near(roots[4], Number(fig.lines[4].slice(5, -1))), `終わりの行: ${fig.lines[4]}`);
    return only(roots.map((v: number, k: number) => k > 0 && !near(v, roots[k - 1]))) + 1;
  },
  ({ ask, opts }) => {
    must(opts.join() === 'いつか止まる,いつまでも止まらない,これだけでは分からない', opts.join());
    const told = /^偶数なら 2 で割り、奇数なら (\d+) を足す、とくり返すプログラムです。1 になったら止まります。(\d+) から始めると？$/.exec(ask);
    if (told) {
      // 1 回ずつ進める。前に出た数に戻ったら、そこから先は同じ並びのくり返しなので、1 にはならない
      const [plus, start] = told.slice(1).map(Number);
      must(start > 1, ask);
      const seen = new Set<number>();
      let v = start;
      while (v !== 1 && !seen.has(v)) { seen.add(v); v = v % 2 ? v + plus : v / 2; }
      return v === 1 ? 'いつか止まる' : 'いつまでも止まらない';
    }
    // その回数では止まらないプログラムを 2 つ考える。次の回で止まるものと、ずっと止まらないもの。どちらもありえるなら、分からない
    const [, times, unit] = /^中身の分からないプログラムがあります。(\d+) (万|億)?回進めても、まだ止まりません。このことから言えるのは？$/.exec(ask)!;
    const n = Number(times) * (MANY[unit] ?? 1);
    const ends = [n + 1, Infinity].filter((stop) => stop > n).map(Number.isFinite);
    return ends.includes(true) && ends.includes(false) ? 'これだけでは分からない' : ends[0] ? 'いつか止まる' : 'いつまでも止まらない';
  },
] satisfies Solve[];
