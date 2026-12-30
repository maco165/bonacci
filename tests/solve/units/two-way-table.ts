import type { Asked, Solve } from '../check';

/** 「犬 好き」「犬が好き」「兄 なし」「兄がいない」のような見出しを、[もの, はいか] にする */
const heading = (s: string): [string, boolean] => {
  const m = /^(海|山|犬|猫|兄|弟)(?:が| )?(好き|苦手|あり|なし|いる|いない)$/.exec(s);
  if (!m) throw new Error(`読めない見出し: ${s}`);
  return [m[1], ['好き', 'あり', 'いる'].includes(m[2])];
};
/** 「犬だけ好きな人」のような言葉を、ものごとに はい (true) か いいえ (false) にする。言っていないものは入れない */
const who = (s: string, names: string[]): Map<string, boolean> => {
  const both = /(.)も(.)も(好き|苦手|いる|いない)/.exec(s);
  if (both) { const yes = ['好き', 'いる'].includes(both[3]); return new Map([[both[1], yes], [both[2], yes]]); }
  const one = /(.)だけ(?:好き|いる)/.exec(s);
  if (one) return new Map(names.map((n) => [n, n === one[1]]));
  const all = /(.)が(?:好きな|いる)人は、全部で/.exec(s);
  if (all) return new Map([[all[1], true]]);
  throw new Error(`読めない言葉: ${s}`);
};
type Cell = number | string;
/** 表を、[行の見出し, 列の見出し, 数] の並びにする。合計の行と列は除く */
const inside = ({ fig }: Asked) => (fig.rows as Cell[][]).slice(0, 2).flatMap((row) => row.slice(1, 3).map((v, c) => ({ row: heading(row[0] as string), col: heading(fig.head[c + 1]), v })));
const namesOf = ({ fig }: Asked) => [heading(fig.rows[0][0])[0], heading(fig.head[1])[0]];
/** たての列と横の行で、2 つ分かれば残りの 1 つが決まる。決まる所が無くなるまでくり返す */
const fill = (rows: Cell[][]) => {
  const t = rows.map((r) => r.slice(1).map((v) => (typeof v === 'number' ? v : null)));
  const trios = [0, 1, 2].flatMap((i) => [[0, 1, 2].map((j) => [i, j]), [0, 1, 2].map((j) => [j, i])]);
  for (let turn = 0; turn < 9; turn++) for (const trio of trios) {
    const [a, b, sum] = trio.map(([i, j]) => t[i][j]);
    if (a !== null && b !== null && sum !== null && a + b !== sum) throw new Error(`合計が合わない: ${JSON.stringify(rows)}`);
    const got = a === null && b !== null && sum !== null ? [0, sum - b] : b === null && a !== null && sum !== null ? [1, sum - a] : sum === null && a !== null && b !== null ? [2, a + b] : null;
    if (got) t[trio[got[0]][0]][trio[got[0]][1]] = got[1];
  }
  return t;
};

export default [
  // 言葉に合うますを、全部足す
  (q) => {
    const want = who(q.ask, namesOf(q));
    const fits = ([name, yes]: [string, boolean]) => !want.has(name) || want.get(name) === yes;
    const all = inside(q);
    if (all.reduce((s, c) => s + Number(c.v), 0) !== q.nums[0]) throw new Error(`合計が、問いの人数とちがう: ${q.ask}`);
    return all.filter((c) => fits(c.row) && fits(c.col)).reduce((s, c) => s + Number(c.v), 0);
  },
  ({ fig }) => {
    const rows = fig.rows as Cell[][];
    const r = rows.findIndex((row) => row.includes('□'));
    const v = fill(rows)[r][rows[r].indexOf('□') - 1];
    if (v === null || v < 0) throw new Error(`□ が決まらない: ${JSON.stringify(rows)}`);
    return v;
  },
  ({ ask, fig }) => {
    const rows = fig.rows as string[][];
    const want = who(ask, rows.map((r) => r[0]));
    return rows[0].slice(1).filter((_, i) => rows.every((r) => !want.has(r[0]) || (r[i + 1] === '○') === want.get(r[0]))).length;
  },
  // 赤いますの行と列の見出しを合わせて読み、同じ意味の選択肢をさがす
  (q) => {
    const names = namesOf(q);
    const [[r, c]] = q.fig.hi as [number, number][];
    const [row, col] = [heading(q.fig.rows[r][0]), heading(q.fig.head[c])];
    if (q.fig.rows[r][c] !== q.nums[0]) throw new Error(`赤いますの数が、問いとちがう: ${q.ask}`);
    const said = [...q.fig.label.matchAll(/「([^」]+)」/g)].map((m) => heading(m[1]));
    if (String(said) !== String([row, col])) throw new Error(`説明と、赤いますの場所がちがう: ${q.fig.label}`);
    const right = q.opts.filter((o) => { const w = who(o, names); return w.get(row[0]) === row[1] && w.get(col[0]) === col[1]; });
    if (right.length !== 1) throw new Error(`正しい選択肢が ${right.length} 個: ${q.ask}`);
    return right[0];
  },
  // どちらかにあてはまる人は、全体から、どちらでもない人を引いた数。2 つを足すと、両方の人を 2 度数える
  ({ ask }) => {
    const [, all, a, b, none] = /^(\d+) 人のうち、.が(?:好きな|いる)人は (\d+) 人、.が(?:好きな|いる)人は (\d+) 人、.も.も(?:苦手な|いない)人は (\d+) 人です。/.exec(ask)!.map(Number);
    const both = a + b - (all - none);
    if (both < 0 || both > Math.min(a, b)) throw new Error(`ありえない人数: ${ask}`);
    return both;
  },
] satisfies Solve[];
