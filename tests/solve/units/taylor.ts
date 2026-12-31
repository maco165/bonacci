// テイラー展開。「n! で割る」という公式は使わない。係数は、式を数値で微分して条件に合わせ、近い値は、本当の値 (Math.sin など) と比べる
import type { Shown } from '../asked';
import type { Solve } from '../check';
import { calc, slope as exact } from './lib/calc';
import { crossings, fnOf, maths, must, near, only, real, slope } from './lib/m3c';

type F = (x: number) => number;
/** 4 次までの整式を k 回微分した式の、0 での値 */
const at0 = (f: F, k: number): number => (k ? at0(exact(f), k - 1) : f(0));
/** 整式 src の係数 names を、条件 [何回微分, 0 での値] に合わせる。係数を 1 つだけ 1 にした式を微分して、どの条件にどれだけ効くかを測る */
const matched = (src: string, names: string[], want: number[][]) => {
  const poly = (v: Record<string, number>) => (x: number) => calc(src, { a: 0, b: 0, c: 0, d: 0, ...v, x });
  const got = names.map((name) => {
    const hits = want.map(([k, v]) => [at0(poly({ [name]: 1 }), k), v]).filter(([r]) => Math.abs(r) > 1e-9);
    must(hits.length === 1, `${src} の ${name} が、1 つに決まらない`);
    return hits[0][1] / hits[0][0];
  });
  // できた式を微分して、条件に戻るか。問われていない係数は、何でもよいはず
  for (const free of [0, 7]) {
    const f = poly({ a: free, b: -free, ...Object.fromEntries(names.map((name, i) => [name, got[i]])) });
    must(want.every(([k, v]) => near(at0(f, k), v)), `${src} に ${got} を入れても、条件に合わない`);
  }
  return got;
};
const round = (v: number, digits: number) => Math.round(v * 10 ** digits) / 10 ** digits;
/** 0 に近づくとき、2 つのグラフのずれが、x の何乗に比例して小さくなるか */
const touch = (f: F, g: F, x: number) => Math.log2(Math.abs(f(x) - g(x)) / Math.abs(f(x / 2) - g(x / 2)));
const num = (s: string) => Number(s.replace('−', '-'));
/** 点線 (本当の値) と実線の 2 本だけの図か。どちらも、目もり at の所を通り越すまでかいてあるか */
const pair = (g: Shown, f: F, at: number) => {
  const [dot, line, ...more] = g.curves as { f: F; dash?: boolean; from?: number; to?: number }[];
  must(!more.length && !!dot.dash && !line.dash && [dot, line].every((c) => (c.from ?? g.x[0]) < -at && (c.to ?? g.x[1]) > at) && [-3, -1.1, 0, 0.7, 2.4].every((x) => near(dot.f(x), f(x))), `点線が、本当の曲線とちがう: ${g.label}`);
  return line.f;
};
/** 項を 1 つずつ足した値。30 項まで。前の項に何を掛けると次の項になるか */
const NEXT: Record<string, [first: (x: number) => number, ratio: (x: number, k: number) => number]> = {
  sin: [(x) => x, (x, k) => (-x * x) / (2 * k * (2 * k + 1))],
  cos: [() => 1, (x, k) => (-x * x) / ((2 * k - 1) * 2 * k)],
  e: [() => 1, (x, k) => x / k],
};
const added = (kind: string, x: number) => {
  let [term, sum] = [NEXT[kind][0](x), 0];
  return Array.from({ length: 30 }, (_, k) => { if (k) term *= NEXT[kind][1](x, k); sum += term; return sum; });
};
/** ここから先はずっと、本当の値とのずれが gap より小さい、という最初の番号 (1 から) */
const since = (sums: number[], goal: number, gap: number) => { const far = sums.map((v) => Math.abs(v - goal) >= gap); return far.lastIndexOf(true) + 2; };

export default [
  ({ raw }) => {
    const three = /^\$f\(0\) = (−?\d+)\$、\$f′\(0\) = (−?\d+)\$、\$f″\(0\) = (−?\d+)\$ です。\$(a \+ bx \+ cx\^2)\$ も、0 で同じ 3 つの値になるようにします。\$a\$、\$b\$、\$c\$ は？$/.exec(raw);
    if (three) return matched(three[4], ['a', 'b', 'c'], three.slice(1, 4).map((v, k) => [k, num(v)]));
    const [, k, v, m, w, src] = /^\$f\(x\)\$ を (\d) 回微分すると 0 での値は (−?\d+)、(\d) 回微分すると (−?\d+) です。\$(a \+ bx \+ cx\^2 \+ dx\^3)\$ も同じ値になるようにします。\$c\$ と \$d\$ は？$/.exec(raw)!;
    return matched(src, ['c', 'd'], [[Number(k), num(v)], [Number(m), num(w)]]);
  },
  // 問いにある 0 での 3 つの値が、本当の関数のものかを数値で微分して確かめ、それに合う 2 次式の値を出す
  ({ raw }) => {
    const [, digits] = /^\$.+?\$ の 0 での値は \$.+?\$、微分した値は \$.+?\$、もう 1 回微分した値は \$.+?\$ です。テイラー展開を \$x\^2\$ の項まで使うと、\$.+?\$ は約いくつ？ 小数第 (\d) 位まで答えます。$/.exec(raw)!;
    const [src, v0, v1, v2, , goal] = maths(raw);
    const f = fnOf(src);
    const want = [v0, v1, v2].map((v, k) => [k, real(v)]);
    const truth = [f(0), slope(f, 0), slope((x) => slope(f, x, 1e-2), 0, 1e-2)];
    must(want.every(([k, v]) => near(v, truth[k], 1e-5)), `0 での値がちがう: ${raw} ${truth}`);
    const [a, b, c] = matched('a + bx + cx^2', ['a', 'b', 'c'], want);
    // √1.4 なら、√(1 + x) がその値になる x をさがす。cos は 2 つあるが、どちらでも同じ値になる
    const values = crossings((x) => f(x) - real(goal), -0.9, 0.9, 397).map((x) => a + b * x + c * x * x);
    must(values.length > 0 && values.every((v) => near(v, values[0], 1e-6)), `x が決まらない: ${raw}`);
    const near2 = round(values[0], Number(digits));
    must(near(values[0], near2) && round(real(goal), Number(digits)) === near2, `その位までで、ちょうどの値にならないか、本当の値の四捨五入とちがう: ${raw} ${values[0]} ${real(goal)}`);
    return near2;
  },
  // 図に渡した関数の値で見分ける。読み上げの高さが、その関数のものかも見る
  ({ raw, figs }) => {
    const [, src, shape, again] = /^\$(.+?)\$ を、\$(y = .+?)\$ でまねます。このグラフは？ 点線は \$(.+?)\$ です。$/.exec(raw)!;
    const [f, p] = [fnOf(src), fnOf(shape)];
    const top = Math.max(...[...shape.matchAll(/x(?:\^(\d))?/g)].map((m) => Number(m[1] ?? 1)));
    must(src === again && touch(f, p, 0.8) > top + 0.5, `${shape} は、${src} を ${top} 次までまねていない`);
    must(new Set(figs.map((g) => g.label)).size === figs.length, '同じ図が 2 つある');
    return only(figs.map((g) => {
      const [, name, how, ...ends] = /^点線は (.+?)。実線は、(.+?)、高さは x = (−\d) で(約)? (−?[\d.]+)、x = (\d) で(約)? (−?[\d.]+)$/.exec(g.label)!;
      const line = pair(g, f, num(ends[3]));
      const said = [ends.slice(0, 3), ends.slice(3)].map(([x, about, v]) => [num(x), about ? 5e-5 : 1e-9, num(v)]);
      must(name === src && ends[0] === `−${ends[3]}` && g.xt.length === 1 && g.xt[0][0] === num(ends[3]) && said.every(([x, gap, v]) => Math.abs(line(x) - v) <= gap && x > g.x[0] && x < g.x[1] && v > g.y[0] && v < g.y[1]), `読み上げの高さが、曲線とちがう: ${g.label}`);
      // 「重なる」と言えるのは、傾きも同じとき (0 の近くで、ずれが x より速く小さくなる)
      must(near(line(0), f(0)) && how === (touch(f, line, 0.1) > 1.5 ? '0 の近くで点線に重なり' : 'x = 0 で点線と交わり'), `0 の近くの読み上げが、曲線とちがう: ${g.label}`);
      return [-3, -2.2, -1, 0.5, 1.7, 2.3].every((x) => near(line(x), p(x)));
    }));
  },
  // 30 項まで足して、本当の値とのずれが 0.1 より小さいままになる所をさがす。図の丸めた値で数えても同じか
  ({ ask, raw, fig }) => {
    const [, series, at, goal, gap] = /^図の点は、\$(.+?) [+−] …\$ の \$x\$ に ([\d.]+) を入れて、項を 1 つずつ足した値です。点線は \$(.+?)\$ です。ずれが ([\d.]+) より小さくなるのは、項がいくつから？$/.exec(raw)!;
    const [x, truth] = [Number(at), real(goal)];
    const sums = added(/^(sin|cos|e)/.exec(goal)![1], x);
    const cuts = [...series.matchAll(/ [+−] /g)].map((m) => m.index);
    must([...cuts, series.length].every((end, k) => near(fnOf(series.slice(0, end))(x), sums[k])) && cuts.length === 2 && near(sums[29], truth), `足した値が、問いの式か本当の値とちがう: ${raw}`);
    const [, list, name, high] = /^横は項の数、たては足した値。項 1 つから順に (.+?)。点線は (.+?) の高さ、約 ([\d.]+)$/.exec(fig.label)!;
    const shown = list.split('、').map(Number);
    const points = fig.points as { at: number[]; name: string }[];
    must(ask.includes(`点線は ${name} です`) && shown.length === points.length && points.every((p, k) => p.at[0] === k + 1 && p.at[1] === shown[k] && Number(p.name) === shown[k] && Math.abs(shown[k] - sums[k]) <= 5e-4 + 1e-9) && Math.abs(Number(high) - truth) <= 5e-4 + 1e-9, `図の点が、足した値とちがう: ${fig.label}`);
    must(fig.segs.length === 1 && fig.segs[0].dash && [fig.segs[0].a, fig.segs[0].b].every(([, y]) => y === Number(high)) && fig.yt.every(([y, s]: [number, string]) => y === Number(high) && Number(s) === y), `点線の高さがちがう: ${fig.label}`);
    const count = since(sums, truth, Number(gap));
    must(count <= shown.length && since(shown, Number(high), Number(gap)) === count, `図の値で数えると、答えが変わる: ${raw}`);
    return count;
  },
  // 円周率を 3.14 にしても、くわしい値にしても、本当の sin でも、同じ位で同じ数になるか
  ({ raw }) => {
    const [, sin, deg, pi, digits] = /^\$x\$ が 0 に近いとき、\$sin x ≒ x\$ です。これを使うと、\$(sin (\d+)°)\$ は約いくつ？ \$π ≒ ([\d.]+)\$ とし、小数第 (\d) 位まで答えます。$/.exec(raw)!;
    const answers = [(Number(deg) * Number(pi)) / 180, (Number(deg) * Math.PI) / 180, real(sin)].map((v) => round(v, Number(digits)));
    must(new Set(answers).size === 1, `円周率の近い値で、答えが変わる: ${raw} ${answers}`);
    return answers[0];
  },
] satisfies Solve[];
