import { type Solve } from '../check';

type Op = '+' | '−' | '×' | '÷';
const run = (a: number, op: string, b: number) => (op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b);
/** □ op b = c の □ を、逆の計算で出す */
const back = (op: Op, b: number, c: number) => (op === '+' ? c - b : op === '−' ? c + b : op === '×' ? c / b : c * b);
/** □ に v を入れると、式が成り立つか */
const holds = (s: string, v: number) => { const m = /^(\S+) (\S) (\S+) = (\d+)$/.exec(s)!; const [a, b] = [m[1], m[3]].map((x) => (x === '□' ? v : Number(x))); return run(a, m[2], b) === Number(m[4]); };
/** お話か図から決めた式を、選択肢からさがす。□ の値で成り立つ選択肢が、ほかに無いことも見る */
const choose = (opts: string[], op: Op, b: number, c: number) => {
  const v = back(op, b, c);
  const right = `□ ${op} ${b} = ${c}`;
  const hits = opts.filter((o) => holds(o, v));
  if (!Number.isInteger(v) || v <= 0 || hits.length !== 1 || hits[0] !== right) throw new Error(`式が 1 つに決まらない: ${right} / ${hits}`);
  return right;
};

export default [
  ({ ask, nums: [b, c] }) => back(ask.includes('+') ? '+' : '−', b, c),
  ({ ask, opts, nums }) => {
    if (ask.includes('もらった')) return choose(opts, '+', nums[0], nums[1]);
    if (ask.includes('残り')) return choose(opts, '−', nums[0], nums[1]);
    if (ask.includes('個ずつ')) return choose(opts, '×', nums[0], nums[1]);
    const [people, one, each] = nums; // 「5 人で分けました。1 人分は 7 本」
    if (one !== 1 || !ask.includes('分けました')) throw new Error(`知らないお話: ${ask}`);
    return choose(opts, '÷', people, each);
  },
  ({ ask, nums }) => {
    if (ask.includes('全部で')) return back('×', nums[0], nums[1]);
    const [cuts, one, long] = nums; // 「8 つに切ると、1 つが 7 cm」
    if (one !== 1) throw new Error(`知らないお話: ${ask}`);
    return back('÷', cuts, long);
  },
  // 「全体は 25 本。その中身は、□ 本と 4 本」か「全体は 18 本。同じ大きさの □ 本が 3 つ並ぶ」
  ({ fig, opts }) => {
    const [all, k] = [...fig.label.matchAll(/\d+/g)].map(Number);
    return choose(opts, fig.label.includes('同じ大きさ') ? '×' : '+', k, all);
  },
  ({ ask, nums: [b, got] }) => (ask.includes('を引くところ') ? got - b - b : got + b + b),
] satisfies Solve[];
