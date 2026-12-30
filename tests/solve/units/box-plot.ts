import { numbers, type Solve } from '../check';
import { must, near, theOne } from '../j1-calc';

type Five = [number, number, number, number, number];
const middle = (list: number[]) => { const h = list.length / 2; return Number.isInteger(h) ? (list[h - 1] + list[h]) / 2 : list[Math.floor(h)]; };
/** 小さい順に並べた記録の、最小値・第 1 四分位数・中央値・第 3 四分位数・最大値。個数が奇数なら、中央値を除いて前半と後半に分ける */
const fiveOf = (list: number[]): Five => {
  must(list.every((v, i) => i === 0 || list[i - 1] <= v), '小さい順か');
  const half = Math.floor(list.length / 2);
  return [list[0], middle(list.slice(0, half)), middle(list), middle(list.slice(-half)), list.at(-1)!];
};
// 箱ひげ図は、図に渡した 5 つの数を使う (読み上げの説明にも、同じ 5 つの数が出る)
const fives = (fig: { rows: { five: Five }[] }) => fig.rows.map((r) => { must(r.five.every((v, i) => i === 0 || r.five[i - 1] < v), '5 つの数の順か'); return r.five; });

export default [
  ({ fig }) => { const [[, q1, , q3]] = fives(fig as never); return q3 - q1; },
  ({ nums: [count, ...list], fig }) => {
    must(list.length === count, '個数が、問いと同じか');
    const want = fiveOf(list);
    return theOne(fives(fig as never), (five) => five.every((v, i) => near(v, want[i])));
  },
  // 中央値が n 以上なら半分以上の人が、第 1 四分位数が n 以上なら 4 分の 3 以上の人が、n 以上といえる
  ({ ask, nums, fig }) => {
    const at = ask.includes('半分以上の人') ? 2 : ask.includes('4 分の 3 以上の人') ? 1 : -1;
    must(at > 0, '半分か、4 分の 3 か');
    return theOne(fives(fig as never), (five) => five[at] >= nums.at(-1)!);
  },
  ({ nums: [count], fig }) => {
    const list = [...fig.label.matchAll(/([\d.]+)点 が (\d+) 個/g)].flatMap((m) => Array<number>(Number(m[2])).fill(Number(m[1])));
    must(list.length === count, '点の数が、人数と同じか');
    const [, q1, , q3] = fiveOf(list);
    return [q1, q3];
  },
  // 4 つの区切りに、約 4 分の 1 ずつ入る。平均値は、箱ひげ図からは読めない
  ({ opts, fig }) => {
    const [five] = fives(fig as never);
    const at = (v: number) => { const i = five.indexOf(v); must(i >= 0, `${v} が、5 つの数の中にあるか`); return i; };
    return theOne(opts, (o) => {
      const v = numbers(o);
      if (/までに、約半分の人が入る/.test(o)) return at(v[1]) - at(v[0]) === 2;
      if (/以下の人は、約 4 分の 1/.test(o)) return at(v[0]) === 1;
      if (/以上の人は、約 4 分の 1/.test(o)) return at(v[0]) === 3;
      if (/以上の人は、約半分/.test(o)) return at(v[0]) === 2;
      if (/よりずっと多い/.test(o)) return at(v[1]) - at(v[0]) > at(v[3]) - at(v[2]);
      must(/平均値は、ちょうど/.test(o), `読み方の分からない選択肢: ${o}`);
      return false;
    });
  },
] satisfies Solve[];
