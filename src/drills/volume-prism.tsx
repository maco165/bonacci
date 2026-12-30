import type { P2 } from '../lib/charts';
import { n, num, type Drill } from '../lib/drill';
import { Geo, Pair, poly, seg, Solid } from '../lib/shapes';
import { C, r1, range, Svg, tidy, Tx } from '../lib/svg';

const range2 = (v: number[]) => [Math.min(...v), Math.max(...v)];
/** 見取図で、奥を右へずらす割合。奥の頂点が手前の辺に重なると柱に見えないので、たての線どうしがいちばんはなれる値を選ぶ */
const shift = (at: P2[]) => {
  const apart = (s: number) => { const v = at.map(([x, y]) => x + y * s).sort((a, b) => a - b); return Math.min(...v.slice(1).map((x, i) => x - v[i])) / (v[v.length - 1] - v[0]); };
  return [0.5, 0.6, 0.4, 0.3].reduce((a, b) => (apart(b) > apart(a) ? b : a));
};
/** 柱の見取図。at は底面の頂点 (左まわり。奥の点ほど y が大きい)、h は高さ、name は高さの字 */
const Stand = ({ at, h, name, w = 170, tall = 130, label }: { at: P2[]; h: number; name: string; w?: number; tall?: number; label: string }) => {
  const s = shift(at);
  const flat = ([x, y]: P2, z: number): P2 => [x + y * s, y * 0.36 + z];
  const all = at.flatMap((p) => [flat(p, 0), flat(p, h)]);
  const [[x0, x1], [y0, y1]] = [range2(all.map((p) => p[0])), range2(all.map((p) => p[1]))];
  const k = Math.min((w - 76) / (x1 - x0), tall / (y1 - y0));
  const left = (w - 30 - (x1 - x0) * k) / 2;
  const spot = (p: P2, z: number): P2 => { const [x, y] = flat(p, z); return [r1(left + (x - x0) * k), r1(10 + (y1 - y) * k)]; };
  const next = (i: number) => at[(i + 1) % at.length];
  // 手前を向いた面か。見える面の辺は実線、かくれる辺は点線
  const near = at.map((p, i) => next(i)[0] - p[0] + (next(i)[1] - p[1]) * s > 1e-9);
  const lines = at.flatMap((p, i) => [{ from: spot(p, 0), to: spot(next(i), 0), front: near[i] }, { from: spot(p, 0), to: spot(p, h), front: near[i] || near[(i + at.length - 1) % at.length] }]);
  const edge = at.reduce((a, b) => (flat(b, 0)[0] > flat(a, 0)[0] ? b : a));
  const [ex, ey] = [spot(edge, 0)[0], (spot(edge, 0)[1] + spot(edge, h)[1]) / 2];
  return (
    <Svg w={w} h={r1((y1 - y0) * k + 22)} label={label}>
      {lines.map(({ from, to, front }, i) => !front && <path key={i} d={`M${from}L${to}`} stroke={C.blue} stroke-width="1.5" stroke-dasharray="4 4" />)}
      {lines.map(({ from, to, front }, i) => front && <path key={i} d={`M${from}L${to}`} stroke={C.blue} stroke-width="2.2" stroke-linecap="round" />)}
      <path d={`M${at.map((p) => spot(p, h).join(' ')).join('L')}z`} fill={C.red} fill-opacity=".25" stroke={C.blue} stroke-width="2.2" stroke-linejoin="round" />
      <Tx x={ex + 8} y={ey + 5} s={name} at="start" halo />
    </Svg>
  );
};
/** 左に底面の形と長さ、右に見取図。marks は、長さを書く線 [始め, 終わり, 字, 点線か] */
const Pillar = ({ at, marks, h, label }: { at: P2[]; marks: [P2, P2, string, boolean?][]; h: number; label: string }) => {
  const [[x0, x1], [y0, y1]] = [range2(at.map((p) => p[0])), range2(at.map((p) => p[1]))];
  const [a, b] = [(x1 - x0) * 0.24, (y1 - y0) * 0.06];
  // 点線 (底面の高さ) の字は、下のほうの、広い側に置く。真ん中に置くと、斜めの辺に重なる
  const inner = ([[x, y], q]: P2[], name: string) => [seg([x, y], [x, y * 0.6], { dash: true, w: 1.5 }), seg([x, y * 0.6], q, { dash: true, w: 1.5, name, gap: 8, side: x > (x0 + x1) / 2 ? 1 : -1 })];
  return (
    <Pair
      figs={[
        <Geo w={170} max={170} box={[x0 - a, y0 - b, x1 + a, y1 + b]} label={label} items={[poly(at, { c: 'blue', fill: 'red' }), ...marks.flatMap(([p, q, name, dash]) => (dash ? inner([p, q], name) : [seg(p, q, { c: 'blue', name })]))]} />,
        <Stand at={at} h={h} name={`${h} cm`} label={`同じ底面の柱。高さは ${h} cm`} />,
      ]}
      names={['底面', '見取図']}
    />
  );
};
const many = (k: number): P2[] => Array.from({ length: k }, (_, i) => { const t = ((360 / k) * (i - 0.5) - 90) * (Math.PI / 180); return [tidy(4 * Math.cos(t)), tidy(4 * Math.sin(t))]; });

export default [
  // 底面積 × 高さ
  (r) => {
    const [name, k] = r.pick<[string, number]>([['五角柱', 5], ['六角柱', 6], ['八角柱', 8]]);
    const [s, h] = [r.int(12, 60), r.int(4, 12)];
    return num(`底面積が ${s} cm²、高さが ${h} cm の${name}です。体積は何 cm³？`, s * h, `高さ 1 cm ごとに、${s} cm³ ずつ積み重なります。底面積 × 高さで、$${s} × ${h} = ${s * h}$`, {
      unit: 'cm³', fig: <Stand at={many(k)} h={5 + h / 4} name={`${h} cm`} w={340} label={`底面積 ${s} cm²、高さ ${h} cm の${name}`} />,
    });
  },
  // 底面の面積を求めてから、高さを掛ける
  (r) => {
    const kind = r.pick(['直角三角形', '三角形', '台形', '平行四辺形']);
    let [a, b] = [6, 4];
    do [a, b] = [r.int(4, 10), r.int(3, 8)]; while (a === b || (a * b) % 2 || b < a * 0.45 || b > a * 1.3); // 細長いと、高さの字が底面に収まらない
    const h = r.int(5, 12);
    const top = kind === '台形' ? r.pick([2, 3, 4, 5, 6].filter((t) => t < a - 1 && ((a + t) * b) % 2 === 0)) : a;
    const lean = kind === '直角三角形' ? 0 : kind === '三角形' ? r.pick(range(1, a - 1).filter((v) => Math.max(v, a - v) >= a * 0.75)) : r.int(1, 2);
    const at: P2[] = kind.endsWith('三角形') ? [[0, 0], [a, 0], [lean, b]] : [[0, 0], [a, 0], [lean + top, b], [lean, b]];
    const [s, how] = kind === '台形' ? [((top + a) * b) / 2, `(${top} + ${a}) × ${b} ÷ 2`] : kind === '平行四辺形' ? [a * b, `${a} × ${b}`] : [(a * b) / 2, `${a} × ${b} ÷ 2`];
    const marks: [P2, P2, string, boolean?][] = [[[0, 0], [a, 0], `${a} cm`], [[lean, b], [lean, 0], `${b} cm`, lean > 0]];
    if (kind === '台形') marks.push([[lean + top, b], [lean, b], `${top} cm`]);
    return num(`底面が${kind}で、高さが ${h} cm の柱です。体積は何 cm³？`, s * h, `底面積は $${how} = ${s}$ cm² です。これに、柱の高さを掛けます。$${s} × ${h} = ${s * h}$`, {
      unit: 'cm³', fig: <Pillar {...{ at, marks, h }} label={`底面の${kind}。${kind === '台形' ? `上底 ${top} cm、下底` : kind === '直角三角形' ? '直角をはさむ辺は' : '底辺'} ${a} cm${kind === '直角三角形' ? ' と' : '、高さ'} ${b} cm`} />,
    });
  },
  // 円柱
  (r) => {
    const [a, h] = [r.pick([2, 3, 4, 5, 10]), r.pick([4, 5, 6, 8, 10])];
    const half = r.pick([true, false]);
    return num(`円周率は 3.14 とします。底面の${half ? `半径が ${a}` : `直径が ${a * 2}`} cm、高さが ${h} cm の円柱の体積は何 cm³？`, tidy(a * a * 3.14 * h), `${half ? '' : `半径は ${a} cm です。`}底面積は $${a} × ${a} × 3.14 = ${n(a * a * 3.14)}$ cm² なので、$${n(a * a * 3.14)} × ${h} = ${n(a * a * 3.14 * h)}$`, {
      unit: 'cm³', fig: <Solid kind="cylinder" size={[a, h]} names={[half ? `${a} cm` : undefined, `${h} cm`]} label={`底面の${half ? `半径 ${a}` : `直径 ${a * 2}`} cm、高さ ${h} cm の円柱`} />,
    });
  },
  // 2 つの長方形を合わせた底面
  (r) => {
    const [a, b, h] = [r.int(8, 12), r.int(6, 9), r.int(4, 10)];
    const [d, c] = [r.int(3, a - 4), r.int(2, b - 3)];
    const s = d * b + (a - d) * (b - c);
    return num(`底面が左の形の柱です。底面の角は、どれも直角です。高さが ${h} cm のとき、体積は何 cm³？`, s * h, `底面を 2 つの長方形に分けます。右の横は $${a} − ${d} = ${a - d}$ cm なので、底面積は $${d} × ${b} + ${a - d} × ${b - c} = ${s}$ cm²。$${s} × ${h} = ${s * h}$`, {
      unit: 'cm³', fig: <Pillar at={[[0, 0], [d, 0], [d, c], [a, c], [a, b], [0, b]]} h={h} marks={[[[0, 0], [d, 0], `${d} cm`], [[a, c], [a, b], `${b - c} cm`], [[a, b], [0, b], `${a} cm`], [[0, b], [0, 0], `${b} cm`]]} label={`底面は、たて ${b} cm、横 ${a} cm の長方形から、右下を切り取った形。左の部分の横は ${d} cm、右の部分のたては ${b - c} cm`} />,
    });
  },
  // 体積と底面積から、深さを求める
  (r) => {
    const [s, d] = [r.pick([200, 250, 300, 400, 500, 600]), r.int(4, 15)];
    const v = s * d;
    return num(`底面積が ${s} cm² の、角柱の形の水そうがあります。水を ${n(v / 1000)} L 入れると、水の深さは何 cm？`, d, `${n(v / 1000)} L は ${v} cm³ です。底面積 × 深さが体積なので、深さは $${v} ÷ ${s} = ${d}$`, { unit: 'cm' });
  },
] satisfies Drill;
