import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { exact } from './lib/moves';
import { crossing, ruined } from './lib/trials';

const known = new Map<string, number>();
const once = (key: string, make: () => number) => { if (!known.has(key)) known.set(key, make()); return known.get(key)!; };

/** 1 点から始めて 0 点になる確率が first になる勝率。1 点ずつ進めた確率が、ちょうど first になる所をさがす */
const rateOf = (first: number) => once(`rate ${first}`, () => crossing((p) => ruined(p, 1), first, 0.52, 0.99));
/** 上限を決めずに続けるとき、いつか 0 点になる確率。上限を 200 点、400 点、800 点と遠くして、行き着く先を見る。五分五分だけは、足りない分が半分ずつに減っていく */
const ever = (p: number, start: number) => once(`ever ${p} ${start}`, () => {
  const [a, b, c] = [200, 400, 800].map((goal) => ruined(p, start, goal));
  if (near(a, c) && near(b, c)) return c;
  must(near((c - b) * 2, b - a), `勝率 ${p}: 上限を遠くしても、決まった値に近づかない`);
  return c + (c - b); // 足りない分は (c − b) + 半分 + その半分 + … と続く
});

export default [
  // 1 点からの確率に合う勝率を探してから、始めの点を変える
  ({ raw }) => {
    const [, top, bottom, start] = /^勝つと 1 点増え、負けると 1 点減るゲームを、やめずに続けます。勝率はいつも同じで、前の結果に関係しません。1 点から始めて、いつか 0 点になる確率は \$\{(\d+)\|(\d+)\}\$ です。(\d) 点から始めて、いつか 0 点になる確率は？$/.exec(raw)!.map(Number);
    return ruined(rateOf(top / bottom), start);
  },
  // 問いの式に合うかも確かめる
  ({ ask }) => {
    const [, rate, lose, win] = /^勝率 (\d+)% で、勝つと 1 点増え、負けると 1 点減ります。前の結果に関係なく決まるゲームを、やめずに続けます。1 点から始めて、いつか 0 点になる確率 r は、r = ([\d.]+) \+ ([\d.]+)r² を満たし、1 ではありません。r は？$/.exec(ask)!.map(Number);
    const r = ruined(rate / 100, 1);
    must(near(win, rate / 100) && near(lose + win, 1) && near(r, lose + win * r * r) && r < 0.99, ask);
    return r;
  },
  // 0 点から上限までの確率を全部出し、図の点と説明も照らす
  ({ ask, fig }) => {
    const [, goal, rate, hole] = /^勝つと 1 点増え、負けると 1 点減るゲームを、(\d) 点か 0 点になるまで続けます。勝率は、前の結果に関係なく (\d+)% です。図は、いまの持ち点ごとの、0 点で終わる確率です。空けてある (\d) 点の所は何 %？$/.exec(ask)!.map(Number);
    const all = Array.from({ length: goal + 1 }, (_, s) => Math.round(exact(100 * once(`${goal} ${rate} ${s}`, () => ruined(rate / 100, s, goal)), 1, ask) * 10) / 10);
    const shown = all.map((v, s) => [s, v]).filter(([s]) => s !== hole);
    must(fig.label === `横がいまの持ち点、縦が 0 点で終わる確率のグラフ。${all.map((v, s) => `${s} 点は${s === hole ? '空いている' : ` ${v}%`}`).join('、')}`, `${fig.label} ${all}`);
    must(fig.points.length === shown.length && fig.points.every((p: { at: number[]; name: string }, i: number) => p.at[0] === shown[i][0] && near(p.at[1], shown[i][1]) && p.name === `${shown[i][1]}%`), `点 ${JSON.stringify(fig.points)}`);
    must(fig.segs.length === 1 && fig.segs[0].name === '？' && fig.segs[0].a[0] === hole && fig.segs[0].b[0] === hole && fig.y[0] === 0, `空けた所 ${JSON.stringify(fig.segs)}`);
    return all[hole];
  },
  // 1 点から 8 点までの確率を出し、全部の点が合う図を選ぶ
  ({ ask, figs }) => {
    const rate = Number(/^勝率 (\d+)% で、勝つと 1 点増え、負けると 1 点減ります。前の結果に関係なく決まり、持ち点に上限は無く、0 点にならないかぎり続けます。横が始めの持ち点、縦がいつか 0 点になる確率のグラフは？$/.exec(ask)![1]);
    const mine = Array.from({ length: 8 }, (_, i) => 100 * ever(rate / 100, i + 1));
    return only(figs.map(({ label, points, x, y }) => {
      const at: number[][] = points.map((p: { at: number[] }) => p.at);
      const told = /順に ([約\d%, ]+)$/.exec(label)![1].split(', '); // 割り切れない値には「約」が付く
      must(at.length === 8 && at.every(([s, v], i) => s === i + 1 && told[i] === `${near(v, Math.round(v)) ? '' : '約 '}${Math.round(v)}%` && v >= y[0] && v <= y[1]) && x[0] === 0 && y[0] === 0, label);
      const falls = at.slice(1).map(([, v], i) => at[i][1] - v);
      const shape = falls.every((d) => near(d, 0)) ? 'のまま変わらない' : falls.every((d) => near(d, falls[0])) ? 'まっすぐに下がって' : falls.every((d, i) => d > 0 && (i === 0 || d < falls[i - 1])) ? 'だんだんゆるやかに下がる' : '？';
      must(label.includes(shape), `${label} の形は ${shape}`);
      return at.every(([, v], i) => near(v, mine[i]));
    }));
  },
  // 2 人の点の合計は変わらないので、合計が上限になる
  ({ ask }) => {
    const [, a, b] = /^A さんは (\d+) 点、B さんは (\d+) 点を持っています。1 回ごとに公平なコインを投げ、負けた人が勝った人に 1 点わたします。どちらかが 0 点になるまで続けると、A さんが 0 点になる確率は？$/.exec(ask)!.map(Number);
    return once(`duel ${a} ${b}`, () => ruined(1 / 2, a, a + b));
  },
] satisfies Solve[];
