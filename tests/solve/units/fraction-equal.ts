import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};

/** わり算の筆算。上の位から 1 けたずつ、割る数を何回引けるかを数えて並べる。小数第三位までに終わらないときは、小 5 には細かすぎる */
const byHand = (a: number, b: number) => {
  let [rest, out] = [a, ''];
  do {
    let times = 0;
    while (rest >= b) { rest -= b; times++; }
    out += out ? times : `${times}.`;
    rest *= 10;
  } while (rest && !/\.\d{3}$/.test(out));
  if (rest || out.endsWith('.')) throw new Error(`${a} ÷ ${b} は ${rest ? '小数第三位までに終わらない' : '整数になる'}`);
  return Number(out);
};

export default [
  // 下の帯を、上の帯と同じ長さになるまで、1 つずつぬる
  ({ ask, nums: [a, b, d], fig }) => {
    const [, down, top, under] = numbers(fig.label);
    if (down !== b || top !== a || under !== d) throw new Error(`問いと図がちがう: ${ask} ${fig.label}`);
    let n = 0;
    while (n * b < a * d) n++;
    if (n * b !== a * d) throw new Error(`ぴったりにならない: ${ask}`);
    return n;
  },
  ({ nums: [a, b] }) => a / b,
  // 等しく分けた 1 つ分。分数を小数で表すときは、分子 ÷ 分母の筆算
  ({ ask, raw, nums: [all, n, one] }) => {
    const asked = /^\$\{(\d+)\|(\d+)\}\$ を小数で表すと？$/.exec(raw);
    if (asked) return byHand(Number(asked[1]), Number(asked[2]));
    if (one !== 1) throw new Error(ask);
    return all / n;
  },
  // 0 から 1 までの目もりの数のうち、いくつ目か
  ({ fig }) => {
    const [all, at] = [(fig.to - fig.from) / fig.step, (fig.points[0][0] - fig.from) / fig.step].map((v) => { if (Math.abs(v - Math.round(v)) > 1e-9) throw new Error('印が、目もりの上に無い'); return Math.round(v); });
    if (fig.from !== 0 || fig.to !== 1 || fig.points.length !== 1) throw new Error('0 から 1 までの数直線ではない');
    return at / all;
  },
  // 2 つずつ、分母をそろえて (たすき掛けで) 比べる
  ({ ask, opts }) => {
    const all = opts.map(numbers);
    return only(ask, all.map(([a, b]) => all.every(([c, d]) => a * d >= c * b)));
  },
] satisfies Solve[];
