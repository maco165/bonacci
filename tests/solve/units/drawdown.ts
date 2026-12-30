import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { deepest, exact, round, run, told } from './lib/moves';

/** drop% 下がったあと、元の額に戻るのに要る率 (%)。下がったあとの額を、元の額まで増やす */
const back = (drop: number) => { const low = run(100, [-drop]); const need = ((100 - low) / low) * 100; must(near(run(low, [need]), 100), `${drop}% の下げ`); return need; };

export default [
  // いちばん高い所と、それより後のいちばん低い所
  ({ ask, fig }) => {
    must(ask === '図は、ある資産の月ごとの額の例です。いちばん高い所から、そのあとのいちばん低い所まで、何 % 下がった？', ask);
    const v = told(fig).map(([, y]) => y);
    const top = only(v.map((y) => y === Math.max(...v)));
    const low = Math.min(...v.slice(top + 1));
    must(low < v[top], fig.label);
    return exact(((v[top] - low) / v[top]) * 100, 0, fig.label);
  },
  ({ ask }) => {
    const [, start, drop, now, goal, rough] = /^例として、(\d+) 万円の資産が (\d+)% 下がって、([\d.]+) 万円になりました。何 % 増えれば、元の (\d+) 万円に戻る？( 小数第 1 位を四捨五入して、整数で答えてください。)?$/.exec(ask)!;
    must(near(run(Number(start), [-Number(drop)]), Number(now)) && start === goal, ask);
    const need = ((Number(goal) - Number(now)) / Number(now)) * 100;
    must(near(need, back(Number(drop))), ask);
    return rough ? round(need, 0) : exact(need, 0, ask);
  },
  // 前の山と後の谷の組を全部くらべて、下げの率がいちばん大きい図
  ({ ask, figs }) => {
    must(ask === '最大ドローダウンは、それまでのいちばん高い額から何 % 下がったかの、いちばん大きい値です。これがいちばん大きいのは、どの図？', ask);
    const falls = figs.map((f) => {
      const v = /^横は時間、縦は額の折れ線。額は順に ([\d、]+)$/.exec(f.label)![1].split('、').map(Number);
      must(v.every((y, i) => near(f.curves[0].f(i), y)) && f.x[1] === v.length - 1, f.label);
      return deepest(v);
    });
    return only(falls.map((d) => near(d, Math.max(...falls))));
  },
  // 印の付いた点を読む。点の高さは、下げの率から計算し直しても同じはず
  ({ ask, fig }) => {
    const points = [...fig.label.matchAll(/横 (\d+)%、縦 (\d+)% の点/g)].map((m) => m.slice(1).map(Number));
    must(points.length === fig.points.length && points.every(([x, y], i) => near(back(x), y) && fig.points[i].at[0] === x && near(fig.points[i].at[1], y) && near(fig.curves[0].f(x), y)), fig.label);
    const HEAD = '^図は、下げの率と、元の額に戻るのに要る率の関係です。';
    const twice = new RegExp(`${HEAD}下げが (\\d+)% から (\\d+)% に変わると、戻るのに要る率は何倍になる？$`).exec(ask);
    if (twice) {
      const [a, b] = twice.slice(1).map(Number);
      must(points.length === 2 && points[0][0] === a && points[1][0] === b, `${ask} ${fig.label}`);
      return exact(points[1][1] / points[0][1], 1, ask);
    }
    const need = Number(new RegExp(`${HEAD}戻るのに (\\d+)% 要るのは、何 % 下がったとき？$`).exec(ask)![1]);
    must(points.length === 1 && points[0][1] === need, `${ask} ${fig.label}`);
    return points[0][0];
  },
  ({ ask, fig }) => {
    must(ask === '図は、ある資産の月ごとの額の例です。最大ドローダウン (それまでのいちばん高い額からの下げの率の、いちばん大きい値) は何 %？', ask);
    return exact(deepest(told(fig).map(([, y]) => y)), 0, fig.label);
  },
] satisfies Solve[];
