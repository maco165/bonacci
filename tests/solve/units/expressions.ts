import { numbers, type Solve } from '../check';
import { calc, maths, must, near, sides, theOne } from '../j1-calc';

/** 1 つの形をつなげるときの、マッチ棒の本数。1 つ目は全部の辺、次からは、となりと共有する 1 辺を除く */
const EDGES: Record<string, number> = { 正三角形: 3, 正方形: 4, 正六角形: 6 };

export default [
  ({ raw, rawOpts }) => {
    const asked = maths(raw)[0];
    const tries = [2, 3, 5].map((v, i) => ({ a: v, b: v + 4, m: v + 1, n: i + 7, x: v + 2, y: i + 11 }));
    return theOne(rawOpts, (o) => {
      const s = maths(o)[0];
      // 数は文字の前。× と ÷ は書かない。同じ文字の積は累乗
      const tidy = !/[×÷]/.test(s) && !/[a-z)]\d/.test(s) && !/([a-z])\1/.test(s);
      return tidy && tries.every((at) => near(calc(s, at), calc(asked, at)));
    });
  },
  ({ raw }) => { const [at, s] = maths(raw); return calc(s, { x: calc(sides(at)[2]) }); },
  ({ raw }) => {
    const f = (x: number) => calc(maths(raw)[0], { x });
    must(near(f(2) - f(1), f(1) - f(0)), '一次式か');
    return [f(1) - f(0), f(0)];
  },
  ({ ask, nums: [whole, count, rest], rawOpts, fig }) => {
    const letter = /m のひもから、([a-z]) m/.exec(ask)![1];
    const word = /m (より長く|より短く|以上に|以下に)なりました/.exec(ask)![1];
    must(fig.whole === whole && fig.k === count && fig.a === letter, '図の数が、問いと同じか');
    const holds = (left: number, op: string, right: number) => (near(left, right) ? '=≤≥'.includes(op) : left < right ? '<≤'.includes(op) : '>≥'.includes(op));
    const op = { より長く: '>', より短く: '<', 以上に: '≥', 以下に: '≤' }[word]!;
    // 残りがちょうど rest のときと、その前後の長さで、本当の関係と比べる
    const edge = (whole - rest) / count;
    const tries = [edge, edge - 0.3, edge + 0.3, edge / 2, (edge + whole / count) / 2, rest / count, rest / count + 0.1];
    return theOne(rawOpts, (o) => {
      const [l, sign, r] = sides(maths(o)[0]);
      return tries.every((v) => holds(calc(l, { [letter]: v }), sign, calc(r, { [letter]: v })) === holds(whole - count * v, op, rest));
    });
  },
  ({ ask, nums, fig }) => {
    const edges = EDGES[/(正三角形|正方形|正六角形)を横/.exec(ask)![1]];
    const rows = ask.includes('2 段に') ? 2 : 1;
    // 1 つ増えるごとの本数と、いちばん左の、共有しない本数
    const [step, first] = [rows === 2 ? 5 : edges - 1, rows];
    const shown = nums.at(-1)!;
    const said = numbers(fig.label.split('本数は、')[1]);
    must(said.length === 6 && said[0] === 1 && said[4] === shown && [0, 2, 4].every((i) => said[i + 1] === step * said[i] + first), '説明の本数が合うか');
    must(new Set(fig.lines.map((l: unknown) => JSON.stringify(l))).size === step * shown + first, '図の棒の数が合うか');
    return [step, first];
  },
] satisfies Solve[];
