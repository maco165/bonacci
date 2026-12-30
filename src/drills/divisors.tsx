import { NumLine } from '../lib/charts';
import { lcm, num, pick, type Drill } from '../lib/drill';
import { Geo, poly, seg } from '../lib/shapes';
import { range } from '../lib/svg';

const divisors = (v: number) => range(1, v).filter((d) => v % d === 0);
const ODD = [1, 3, 5, 7, 9];
const EVEN = [2, 4, 6, 8];

export default [
  // 掛けてもとの数になる組で、約数をもれなく数える
  (r) => {
    const v = r.pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45]);
    const all = divisors(v);
    const pairs = all.filter((d) => d * d <= v);
    return num(`${v} の約数は、全部で何個？`, all.length, `掛けて ${v} になる組は、${pairs.map((d) => `$${d} × ${v / d}$`).join('、')} です。${pairs.some((d) => d * d === v) ? '同じ数は 1 回だけ数えます。' : ''}約数は ${all.join(', ')} の ${all.length} 個です。`, { unit: '個' });
  },
  // 数直線の上で、倍数を数える
  (r) => {
    const [d, to] = [r.int(6, 9), r.pick([40, 50, 60])];
    const k = Math.floor(to / d);
    return num(`1 から ${to} までの整数の中に、${d} の倍数は何個ある？`, k, `${d} に整数を掛けた数が、${d} の倍数です。$${d} × ${k} = ${d * k}$ は入り、$${d} × ${k + 1} = ${d * (k + 1)}$ は ${to} をこえます。だから ${k} 個です。`, {
      unit: '個',
      fig: <NumLine from={0} to={to} step={1} label={10} points={[1, 2].map((i): [number, string] => [d * i, String(d * i)])} fmt={(v) => `小さい方から ${v / d} 番目の倍数`} />,
    });
  },
  // 偶数と奇数は、一の位で見分ける
  (r) => {
    const odd = r.int(0, 1) === 1;
    const [want, other] = odd ? [ODD, EVEN] : [EVEN, ODD];
    const last = r.pick(want);
    const right = r.pick(other) * 100 + r.pick(other) * 10 + last;
    const wrong = r.shuffle(other).slice(0, 3).map((e) => r.pick(want) * 100 + r.pick(want) * 10 + e);
    return pick(`${odd ? '奇数' : '偶数'}は、どれ？`, [right, ...wrong], `10 の集まりは 2 で割り切れるので、一の位だけを見ます。一の位が ${last} の ${right} は、2 で${odd ? '割ると 1 あまる奇数' : '割り切れる偶数'}です。`);
  },
  // 最大公約数を使う場面
  (r) => {
    const [g, [p, q]] = [r.int(4, 8), r.pick([[2, 3], [3, 4], [3, 5], [2, 5]])];
    const [a, b] = [g * p, g * q];
    return num('この紙を、あまりが出ないように、同じ大きさの正方形に切り分けます。いちばん大きい正方形の 1 辺は何 cm？', g, `1 辺の長さは、${a} と ${b} の公約数です。公約数 ${divisors(g).join(', ')} の中で、いちばん大きい ${g} が最大公約数です。1 辺は ${g} cm です。`, {
      unit: 'cm',
      fig: <Geo box={[0, 0, b, a]} max={180} label={`たて ${a} cm、横 ${b} cm の長方形の紙`} items={[poly([[0, 0], [b, 0], [b, a], [0, a]], { c: 'blue', fill: 'blue' }), seg([0, 0], [0, a], { c: 'blue', name: `${a} cm` }), seg([0, 0], [b, 0], { c: 'blue', name: `${b} cm` })]} />,
    });
  },
  // 最小公倍数を使う場面
  (r) => {
    const [a, b] = r.shuffle(r.pick([[6, 8], [6, 9], [8, 12], [10, 15], [9, 12], [4, 10], [12, 15], [10, 12], [6, 15], [12, 18]]));
    const [m, big, small] = [lcm(a, b), Math.max(a, b), Math.min(a, b)];
    return num(`バスは ${a} 分ごと、電車は ${b} 分ごとに出ます。いま、同時に出ました。次に同時に出るのは何分後？`, m, `${big} の倍数を、${range(1, m / big).map((i) => i * big).join(', ')} と順に見ます。${small} の倍数でもある、いちばん小さい数は ${m} です。これが最小公倍数で、${m} 分後です。`, { unit: '分後' });
  },
] satisfies Drill;
