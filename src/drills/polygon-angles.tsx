import type { P2 } from '../lib/charts';
import { num, type Drill } from '../lib/drill';
import { ang, Geo, polar, poly, seg } from '../lib/shapes';
import { range } from '../lib/svg';

const O: P2 = [0, 0];
const boxOf = (ps: P2[]): [number, number, number, number] => [Math.min(...ps.map((p) => p[0])), Math.min(...ps.map((p) => p[1])), Math.max(...ps.map((p) => p[0])), Math.max(...ps.map((p) => p[1]))];
const sin = (deg: number) => Math.sin((deg * Math.PI) / 180);
/** 左下の角 a と右下の角 b から、三角形を作る。底辺は 10。頂点は [左下, 右下, 上] */
const triangle = (a: number, b: number): P2[] => [O, [10, 0], polar(O, (10 * sin(b)) / sin(a + b), a)];
/** 左下・右下・左上の角の大きさから、四角形を作る。底辺は 8、左の辺は 5 */
const quad = (a: number, b: number, d: number): P2[] => {
  const D = polar(O, 5, a);
  const [p, q] = [polar(O, 1, a + 180 + d), polar(O, 1, 180 - b)];
  const t = (p[1] * (8 - D[0]) + p[0] * D[1]) / (p[0] * q[1] - p[1] * q[0]);
  return [O, [8, 0], [8 + q[0] * t, q[1] * t], D];
};
/** 四角形の角の組 [左下, 右下, 左上]。細長い形は除く */
const QUADS = range(60, 125, 5).flatMap((a) => range(60, 125, 5).flatMap((b) => range(60, 125, 5).map((d) => [a, b, d]))).filter(([a, b, d]) => {
  const c = 360 - a - b - d;
  if (c < 60 || c > 125) return false;
  const [, B, C, D] = quad(a, b, d);
  return [[B, C], [C, D]].every(([p, q]) => { const far = Math.hypot(p[0] - q[0], p[1] - q[1]); return far > 3.5 && far < 8.5; });
});
/** 角の印を全部付ける。hide の番号の角だけ □ にする */
const marks = (ps: P2[], angles: number[], hide: number) => ps.map((p, i) => ang(ps.at(i - 1)!, p, ps[(i + 1) % ps.length], { name: i === hide ? '□' : `${angles[i]}°`, c: i === hide ? 'red' : 'blue' }));
const NAMES: Record<number, string> = { 5: '五', 6: '六', 7: '七', 8: '八', 9: '九', 10: '十' };

export default [
  // 三角形の 3 つの角の和は 180 度
  (r) => {
    const a = r.int(6, 16) * 5;
    const b = r.int(6, Math.min(16, 28 - a / 5)) * 5; // 上の角は 40 度から。細長いと、下の 2 つの字が重なる
    const angles = [a, b, 180 - a - b];
    const hide = r.int(0, 2);
    const [p, q] = angles.filter((_, i) => i !== hide);
    const ps = triangle(a, b);
    return num('□ の角は何度？', angles[hide], `三角形の 3 つの角の大きさの和は 180 度です。$180 − (${p} + ${q}) = ${angles[hide]}$`, {
      unit: '度',
      fig: <Geo box={boxOf(ps)} max={210} label={`三角形。2 つの角は ${p} 度と ${q} 度、残りの角が □`} items={[poly(ps, { c: 'blue', fill: 'blue' }), ...marks(ps, angles, hide)]} />,
    });
  },
  // 二等辺三角形は、2 つの角が等しい
  (r) => {
    const base = r.int(6, 15) * 5;
    const apex = 180 - base * 2;
    const ps = triangle(base, base);
    const up = r.int(0, 1) === 1; // 上の角を聞くか
    return num('印の付いた 2 つの辺は、長さが等しい辺です。□ の角は何度？', up ? apex : base, `長さの等しい辺がある二等辺三角形なので、下の 2 つの角は等しくなります。${up ? `$180 − ${base} × 2 = ${apex}$` : `$(180 − ${apex}) ÷ 2 = ${base}$`}`, {
      unit: '度',
      fig: <Geo box={boxOf(ps)} max={210} label={`二等辺三角形。左の辺と右の辺の長さが等しい。${up ? `左下の角が ${base} 度、上の角が □` : `上の角が ${apex} 度、左下の角が □`}`} items={[
        poly(ps, { c: 'blue', fill: 'blue' }), seg(ps[0], ps[2], { c: 'blue', ticks: 2 }), seg(ps[1], ps[2], { c: 'blue', ticks: 2 }),
        ang(ps[1], ps[0], ps[2], { name: up ? `${base}°` : '□', c: up ? 'blue' : 'red' }), ang(ps[0], ps[2], ps[1], { name: up ? '□' : `${apex}°`, c: up ? 'red' : 'blue' }),
      ]} />,
    });
  },
  // 四角形は三角形 2 つ分で、360 度
  (r) => {
    const [a, b, d] = r.pick(QUADS);
    const angles = [a, b, 360 - a - b - d, d];
    const hide = r.int(0, 3);
    const rest = angles.filter((_, i) => i !== hide);
    const ps = quad(a, b, d);
    return num('□ の角は何度？', angles[hide], `四角形は、対角線で三角形 2 つに分かれます。角の和は $180 × 2 = 360$ 度です。$360 − (${rest.join(' + ')}) = ${angles[hide]}$`, {
      unit: '度',
      fig: <Geo box={boxOf(ps)} max={210} label={`四角形。3 つの角は ${rest.join(' 度、')} 度、残りの角が □`} items={[poly(ps, { c: 'blue', fill: 'blue' }), ...marks(ps, angles, hide)]} />,
    });
  },
  // 多角形は、1 つの頂点から三角形に分ける
  (r) => {
    const n = r.int(5, 8);
    const sum = 180 * (n - 2);
    if (r.int(0, 2) === 0) {
      const m = r.int(6, 10);
      return num(`角の大きさの和が ${180 * (m - 2)} 度になるのは、何角形？`, m, `$${180 * (m - 2)} ÷ 180 = ${m - 2}$ なので、三角形 ${m - 2} つに分かれます。三角形の数は、頂点の数より 2 少ないので、${m} 角形です。`, { unit: '角形' });
    }
    const ps = range(0, n - 1).map((i) => polar(O, 5, 90 + (360 / n) * i));
    return num(`${NAMES[n]}角形の角の大きさの和は何度？`, sum, `1 つの頂点から対角線を引くと、三角形 ${n - 2} つに分かれます。$180 × ${n - 2} = ${sum}$`, {
      unit: '度',
      fig: <Geo box={[-5, -5, 5, 5]} max={190} label={`${NAMES[n]}角形。上の頂点から、ほかの頂点へ対角線を引いてある`} items={[poly(ps, { c: 'blue', fill: 'blue' }), ...range(2, n - 2).map((i) => seg(ps[0], ps[i], { c: 'red', dash: true, w: 1.6 }))]} />,
    });
  },
  // 外側の角
  (r) => {
    const [a, b] = [r.int(7, 14) * 5, r.int(7, 14) * 5];
    const top = 180 - a - b;
    const ps = triangle(a, b);
    const far: P2 = [14, 0];
    return num('辺を右へのばしました。□ の角は何度？', 180 - b, `三角形の右下の角は $180 − (${a} + ${top}) = ${b}$ 度です。一直線の角は 180 度なので、$180 − ${b} = ${180 - b}$`, {
      unit: '度',
      fig: <Geo box={boxOf([...ps, far])} max={210} label={`三角形。左下の角が ${a} 度、上の角が ${top} 度。底辺を右へのばした線と、右の辺が作る外側の角が □`} items={[
        poly(ps, { c: 'blue', fill: 'blue' }), seg(ps[1], far, { c: 'blue' }),
        ang(ps[1], ps[0], ps[2], { name: `${a}°`, c: 'blue' }), ang(ps[0], ps[2], ps[1], { name: `${top}°`, c: 'blue' }), ang(far, ps[1], ps[2], { name: '□' }),
      ]} />,
    });
  },
] satisfies Drill;
