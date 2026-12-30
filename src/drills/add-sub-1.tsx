import { num, pick, type Drill } from '../lib/drill';
import { C, range, Svg } from '../lib/svg';

/** 10 個入る箱を 2 つ並べて、玉を入れる。右の玉は、another のときだけ赤い */
const Boxes = ({ left, right, another }: { left: number; right: number; another?: boolean }) => (
  <Svg h={74} label={`10 個入る箱が 2 つ。左の箱に ${left} 個、右の箱に ${right} 個`}>
    {[left, right].map((n, k) => (
      <g key={k} transform={`translate(${12 + k * 171} 7)`}>
        <path d="M0 0h145v60H0zM0 30h145M29 0v60M58 0v60M87 0v60M116 0v60" fill="none" stroke={C.soft} stroke-width="1.500" />
        {range(0, n - 1).map((i) => <circle key={i} cx={14.5 + (i % 5) * 29} cy={i < 5 ? 15 : 45} r="10.500" fill={k && another ? C.red : C.blue} />)}
      </g>
    ))}
  </Svg>
);
type Story = (a: number, b: number) => [ask: string, why: string];
const PLUS: Story[] = [
  (a, b) => [`あめが ${a} 個あります。${b} 個もらいました。全部の数を求める式は？`, `もらった分だけ増えるので、たし算です。$${a} + ${b} = ${a + b}$ で、${a + b} 個になります。`],
  (a, b) => [`青い車が ${a} 台、赤い車が ${b} 台あります。合わせた数を求める式は？`, `2 つを合わせるので、たし算です。$${a} + ${b} = ${a + b}$ で、${a + b} 台です。`],
];
const MINUS: Story[] = [
  (a, b) => [`折り紙が ${a} 枚あります。${b} 枚使いました。残りの数を求める式は？`, `使った分だけ減るので、ひき算です。$${a} − ${b} = ${a - b}$ で、残りは ${a - b} 枚です。`],
  (a, b) => [`赤い花が ${a} 本、白い花が ${b} 本あります。数のちがいを求める式は？`, `多いほうから、少ないほうを引きます。$${a} − ${b} = ${a - b}$ で、ちがいは ${a - b} 本です。`],
];

export default [
  (r) => {
    const a = r.int(6, 9);
    const [b, make] = [r.int(11 - a, 9), 10 - a];
    return num(`$${a} + ${b}$ は？`, a + b, `${b} を ${make} と ${b - make} に分けます。$${a} + ${make} = 10$ を先に作り、残りを足して $10 + ${b - make} = ${a + b}$`, { fig: <Boxes left={a} right={b} another /> });
  },
  (r) => {
    const b = r.int(5, 9);
    const o = r.int(1, b - 1);
    return num(`$${10 + o} − ${b}$ は？`, 10 + o - b, `${10 + o} を 10 と ${o} に分けます。10 から引いて $10 − ${b} = ${10 - b}$。残しておいた ${o} と合わせて、$${10 - b} + ${o} = ${10 + o - b}$`, { fig: <Boxes left={10} right={o} /> });
  },
  (r) => {
    const plus = r.int(0, 1) === 1;
    const [a, b] = plus ? [r.int(6, 9), r.int(2, 5)] : [r.int(11, 15), r.int(4, 9)];
    const [ask, why] = r.pick(plus ? PLUS : MINUS)(a, b);
    return pick(ask, plus ? [`$${a} + ${b}$`, `$${a} − ${b}$`, `$${b} − ${a}$`] : [`$${a} − ${b}$`, `$${a} + ${b}$`, `$${b} − ${a}$`], why);
  },
  // 10 のまとまりどうし、ばらどうしで計算する
  (r) => {
    const [t, plus] = [r.int(2, 8), r.int(0, 1) === 1];
    if (r.int(0, 1)) {
      const k = plus ? r.int(1, 9 - t) : r.int(1, t - 1);
      const [now, sign] = plus ? [t + k, '+'] : [t - k, '−'];
      return num(`$${t}0 ${sign} ${k}0$ は？`, now * 10, `10 のまとまりで考えます。${t} つ${plus ? `と ${k} つを合わせて` : `から ${k} つ取って`}、10 が ${now} つ。$${t}0 ${sign} ${k}0 = ${now}0$`);
    }
    const [o, k] = plus ? [r.int(1, 5), r.int(1, 4)] : [r.int(4, 9), r.int(1, 3)];
    const [now, sign] = plus ? [o + k, '+'] : [o - k, '−'];
    return num(`$${t}${o} ${sign} ${k}$ は？`, t * 10 + now, `${t}${o} は、${t}0 と ${o} です。ばらだけを計算して $${o} ${sign} ${k} = ${now}$。${t}0 と合わせて ${t}${now} です。`);
  },
  (r) => {
    const [a, b] = [r.int(4, 9), r.int(3, 9)];
    return num(`A さんは、前から ${a} 番目に並んでいます。A さんの後ろには ${b} 人います。全部で何人？`, a + b, `前から ${a} 番目なので、A さんまでに ${a} 人います。後ろの ${b} 人を足して、$${a} + ${b} = ${a + b}$`, { unit: '人' });
  },
] satisfies Drill;
