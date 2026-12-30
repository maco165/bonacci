import { co, expr, lcm, n, num, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Geo, poly, seg } from '../lib/shapes';
import { boxes, Scale } from '../plays/balance';

const SHARES: [string, string][] = [['折り紙', '枚'], ['あめ', '個'], ['色鉛筆', '本'], ['クッキー', '枚']];

export default [
  // 天びんのつり合いを、式にして解く
  (r) => {
    const [a, x, b] = [r.int(2, 4), r.int(2, 9), r.int(2, 9)];
    const c = a * x + b;
    return num(`天びんがつり合っています。箱は、どれも $x$ g です。$x$ は？`, x, `式にすると $${a}x + ${b} = ${c}$。両方から ${b} g 取ると $${a}x = ${a * x}$ です。両方を ${a} で割って、$x = ${x}$`, {
      unit: 'g',
      fig: <Scale left={[boxes(a), [{ g: b }]]} right={[[{ g: c }]]} label={`つり合っている天びん。左の皿に x g の箱が ${a} 個と ${b} g のおもり、右の皿に ${c} g のおもり`} />,
    });
  },
  // かっこを外して、移項する
  (r) => {
    const [x, a, b] = [r.signed(6), r.int(2, 5), r.signed(4)];
    const c = r.int(-4, a - 2, [0]);
    const d = a * (x + b) - c * x;
    return num(`$${a}(${expr([1, b])}) = ${expr([c, d])}$ を解くと、$x$ は？`, x, `かっこを外すと $${expr([a, a * b])} = ${expr([c, d])}$。文字の項を左へ、数の項を右へ移項して、$${a - c}x = ${n(d - a * b)}$。両辺を ${a - c} で割って、$x = ${n(x)}$`, { neg: true });
  },
  // 分母を払う
  (r) => {
    const [p, q] = r.pick([[2, 3], [2, 5], [3, 4], [3, 6], [4, 6], [2, 6], [3, 5]]);
    const m = lcm(p, q);
    const [x, b] = [m * r.pick([-2, -1, 1, 2]), r.signed(4)];
    const d = x / p + b - x / q;
    const [s, t] = [m / p, m / q];
    return num(`$${fr('x', p)}${term(b)} = ${fr('x', q)}${term(d)}$ を解くと、$x$ は？`, x, `両辺に ${m} を掛けると、分母が消えます。$${co(s)}x${term(m * b)} = ${co(t)}x${term(m * d)}$。移項して $${co(s - t)}x = ${n(m * (d - b))}$${s - t > 1 ? `。両辺を ${s - t} で割って、$x = ${n(x)}$` : ' です。'}`, { neg: true });
  },
  // 比例式
  (r) => {
    const [a, b] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [5, 8]]);
    const k = r.pick([1.5, 2, 3].filter((v) => Number.isInteger(a * v) && Number.isInteger(b * v)));
    const [x, w] = [a * k, b * k];
    const box = (left: number, wide: number, tall: number, name: string) => [
      poly([[left, 0], [left + wide, 0], [left + wide, tall], [left, tall]], { c: 'blue', fill: 'blue' }),
      seg([left, 0], [left + wide, 0], { c: 'blue', name }),
    ];
    const gap = w * 0.2;
    return num('2 つの長方形は、たてと横の比が同じです。$x$ は？', x, `比例式は、$x : ${w} = ${a} : ${b}$ です。外側の 2 つの積と、内側の 2 つの積は等しいので、$${b}x = ${w * a}$ で、$x = ${x}$`, {
      unit: 'cm',
      fig: <Geo box={[-w * 0.2, 0, b + gap + w * 1.2, x]} max={190} label={`たて ${a} cm、横 ${b} cm の長方形と、それを大きくした、たて x cm、横 ${w} cm の長方形`} items={[...box(0, b, a, `${b} cm`), seg([0, a], [0, 0], { c: 'blue', name: `${a} cm` }), ...box(b + gap, w, x, `${w} cm`), seg([b + gap + w, 0], [b + gap + w, x], { c: 'blue', name: '$x$ cm' })]} />,
    });
  },
  // 文章から、式を立てる
  (r) => {
    const [what, by] = r.pick(SHARES);
    const [people, p, step] = [r.int(5, 12), r.int(3, 6), r.int(1, 3)];
    const q = p + step;
    const over = r.int(1, people * step - 1);
    const short = people * step - over;
    return num(`何人かで${what}を分けます。1 人に ${p} ${by}ずつだと ${over} ${by}余り、${q} ${by}ずつだと ${short} ${by}足りません。何人で分ける？`, people, `人数を $x$ 人とすると、${what}の数は 2 通りの式で表せます。$${p}x + ${over} = ${q}x − ${short}$。移項すると $${step > 1 ? `${step}x = ${over + short}$ で、$` : ''}x = ${people}$ です。`, { unit: '人' });
  },
] satisfies Drill;
