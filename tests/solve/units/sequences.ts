import type { Solve } from '../check';
import { calc, maths, must, near, only } from './lib/calc';

const int = (s: string) => Number(s.replace('−', '-'));
/** 「6, −18, 54, …」の項 */
const terms = (s: string) => s.split(', ').filter((t) => t !== '…').map(int);
const total = (n: number, term: (k: number) => number) => Array.from({ length: n }, (_, i) => term(i + 1)).reduce((a, b) => a + b, 0);

export default [
  // 1 進むと公差だけ変わる。第 n 項は 公差 × n + (初項 − 公差)
  ({ fig }) => {
    const a = /高さは (.+)$/.exec(fig.label)![1].split('、').map(int);
    const d = a[1] - a[0];
    must(a.length === 5 && a.every((v, i) => v === a[0] + d * i && fig.points[i].at[0] === i + 1 && fig.points[i].at[1] === v && fig.points[i].name === String(v)), fig.label);
    return [d, a[0] - d];
  },
  // 並んでいる項と、どの番号でも同じ値になる式
  ({ raw, rawOpts }) => {
    const a = terms(maths(raw)[0]);
    must(a.length === 4 && a.every((v, i) => i === 0 || v / a[i - 1] === a[1] / a[0]), '等比数列ではない');
    return only(rawOpts.map((o) => a.every((v, i) => near(calc(maths(o)[0], { n: i + 1 }), v))));
  },
  // 1 項ずつ書いて足す
  ({ ask }) => {
    const [, first, kind, step, n] = /^初項 (−?\d+)、(公差|公比) (−?\d+) の等[差比]数列の、初めの (\d+) 項の和は？$/.exec(ask)!;
    let [sum, v] = [0, int(first)];
    for (let i = 0; i < Number(n); i++) { sum += v; v = kind === '公差' ? v + int(step) : v * int(step); }
    return sum;
  },
  ({ raw }) => {
    const [, n, term] = /^∑_\{k=1\}\^\{(\d+)\} (.+)$/.exec(maths(raw)[0])!;
    return total(Number(n), (k) => calc(term, { k }));
  },
  // となりとの差を同じ数ずつ変えながら、聞かれた番号まで書いていく
  ({ raw }) => {
    const a = terms(maths(raw)[0]);
    const n = Number(/の第 (\d+) 項は？/.exec(raw)![1]);
    const gaps = a.slice(1).map((v, i) => v - a[i]);
    const step = gaps[1] - gaps[0];
    must(gaps.every((g, i) => g === gaps[0] + step * i), '差が等差数列ではない');
    return a[0] + total(n - 1, (k) => gaps[0] + step * (k - 1));
  },
] satisfies Solve[];
