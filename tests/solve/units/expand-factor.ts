import { numbers, type Solve } from '../check';
import { calc, maths, must, near, theOne } from '../j1-calc';

/** x の式の係数。値 3 つから ax² + bx + c を決め、ほかの x でも合うかを見る */
export const terms = (s: string): [number, number, number] => {
  const f = (x: number) => calc(s, { x });
  const [p, q, r] = [f(1), f(2), f(3)];
  const a = (r - 2 * q + p) / 2;
  const b = q - p - 3 * a;
  const c = p - a - b;
  must([4, 5, -2].every((x) => near(f(x), a * x * x + b * x + c)), 'x の二次式か');
  return [a, b, c].map((v) => Math.round(v * 1e6) / 1e6) as [number, number, number];
};

export default [
  ({ raw }) => { const [a, b, c] = terms(maths(raw)[0]); must(a === 0, '割ると一次式か'); return [b, c]; },
  ({ raw, fig }) => {
    const s = maths(raw)[0];
    must(numbers(fig.label.replaceAll('+ ', '')).slice(0, 2).join() === numbers(s.replaceAll('+ ', '')).join(), '図のたてと横が、問いと同じか');
    const [a, b, c] = terms(s);
    must(a === 1, 'x² の係数が 1 か');
    return [b, c];
  },
  ({ raw, rawOpts }) => { const want = terms(maths(raw)[0]); return theOne(rawOpts, (o) => terms(maths(o)[0]).join() === want.join()); },
  // 足して p、掛けて q になる 2 つの整数
  ({ raw }) => {
    const [a, p, q] = terms(maths(raw)[0]);
    must(a === 1 && q !== 0, 'x² の係数が 1 か');
    const hits = Array.from({ length: 401 }, (_, i) => i - 200).filter((v) => v <= p - v && v * (p - v) === q);
    must(hits.length === 1, '組が 1 つか');
    return [hits[0], p - hits[0]];
  },
  ({ nums: [one, a, two, b] }) => { must(one === 1 && two === 1 && a > b, '切り取れるか'); return a * a - b * b; },
] satisfies Solve[];
