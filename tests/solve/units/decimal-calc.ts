import { numbers, type Solve } from '../check';

export default [
  // 左の端から目もりを数える。1 目もりは 0.01 なので、0.01 の個数で考える
  ({ fig, nums: [unit] }) => {
    if (unit !== 0.01 || fig.step !== 0.01) throw new Error('1 目もりが 0.01 でない');
    const count = Math.round(fig.from / 0.01) + Math.round((fig.points[0][0] - fig.from) / fig.step);
    return [count / 100, count];
  },
  // 0.01 が何個かにそろえて、足すか引く
  ({ ask, nums: [a, b] }) => {
    const [p, q] = [Math.round(a * 100), Math.round(b * 100)];
    if (!ask.includes('+') && p < q) throw new Error(`引けない: ${ask}`);
    return (ask.includes('+') ? p + q : p - q) / 100;
  },
  ({ nums: [one, each, count] }) => {
    if (one !== 1) throw new Error('1 つ分の大きさではない');
    return Math.round(each * 100) * count / 100;
  },
  ({ nums: [all, people] }) => all / people,
  // 「赤の長さは、青の何倍？」は、青をもとにする。長さは色の名前で取る
  ({ ask, fig }) => {
    const size = (s: string) => new Map([...s.matchAll(/(.)いテープは (\d+) m/g)].map((m) => [m[1], Number(m[2])]));
    const [, what, base] = /(.)の長さは、(.)の何倍/.exec(ask)!;
    const [said, drawn] = [size(ask), size(fig.label)];
    if (said.get(what) !== drawn.get(what) || said.get(base) !== drawn.get(base)) throw new Error(`図の説明と問いの数がちがう: ${ask} ${fig.label}`);
    if (numbers(ask).length !== 2) throw new Error(ask);
    return said.get(what)! / said.get(base)!;
  },
] satisfies Solve[];
