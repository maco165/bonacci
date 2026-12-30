import type { Solve } from '../check';
import { alike, calc, maths, must, near, only, rule } from './lib/calc';

export default [
  // 角の値をそのまま計算し、選択肢の値とくらべる
  ({ raw, rawOpts }) => { const v = calc(maths(raw)[0]); return only(rawOpts.map((o) => near(calc(maths(o)[0]), v))); },
  // 直角三角形の横と高さから角を出して、足すか引くかする
  ({ raw, fig }) => {
    const [a, b] = [...fig.label.matchAll(/横 (\d+)、高さ (\d+)、斜辺 (\d+)/g)].map((m) => m.slice(1).map(Number));
    must([a, b].every(([w, h, s]) => w * w + h * h === s * s), fig.label);
    return calc(maths(raw).at(-1)!, { α: Math.atan2(a[1], a[0]), β: Math.atan2(b[1], b[0]) });
  },
  // cos² θ が分かれば、cos 2θ = 2 cos² θ − 1
  ({ raw }) => {
    const [name, v] = maths(raw)[0].split(' θ = ');
    const c2 = name === 'cos' ? calc(v) ** 2 : 1 - calc(v) ** 2;
    must(maths(raw)[1] === 'cos 2θ', raw);
    return 2 * c2 - 1;
  },
  // どの x でも、もとの式と同じ値になる選択肢
  ({ raw, fig, rawOpts }) => {
    const f = rule(maths(raw)[0]);
    const [x, y] = fig.points[0].at; // 赤い線の先は (sin の係数, cos の係数)
    must(near(f(Math.PI / 2), x) && near(f(0), y) && near(fig.segs.at(-1).b[0], x) && near(fig.segs.at(-1).b[1], y), fig.label);
    const [, px, py] = /点 \((.+), (.+)\) を結んだ/.exec(fig.label)!;
    must(near(calc(px), x) && near(calc(py), y), fig.label);
    return only(rawOpts.map((o) => alike(rule(maths(o)[0]), f)));
  },
  // 真ん中の高さから、√(a² + b²) だけ上か下
  ({ ask, raw }) => {
    const f = rule(maths(raw)[0]);
    const mid = (f(0) + f(Math.PI)) / 2;
    const size = Math.hypot(f(Math.PI / 2) - mid, f(0) - mid);
    const best = ask.includes('最大値') ? mid + size : mid - size;
    for (let x = 0; x < 6.3; x += 0.05) must(ask.includes('最大値') ? f(x) <= best + 1e-9 : f(x) >= best - 1e-9, ask);
    return best;
  },
] satisfies Solve[];
