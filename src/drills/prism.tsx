import type { P2 } from '../lib/charts';
import { look, n, num, pick, type Drill } from '../lib/drill';
import { circ, Geo, poly, polar, seg, Solid, type Item } from '../lib/shapes';
import { range } from '../lib/svg';

const NAMES: Record<number, string> = { 3: '三', 4: '四', 5: '五', 6: '六', 7: '七', 8: '八', 9: '九', 10: '十', 12: '十二' };
const rad = (deg: number) => (deg * Math.PI) / 180;
/** 立てた k 角柱を、何度回して見るか。どの面も、線 1 本につぶれない角度 */
const TURN: Record<number, number> = { 3: 42, 4: 28, 5: 4, 6: 12, 8: 8 };
/** 左まわりなら正。外から見て左まわりに点を並べた面は、見えるときだけ正になる */
const spin = (ps: P2[]) => ps.reduce((s, [x, y], i) => { const [u, v] = ps[(i + 1) % ps.length]; return s + x * v - u * y; }, 0);
/** k 角柱の見取り図。かくれた辺は点線。lie なら、側面を下にして横にたおす */
const pillar = (k: number, long: number, lie: boolean) => {
  const [turn, up] = [rad(lie ? -38 : TURN[k]), rad(24)];
  const [low, high] = [-long / 2, long / 2].map((end) => range(0, k - 1).map((i): P2 => {
    const t = rad(-90 + (180 / k) * (i * 2 + 1));
    const [x, y, z] = lie ? [end, Math.cos(t), Math.sin(t)] : [Math.cos(t), Math.sin(t), end];
    return [x * Math.cos(turn) - y * Math.sin(turn), z * Math.cos(up) + (x * Math.sin(turn) + y * Math.cos(turn)) * Math.sin(up)];
  }));
  const next = (i: number) => (i + 1) % k;
  const faces = [[...low].reverse(), high, ...low.map((p, i) => [p, low[next(i)], high[next(i)], high[i]])];
  const edges = low.flatMap((p, i) => [[p, low[next(i)]], [high[i], high[next(i)]], [p, high[i]]]);
  const [xs, ys] = [0, 1].map((i) => [...low, ...high].map((p) => p[i]));
  return (
    <Geo box={[Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]} max={210} label={`角柱の見取り図。合同で平行な 2 つの面は${NAMES[k]}角形、ほかの面は長方形。${lie ? '長方形の面' : `${NAMES[k]}角形の面`}を下にして置いてある`} items={[
      ...edges.map(([p, q]) => seg(p, q, { c: 'blue', dash: true, w: 1.3 })),
      ...faces.filter((f) => spin(f) > 0).map((f) => poly(f, { c: 'blue', fill: 'blue' })),
    ]} />
  );
};

/** 展開図の 1 枚。rects は側面の長方形の横、ups と lows は底面が付く所 (左からの長さ) */
type Net = { rects: number[]; ups: number[]; lows: number[] };
/** 底面の形。k が 0 なら直径 2 の円、ほかは 1 辺 1 の正 k 角形。at は、長方形に付く所 */
const base = (k: number, at: P2, up: 1 | -1): Item => {
  if (!k) return circ([at[0], at[1] + up], 1, { c: 'blue', fill: 'red' });
  const [far, r] = [0.5 / Math.tan(Math.PI / k), 0.5 / Math.sin(Math.PI / k)];
  return poly(range(0, k - 1).map((i) => polar([at[0], at[1] + up * far], r, up * (-90 + (180 / k) * (i * 2 + 1)))), { c: 'blue', fill: 'red' });
};
const net = (k: number, h: number, { rects, ups, lows }: Net) => {
  const deep = k ? 0.5 / Math.tan(Math.PI / k) + 0.5 / Math.sin(Math.PI / k) : 2;
  const wide = rects.reduce((s, w) => s + w, 0);
  const half = k ? k / 2 + 1.1 : 3.74; // どの選択肢も、同じ縮尺で見せる
  const shape = k ? `${NAMES[k]}角形` : '直径 2 cm の円';
  const where = [ups.length && `上の辺に ${ups.length} つ`, lows.length && `下の辺に ${lows.length} つ`].filter(Boolean).join('、');
  return (
    <Geo w={200} max={200} box={[wide / 2 - half, -deep, wide / 2 + half, h + deep]} label={k ? `同じ長方形が横に ${rects.length} つ並び、${shape}が${where}付いている` : `たて ${n(h)} cm、横 ${n(wide)} cm の長方形に、${shape}が${where}付いている`} items={[
      ...rects.map((w, i) => { const x = rects.slice(0, i).reduce((s, v) => s + v, 0); return poly([[x, 0], [x + w, 0], [x + w, h], [x, h]], { c: 'blue', fill: 'blue' }); }),
      ...ups.map((x) => base(k, [x, h], 1)), ...lows.map((x) => base(k, [x, 0], -1)),
    ]} />
  );
};

export default [
  // 底面の形で、名前が決まる。横にたおしても同じ
  (r) => {
    const k = r.pick([3, 4, 5, 6, 8]);
    const lie = r.int(0, 1) === 1;
    const others = [k + 2, k + 1, k === 3 ? 6 : k - 1].map((v) => `${NAMES[v]}角柱`);
    return pick('この立体の名前は？', [`${NAMES[k]}角柱`, ...others], `合同で平行な 2 つの面が、底面です。底面が${NAMES[k]}角形なので、${NAMES[k]}角柱です。${lie ? '横にたおしても、底面は変わりません。' : ''}`, { fig: pillar(k, r.pick([1.8, 2.2, 2.6, 3]), lie) });
  },
  // 頂点・辺・面の数
  (r) => {
    const k = r.pick(Object.keys(NAMES).map(Number));
    if (r.int(0, 1)) return num(`${NAMES[k]}角柱の頂点、辺、面の数は、それぞれいくつ？`, [k * 2, k * 3, k + 2], `1 つの底面に、頂点と辺が ${k} ずつあります。頂点は $${k} × 2 = ${k * 2}$ です。辺は、高さの分も入れて $${k} × 3 = ${k * 3}$ です。面は、側面と底面で $${k} + 2 = ${k + 2}$ です。`, { parts: [['頂点'], ['辺'], ['面']] });
    const [what, count, why] = r.pick([
      ['頂点', k * 2, `頂点は、2 つの底面に同じ数ずつあります。$${k * 2} ÷ 2 = ${k}$`],
      ['辺', k * 3, `辺は、2 つの底面のまわりと高さに、同じ数ずつあります。$${k * 3} ÷ 3 = ${k}$`],
      ['面', k + 2, `面は、底面が 2 つで、残りが側面です。側面の数は、底面の辺の数と同じです。$${k + 2} − 2 = ${k}$`],
    ] as const);
    return num(`${what}の数が ${count} の角柱は、何角柱？`, k, why, { unit: '角柱' });
  },
  // 展開図を選ぶ
  (r) => {
    const k = r.pick([0, 3, 5, 6]);
    const h = r.pick([1.5, 2, 2.5, 3]);
    if (!k) {
      const [x, y] = r.some(2, 1, 5);
      const others = r.shuffle<Net>([{ rects: [2], ups: [1], lows: [1] }, { rects: [4], ups: [r.int(1, 3)], lows: [r.int(1, 3)] }, { rects: [6.28], ups: [1.2, 5], lows: [] }, { rects: [6.28], ups: [y], lows: [] }]).slice(0, 3);
      return look('円柱の展開図として正しいのは、どれ？', [{ rects: [6.28], ups: [x], lows: [y] }, ...others].map((v) => net(0, h, v)), '側面は長方形になり、横の長さは底面の円周と同じです。直径の約 3.14 倍なので、直径の 3 倍より少し長くなります。底面の円は、上と下に 1 つずつ付きます。');
    }
    const row = (m: number) => Array.from({ length: m }, () => 1);
    const on = (m: number) => r.int(0, m - 1) + 0.5;
    const far = { 3: [0.5, 2.5], 5: [0.5, 3.5], 6: [1.5, 4.5] }[k]!;
    const others = r.shuffle<Net>([{ rects: row(k), ups: far, lows: [] }, { rects: row(k - 1), ups: [on(k - 1)], lows: [on(k - 1)] }, { rects: row(k + 1), ups: [on(k + 1)], lows: [on(k + 1)] }, { rects: row(k), ups: [on(k)], lows: [] }]).slice(0, 3);
    return look(`底面が正${NAMES[k]}角形の角柱があります。この展開図として正しいのは、どれ？`, [{ rects: row(k), ups: [on(k)], lows: [on(k)] }, ...others].map((v) => net(k, h, v)), `側面の長方形は、底面の辺と同じ数の ${k} つです。底面は 2 つあり、側面の上と下に 1 つずつ付きます。`);
  },
  // 側面の長方形の横は、底面の円周
  (r) => {
    const [v, h] = [r.int(2, 10), r.int(4, 12)];
    return num('円柱の側面を、高さにそって切り開きます。できる長方形の、横の長さは何 cm？ 円周率は 3.14 とします。', (v * 628) / 100, `横の長さは、底面の円周と同じです。直径は $${v} × 2 = ${v * 2}$ cm なので、$${v * 2} × 3.14 = ${n((v * 628) / 100)}$`, {
      unit: 'cm',
      fig: <Solid kind="cylinder" size={[v, h]} names={[`${v} cm`, `${h} cm`]} label={`底面の半径が ${v} cm、高さが ${h} cm の円柱`} />,
    });
  },
  // 展開図から、底面の半径へ戻る。半径を 1 として、本当の比で描く
  (r) => {
    const v = r.int(2, 10);
    const h = r.int(Math.max(3, Math.ceil(v * 0.6)), Math.min(12, v * 2));
    const [wide, high] = [n((v * 628) / 100), h / v];
    const x = r.int(1, 5);
    return num('円柱の展開図です。底面の半径は何 cm？ 円周率は 3.14 とします。', v, `長方形の横の長さは、底面の円周と同じです。直径は $${wide} ÷ 3.14 = ${v * 2}$ cm なので、半径は $${v * 2} ÷ 2 = ${v}$ cm です。`, {
      unit: 'cm',
      fig: <Geo box={[0, -2, 6.28, high + 2]} max={250} label={`円柱の展開図。側面は、横 ${wide} cm、たて ${h} cm の長方形。底面の円の半径は □ cm`} items={[
        poly([[0, 0], [6.28, 0], [6.28, high], [0, high]], { c: 'blue', fill: 'blue' }),
        circ([x, high + 1], 1, { c: 'blue', fill: 'red' }), circ([x, -1], 1, { c: 'blue', fill: 'red' }),
        seg([x, high + 1], [x + 1, high + 1], { c: 'red', name: '□ cm' }),
        seg([6.28, 0], [0, 0], { c: 'blue', name: `${wide} cm` }), seg([0, 0], [0, high], { c: 'blue', name: `${h} cm` }),
      ]} />,
    });
  },
] satisfies Drill;
