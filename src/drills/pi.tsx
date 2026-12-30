import type { P2 } from '../lib/charts';
import { n, num, type Drill } from '../lib/drill';
import { ang, circ, Geo, polar, poly, pt, seg } from '../lib/shapes';
import { range } from '../lib/svg';

const O: P2 = [0, 0];
const NAMES: Record<number, string> = { 5: '五', 6: '六', 8: '八', 9: '九', 10: '十', 12: '十二', 15: '十五', 18: '十八' };
const gon = (k: number) => range(0, k - 1).map((i) => polar(O, 5, 90 - (360 / k) * i));
const ROUND = [
  { unit: 'cm', sizes: range(20, 40, 5), ask: (v: number) => `半径 ${v} cm の車輪が、1 回転で進む長さは何 cm？` },
  { unit: 'm', sizes: range(4, 30), ask: (v: number) => `半径 ${v} m の円の形をした池があります。まわりの長さは何 m？` },
  { unit: 'cm', sizes: range(6, 15), ask: (v: number) => `半径 ${v} cm の丸いケーキのまわりに、リボンを 1 周巻きます。リボンは何 cm 要る？` },
];

export default [
  // 円周 = 直径 × 円周率
  (r) => {
    const d = r.int(3, 25);
    return num('円周の長さは何 cm？ 円周率は 3.14 とします。', (d * 314) / 100, `円周 = 直径 × 円周率 です。$${d} × 3.14 = ${n((d * 314) / 100)}$`, {
      unit: 'cm',
      fig: <Geo box={[-5, -5, 5, 5]} max={190} label={`直径 ${d} cm の円`} items={[circ(O, 5, { c: 'blue', fill: 'blue' }), seg([-5, 0], [5, 0], { c: 'red', name: `${d} cm` }), pt(O)]} />,
    });
  },
  // 正多角形は、中心のまわりの角を等しく分ける
  (r) => {
    const k = r.pick(Object.keys(NAMES).map(Number));
    const ps = gon(k);
    return num(`円の中心のまわりの角を等しく分けて、正${NAMES[k]}角形をかきました。□ の角は何度？`, 360 / k, `中心のまわりの角は、全部で 360 度です。それを ${k} 等分します。$360 ÷ ${k} = ${360 / k}$`, {
      unit: '度',
      fig: <Geo box={[-5, -5, 5, 5]} max={210} label={`円の中に正${NAMES[k]}角形がある。中心から、となり合う 2 つの頂点へ引いた線の間の角が □`} items={[circ(O, 5, { c: 'soft', w: 1.5 }), poly(ps, { c: 'blue', fill: 'blue' }), seg(O, ps[0], { c: 'red' }), seg(O, ps[1], { c: 'red' }), ang(ps[0], O, ps[1], { name: '□', ...(k > 11 ? { r: 46 } : {}) }), pt(O)]} />,
    });
  },
  // 正六角形のまわりは、直径の 3 倍
  (r) => {
    const v = r.int(3, 15);
    const ps = gon(6);
    return num('円の中に、正六角形がぴったり入っています。正六角形のまわりの長さは何 cm？', v * 6, `中心から頂点へ線を引くと、正三角形が 6 つできます。だから 1 辺は、半径と同じ ${v} cm です。$${v} × 6 = ${v * 6}$`, {
      unit: 'cm',
      fig: <Geo box={[-5, -5, 5, 5]} max={210} label={`半径 ${v} cm の円。その円の上に、正六角形の 6 つの頂点がある`} items={[circ(O, 5, { c: 'soft', w: 1.5 }), poly(ps, { c: 'blue', fill: 'blue' }), seg(O, ps[1], { c: 'red', name: `${v} cm` }), pt(O)]} />,
    });
  },
  // 半径からの円周
  (r) => {
    const { unit, sizes, ask } = r.pick(ROUND);
    const v = r.pick(sizes);
    return num(`${ask(v)} 円周率は 3.14 とします。`, (v * 628) / 100, `直径は $${v} × 2 = ${v * 2}$ ${unit} です。円周は直径の 3.14 倍なので、$${v * 2} × 3.14 = ${n((v * 628) / 100)}$`, { unit });
  },
  // 円周から、直径へ戻る
  (r) => {
    const [what, unit, sizes] = r.pick<[string, string, number[]]>([['丸い木のみきのまわり', 'cm', range(20, 100, 10)], ['円の形をした花だんのまわり', 'm', range(2, 20)], ['丸いテーブルのまわり', 'cm', range(60, 120, 10)]]);
    const v = r.pick(sizes);
    return num(`${what}を測ると、${n((v * 314) / 100)} ${unit} でした。直径は何 ${unit}？ 円周率は 3.14 とします。`, v, `直径を □ とすると、$□ × 3.14 = ${n((v * 314) / 100)}$ です。$${n((v * 314) / 100)} ÷ 3.14 = ${v}$`, { unit });
  },
] satisfies Drill;
