import type { P2 } from '../lib/charts';
import { num, type Drill } from '../lib/drill';
import { ang, Geo, polar, poly, seg, txt } from '../lib/shapes';

const KANJI: Record<number, string> = { 5: '五', 6: '六', 7: '七', 8: '八', 9: '九', 10: '十', 12: '十二' };
const O: P2 = [0, 0];
const tan = (deg: number) => Math.tan((deg * Math.PI) / 180);
const sin = (deg: number) => Math.sin((deg * Math.PI) / 180);

export default [
  // 対頂角
  (r) => {
    const [a, b] = [r.int(6, 15) * 5, r.int(6, 15) * 5];
    const x = 180 - a - b;
    const through = (deg: number) => seg(polar(O, 3.3, deg + 180), polar(O, 3.3, deg));
    return num('図の $∠x$ は何度？', x, `向かい合う角 (対頂角) は等しいので、${b}° の角の向かい側も ${b}° です。一直線は 180° なので、$180 − ${a} − ${b} = ${x}$`, {
      unit: '度',
      fig: <Geo box={[-3.6, -2.9, 3.6, 2.9]} max={210} label={`1 点で交わる 3 本の直線。そのうち 1 本の上側に、${a}° の角、印の無い角、∠x がこの順に並ぶ。印の無い角の向かい側の角が ${b}°`} items={[through(0), through(a), through(a + b), ang(polar(O, 1, 0), O, polar(O, 1, a), { name: `${a}°` }), ang(polar(O, 1, 180 + a), O, polar(O, 1, 180 + a + b), { name: `${b}°` }), ang(polar(O, 1, a + b), O, polar(O, 1, 180), { name: '$x$', c: 'blue', n: 2 })]} />,
    });
  },
  // 平行線の同位角・錯角
  (r) => {
    const t = r.pick([50, 55, 60, 65, 70, 75, 80, 100, 105, 110, 115, 120, 125, 130]);
    const [s, q] = r.pick([[0, 0], [1, 1], [2, 0], [3, 1], [0, 1], [1, 0], [2, 1], [3, 0]]);
    const [P, Q]: P2[] = [[2.2 / tan(t), 2.2], O];
    const size = (i: number) => (i % 2 ? 180 - t : t);
    const dir = [0, t, 180, 180 + t, 360];
    const mark = (o: P2, i: number, name: string, blue?: boolean) => ang(polar(o, 1, dir[i]), o, polar(o, 1, dir[i + 1]), { name, ...(blue ? { c: 'blue' as const, n: 2 } : {}) });
    const mid = P[0] / 2;
    const [known, x] = [size(s), size(q)];
    const kind = s > 1 ? '錯角 (2 本の内側で、斜めに向かい合う角) ' : '同位角 (同じ位置にある角) ';
    const where = ['右上', '左上', '左下', '右下'];
    return num('直線 $ℓ$ と $m$ は平行です。図の $∠x$ は何度？', x, known === x ? `平行線の${kind}は等しいので、$∠x$ は ${known}° です。` : `平行線の${kind}は等しいので、$∠x$ のとなりの角は ${known}° です。一直線は 180° なので、$180 − ${known} = ${x}$`, {
      unit: '度',
      fig: <Geo box={[mid - 4, -1.1, mid + 4, 3.3]} max={210} label={`平行な 2 本の直線 ℓ と m に、1 本の直線が交わる。上の ℓ との交点の${where[s]}が ${known}°、下の m との交点の${where[q]}が ∠x`} items={[seg([mid - 3.6, 2.2], [mid + 3.6, 2.2]), seg([mid - 3.6, 0], [mid + 3.6, 0]), txt([mid + 3.9, 2.2], '$ℓ$'), txt([mid + 3.9, 0], '$m$'), seg(polar(Q, 1.2, t + 180), polar(P, 1.2, t)), mark(P, s, `${known}°`), mark(Q, q, '$x$', true)]} />,
    });
  },
  // 三角形の外角
  (r) => {
    const [a, b] = [r.int(9, 15) * 5, r.int(7, 13) * 5];
    const c = 180 - a - b;
    const [B, C, D]: P2[] = [O, [6, 0], [8.3, 0]];
    const A = polar(B, (6 * sin(c)) / sin(a), b);
    return num('図の $∠x$ は何度？', a + b, `辺をのばした外側の角 (外角) は、となりに無い 2 つの内側の角 (内角) の和と等しくなります。$${a} + ${b} = ${a + b}$`, {
      unit: '度',
      fig: <Geo box={[Math.min(0, A[0]), 0, 8.3, A[1]]} max={200} label={`三角形の 2 つの内角が ${a}° と ${b}°。残りの頂点で辺をのばしてできた外角が ∠x`} items={[seg(C, D), poly([A, B, C], { c: 'blue', fill: 'blue' }), ang(B, A, C, { name: `${a}°` }), ang(C, B, A, { name: `${b}°` }), ang(D, C, A, { name: '$x$', c: 'blue', n: 2 })]} />,
    });
  },
  // 多角形の内角の和と、外角の和
  (r) => {
    if (r.pick([true, false])) {
      const k = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30]);
      return num(`1 つの外角が ${360 / k}° の正多角形は、正何角形？`, k, `外角の和は、何角形でも 360° です。正多角形の外角はどれも等しいので、$360 ÷ ${360 / k} = ${k}$`, { unit: '角形' });
    }
    const k = r.pick([5, 6, 7, 8, 9, 10, 12]);
    const at = Array.from({ length: k }, (_, i) => polar(O, 3, 90 + (360 / k) * i));
    return num(`${KANJI[k]}角形の、内角の和は何度？`, 180 * (k - 2), `1 つの頂点から対角線を引くと、三角形が $${k} − 2 = ${k - 2}$ 個できます。$180 × ${k - 2} = ${180 * (k - 2)}$`, {
      unit: '度',
      fig: <Geo box={[-3, -3, 3, 3]} max={190} label={`${KANJI[k]}角形を、1 つの頂点から引いた対角線で三角形に分けた図`} items={[poly(at, { c: 'blue', fill: 'blue' }), ...at.slice(2, -1).map((p) => seg(at[0], p, { dash: true, c: 'red' }))]} />,
    });
  },
  // 補助線を引いて、2 つの錯角に分ける
  (r) => {
    const [a, b] = [r.int(5, 13) * 5, r.int(5, 13) * 5];
    const P: P2 = [1.2, 1.5];
    const [A, B]: P2[] = [[1.2 + 1.5 / tan(a), 3], [1.2 + 1.5 / tan(b), 0]];
    return num('直線 $ℓ$ と $m$ は平行です。図の $∠x$ は何度？', a + b, `折れ曲がった点を通り、$ℓ$ に平行な直線を引きます。$∠x$ が 2 つの錯角に分かれるので、$${a} + ${b} = ${a + b}$`, {
      unit: '度',
      fig: <Geo box={[0, 0, 6, 3]} max={190} label={`平行な 2 本の直線 ℓ と m のあいだで、線が 1 回折れ曲がる。ℓ と作る鋭角が ${a}°、m と作る鋭角が ${b}°、折れ曲がった所の内側の角が ∠x`} items={[seg([0, 3], [5.6, 3]), seg([0, 0], [5.6, 0]), txt([5.9, 3], '$ℓ$'), txt([5.9, 0], '$m$'), seg(A, P), seg(B, P), ang([0, 3], A, P, { name: `${a}°` }), ang([0, 0], B, P, { name: `${b}°` }), ang(A, P, B, { name: '$x$', c: 'blue', n: 2 })]} />,
    });
  },
] satisfies Drill;
