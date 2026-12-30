import { lcm, num, type Drill } from '../lib/drill';
import { Geo, poly, seg } from '../lib/shapes';
import { range } from '../lib/svg';

/** 互除法の式を順に並べる。84 = 36 × 2 + 12 の形 */
const chain = (a: number, b: number): string[] => (b ? [`$${a} = ${b} × ${Math.floor(a / b)} + ${a % b}$`, ...chain(b, a % b)] : []);
/** 2 進法で 1 のある位。11 なら 8, 2, 1 */
const ones = (v: number) => range(0, 6).map((i) => 2 ** (6 - i)).filter((p) => v & p);
/** 素因数分解 */
const primes = (v: number) => [2, 3, 5, 7].map((p): [number, number] => { let e = 0; while (v % p === 0) { v /= p; e++; } return [p, e]; }).filter(([, e]) => e);

export default [
  // 2 進法を読む
  (r) => {
    const v = r.pick(range(5, 31).filter((x) => ones(x).length > 1));
    const s = v.toString(2);
    return num(`$${s}_{(2)}$ を、10 進法で表すと？`, v, `2 進法の位は、右から 1、2、4、8${s.length > 4 ? '、16' : ''} です。1 のある位を足して、$${ones(v).join(' + ')} = ${v}$ です。`);
  },
  // 約数と倍数。余りの性質
  (r) => {
    const kind = r.int(1, 4);
    if (kind === 1) {
      const v = r.pick([12, 18, 20, 24, 28, 36, 40, 45, 48, 50, 54, 60, 72, 75, 80, 90, 96, 100, 108, 120]);
      const ps = primes(v);
      const total = ps.reduce((t, [, e]) => t * (e + 1), 1);
      return num(`${v} の正の約数は、全部で何個？`, total, `素因数分解は $${v} = ${ps.map(([p, e]) => (e > 1 ? `${p}^${e}` : p)).join(' × ')}$ です。どの素数を何個使うかで約数が決まります。0 個も選べるので、$${ps.map(([, e]) => e + 1).join(' × ')} = ${total}$ 個です。`, { unit: '個' });
    }
    if (kind === 2) {
      const [a, b, c] = [r.int(1, 9), r.int(0, 9), r.int(0, 9)];
      const sum = a + b + c;
      const box = (9 - (sum % 9)) % 9;
      // 0 と 9 のどちらも入ってしまう数は避ける
      if (box) return num(`4 けたの数 ${a}□${b}${c} は、9 の倍数です。□ に入る数字は？`, box, `9 の倍数は、各位の数の和も 9 の倍数です。$${a} + ${b} + ${c} = ${sum}$ なので、${box} を入れると和が ${sum + box} になります。`);
    }
    if (kind === 3) {
      const [m, k] = r.pick([[3, 2], [4, 3], [5, 2], [5, 3], [7, 2], [7, 3], [5, 4], [7, 4]]);
      const g = r.int(4, 12);
      const all = g * g * m * k;
      return num(`2 つの自然数の積が ${all}、最大公約数が ${g} です。最小公倍数は？`, all / g, `2 つの数の積は、最大公約数と最小公倍数の積に等しくなります。だから、$${all} ÷ ${g} = ${all / g}$ です。`);
    }
    const m = r.pick([5, 6, 7, 8, 9, 11]);
    const [p, q] = r.some(2, 2, m - 1);
    const left = (p * q) % m;
    return num(`整数 $a$ を ${m} で割ると ${p} 余り、$b$ を ${m} で割ると ${q} 余ります。$ab$ を ${m} で割った余りは？`, left, `積の余りは、余りどうしの積で決まります。$${p} × ${q} = ${p * q}$ で、$${p * q} = ${m} × ${Math.floor((p * q) / m)} + ${left}$ なので、余りは ${left} です。`);
  },
  // 互除法
  (r) => {
    const [m, k] = r.pick([[7, 3], [8, 5], [11, 4], [13, 5], [17, 7], [9, 4], [12, 5], [15, 4], [19, 8]]);
    const g = r.int(6, 19);
    const [a, b] = [g * m, g * k];
    return num(`互除法で求めます。${a} と ${b} の最大公約数は？`, g, `割った数を、余りで割っていきます。${chain(a, b).join('、')}。余りが 0 になったときの、割った数 ${g} です。`);
  },
  // 2 進法で書く
  (r) => {
    const v = r.int(5, 31, [8, 16]);
    const s = v.toString(2);
    return num(`${v} を 2 進法で表すと？ 0 と 1 だけで答えます。`, Number(s), `大きい位から取り出すと、$${v} = ${ones(v).join(' + ')}$ です。使った位に 1、使わない位に 0 を書いて、$${s}_{(2)}$ です。`);
  },
  // 図で、最大公約数と最小公倍数を使う
  (r) => {
    const [m, k] = r.pick([[3, 2], [4, 3], [5, 2], [5, 3], [7, 3], [5, 4], [7, 4], [8, 3]]);
    const tile = r.pick([true, false]);
    const g = tile ? r.int(2, 6) : r.int(6, 15);
    const [a, b] = [g * m, g * k];
    const fig = (
      <Geo box={[0, 0, a * 1.14, b]} max={tile ? 130 : 190} label={`たて ${b} cm、横 ${a} cm の長方形`} items={[
        poly([[0, 0], [a, 0], [a, b], [0, b]], { c: 'blue', fill: 'blue' }),
        seg([0, b], [a, b], { c: 'blue', name: `${a} cm`, side: -1, gap: 12 }), seg([a, 0], [a, b], { c: 'blue', name: `${b} cm`, gap: 8 }),
      ]} />
    );
    if (tile) return num('図のタイルを、同じ向きにすき間なく並べて、正方形を作ります。いちばん小さい正方形の 1 辺は、何 cm？', lcm(a, b), `1 辺は、${a} と ${b} の両方の倍数です。いちばん小さいのは最小公倍数で、$${a} × ${k} = ${b} × ${m} = ${lcm(a, b)}$ です。`, { unit: 'cm', fig });
    return num('図の長方形に、同じ大きさの正方形を、すき間なくしきつめます。正方形の 1 辺は、最大で何 cm？', g, `1 辺は、${a} と ${b} の両方を割り切る長さです。いちばん大きいのは、最大公約数の ${g} です。横に ${m} 枚、たてに ${k} 枚並びます。`, { unit: 'cm', fig });
  },
] satisfies Drill;
