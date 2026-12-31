import type { Solve } from '../check';
import { must, only } from './lib/calc';

// 何番目かは、式を使わない。並びを本当に作って、前から数える
const int = (s: string) => Number(s.replace('−', '-'));
const upTo = (n: number) => Array.from({ length: n }, (_, k) => k + 1);

/** 「5 の倍数」などに入る数か。言葉の意味どおりに確かめる */
const belongs = (name: string) => {
  const times = /^(\d+) の倍数$/.exec(name);
  const rules: Record<string, (v: number) => boolean> = { 正の奇数: (v) => v % 2 === 1, 正の偶数: (v) => v % 2 === 0, 平方数: (v) => Number.isInteger(Math.sqrt(v)) };
  must(!!times || name in rules, `知らない集まり: ${name}`);
  return times ? (v: number) => v % Number(times[1]) === 0 : rules[name];
};

/** 1 列に並べられる集まり。n 番目の組は、どれも数えきれる個数なので、組の順に並べると、どれもいつかは出てくる。あとの列は、出てくるかを見る見本 */
const LINES: Record<string, [group: (n: number) => (number | string)[], samples: (number | string)[]]> = {
  整数の全部: [(n) => (n === 1 ? [0] : [n - 1, 1 - n]), [0, 7, -30]],
  負の整数の全部: [(n) => [-n], [-1, -50]],
  平方数の全部: [(n) => [n * n], [1, 144, 2500]],
  素数の全部: [(n) => (n > 1 && upTo(n - 1).slice(1).every((d) => n % d) ? [n] : []), [2, 3, 97]],
  正の分数の全部: [(n) => upTo(n).map((p) => `${p}/${n + 1 - p}`), ['1/1', '3/4', '12/5']],
  '0 と 1 の間の、途中で終わる小数の全部': [(n) => upTo(10 ** n - 1).filter((v) => v % 10).map((v) => `0.${String(v).padStart(n, '0')}`), ['0.5', '0.25', '0.001', '0.999']],
};
/** どこまでも続く小数が、全部入る範囲 */
const SPANS: Record<string, [number, number]> = { '0 と 1 の間の小数の全部': [0, 1], '0 と 10 の間の小数の全部': [0, 10], 数直線の上の数の全部: [-Infinity, Infinity] };
/** 小数の表。i 行目の、小数第 j 位の数字。でたらめな表、どの数字も 5 か 6 の表、分数を割り算して並べた表 */
const TABLES: ((i: number, j: number) => number)[] = [(i, j) => (7 * i + 3 * j * j + i * j) % 10, () => 5, () => 6, (i, j) => (i + j) % 2 + 5, (i, j) => { let rest = 1; for (let k = 1; k < j; k++) rest = (rest * 10) % (i + 1); return Math.floor((rest * 10) / (i + 1)); }];
const known = new Map<string, boolean>();
/** どう並べても、もれるものが出るか */
const leaks = (name: string) => {
  if (!known.has(name)) {
    must(name in LINES !== name in SPANS, `知らない集まり: ${name}`);
    if (name in SPANS) for (const digit of TABLES) {
      const made = upTo(60).map((i) => (digit(i, i) === 5 ? 6 : 5));
      const value = Number(`0.${made.join('')}`);
      must(made.every((d, k) => d !== digit(k + 1, k + 1)) && SPANS[name][0] < value && value < SPANS[name][1], `もれる数が作れない: ${name}`);
    } else {
      const [group, samples] = LINES[name];
      const line = new Set<number | string>();
      for (let n = 1; n <= 100 && !samples.every((s) => line.has(s)); n++) group(n).forEach((v) => line.add(v));
      must(samples.every((s) => line.has(s)), `並びに出てこないものがある: ${name}`);
    }
    known.set(name, name in SPANS);
  }
  return known.get(name)!;
};

/** 分数の図の説明。何段目まで描くかが同じなら、同じ図なので、1 度だけ読む */
const drawn = new Map<number, string>();

export default [
  // 1 から順に、集まりに入る数だけを書き出す
  ({ ask }) => {
    const [, head, name, goal] = /^((?:\d+, ){4})… と、(.+)を小さい順に並べます。(\d+) は何番目？$/.exec(ask)!;
    const shown = head.split(', ').slice(0, 4).map(Number);
    const line = upTo(Math.max(Number(goal), shown[3])).filter(belongs(name));
    must(shown.every((v, k) => v === line[k]) && line.includes(Number(goal)), ask);
    return line.indexOf(Number(goal)) + 1;
  },
  // 0 のあとに、1, 2, 3, … を、見せてある順の符号で 2 つずつ書き足していく
  ({ ask }) => {
    const [, head, last] = /^整数を、(0(?:, −?\d+){4}), … の順に並べます。(−?\d+) は何番目？$/.exec(ask)!;
    const [shown, goal] = [head.split(', ').map(int), int(last)];
    const line = [0];
    for (let n = 1; line.length < 5 || !line.includes(goal); n++) line.push(n * Math.sign(shown[1]), n * Math.sign(shown[2]));
    must(Math.sign(shown[1]) === -Math.sign(shown[2]) && shown.every((v, k) => v === line[k]), ask);
    return line.indexOf(goal) + 1;
  },
  // 分数を全部作ってから、書いてある決まりで並べかえる。図も、同じ並びの始めの部分になっている
  ({ raw, fig }) => {
    const [, p, q] = /^正の分数を、分子と分母の和が小さい順に並べます。和が同じなら、分子の小さい順です。約分できる分数も飛ばさずに数えると、\$\{(\d+)\|(\d+)\}\$ は何番目？$/.exec(raw)!.map(Number);
    const side = upTo(Math.max(p + q, 9));
    const line = side.flatMap((a) => side.map((b) => [a, b])).sort((s, t) => s[0] + s[1] - t[0] - t[1] || s[0] - t[0]);
    if (!drawn.has(fig.last)) drawn.set(fig.last, fig.label);
    const label = drawn.get(fig.last)!;
    const rows = [...label.matchAll(/。和が (\d+) の段は ([\d/、]+)/g)].map((m) => [Number(m[1]), m[2].split('、')] as const);
    must(fig.name === 'Fractions' && rows.length === fig.last - 1 && rows.every(([sum, list]) => list.join() === line.filter(([a, b]) => a + b === sum).map((v) => v.join('/')).join()), label);
    must(rows.flatMap(([, list]) => list).every((v, k) => v === line[k].join('/')), `図の並びが、問いの並びとちがう: ${label}`);
    return line.findIndex(([a, b]) => a === p && b === q) + 1;
  },
  // 表の数字を 1 つずつ読んで、新しい数を書く
  ({ ask, fig }) => {
    must(ask === '図の 1 番目の数は小数第 1 位を、2 番目の数は小数第 2 位を、と順に見ます。その数字が 5 なら 6 を、5 でなければ 5 を、新しい数の同じ位に書きます。できる数を、小数第 4 位まで書くと？', ask);
    const { label, rows } = fig;
    const read = [...label.matchAll(/(\d) 番目 0\.(\d{4})…/g)];
    must(label === `0 と 1 の間の小数を並べた表。${read.map((m) => m[0]).join('、')}` && read.length === 4 && read.every((m, k) => Number(m[1]) === k + 1 && m[2] === rows[k]), label);
    const made = read.map((m, k) => (m[2][k] === '5' ? '6' : '5'));
    must(read.every((m, k) => m[2][k] !== made[k]), `表の数と同じになる: ${label}`);
    return Number(`0.${made.join('')}`);
  },
  ({ ask, opts }) => {
    must(ask === '1 番目、2 番目、3 番目、… と 1 列に並べます。どう並べても、もれるものが出る集まりは？ 小数には、どこまでも続くものも入れます。', ask);
    return only(opts.map(leaks));
  },
] satisfies Solve[];
