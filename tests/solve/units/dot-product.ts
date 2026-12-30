import type { Shown } from '../asked';
import type { Solve } from '../check';
import { maths, must, near, numbers, only, pair, real, strokes, words } from './lib/m3c';

const dot = (a: number[], b: number[]) => a.reduce((s, v, k) => s + v * b[k], 0);
const long = (a: number[]) => Math.sqrt(dot(a, a));
/** (3, −4, t) のように文字の入った組を、t の値を決めて数にする */
const list = (s: string, t: number) => /\((.+)\)/.exec(s)![1].split(', ').map((v) => real(v, { t }));
/** 内積が 0 になる t。t = 0 と t = 1 のときの内積から出す */
const square = (a: string, b: string) => { const [p, q] = [0, 1].map((t) => dot(list(a, t), list(b, t))); must(p !== q, `t が決まらない: ${a} ${b}`); return -p / (q - p); };
/** |a + kb| の 2 乗。大きさと内積が問いのとおりになる 2 つのベクトルを座標で作り、足したベクトルの長さを測る */
const measured = (raw: string) => {
  const all = maths(raw);
  const [p, q, d] = ['¦~a¦', '¦~b¦', '~a·~b'].map((name, k) => { const [left, right] = all[k].split(' = '); must(left === name, `${name} が、${k + 1} 番目に無い: ${raw}`); return real(right); });
  must(Math.abs(d) <= p * q, `内積が、大きさの積をこえる: ${raw}`);
  const [a, b] = [[p, 0], [d / p, Math.sqrt(q * q - (d / p) ** 2)]];
  must(near(long(a), p) && near(long(b), q) && near(dot(a, b), d), `大きさか内積が、問いとちがう: ${raw}`);
  const inside = /^¦(.+)¦\^2$/.exec(all[3])![1];
  return long([0, 1].map((k) => real(inside, { a: a[k], b: b[k] }))) ** 2;
};

/** 矢印が説明のとおりで、名前が、それぞれの矢印の先のそばにあるか */
const drawn = (g: Shown, tips: number[][]) => {
  const [lines, names] = [strokes(g), words(g)];
  return lines.length === tips.length && names.length === tips.length && tips.every((p, k) => lines[k].a.join() === '0,0' && lines[k].b.join() === p.join() && names[k].s === ['$~a$', '$~b$'][k] && Math.hypot(names[k].at[0] - p[0], names[k].at[1] - p[1]) < 0.6);
};

export default [
  ({ fig }) => {
    const [ax, ay, bx, by] = numbers(fig.label);
    must(drawn(fig, [[ax, ay], [bx, by]]), `図と説明が合わない: ${fig.label}`);
    return dot([ax, ay], [bx, by]);
  },
  ({ raw, nums }) => {
    if (raw.includes('内積')) return nums[0] * nums[1] * Math.cos((nums[2] * Math.PI) / 180);
    if (raw.includes('^2')) return measured(raw);
    const [a, b] = maths(raw).map(pair);
    return (Math.acos(dot(a, b) / (long(a) * long(b))) * 180) / Math.PI;
  },
  // 長さが同じなら、内積の大小は cos θ の大小と同じ
  ({ raw, figs }) => {
    const cos = figs.map((g) => Math.cos((numbers(g.label)[0] * Math.PI) / 180));
    if (raw.includes('ちょうど 0')) return only(cos.map((c) => Math.abs(c) < 1e-9));
    const goal = raw.includes('いちばん小さい') ? Math.min(...cos) : Math.max(...cos);
    return only(cos.map((c) => Math.abs(c - goal) < 1e-9));
  },
  ({ raw }) => {
    if (raw.includes('垂直')) return square(maths(raw)[0], maths(raw)[1]);
    const [a, b] = maths(raw).map(pair);
    must(a.length === 3 && b.length === 3, raw);
    return raw.includes('距離') ? long(a.map((v, k) => v - b[k])) : dot(a, b);
  },
  ({ raw, fig }) => { const [x, y] = numbers(fig.label); must(drawn(fig, [[x, y]]), `図と説明が合わない: ${fig.label}`); return square(`(${`${x}, ${y}`.replaceAll('-', '−')})`, maths(raw)[1]); },
] satisfies Solve[];
