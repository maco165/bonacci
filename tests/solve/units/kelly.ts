import type { Asked, Solve } from '../check';
import { calc, maths, must, near } from './lib/calc';
import { border } from './lib/money';

/** 勝ち (true) と負けの並びを、全部作る */
const plays = (n: number): boolean[][] => (n ? plays(n - 1).flatMap((l) => [[...l, true], [...l, false]]) : [[]]);
/** 割合 f を賭け続けて、並びのとおりに勝ち負けしたあとの持ち点 */
const after = (start: number, f: number, list: boolean[]) => list.reduce((v, win) => (win ? v + v * f : v - v * f), start);
/** 100 回のうち、勝率のとおりの回数だけ勝つと、持ち点は何倍か。その対数を 100 で割った、1 回あたりの増え方。b は、賭けた分の何倍増えるか */
const speed = (rate: number, f: number, b = 1) => (rate * Math.log(1 + b * f) + (100 - rate) * Math.log(1 - f)) / 100;
/** 増え方がいちばん大きい割合。すぐ先のほうが、すぐ手前より低くなり始める所をさがす */
const best = (rate: number, b = 1) => border((f) => speed(rate, f + 1e-5, b) <= speed(rate, f - 1e-5, b), 1e-4, 1 - 1e-4);
/** 図の説明から、割合と増え方の組を取る。曲線と、計算し直した値にも照らす */
const table = (rate: number, fig: Asked['fig'], b = 1) => {
  const rest = /^横が賭ける割合 f、縦が 1 回あたりの増え方のグラフ。f が 0 で 0、(.+)。その右は、さらに下がる$/.exec(fig.label)![1];
  const rows = [[0, 0], ...[...rest.matchAll(/([\d.]+) で (−?)([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[3]) * (m[2] ? -1 : 1)])];
  must(rows.every(([f, v], i) => near(f, i / 10) && Math.abs(speed(rate, f, b) - v) <= 0.0005 + 1e-9 && near(fig.curves[0].f(f), speed(rate, f, b))), `図の値がちがう: ${fig.label}`);
  const last = rows.length / 10;
  must([0.25, 0.5, 0.75, 1].map((k) => last - 0.1 + (0.999 - last + 0.1) * k).every((f, i, all) => speed(rate, f, b) < speed(rate, i ? all[i - 1] : last - 0.1, b)), `その右で、下がり続けない: ${fig.label}`);
  return rows;
};
const EVEN = /^勝率 (\d+)% で、勝つと賭けた分だけ増え、負けると賭けた分だけ減ります。図は、持ち点の割合 f を賭け続けるときの増え方です。/;

export default [
  // 起こりうる勝ち負けの並びを全部作り、持ち点が残るものの確率を足す
  ({ ask }) => {
    const [, rate, times] = /^勝率 (\d+)% のゲームで、毎回、持ち点を全部賭けます。負けると 0 点です。どの回も、ほかの回に関係なく決まるとすると、(\d) 回のあとに持ち点が残っている確率は何 %？$/.exec(ask)!.map(Number);
    return plays(times).filter((l) => after(1, 1, l) > 0).reduce((s, l) => s + l.reduce((c, win) => (c * (win ? rate : 100 - rate)) / 100, 100), 0);
  },
  // どの順番でも、同じ点になることも確かめる
  ({ ask }) => {
    const [, start, part, wins, loses] = /^(\d+) 点から始め、毎回、そのときの持ち点の (\d+)% を賭けます。勝つと賭けた分だけ増え、負けると賭けた分だけ減ります。(\d) 勝 (\d) 敗のあとは何点？$/.exec(ask)!.map(Number);
    const ends = plays(wins + loses).filter((l) => l.filter(Boolean).length === wins).map((l) => after(start, part / 100, l));
    must(ends.every((v) => near(v, ends[0])), `順番でちがう: ${ask}`);
    return ends[0];
  },
  // 説明の数でいちばん大きい所と、細かくさがした頂点が同じ
  ({ ask, fig }) => {
    const m = /^勝率 (\d+)% で、勝つと賭けた分(?:の (\d) 倍)?だけ増え、負けると賭けた分だけ減ります。図は、持ち点の割合 f を賭け続けるときの、1 回あたりの増え方です。いちばん速く増える f は？$/.exec(ask)!;
    const [rate, b] = [Number(m[1]), Number(m[2] ?? 1)];
    const rows = table(rate, fig, b);
    const top = Math.max(...rows.map((r) => r[1]));
    const at = rows.filter((r) => r[1] === top);
    must(at.length === 1 && Math.abs(best(rate, b) - at[0][0]) < 1e-4, `頂点は ${best(rate, b)}: ${fig.label}`);
    // となりの目もりが頂点より 2.5% 以上低くないと、山がなだらかで、目で読めない
    const high = speed(rate, at[0][0], b);
    must([-0.1, 0.1].every((d) => speed(rate, at[0][0] + d, b) < high * 0.975), `頂点が、となりの目もりと見分けにくい: ${ask}`);
    return at[0][0];
  },
  // 書いてある式で計算した割合で、増え方が本当にいちばん大きいか
  ({ ask, raw }) => {
    const [, rate, b] = /^勝率 (\d+)% で、勝つと賭けた分の (\d) 倍だけ増え、負けると賭けた分だけ減ります。持ち点の割合 f を賭け続けて、いちばん速く増えるのは f = p − q\/b のときです。p は勝率、q は負ける率、b は増える倍率です。f は？$/.exec(ask)!.map(Number);
    const f = calc(maths(raw).find((m) => m.startsWith('f = '))!.slice(4), { p: rate / 100, q: 1 - rate / 100, b });
    must(Math.abs(best(rate, b) - f) < 1e-4, `${ask} 頂点は ${best(rate, b)}`);
    return f;
  },
  // 1 回あたりの増え方が、正か負か。正なら、いちばん大きい所か
  ({ ask, fig }) => {
    const rate = Number(EVEN.exec(ask)![1]);
    const part = Number(/毎回 (\d+)% を賭けると、長い目で見て持ち点は？$/.exec(ask)![1]) / 100;
    const rows = table(rate, fig);
    const said = rows.find(([f]) => near(f, part))![1];
    const v = speed(rate, part);
    must(v > 0 === said > 0 && said !== 0, `増えるか減るかが、説明から決まらない: ${ask} ${fig.label}`);
    const top = Math.abs(best(rate) - part) < 1e-4;
    must(top === (said === Math.max(...rows.map((r) => r[1]))), `いちばん大きいかが、説明とちがう: ${ask} ${fig.label}`);
    return v < 0 ? '減っていく' : top ? 'いちばん速く増える' : '増えるが、いちばん速くはない';
  },
] satisfies Solve[];
