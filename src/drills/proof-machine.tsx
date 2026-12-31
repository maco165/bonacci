import { co, num, pick, term, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range, Svg } from '../lib/svg';
import { Ball, NAMES } from '../plays/line-by-line';

/** a + b = c (a ≤ b) になる 3 つの数。c が n まで全部 */
const sums = (n: number) => range(2, n).flatMap((c) => range(1, Math.floor(c / 2)).map((a) => [a, c - a, c]));
const show = ([a, b, c]: number[]) => `$${a} + ${b} = ${c}$`;

/** 青と赤に塗った数。paint は、1 から順の色 (0 が青、1 が赤) */
const Painted = ({ paint }: { paint: number[] }) => (
  <Svg h={66} label={`塗った色は、${paint.map((c, i) => `${i + 1} が${NAMES[c]}`).join('、')}`}>
    {paint.map((c, i) => <g key={i}><Ball x={170 + (i - (paint.length - 1) / 2) * 46} y={22} n={i + 1} c={c} under={NAMES[c]} /></g>)}
  </Svg>
);

/** 決まりだけから z の色が決まる組。x と y (同じ数なら 1 つ) が同じ色のとき、その理由になる式が、ちょうど 1 つあるもの */
const NINE = sums(9);
const REASONS = range(1, 9).flatMap((x) => range(x, 9).flatMap((y) => range(1, 9).filter((z) => z !== x && z !== y).map((z) => {
  const uses = (sum: number[], ...only: number[]) => sum.every((v) => only.includes(v));
  const why = NINE.filter((sum) => sum.includes(z) && uses(sum, x, y, z));
  // まちがいの選択肢。どれにも、x・y・z のほかの数が入る
  const near = NINE.filter((sum) => !why.includes(sum) && sum.includes(z));
  const other = NINE.filter((sum) => !sum.includes(z) && sum.includes(x) && sum.includes(y));
  return { x, y, z, why, near, other, ok: why.length === 1 && why[0].includes(x) && why[0].includes(y) && !NINE.some((sum) => uses(sum, x, y)) };
}))).filter(({ ok }) => ok);

/** p(x + q) = rx + s を解く 5 行。bad 行目だけ、よくあるまちがいをする。あとの行は、まちがえた行から正しく続ける */
const work = (p: number, q: number, r: number, s: number, bad: number) => {
  const out = bad === 2 ? q : p * q;
  const moved = bad === 3 ? out : -out;
  const right = bad === 4 ? s - moved : s + moved;
  const k = p - r;
  const x = bad === 5 ? right - k : right / k;
  const lines = [`${p}(x + ${q}) = ${co(r)}x + ${s}`, `${p}x + ${out} = ${co(r)}x + ${s}`, `${p}x − ${co(r)}x = ${s}${term(moved)}`, `${k}x = ${right}`, `x = ${x}`].map((line) => `$${line}$`);
  const why = [
    `かっこの中の ${q} に、${p} を掛け忘れています。正しくは $${p}x + ${p * q} = ${co(r)}x + ${s}$`,
    `${out} を右辺へ移すときに、符号を変え忘れています。正しくは $${p}x − ${co(r)}x = ${s} − ${out}$`,
    `右辺の計算がちがいます。正しくは $${k}x = ${s - out}$`,
    `両辺を ${k} で割るところで、${k} を引いています。正しくは $x = ${right / k}$`,
  ][bad - 2];
  // 正しい答えも、まちがえたあとの答えも、1 以上の整数になるものだけを使う
  const real = (s - p * q) / k;
  return { lines, why, ok: [real, right / k, x].every((v) => Number.isInteger(v) && v > 0 && v < 20) && (bad < 5 || x !== right / k) };
};
/** まちがえる行 (2 から 5) ごとの、解き方の一覧 */
const WORKS = range(2, 5).map((bad) => range(3, 7).flatMap((p) => range(1, p - 2).flatMap((r) => range(2, 5).flatMap((q) => range(10, 40).map((s) => work(p, q, r, s, bad))))).filter(({ ok }) => ok));
const Work = ({ lines }: { lines: string[] }) => <Tab rows={lines.map((line, i) => [`${i + 1} 行目`, line])} />;

/** 偶数なら 2 で割り、奇数なら plus を足す。1 になるか、前に出た数に戻るまでの並び */
const walk = (start: number, plus: number) => {
  const out = [start];
  while (out.at(-1) !== 1 && !out.slice(0, -1).includes(out.at(-1)!)) { const v = out.at(-1)!; out.push(v % 2 ? v + plus : v / 2); }
  return out;
};
const WALKS = [3, 5].flatMap((plus) => range(2, 40).map((start) => ({ plus, start, path: walk(start, plus) }))).filter(({ path }) => path.length >= 4 && path.length <= 8);
const [HALTS, LOOPS] = [WALKS.filter(({ path }) => path.at(-1) === 1), WALKS.filter(({ path }) => path.at(-1) !== 1)];

export default [
  // 全部調べるなら、何通り
  (r) => {
    const [colors, name] = r.pick([[2, '青か赤'], [3, '青か赤か緑']] as const);
    const n = colors === 2 ? r.int(3, 8) : r.int(3, 5);
    return num(`1 から ${n} までの数を、1 つずつ${name}に塗ります。塗り方を、コンピューターで全部調べると、何通り？ 色を入れかえた塗り方も、別に数えます。`, colors ** n, `1 つの数に、${colors} 通りずつあります。数は ${n} 個なので、${colors} を ${n} 回掛けて、$${colors}^${n} = ${colors ** n}$ 通りです。`, { unit: '通り' });
  },
  // 決まりを破っている式
  (r) => {
    const n = r.int(5, 7);
    const reds = r.int(2, n - 2);
    const paint = r.shuffle(range(1, n).map((i) => (i <= reds ? 1 : 0)));
    const same = (sum: number[]) => sum.every((v) => paint[v - 1] === paint[sum[0] - 1]);
    const bad = r.pick(sums(n).filter(same));
    const [a, b, c] = bad;
    return pick(`1 から ${n} までの数を、青と赤に塗りました。$a + b = c$ ($a$ と $b$ は、同じ数でもよい) の 3 つの数が、全部同じ色になっている式は？`, [bad, ...r.shuffle(sums(n).filter((sum) => !same(sum))).slice(0, 3)].map(show), `${a === b ? `${a} と ${c} は、どちらも` : `${a} と ${b} と ${c} は、どれも`}${NAMES[paint[a - 1]]}です。ほかの 3 つの式には、青の数と赤の数が、両方入っています。`, { fig: <Painted paint={paint} /> });
  },
  // 1 行の理由
  (r) => {
    const { x, y, z, why, near, other } = r.pick(REASONS);
    const [now, then] = r.shuffle(NAMES);
    const given = x === y ? `${x} は${now}` : `${x} と ${y} は${now}`;
    const wrong = [...r.shuffle(other).slice(0, 1), ...r.shuffle(near)].slice(0, 3);
    return pick(`$a + b = c$ ($a$ と $b$ は、同じ数でもよい) の 3 つの数を、全部同じ色にはしない決まりで、青と赤に塗ります。「${given}。だから ${z} は${then}」の、理由になる式は？`, [why[0], ...wrong].map(show), `${given}なので、${z} も${now}だと、${show(why[0])} の数が全部${now}になります。だから、${z} は${then}です。ほかの式には、この行に出てこない数が入っています。`);
  },
  // まちがっている行
  (r) => {
    const bad = r.int(2, 5);
    const { lines, why } = r.pick(WORKS[bad - 2]);
    return num('方程式を、5 行で解きました。すぐ前の行から正しく出ていない行が、1 つだけあります。何行目？', bad, `${bad} 行目です。${why} です。${bad < 5 ? 'あとの行は、まちがえた行からは正しく出ています。' : ''}`, { unit: '行目', fig: <Work lines={lines} /> });
  },
  // 止まるかどうか
  (r) => {
    const kind = r.int(0, 2);
    const opts = ['いつか止まる', 'いつまでも止まらない', 'これだけでは分からない'];
    if (kind === 2) return pick(`中身の分からないプログラムがあります。${r.pick(['100 ', '1000 ', '1 万', '10 万', '100 万', '1 億'])}回進めても、まだ止まりません。このことから言えるのは？`, opts, '次の回で止まるかもしれず、いつまでも止まらないかもしれません。何回進めても、まだ止まらないというだけでは、どちらとも決まりません。', { keep: 2 });
    const { plus, start, path } = r.pick(kind ? LOOPS : HALTS);
    return pick(`偶数なら 2 で割り、奇数なら ${plus} を足す、とくり返すプログラムです。1 になったら止まります。${start} から始めると？`, opts, kind
      ? `${path.join(', ')} と進み、${path.at(-1)} に戻ります。ここからは同じことのくり返しで、1 は出てきません。だから、いつまでも止まりません。`
      : `${path.join(', ')} と進み、1 になって止まります。`, { keep: kind });
  },
] satisfies Drill;
