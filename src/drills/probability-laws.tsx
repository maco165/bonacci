import { Pie } from '../lib/charts';
import { frac, num, rat, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Tab } from '../lib/shapes';

const comb = (n: number, k: number): number => (k ? (comb(n, k - 1) * (n - k + 1)) / k : 1);
/** 約分の前と後がちがうときだけ、= でつなぐ */
const both = (a: number, b: number) => (reduce(a, b)[1] === b ? rat(a, b) : `${fr(a, b)} = ${rat(a, b)}`);

export default [
  // 余事象と、加法定理
  (r) => {
    const kind = r.int(1, 3);
    if (kind === 1) {
      const [ask, miss, p, q, n] = r.pick([
        ['さいころを 2 回投げます。少なくとも 1 回、6 の目が出る', '6 の目が 1 回も出ない', 5, 6, 2],
        ['さいころを 2 回投げます。少なくとも 1 回、3 の倍数の目が出る', '3 の倍数の目が 1 回も出ない', 2, 3, 2],
        ['さいころを 3 回投げます。少なくとも 1 回、3 の倍数の目が出る', '3 の倍数の目が 1 回も出ない', 2, 3, 3],
        ['コインを 3 回投げます。少なくとも 1 回、表が出る', '3 回とも裏になる', 1, 2, 3],
        ['コインを 4 回投げます。少なくとも 1 回、表が出る', '4 回とも裏になる', 1, 2, 4],
      ] as [string, string, number, number, number][]);
      const [a, b] = [p ** n, q ** n];
      return frac(`${ask}確率は？`, reduce(b - a, b), `反対の「${miss}」こと (余事象) の確率は $(${fr(p, q)})^${n} = ${fr(a, b)}$ です。1 から引いて、$1 − ${fr(a, b)} = ${fr(b - a, b)}$ です。`);
    }
    if (kind === 2) {
      const [all, hit] = r.pick([[10, 3], [10, 4], [9, 3], [8, 3], [10, 2], [8, 2]]);
      const [a, b] = [(all - hit) * (all - hit - 1), all * (all - 1)];
      return frac(`${all} 本のうち ${hit} 本が当たりのくじを、同時に 2 本引きます。少なくとも 1 本が当たる確率は？`, reduce(b - a, b), `2 本ともはずれる確率は $${fr(all - hit, all)} × ${fr(all - hit - 1, all - 1)} = ${rat(a, b)}$ です。1 から引いて、$1 − ${rat(a, b)} = ${rat(b - a, b)}$ です。`);
    }
    const [all, a, b] = r.pick([[20, 3, 5], [30, 3, 5], [24, 4, 6], [40, 4, 5], [12, 2, 3], [20, 2, 5], [30, 4, 6], [50, 6, 8]]);
    const [x, y] = [Math.floor(all / a), Math.floor(all / b)];
    let two = 0;
    for (let i = 1; i <= all; i++) if (i % a === 0 && i % b === 0) two++;
    return frac(`1 から ${all} までの数字のカードから、1 枚引きます。${a} の倍数か ${b} の倍数が出る確率は？`, reduce(x + y - two, all), `${a} の倍数は ${x} 枚、${b} の倍数は ${y} 枚で、${two} 枚は両方に入ります。重なりを引いて $${x} + ${y} − ${two} = ${x + y - two}$ 枚なので、$${both(x + y - two, all)}$ です。`);
  },
  // 独立な試行と、反復試行
  (r) => {
    if (r.pick([true, false])) {
      const [p, q] = r.pick([[[2, 3], [3, 4]], [[1, 2], [2, 3]], [[3, 4], [1, 2]], [[2, 5], [1, 2]], [[3, 5], [2, 3]], [[1, 3], [3, 4]]]);
      const [u, v] = [q[1] - q[0], p[1] - p[0]];
      const low = p[1] * q[1];
      const [one, two] = [p[0] * u, v * q[0]];
      return frac(`的に当てる確率は、A さんが $${rat(p[0], p[1])}$、B さんが $${rat(q[0], q[1])}$ です。1 回ずつ投げて、1 人だけが当てる確率は？`, reduce(one + two, low), `2 人の結果はたがいに影響しない (独立といいます) ので、確率を掛けます。A だけは $${rat(p[0], p[1])} × ${rat(u, q[1])} = ${fr(one, low)}$、B だけは $${rat(v, p[1])} × ${rat(q[0], q[1])} = ${fr(two, low)}$ です。この 2 つは同時には起こらない (排反といいます) ので、足して $${both(one + two, low)}$ です。`);
    }
    const [what, a, b, n, k] = r.pick([
      ['コイン|表', 1, 2, 3, 1], ['コイン|表', 1, 2, 3, 2], ['コイン|表', 1, 2, 4, 2], ['コイン|表', 1, 2, 4, 1], ['コイン|表', 1, 2, 5, 2], ['コイン|表', 1, 2, 5, 3],
      ['さいころ|1 の目', 1, 6, 2, 1], ['さいころ|1 の目', 1, 6, 3, 1], ['さいころ|3 の倍数の目', 1, 3, 3, 1], ['さいころ|3 の倍数の目', 1, 3, 3, 2], ['さいころ|3 の倍数の目', 1, 3, 4, 2],
    ] as [string, number, number, number, number][]);
    const [thing, side] = what.split('|');
    const [up, low] = [comb(n, k) * a ** k * (b - a) ** (n - k), b ** n];
    const power = (x: number, y: number, e: number) => (e === 1 ? fr(x, y) : `(${fr(x, y)})^${e}`);
    return frac(`${thing}を ${n} 回投げます。${side}がちょうど ${k} 回出る確率は？`, reduce(up, low), `${n} 回のうち、出る ${k} 回の選び方は $_${n}C_${k} = ${comb(n, k)}$ 通りです。$${comb(n, k)} × ${power(a, b, k)} × ${power(b - a, b, n - k)} = ${both(up, low)}$ です。`);
  },
  // 表から、条件付き確率を出す
  (r) => {
    const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5]]);
    const k = r.int(3, 9);
    const [hit, other] = [p * k, (q - p) * k];
    const down = r.pick([true, false]);
    const [x, y] = [r.int(5, 24), r.int(5, 24)];
    const [a, b, c, d] = down ? [hit, x, other, y] : [hit, other, x, y];
    const [one, two, yes, no] = r.pick([['1 年', '2 年', '電車', '電車以外'], ['1 組', '2 組', '運動部', 'ほか'], ['土曜', '日曜', '雨', '雨以外']]);
    const [man, unit] = one === '土曜' ? ['日', '日'] : ['生徒', '人'];
    const fig = <Tab head={['', yes, no, '計']} rows={[[one, a, b, a + b], [two, c, d, c + d], ['計', a + c, b + d, a + b + c + d]]} label={`${one}・${two}を、${yes}・${no}に分けた表`} />;
    const [given, asked] = down ? [yes, one] : [one, yes];
    return frac(`表の中から${man}を 1 ${unit}選んだら、「${given}」でした。それが「${asked}」でもある確率は？`, [p, q], `「${given}」の ${hit + other} ${unit}だけを、全体と見ます。そのうち「${asked}」は ${hit} ${unit}なので、$${both(hit, hit + other)}$ です。`, { fig });
  },
  // 期待値
  (r) => {
    const ps = r.shuffle(r.pick([[50, 30, 20], [60, 30, 10], [40, 40, 20], [50, 40, 10], [70, 20, 10], [50, 25, 25], [60, 20, 20]]));
    const xs = r.shuffle([r.pick([0, 10]), r.pick([20, 30, 40]), r.pick([50, 60, 80, 100])]);
    const each = xs.map((x, i) => (x * ps[i]) / 100);
    const sum = each.reduce((s, v) => s + v, 0);
    return num('円グラフは、ルーレットを 1 回まわしたときにもらえる点と、その確率です。もらえる点の期待値は？', sum, `点と確率を掛けて、全部足します。$${xs.map((x, i) => `${x} × ${ps[i] / 100}`).join(' + ')} = ${sum}$ 点です。`, { unit: '点', fig: <Pie parts={xs.map((x, i): [string, number] => [`${x} 点`, ps[i]])} /> });
  },
  // 続けて起こる確率と、結果からさかのぼる確率
  (r) => {
    if (r.pick([true, false])) {
      const [all, hit] = r.pick([[10, 3], [10, 4], [9, 3], [8, 2], [6, 2], [12, 3], [10, 2]]);
      const low = all * (all - 1);
      const start = `${all} 本のうち ${hit} 本が当たりのくじを、A さん、B さんの順に 1 本ずつ引きます。引いたくじは戻しません。`;
      const [x, y] = [hit * (hit - 1), (all - hit) * hit];
      if (r.pick([true, false])) return frac(`${start}2 人とも当たる確率は？`, reduce(x, low), `A が当たると、残りは ${all - 1} 本で、当たりは ${hit - 1} 本です。$${fr(hit, all)} × ${fr(hit - 1, all - 1)} = ${both(x, low)}$ です。`);
      return frac(`${start}B さんが当たる確率は？`, reduce(x + y, low), `A も当たる場合が $${fr(x, low)}$、A がはずれる場合が $${fr(y, low)}$ です。足して $${both(x + y, low)}$ です。先に引く A と同じ確率になります。`);
    }
    const [bad, find, miss] = r.pick([[100, 90, 10], [200, 90, 10], [100, 80, 10], [200, 80, 5], [100, 90, 5], [50, 80, 20], [40, 75, 5]]);
    const [x, y] = [(bad * find) / 100, ((1000 - bad) * miss) / 100];
    return frac(`製品 1000 個のうち ${bad} 個が不良品です。検査では、不良品の ${find}% と、良い品の ${miss}% が「不良」とされます。「不良」とされた 1 個が、本当に不良品である確率は？`, reduce(x, x + y), `「不良」とされるのは、不良品の ${x} 個と、良い品の ${y} 個です。合わせた ${x + y} 個を全体と見て、$${both(x, x + y)}$ です。`);
  },
] satisfies Drill;
