import { Plane } from '../lib/charts';
import { co, n, num, pick, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range } from '../lib/svg';

const par = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
const list = (vs: number[]) => `$${vs.map(n).join(', ')}, …$`;

export default [
  // 等差数列の一般項。点の並びから読む
  (r) => {
    const d = r.signed(4);
    const a = d > 0 ? r.int(1, 6, [d]) : r.int(17, 22);
    const vs = range(1, 5).map((k) => a + d * (k - 1));
    return num('図は、等差数列の初めの 5 項です。第 $n$ 項 $a_n$ を、$n$ の式で書くと？', [d, a - d], `初項は ${a} で、となりとの差 (公差) は ${n(d)} です。第 $n$ 項までに公差を $n − 1$ 回足すので、$a_n = ${a} ${d < 0 ? '−' : '+'} ${Math.abs(d) === 1 ? '' : Math.abs(d)}(n − 1) = ${co(d)}n${term(a - d)}$。$n$ の係数が ${n(d)}、残りが ${n(a - d)}`, {
      neg: true, parts: [['$a_n =$', '$n +$'], ['']],
      fig: <Plane x={[0, 6]} y={[0, 26]} h={200} num={1} yt={[]} grid={[1, 5]} names={['$n$', '$a_n$']} points={vs.map((v, i) => ({ at: [i + 1, v], name: n(v), d: [0, -8] }))} label={`横が $n$、たてが $a_n$ の点。左から順に、高さは ${vs.map(n).join('、')}`} />,
    });
  },
  // 等比数列の一般項
  (r) => {
    const [a, q] = [r.int(2, 7), r.pick([2, 3, 4, -2, -3])];
    const vs = range(0, 3).map((k) => a * q ** k);
    return pick(`数列 ${list(vs)} の第 $n$ 項は？`, [`$${a} × ${par(q)}^{n−1}$`, `$${a} × ${par(q)}^n$`, `$${par(a * q)}^{n−1}$`, `$${a} ${vs[1] < a ? '−' : '+'} ${Math.abs(vs[1] - a)}(n − 1)$`], `となりへ進むたびに ${n(q)} 倍になる、等比数列です。初項の ${a} に、${n(q)} を $n − 1$ 回掛けるので、$${a} × ${par(q)}^{n−1}$`);
  },
  // 等差数列の和と、等比数列の和
  (r) => {
    if (r.pick([true, false])) {
      const [a, d, m] = [r.int(1, 9), r.int(2, 6), r.pick([10, 12, 15, 20, 21, 30])];
      const last = a + d * (m - 1);
      return num(`初項 ${a}、公差 ${d} の等差数列の、初めの ${m} 項の和は？`, ((a + last) * m) / 2, `第 ${m} 項は $${a} + ${d} × ${m - 1} = ${last}$ です。逆の順に並べて足すと、$${a} + ${last} = ${a + last}$ が ${m} 組できます。その半分なので、$${a + last} × ${m} ÷ 2 = ${((a + last) * m) / 2}$`);
    }
    const [a, q] = [r.int(1, 5), r.pick([2, 3])];
    const m = q === 2 ? r.int(5, 8) : r.int(4, 5);
    const sum = (a * (q ** m - 1)) / (q - 1);
    return num(`初項 ${a}、公比 ${q} の等比数列の、初めの ${m} 項の和は？`, sum, `和を $S$ とすると、$${q}S − S$ では、あいだの項が打ち消し合います。残るのは $${a} × ${q}^${m} − ${a} = ${a * q ** m - a}$ で、これが $${q === 2 ? '' : q - 1}S$ なので、和は ${sum}`);
  },
  // ∑ の計算
  (r) => {
    const m = r.int(5, 12);
    if (r.pick([true, true, false])) {
      const [a, b] = [r.int(2, 5), r.signed(5)];
      const s = (m * (m + 1)) / 2;
      return num(`$∑_{k=1}^{${m}} (${a}k${term(b)})$ の値は？`, a * s + b * m, `$k$ の和と、${n(b)} の和に分けます。$k$ の和は $${fr(`${m} × ${m + 1}`, 2)} = ${s}$ で、${n(b)} は ${m} 個です。$${a} × ${s} ${b < 0 ? '−' : '+'} ${Math.abs(b)} × ${m} = ${a * s + b * m}$`);
    }
    return num(`$∑_{k=1}^{${m}} k^2$ の値は？`, (m * (m + 1) * (2 * m + 1)) / 6, `2 乗の和の式 $∑_{k=1}^n k^2 = ${fr('n(n + 1)(2n + 1)', 6)}$ に、$n = ${m}$ を入れます。$${fr(`${m} × ${m + 1} × ${2 * m + 1}`, 6)} = ${(m * (m + 1) * (2 * m + 1)) / 6}$`);
  },
  // 階差数列
  (r) => {
    const [a, p, d, m] = [r.int(1, 6), r.int(1, 5), r.int(1, 4), r.pick([10, 11, 16, 21])];
    const at = (k: number) => a + p * (k - 1) + (d * (k - 1) * (k - 2)) / 2;
    const last = p + d * (m - 2);
    return num(`数列 ${list(range(1, 5).map(at))} の第 ${m} 項は？ となりとの差が、等差数列になっています。`, at(m), `となりとの差 (階差数列) は ${list(range(1, 4).map((k) => at(k + 1) - at(k)))} です。第 ${m} 項までに足す差は ${m - 1} 個で、最後の差は $${p} + ${d} × ${m - 2} = ${last}$。差の和は $(${p} + ${last}) × ${m - 1} ÷ 2 = ${at(m) - a}$ なので、$${a} + ${at(m) - a} = ${at(m)}$`);
  },
] satisfies Drill;
