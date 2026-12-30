import type { Asked, Solve } from '../check';
import { calc, maths, must, near, only, quadratic, rule } from './lib/calc';
import { crossings } from './lib/m3c';

const left = (s: string) => s.split(' = ')[0];
/** a + bi の a と b */
const parts = (s: string) => { const a = calc(s, { i: 0 }); return [a, calc(s, { i: 1 }) - a]; };

type Line = { at: number[]; shut: boolean; dash: boolean; name?: string };
/** 図にかいた線を、紙の上の cm のまま取り出す。at は [左, 下, 右, 上] */
const drawn = (fig: Asked['fig']): Line[] => fig.items.map((item: (g: object) => unknown) => {
  const all = (v: any): any[] => [v].flat(9).flatMap((n) => (n?.props ? [n, ...all(n.props.children)] : []));
  const nodes = all(item({ X: (v: number) => v, Y: (v: number) => v, k: 1 }));
  const { d, 'stroke-dasharray': dash } = nodes.find((n) => n.type === 'path').props;
  const p = [...d.matchAll(/-?\d+(?:\.\d+)?/g)].map(Number);
  const [xs, ys] = [0, 1].map((k) => p.filter((_, i) => i % 2 === k));
  return { at: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], shut: d.endsWith('z'), dash: !!dash, name: nodes.find((n) => n.type.name === 'Tx')?.props.s };
});
const fits = (a: number[], b: number[]) => a.every((v, i) => near(v, b[i]));
/** 並ぶ順はちがっても、同じ場所の線がそろっているか */
const match = (lines: Line[], want: number[][]) => lines.length === want.length && want.every((w) => lines.some(({ at }) => fits(at, w)));

/** 紙の四すみを切り取って作る箱。切り取る長さを少しずつ変えて、同じ容積になる所を全部さがす */
const box = ({ raw, fig }: Asked) => {
  const [, h, w, x, v] = /^たて (\d+) cm、横 (\d+) cm の紙の四すみから、1 辺 \$x\$ cm の正方形を切り取ります。.*\$x = (\d+)\$ のとき、容積は (\d+) cm³ です。同じ容積になる、もう 1 つの \$x\$ は？$/.exec(raw)!.map(Number);
  const volume = (cut: number) => (h - 2 * cut) * (w - 2 * cut) * cut; // 底のたて × 横 × 高さ
  must(volume(x) === v, `x = ${x} のときの容積は ${volume(x)} になる: ${raw}`);
  // 図の紙、切り取る正方形、折り目。正方形の 1 辺 s は見本の大きさで、問いの x とは別
  must(fig.label.startsWith(`たて ${h} cm、横 ${w} cm の長方形の紙。四すみに、切り取る 1 辺 x cm の正方形があり、`), fig.label);
  const lines = drawn(fig);
  const [paper, ...cuts] = lines.filter((l) => l.shut);
  const s = cuts[0].at[2] - cuts[0].at[0];
  must(fits(paper.at, [0, 0, w, h]) && s > 0 && 2 * s < Math.min(h, w), `紙の大きさがちがう: ${paper.at}`);
  must(match(cuts, [[0, 0, s, s], [w - s, 0, w, s], [0, h - s, s, h], [w - s, h - s, w, h]]), '切り取る正方形が、四すみに無い');
  must(match(lines.filter((l) => l.dash), [[s, 0, s, h], [w - s, 0, w - s, h], [0, s, w, s], [0, h - s, w, h - s]]), '折り目が、正方形の辺に続いていない');
  // 長さの字は 3 つ。横の長さは紙の横の辺、たての長さはたての辺、x は切り取る正方形の辺に付く
  const named = (name: string, ...edges: number[][]) => lines.some((l) => l.name === name && edges.some((edge) => fits(l.at, edge)));
  const sides = cuts.flatMap(({ at: [a, b, c, d] }) => [[a, b, c, b], [a, d, c, d], [a, b, a, d], [c, b, c, d]]);
  must(lines.filter((l) => l.name).length === 3 && named(`${w} cm`, [0, 0, w, 0], [0, h, w, h]) && named(`${h} cm`, [0, 0, 0, h], [w, 0, w, h]) && named('$x$', ...sides), `辺に付いた長さがちがう: ${raw}`);
  // 箱になるのは 0 < 2x < 短い辺 のときだけ。はしを半端な数にして、刻みが答えにちょうど乗らないようにする
  const all = crossings((cut) => volume(cut) - v, 0.0037, Math.min(h, w) / 2 - 0.0041, 997);
  must(all.length === 2, `同じ容積になる x が ${all.length} つある: ${raw}`);
  return all[1 - only(all.map((cut) => near(cut, x)))];
};

export default [
  ({ raw }) => {
    const s = maths(raw)[0];
    const over = /^\{(.+)\|(.+)\}$/.exec(s);
    if (over) { // 分母の共役を掛ける
      const [[a, b], [c, d]] = [parts(over[1]), parts(over[2])];
      const [p, q] = [(a * c + b * d) / (c * c + d * d), (b * c - a * d) / (c * c + d * d)];
      must(near(p * c - q * d, a) && near(p * d + q * c, b), raw);
      return [p, q];
    }
    const [two, one, zero] = quadratic(rule(s, 'i')); // i の 2 次式とみて展開し、i^2 を −1 にする
    return [zero - two, one];
  },
  ({ raw }) => {
    const [a, b, c] = quadratic(rule(left(maths(raw)[0])));
    const d = b * b - 4 * a * c;
    return d > 0 ? '異なる 2 つの実数解' : d === 0 ? '重解' : '異なる 2 つの虚数解';
  },
  // 2 つの解を実際に求めて、式に入れる。虚数解のときは u ± vi
  ({ raw }) => {
    const m = maths(raw);
    const [a, b, c] = quadratic(rule(left(m[0])));
    const [u, d] = [-b / (2 * a), (b * b - 4 * a * c) / (4 * a * a)];
    if (d >= 0) return calc(m[3], { α: u - Math.sqrt(d), β: u + Math.sqrt(d) });
    const known: Record<string, number> = { 'α^2 + β^2': 2 * (u * u + d), '(α − β)^2': 4 * d, 'α^2β + αβ^2': (u * u - d) * 2 * u };
    must(m[3] in known, m[3]);
    return known[m[3]];
  },
  // グラフから実数解 r を読み、x − r で割って、残りの 2 次方程式を解く
  (q) => {
    const { raw, fig } = q;
    if (fig.name === 'Geo') return box(q);
    const f = rule(maths(raw)[1]);
    const r = Number(/x 軸とは x = (−?\d+) の 1 点だけ/.exec(fig.label)![1].replace('−', '-'));
    must(near(f(r), 0) && fig.points[0].at[0] === r && [-3, 0, 2].every((x) => near(fig.curves[0].f(x), f(x))), `図と式が合わない: ${raw}`);
    const b = (f(1) + f(-1)) / 2 - f(0) + r;
    const c = (f(1) - f(-1)) / 2 - 1 + r * b;
    must([1.5, 4, -5].every((x) => near(f(x), (x - r) * (x * x + b * x + c))) && b * b < 4 * c, raw);
    return [-b / 2, Math.sqrt(4 * c - b * b) / 2];
  },
  ({ raw }) => {
    const m = maths(raw);
    if (raw.includes('余り')) return rule(m[0])(-rule(m[1])(0)); // x − r で割った余りは、x = r の値
    const [p, q] = parts(m[3]); // もう 1 つの解は p − qi。和が −a、積が b
    must(m[2] === 'x^2 + ax + b = 0' && q !== 0, raw);
    return [-2 * p, p * p + q * q];
  },
] satisfies Solve[];
