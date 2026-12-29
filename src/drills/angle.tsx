import type { P2 } from '../lib/charts';
import { num, type Drill } from '../lib/drill';
import { ang, Clock, Geo, polar, poly, Protractor, right, seg, type Item } from '../lib/shapes';
import type { Color } from '../lib/svg';

const O: P2 = [0, 0];
/** 三角じょうぎの角を 1 つ、点 O に当てた形。角の大きさ、残りの角 [先の辺の端, 後の辺の端]、先の辺の長さ */
type Corner = { at: number; rest: [number, number]; len: number };
const SQUARE: Record<number, Corner> = { 45: { at: 45, rest: [90, 45], len: 1.2 }, 90: { at: 90, rest: [45, 45], len: 1.2 } };
const HALF: Record<number, Corner> = { 30: { at: 30, rest: [90, 60], len: 1.7 }, 60: { at: 60, rest: [90, 30], len: 1 }, 90: { at: 90, rest: [30, 60], len: 1.7 } };
/** 直角を先に置くとき。60° の字が、合わせた角の字と重ならない向き */
const FIRST: Corner = { at: 90, rest: [60, 30], len: 1 };
const sin = (d: number) => Math.sin((d * Math.PI) / 180);
/** 三角じょうぎを、from の向きから置く。O に集まる角のほかは、大きさを書く */
const plate = ({ at, rest: [p, q], len }: Corner, from: number, c: Color): Item[] => {
  const [P, Q] = [polar(O, len, from), polar(O, (len * sin(p)) / sin(q), from + at)];
  const mark = (v: number, a: P2, o: P2, b: P2) => (v === 90 ? right(a, o, b) : ang(a, o, b, { name: `${v}°`, c: 'ink' }));
  return [poly([O, P, Q], { c, fill: c }), mark(p, O, P, Q), mark(q, O, Q, P)];
};

export default [
  // 分度器で読む
  (r) => {
    const deg = r.int(5, 32, [18]) * 5;
    const ten = Math.floor(deg / 10) * 10;
    return num('分度器で、角の大きさをはかりました。何度？', deg, `赤い線の一方が、0 度に合っています。もう一方は、${deg % 10 ? `数字の ${ten} と ${ten + 10} の真ん中` : `数字の ${deg} の所`}なので ${deg} 度。直角の 90 度より${deg < 90 ? '小さい' : '大きい'}角です。`, { unit: '度', fig: <Protractor deg={deg} /> });
  },
  // 交わる 2 本の直線
  (r) => {
    const v = r.int(7, 15) * 5;
    const s = r.pick([1, -1]);
    const [E, W, U, D] = [[3 * s, 0], [-3 * s, 0], [2.4 * Math.cos((v * Math.PI) / 180) * s, 2.4 * sin(v)], [-2.4 * Math.cos((v * Math.PI) / 180) * s, -2.4 * sin(v)]] as P2[];
    return num('2 本の直線が交わっています。あ と い の角は、それぞれ何度？', [180 - v, v], `直線の角は 180 度です。あ は $180 − ${v} = ${180 - v}$ 度。い も、180 度から あ を引いて $180 − ${180 - v} = ${v}$ 度。向かい合う角は、同じ大きさです。`, {
      parts: [['あ は', '度'], ['い は', '度']],
      fig: <Geo box={[-3, -2.4, 3, 2.4]} max={220} label={`2 本の直線が交わってできる 4 つの角。1 つは ${v} 度。あ はそのとなり、い は ${v} 度の向かい側`} items={[seg(W, E), seg(D, U), ang(E, O, U, { name: `${v}°` }), ang(U, O, W, { name: 'あ', c: 'blue' }), ang(W, O, D, { name: 'い', c: 'blue' })]} />,
    });
  },
  // 180 度より大きい角
  (r) => {
    if (r.pick([true, false])) {
      const v = r.int(5, 16) * 10;
      return num('あ の角は何度？', 360 - v, `1 周は 360 度です。小さいほうの角の ${v} 度を引いて、$360 − ${v} = ${360 - v}$ 度。`, { unit: '度', fig: <Geo box={[-3, -1.6, 3, 2.2]} max={210} label={`1 つの点から出る 2 本の線。小さいほうの角は ${v} 度、あ は残りの大きいほうの角`} items={[seg(O, [2.8, 0]), seg(O, polar(O, v > 40 && v < 140 ? 2.2 : 2.8, v)), ang([1, 0], O, polar(O, 1, v), { name: `${v}°` }), ang([1, 0], O, polar(O, 1, v), { name: 'あ', c: 'blue', big: true, r: 30 })]} /> });
    }
    const w = r.int(3, 15) * 10;
    return num('あ の角は何度？', 180 + w, `点線までが半分の回転で、180 度です。そこから ${w} 度進むので、$180 + ${w} = ${180 + w}$ 度。`, { unit: '度', fig: <Geo box={[-3, -2.2, 3, 1.6]} max={210} label={`右向きの線から始めて、反対向きの点線を ${w} 度こえた所までが あ の角`} items={[seg(O, [2.8, 0]), seg(O, [-2.8, 0], { dash: true, c: 'soft' }), seg(O, polar(O, w > 40 && w < 140 ? 2.2 : 2.8, 180 + w)), ang([-1, 0], O, polar(O, 1, 180 + w), { name: `${w}°` }), ang([1, 0], O, polar(O, 1, 180 + w), { name: 'あ', c: 'blue', big: true, r: 30 })]} /> });
  },
  // 1 組の三角じょうぎを組み合わせる
  (r) => {
    const [a, b] = r.pick([[45, 30], [45, 60], [45, 90], [90, 30], [90, 60]]);
    const flip = r.pick([true, false]);
    const [first, next] = flip ? [b === 90 ? FIRST : HALF[b], SQUARE[a]] : [SQUARE[a], HALF[b]];
    const sum = a + b;
    return num('1 組の三角じょうぎを、図のように並べました。あ の角は何度？', sum, `三角じょうぎの角は、「45・45・90 度」と「30・60・90 度」の組です。あ に集まるのは、図に書いていない ${first.at} 度と ${next.at} 度なので、$${first.at} + ${next.at} = ${sum}$ 度。`, {
      unit: '度',
      fig: <Geo box={[-1.8, 0, 1.8, 2]} label={`三角じょうぎを 2 枚、角をくっつけて並べた。あ は、${first.at} 度の角と ${next.at} 度の角を合わせた角`} items={[...plate(first, 0, 'blue'), ...plate(next, first.at, 'gold'), ang([1, 0], O, polar(O, 1, sum), { name: 'あ', r: 26 })]} />,
    });
  },
  // 時計の針が回った角
  (r) => {
    const k = r.int(1, 11);
    const h = r.int(1, 12);
    const long = r.pick([true, false]);
    const why = `1 周 360 度の中に、数字が 12 個あります。となりの数字までは $360 ÷ 12 = 30$ 度。数字 ${k} つ分なので、$30 × ${k} = ${30 * k}$ 度です。`;
    if (long) return num(`時計の長い針は、${h} 時ちょうどから ${k * 5} 分間で、何度回る？`, 30 * k, why, { unit: '度', fig: <Clock h={h} m={k * 5} /> });
    const to = ((h + k - 1) % 12) + 1;
    return num(`時計の短い針は、${h} 時から ${to} 時までの ${k} 時間で、何度回る？`, 30 * k, why, { unit: '度', fig: <Clock h={to} m={0} /> });
  },
] satisfies Drill;
