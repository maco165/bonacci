import { NumLine } from '../lib/charts';
import { n, num, type Drill } from '../lib/drill';
import { Geo, poly, txt } from '../lib/shapes';

/** [もとの長さ, 比べる長さ]。何倍かが、小数第 2 位までの小数になる */
const TAPES = [[2, 3], [2, 5], [2, 7], [4, 6], [4, 10], [4, 5], [4, 14], [4, 2], [4, 3], [5, 6], [5, 7], [5, 8], [5, 12], [5, 4], [5, 3], [8, 12], [8, 20], [8, 4], [8, 6], [10, 15], [10, 25], [10, 7]];

export default [
  // 100 分の 1 の位まで、数直線で読む
  (r) => {
    const [base, k] = [r.int(11, 87), r.int(1, 19, [10])];
    const [from, v] = [base / 10, base * 10 + k];
    return num('数直線の「あ」が表す数は？ それは、0.01 がいくつ集まった数？', [v / 100, v], `0.1 を 10 に分けているので、1 目もりは 0.01 です。${n(Math.floor(v / 10) / 10)} から ${v % 10} 目もり進んで ${n(v / 100)}。0.01 が ${v} 個です。`, {
      parts: [['あは'], ['0.01 が', '個']],
      fig: <NumLine from={from} to={(base + 2) / 10} step={0.01} label={0.1} points={[[v / 100, 'あ']]} fmt={() => `${n(from)} から ${k} 目もりの所`} />,
    });
  },
  // けた数のちがう、たし算とひき算
  (r) => {
    const [x, y, plus] = [r.int(31, 89, [40, 50, 60, 70, 80]), r.int(11, 28) * 10 + r.int(1, 9), r.pick([true, false])];
    const [a, b, ans] = [n(x / 10), n(y / 100), (plus ? x * 10 + y : x * 10 - y) / 100];
    return num(`${a} ${plus ? '+' : '−'} ${b} は？`, ans, `小数点の位置をそろえて、同じ位どうしを計算します。${a} は ${a}0 と見ます。$${a} ${plus ? '+' : '−'} ${b} = ${n(ans)}$`);
  },
  // 小数 × 整数
  (r) => {
    const [ask, unit] = r.pick([[(a: string, b: number) => `1 本 ${a} L のジュースが ${b} 本あります。全部で何 L？`, 'L'], [(a: string, b: number) => `1 周 ${a} km の池のまわりを、${b} 周走ります。全部で何 km？`, 'km'], [(a: string, b: number) => `1 個 ${a} kg の荷物が ${b} 個あります。全部で何 kg？`, 'kg']] as const);
    const k = r.pick([10, 100]);
    const b = r.int(3, 8);
    let a = r.int(12, 48);
    while ((a * b) % 10 === 0 || a % 10 === 0) a = r.int(12, 48);
    return num(ask(n(a / k), b), (a * b) / k, `${n(a / k)} は、${1 / k} が ${a} 個です。$${a} × ${b} = ${a * b}$ で、${1 / k} が ${a * b} 個になるので、$${n(a / k)} × ${b} = ${n((a * b) / k)}$`, { unit });
  },
  // 小数 ÷ 整数と、整数 ÷ 整数で商が小数になる計算
  (r) => {
    const [thing, unit] = r.pick([['リボン', 'm'], ['ひも', 'm'], ['ジュース', 'L'], ['米', 'kg']]);
    const ask = (all: number, people: number) => `${n(all)} ${unit} の${thing}を、${people} 人で等しく分けます。1 人分は何 ${unit}？`;
    if (r.pick([true, false])) {
      const people = r.int(3, 8);
      let one = r.int(4, 29);
      while ((one * people) % 10 === 0) one = r.int(4, 29);
      const all = one * people;
      return num(ask(all / 10, people), one / 10, `${n(all / 10)} は、0.1 が ${all} 個です。$${all} ÷ ${people} = ${one}$ で、0.1 が ${one} 個になるので、$${n(all / 10)} ÷ ${people} = ${n(one / 10)}$`, { unit });
    }
    const b = r.pick([2, 4, 5, 4]);
    let a = r.int(3, 19);
    while (a % b === 0) a = r.int(3, 19);
    const k = (a * 10) % b ? 100 : 10;
    return num(ask(a, b), a / b, `割り切れないときは、小さい位にくずして分け続けます。${a} は、${1 / k} が ${a * k} 個です。$${a * k} ÷ ${b} = ${(a * k) / b}$ なので、$${a} ÷ ${b} = ${n(a / b)}$`, { unit });
  },
  // 何倍かを、小数で表す
  (r) => {
    const [a, b] = r.pick(TAPES);
    const [first, second] = r.pick([['赤', '青'], ['青', '赤']]);
    const L = Math.max(a, b);
    const tape = (len: number, y: number, name: string) => {
      const c = name === '赤' ? 'red' : 'blue';
      return [poly([[0, y * L], [len, y * L], [len, (y + 0.12) * L], [0, (y + 0.12) * L]], { c, fill: c }), txt([len / 2, (y + 0.06) * L], `${len} m`)];
    };
    return num(`${first}いテープは ${a} m、${second}いテープは ${b} m です。${second}の長さは、${first}の何倍？`, b / a, `${first}の ${a} m を 1 と見ます。$${b} ÷ ${a} = ${n(b / a)}$ なので、${n(b / a)} 倍です。${b < a ? '短いほうを表すときは、1 より小さい数になります。' : ''}`, { unit: '倍', fig: <Geo box={[0, 0, L, L * 0.3]} max={140} label={`${first}いテープは ${a} m、${second}いテープは ${b} m`} items={[...tape(a, 0.18, first), ...tape(b, 0, second)]} /> });
  },
] satisfies Drill;
