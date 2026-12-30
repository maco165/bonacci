import type { Solve } from '../check';

const num = (s: string) => Number(s.replace('−', '-'));
const holds = (a: number, sign: string, b: number) => (sign === '<' ? a < b : sign === '>' ? a > b : sign === '≤' ? a <= b : a >= b);
const rule = (s: string): ((x: number) => number) => {
  const js = s.replaceAll('−', '-').replace(/x²/g, 'sq(x)').replace(/(\d)(?=x|sq)/g, '$1*');
  if (!/^[-+*\dxsq() ]+$/.test(js)) throw new Error(`読めない式: ${s}`);
  const f = Function('x', 'sq', `return ${js}`);
  return (x) => f(x, (v: number) => v * v);
};
/** 「x² − 5x + 6 < 0」が、x で成り立つか */
const truth = (s: string) => { const [, left, sign] = /^(.+) ([<>≤≥]) 0$/.exec(s)!; const f = rule(left); return (x: number) => holds(f(x), sign, 0); };
/** 選択肢の「x < 0, 2 < x」「x = 3 以外のすべての実数」などに、x が入るか */
const member = (s: string) => {
  if (s === 'すべての実数') return () => true;
  if (s === '解はない') return () => false;
  const one = /^x = (−?\d+) (だけ|以外のすべての実数)$/.exec(s);
  if (one) return (x: number) => (x === num(one[1])) === (one[2] === 'だけ');
  const parts = s.split(', ').map((p) => {
    const t = p.split(' ').map((w) => (/\d/.test(w) ? num(w) : w)); // 0 < x < 2 を、数・記号・x の並びにする
    return (x: number) => { for (let i = 0; i + 2 < t.length; i += 2) { const [a, sign, b] = t.slice(i, i + 3).map((w) => (w === 'x' ? x : w)); if (!holds(a as number, sign as string, b as number)) return false; } return true; };
  });
  return (x: number) => parts.some((p) => p(x));
};
/** 端の数は全部整数なので、0.5 おきに調べれば、端とその両側が分かる */
const TRY = Array.from({ length: 81 }, (_, i) => i / 2 - 20);
const alike = (a: (x: number) => boolean, b: (x: number) => boolean) => TRY.every((x) => a(x) === b(x));
const only = (list: boolean[]) => { if (list.filter(Boolean).length !== 1) throw new Error(`合う選択肢が ${list.filter(Boolean).length} つ`); return list.indexOf(true); };

export default [
  ({ ask, opts }) => {
    const [, graph, question] = /^図は y = (.+) のグラフです。(.+) の解は？$/.exec(ask)!;
    if (!question.startsWith(`${graph} `)) throw new Error(`図と不等式が別の式: ${ask}`);
    return only(opts.map((o) => alike(member(o), truth(question))));
  },
  // 頂点の高さと開く向きから、x 軸と出会う回数を決める
  ({ ask }) => {
    const f = rule(/^y = (.+) のグラフと/.exec(ask)![1]);
    const [a, b] = [(f(1) + f(-1)) / 2 - f(0), (f(1) - f(-1)) / 2];
    const top = f(-b / (2 * a)) * Math.sign(a);
    return top < 0 ? 2 : top === 0 ? 1 : 0;
  },
  // 図の説明の「間」「外側」と、端の丸の種類が、解と合うもの
  ({ ask, figs }) => {
    const want = truth(ask.replace(' の解を、x 軸の上に赤で表した図は？', ''));
    return only(figs.map((g) => {
      const [, lo, hi, where] = /。(−?\d+) と (−?\d+) の(間|外側)が赤い/.exec(g.label)!;
      const [p, q, eq] = [num(lo), num(hi), !g.points[0].open];
      return alike((x) => (x === p || x === q ? eq : (x > p && x < q) === (where === '間')), want);
    }));
  },
  // 整数を 1 つずつ入れて、左辺が 0 になる所をさがす
  ({ ask }) => {
    const s = ask.replace(' の解は？', '');
    const f = rule(s.replace(/ [<>≤≥] 0$/, ''));
    const roots = TRY.filter((x) => f(x) === 0);
    const ok = truth(s);
    if (roots.length !== 2 || !ok((roots[0] + roots[1]) / 2) || ok(roots[0] - 1) || ok(roots[1] + 1)) throw new Error(`2 つの数の間にならない: ${ask}`);
    return roots;
  },
  // 高さがちょうどその高さになる時刻を 2 つ求めて、引く
  ({ nums: [a, b, high] }) => {
    const root = Math.sqrt(b * b + 4 * a * high); // ax² + bx − high = 0 を解く
    const [t1, t2] = [(-b + root) / (2 * a), (-b - root) / (2 * a)];
    if (!(t1 > 0 && t2 > t1 && a * t2 * t2 + b * t2 > 0)) throw new Error('時刻がおかしい');
    return t2 - t1;
  },
] satisfies Solve[];
