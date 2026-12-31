import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { slope } from './lib/m3c';
import { along, form, shown } from './lib/money';
import { worth } from './lib/prices';
import { crossing } from './lib/trials';

/** 率 (%) が 1 ポイント上がるごとに、値段が変わる速さ。率を少しだけ動かした差から出す */
const speed = (flows: number[], rate: number) => slope((r) => worth(flows, r), rate, 0.01);
/** デュレーション。年数の平均は使わず、率を少し動かしたときの、値段の変わり方から出す */
const long = (flows: number[], rate: number) => (-(100 + rate) * speed(flows, rate)) / worth(flows, rate);
/** いまの額 (年ごとに、1 年後から並べる) を、年 rate% で増やして、受け取る額に直す */
const later = (now: number[], rate: number) => now.map((v, t) => { for (let k = 0; k <= t; k++) v *= 1 + rate / 100; return v; });
/** いまの額だけが分かっている約束のデュレーション。割り引く率を何 % と見ても、同じ年数になることも確かめる */
const byNow = (now: number[], what: string) => {
  const all = [0, 3, 7].map((r) => long(later(now, r), r));
  must(all.every((v) => Math.abs(v - all[0]) < 1e-7), `率でちがう ${all}: ${what}`);
  return all[0];
};
const known = new Map<string, unknown>();
const once = <T>(key: string, make: () => T) => { if (!known.has(key)) known.set(key, make()); return known.get(key) as T; };
/** 毎年 each 万円を years 回、いちばん後の回には 100 万円も受け取る約束の、年ごとの額 */
const bond = (each: number, years: number) => Array.from({ length: years }, (_, i) => each + (i === years - 1 ? 100 : 0));

export default [
  ({ ask }) => {
    const [, a, b, ya, va, yb, vb] = /^(\d+) 年後と (\d+) 年後に受け取る約束があります。いまの額に直すと、(\d+) 年後の分は (\d+) 万円、(\d+) 年後の分は (\d+) 万円です。年数を、いまの額の重みで平均したもの \(デュレーション\) は何年？$/.exec(ask)!.map(Number);
    must(a === ya && b === yb && a < b, ask);
    const now = Array.from({ length: b }, (_, i) => (i + 1 === a ? va : i + 1 === b ? vb : 0));
    return byNow(now, ask);
  },
  // 棒の高さを説明から取り、図に渡した値とも照らす
  ({ ask, fig }) => {
    must(ask === '棒グラフは、ある約束で受け取る額を、年ごとに、いまの額に直したものです。年数を、いまの額の重みで平均したデュレーションは何年？', ask);
    const { label } = fig;
    const [, top, small, list] = /^棒グラフ。縦の目もりは 0 から (\d+) 万円、1 目もり (\d+) 万円。(.+)$/.exec(label)!;
    const bars = list.split('、').map((s) => /^(\d+) 年後 (\d+)$/.exec(s)!.slice(1).map(Number));
    must(bars.length === fig.data.length && bars.every(([year, v], i) => year === i + 1 && fig.data[i][0] === `${year} 年後` && fig.data[i][1] === v && v % Number(small) === 0 && v <= Number(top)), `図と説明がちがう: ${label}`);
    must(fig.max === Number(top) && fig.minor === Number(small) && fig.unit === '万円' && !fig.min, `目もりがちがう: ${label}`);
    return byNow(bars.map(([, v]) => v), label);
  },
  // 平均がその年数になる約束を 1 つ作り、率を少し動かしたときの速さのまま、書いてある分だけ動かす
  ({ ask }) => {
    const m = /^デュレーションが ([\d.]+) 年の債券があります。割り引く率が、年 ([\d.]+)% から ([\d.]+)% に(上がり|下がり)ます。デュレーションを、動く前の「1 \+ 率」で割る見積もりでは、値段は約何 % (上がる|下がる)？$/.exec(ask)!;
    const [years, from, to] = [1, 2, 3].map((k) => Number(m[k]));
    must((m[4] === '上がり') === to > from && (m[4] === '上がり') === (m[5] === '下がる') && Math.abs(to - from) <= 1, ask);
    const whole = Math.floor(years);
    const part = years - whole;
    const flows = later(Array.from({ length: whole + 1 }, (_, i) => (i + 1 === whole ? 1 - part : i === whole ? part : 0)), from);
    must(Math.abs(long(flows, from) - years) < 1e-7, `作った約束の年数がちがう: ${ask}`);
    const move = ((to - from) * speed(flows, from) * 100) / worth(flows, from);
    must(move < 0 === (m[5] === '下がる'), `値段の動く向きがちがう: ${ask}`);
    return Math.abs(move);
  },
  // 接線の点で 100 万円になる利息をさがして、曲線を作り直し、接線の高さと比べる
  ({ ask, fig, opts }) => {
    const m = /^青は、満期まで (\d+) 年の債券の値段。赤の点線は、率 (\d+)% の所の接線です。率が (\d+)% から (\d+)% に(上がった|下がった)ときの値段の(上げ幅|下げ幅)を、接線で見積もると、本当の(上げ幅|下げ幅)と比べて？$/.exec(ask)!;
    const [years, at, from, to] = [1, 2, 3, 4].map((k) => Number(m[k]));
    must(at === from && (m[5] === '上がった') === to > from && m[6] === m[7] && (m[6] === '下げ幅') === to > from, ask);
    // 同じ問いの、同じ図なら、1 度だけ調べる
    const TRUE = once(JSON.stringify([ask, fig.label, fig.x, fig.y, fig.segs, fig.points, fig.curves[0].f(1.3), fig.curves[0].f(5.2)]), (): Record<string, boolean> => {
      const each = crossing((c) => -worth(bond(c, years), from), -100, 0, 50);
      const flows = bond(each, years);
      const price = (r: number) => worth(flows, r);
      const line = (r: number) => 100 + speed(flows, from) * (r - from);
      // 図: 曲線、接線、3 つの点、説明の数
      const { label } = fig;
      const said = /^横が割り引く率、縦が値段のグラフ。青い曲線は右下がりで、下にふくらんでいる。赤い点線は、(\d+)% で 100 の点での接線。(\d+)% での高さは、曲線が約 ([\d.]+)、接線が約 ([\d.]+)$/.exec(label)!.slice(1).map(Number);
      must(said[0] === from && said[1] === to && shown(said[2], price(to)) && shown(said[3], line(to)), `説明の数がちがう: ${label}、計算では ${price(to)} と ${line(to)}`);
      const [left, right] = fig.x;
      must([left, 1.3, from, 5.2, to, right].every((r) => near(fig.curves[0].f(r), price(r))) && form(along(fig.curves[0].f, left, right)).startsWith('右下がりの曲線。はじめに速く減り'), `曲線がちがう: ${label}`);
      const [{ a, b, dash, c }] = fig.segs;
      // 点線は、左の端から、右の端か、低くなりすぎる手前まで。比べる点は、その上にある
      must(dash && c === 'red' && [a, b].every(([r, v]: number[]) => Math.abs(v - line(r)) < 1e-6) && a[0] === left && b[0] <= right && b[0] > Math.max(from, to), `接線がちがう: ${label}`);
      must(fig.points.length === 3 && [[from, 100], [to, price(to)], [to, line(to)]].every(([x, y], i) => near(fig.points[i].at[0], x) && Math.abs(fig.points[i].at[1] - y) < 1e-6), `点がちがう: ${label}`);
      // 2 つの点が、図の高さの 3% より大きくはなれていて、目で見分けられる
      must(Math.abs(price(to) - line(to)) > 0.03 * (fig.y[1] - fig.y[0]), `2 つの点が近すぎる: ${label}`);
      const [guess, real] = [Math.abs(line(to) - 100), Math.abs(price(to) - 100)];
      must(guess < real === Math.abs(said[3] - 100) < Math.abs(said[2] - 100), `説明の数で比べると、ちがう答えになる: ${label}`);
      return { 大きい: guess > real && !near(guess, real), 小さい: guess < real && !near(guess, real), 同じ: near(guess, real) };
    });
    return only(opts.map((o) => { must(o in TRUE, `まだ考えていない選択肢: ${o}`); return TRUE[o]; }));
  },
  // 利息のちがう 4 つの債券を全部作り、率を少し動かして年数を出す
  ({ ask, opts }) => {
    const m = /^満期まで (\d+) 年の債券が、4 つあります。どれも (\d+) 年後に 100 万円を受け取り、年 (\d+)% で割り引きます。ちがうのは、毎年の利息だけです。デュレーションがいちばん(長い|短い)のは？$/.exec(ask)!;
    must(m[1] === m[2] && opts.length === 4, ask);
    const all = opts.map((o) => long(bond(o === '利息は無い' ? 0 : Number(/^毎年 (\d+) 万円$/.exec(o)![1]), Number(m[1])), Number(m[3])));
    const best = m[4] === '長い' ? Math.max(...all) : Math.min(...all);
    must(all.filter((v) => Math.abs(v - best) < 0.02).length === 1, `年数が近すぎる ${all}: ${ask}`);
    return only(all.map((v) => v === best));
  },
] satisfies Solve[];
