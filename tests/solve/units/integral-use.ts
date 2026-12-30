import { numbers, type Asked, type Solve } from '../check';
import { area, fnOf, maths, must, near } from './lib/m3c';

/** 「e」「e²」「log 3」「π」を数にする */
const edge = (s: string) => {
  if (s === 'e') return Math.E;
  if (s === 'e²') return Math.E ** 2;
  if (s === 'π') return Math.PI;
  const m = /^(log )?(\d+)$/.exec(s);
  if (!m) throw new Error(`読めない端: ${s}`);
  return m[1] ? Math.log(Number(m[2])) : Number(m[2]);
};
/** 図の曲線と、色の付いた範囲。説明の範囲と、塗った範囲が同じかも見る */
const shaded = ({ raw, fig }: Asked) => {
  const f = fnOf(maths(raw).find((s) => s.startsWith('y = '))!);
  const [from, to] = /x が (.+?) から (.+?) まで、x 軸との間に色が付いている/.exec(fig.label)!.slice(1).map(edge);
  const fill = fig.fill[0];
  must(near(fill.from, from) && near(fill.to, to), `色の付いた範囲が、説明とちがう: ${fig.label}`);
  must([0.1, 0.5, 0.9].every((k) => { const x = from + (to - from) * k; return near(fill.f(x), f(x)) && near(fig.curves[0].f(x), f(x)); }), `図が、式とちがう: ${fig.label}`);
  return { f, from, to };
};

/** 曲線の長さは時間がかかるので、同じ問題では計算し直さない */
const known = new Map<string, number>();

export default [
  (q) => { const { f, from, to } = shaded(q); return area(f, from, to); },
  // 半径 y のうすい円板を、足し合わせる
  (q) => { const { f, from, to } = shaded(q); return area((x) => f(x) ** 2, from, to); },
  // 水面の面積を、深さ 0 から足し合わせる
  ({ raw, nums }) => { const m = /水面の面積は \$\((.+?)\)\$ cm²/.exec(raw)!; return area(fnOf(m[1]), 0, nums.at(-1)!); },
  // 曲線の上の点を細かく取り、となりどうしの距離を足す
  ({ raw }) => {
    if (known.has(raw)) return known.get(raw)!;
    const [curve, range] = maths(raw);
    const [f, [from, , to]] = [fnOf(curve), range.split(' ≤ ')];
    const [a, b] = [edge(from), edge(to)];
    const n = 20000;
    let [total, x0, y0] = [0, a, f(a)];
    for (let k = 1; k <= n; k++) { const x = a + ((b - a) * k) / n; const y = f(x); total += Math.hypot(x - x0, y - y0); [x0, y0] = [x, y]; }
    known.set(raw, total);
    return total;
  },
  // 高さ x での切り口は、半径 √(r² − x²) の円
  ({ raw, fig }) => {
    const [r, d = 0] = numbers(fig.label);
    const said = numbers(raw);
    must(said[0] === r && (d ? said[1] === d : raw.includes('中心を通る平面') && raw.includes('半球')), `図と問いの数がちがう: ${raw} ${fig.label}`);
    return area((x) => r * r - x * x, d, r);
  },
] satisfies Solve[];
