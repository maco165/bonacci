import type { P2 } from '../lib/charts';
import { frac, look, n, num, type Drill, type Rand } from '../lib/drill';
import { fr } from '../lib/math';
import { ang, Geo, grid, poly, pt, seg } from '../lib/shapes';
import { tidy } from '../lib/svg';
import { Shadows } from '../plays/thales-shadow';

/** 方眼にかく小さい図形。2 つ目は、横とたての長さが同じで、形のちがう図形 */
const SHAPES: [P2[], P2[]][] = [
  [[[0, 0], [3, 0], [0, 2]], [[0, 0], [3, 0], [1, 2]]],
  [[[0, 0], [4, 0], [1, 3]], [[0, 0], [4, 0], [2, 3]]],
  [[[0, 0], [4, 0], [2, 2], [0, 2]], [[0, 0], [4, 0], [3, 2], [0, 2]]],
  [[[0, 0], [4, 0], [3, 2], [1, 2]], [[0, 0], [4, 0], [2, 2], [1, 2]]],
  [[[0, 0], [3, 0], [4, 2], [1, 2]], [[0, 0], [3, 0], [4, 2], [0, 2]]],
  [[[0, 0], [2, 0], [2, 2], [1, 3], [0, 2]], [[0, 0], [2, 0], [2, 1], [1, 3], [0, 1]]],
  [[[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3]], [[0, 0], [3, 0], [3, 1], [2, 1], [2, 3], [0, 3]]],
];
const times = (ps: P2[], a: number, b = a) => ps.map(([x, y]): P2 => [x * a, y * b]);
const span = (ps: P2[], i: 0 | 1) => { const v = ps.map((p) => p[i]); return [Math.min(...v), Math.max(...v)]; };
/** 横 8 ます、たて 6 ますの方眼の、真ん中あたりに置く */
const onGrid = (ps: P2[], w = 170) => {
  const [[x0, x1], [y0, y1]] = [span(ps, 0), span(ps, 1)];
  const at = ps.map(([x, y]): P2 => [x - x0 + Math.floor((8 - x1 + x0) / 2), y - y0 + Math.floor((6 - y1 + y0) / 2)]);
  return <Geo w={w} max={w === 340 ? 180 : 130} box={[0, 0, 8, 6]} label={`方眼の図形。横 ${x1 - x0} ます、たて ${y1 - y0} ます。頂点の位置 (左から、下から) は、${at.map(([x, y]) => `(${x}, ${y})`).join('、')}`} items={[grid([0, 0, 8, 6]), poly(at, { c: 'blue', fill: 'blue', w: 2.5 })]} />;
};

/** 実際の長さ (m) */
const REAL: [name: string, m: number][] = [['教室の横の長さ', 8], ['教室の横の長さ', 9], ['プールの長さ', 25], ['プールの長さ', 50], ['体育館の横の長さ', 36], ['体育館の横の長さ', 40], ['校舎の横の長さ', 60], ['校舎の横の長さ', 80], ['運動場の横の長さ', 100], ['運動場の横の長さ', 120], ['橋の長さ', 200], ['橋の長さ', 350]];

export default [
  // 形を変えずに、2 倍か 2 分の 1 にした図を選ぶ
  (r: Rand) => {
    const [a, b] = [r.pick([1, -1]), r.pick([1, -1])];
    const [s, odd] = r.pick(SHAPES).map((ps) => times(ps, a, b));
    const [w, h] = [span(s, 0), span(s, 1)].map(([lo, hi]) => hi - lo);
    const [name, k, from, to] = r.pick<[string, string, number, number]>([['2 倍の拡大図', '2 倍に', 1, 2], [`$${fr(1, 2)}$ の縮図`, `$${fr(1, 2)}$ に`, 2, 1]]);
    return look(`この図形の、${name}はどれ？`, [times(s, to), times(s, 2, 1), times(s, 1, 2), times(odd, to)].map((ps) => onGrid(ps)), `どの辺の長さも ${k}なり、角の大きさは変わらない図です。横 ${w * from} ます、たて ${h * from} ますは、横 ${w * to} ます、たて ${h * to} ますになります。`, { fig: onGrid(times(s, from), 340) });
  },
  // 対応する辺の比は等しく、対応する角の大きさは変わらない
  (r) => {
    const k = r.pick([2, 1.5, 0.5]); // 3 倍だと、もとの三角形が小さくなり、角の大きさの字が収まらない
    let [a, c, deg, foot, high] = [4, 6, 60, 3, 5.2];
    do { [a, c, deg] = [r.int(2, 4) * 2, r.int(2, 4) * 2, r.int(8, 15) * 5]; [foot, high] = [Math.cos, Math.sin].map((f) => c * f((deg * Math.PI) / 180)); } while (a === c || foot < a * 0.2 || foot > a * 0.85 || high < a * 0.5);
    const gap = Math.max(a * (1 + k) * 0.25, high * Math.max(k, 1) * 0.28); // C と E の字が、くっつかない幅
    const [all, off] = [a * (1 + k) + gap, a + gap];
    const [A, B, C, D, E, F]: P2[] = [[foot, high], [0, 0], [a, 0], [off + foot * k, high * k], [off, 0], [off + a * k, 0]];
    return num(`三角形 DEF は、三角形 ABC の${k > 1 ? '拡大図' : '縮図'}です。辺 DE の長さと、角 E の大きさは？`, [c * k, deg], `対応する辺の比は、どこも同じです。辺 EF は辺 BC の $${n(a * k)} ÷ ${a} = ${n(k)}$ 倍なので、辺 DE は $${c} × ${n(k)} = ${n(c * k)}$ cm です。角の大きさは変わらず、角 E は ${deg} 度です。`, {
      parts: [['辺 DE', 'cm'], ['角 E', '度']],
      fig: <Geo box={[-all * 0.05, -all * 0.04, all * 1.01, high * Math.max(k, 1) + all * 0.05]} label={`三角形 ABC は、辺 AB が ${c} cm、辺 BC が ${a} cm、角 B が ${deg} 度。三角形 DEF は、辺 EF が ${n(a * k)} cm`} items={[
        poly([A, B, C], { c: 'blue', fill: 'blue' }), poly([D, E, F], { c: 'blue', fill: 'blue' }),
        seg(A, B, { c: 'blue', name: `${c} cm` }), seg(B, C, { c: 'blue', name: `${a} cm` }), seg(E, F, { c: 'blue', name: `${n(a * k)} cm` }), seg(D, E, { c: 'red', w: 3 }),
        ang(C, B, A, { name: `${deg}°`, c: 'ink', r: 16 }), ang(F, E, D, { r: 16 }),
        ...([[A, 'A', [0, 12]], [B, 'B', [-10, -4]], [C, 'C', [10, -4]], [D, 'D', [0, 12]], [E, 'E', [-10, -4]], [F, 'F', [10, -4]]] as [P2, string, P2][]).map(([p, s, d]) => pt(p, s, { d, none: true })),
      ]} />,
    });
  },
  // 縮尺から、実際の長さを求める
  (r) => {
    const s = r.pick([1000, 2000, 5000, 10000, 20000, 25000, 50000]);
    const cm = r.int(2, 9);
    const m = (cm * s) / 100;
    const what = r.pick(s < 10000 ? ['公園の横の長さ', '橋の長さ', '学校の門から体育館までの長さ'] : ['駅から図書館までの長さ', '湖の横の長さ', '学校から海までの長さ']);
    const [ans, unit] = m < 1000 ? [m, 'm'] : [m / 1000, 'km'];
    return num(`縮尺 $${r.pick([fr(1, s), `1 : ${s}`])}$ の地図で、${what}は ${cm} cm です。実際の長さは何 ${unit}？`, ans, `実際の長さは、地図の ${s} 倍です。$${cm} × ${s} = ${cm * s}$ cm で、${m} m です。${m < 1000 ? '' : `1000 m が 1 km なので、${n(ans)} km です。`}`, { unit });
  },
  // 縮尺を求める。単位をそろえてから比べる
  (r) => {
    const all = REAL.flatMap(([name, m]) => [100, 200, 300, 400, 500, 1000, 2000, 5000].map((s) => ({ name, m, s, cm: (m * 100) / s }))).filter(({ cm }) => Number.isInteger(cm) && cm > 1 && cm <= 10);
    const { name, m, s, cm } = r.pick(all);
    return frac(`実際には ${m} m ある${name}を、縮図に ${cm} cm でかきました。この縮図の縮尺を、分子が 1 の分数で表すと？`, [1, s], `単位を cm にそろえると、${m} m は ${m * 100} cm です。$${cm} ÷ ${m * 100} = ${fr(cm, m * 100)} = ${fr(1, s)}$`);
  },
  // 影の長さから、木の高さを求める
  (r) => {
    const [p, q] = r.pick<P2>([[1, 0.5], [1, 0.8], [1, 1.2], [1, 1.5], [2, 1.2], [2, 1.5], [2, 1.6], [2, 2.5]]);
    const k = r.int(3, 6);
    const [h, t] = [p * k, tidy(q * k)];
    const at = t * 1.2 + h * 0.18;
    return num(`同じ時こくに、${p} m の棒の影は ${q} m、木の影は ${n(t)} m でした。木の高さは何 m？`, h, `2 つの三角形は、同じ形です。木の影は棒の影の $${n(t)} ÷ ${q} = ${k}$ 倍なので、高さも ${k} 倍です。$${p} × ${k} = ${h}$`, {
      unit: 'm',
      fig: <Shadows {...{ h, t, p, q, at }} box={[-h * 0.25, -h * 0.06, at + q * 1.1, h * 1.12]} names={['？', `${n(t)} m`, `${p} m`, `${q} m`]} label={`木と棒の影。${p} m の棒の影は ${q} m、木の影は ${n(t)} m。太陽の光と地面が作る角は、木も棒も同じ`} />,
    });
  },
] satisfies Drill;
