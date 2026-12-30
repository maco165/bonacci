import { numbers, type Solve } from '../check';

type P = [number, number];
const both = (a: number, b: number) => (Math.abs(a - b) < 1e-9 ? a : NaN);
/** 「頂点の位置 … (5, 4)、(3, 4)」から、点を取り出す */
const points = (label: string) => { const all = numbers(label.split('頂点の位置')[1]); return all.flatMap((v, i): P[] => (i % 2 ? [] : [[v, all[i + 1]]])); };
/** b が、a を k 倍した形か。回したり裏返したりしても、同じ形と見る */
const scaled = (a: P[], b: P[], k: number) => {
  const far = (ps: P[], i: number, j: number) => Math.hypot(ps[i][0] - ps[j][0], ps[i][1] - ps[j][1]);
  const n = a.length;
  return n === b.length && a.some((_, s) => [1, -1].some((dir) => {
    const to = (i: number) => (((s + dir * i) % n) + n) % n;
    return a.every((_, i) => a.every((_, j) => Math.abs(far(a, i, j) * k - far(b, to(i), to(j))) < 1e-9));
  }));
};

export default [
  ({ fig, figs, nums: [a, b = 1] }) => {
    const hit = figs.flatMap((f, i) => (scaled(points(fig.label), points(f.label), a / b) ? [i] : []));
    return hit.length === 1 ? hit[0] : NaN;
  },
  // 対応する辺 BC と EF から倍率を出す。角の大きさは変わらない
  ({ ask, fig }) => {
    const [ab, bc, angle, ef] = numbers(fig.label);
    return (ef > bc) === ask.includes('拡大図') ? [(ab * ef) / bc, angle] : NaN;
  },
  // 地図の長さ × 分母。cm を、100 で割って m、100000 で割って km に
  ({ ask, nums: [, under, cm] }) => (cm * under) / (ask.includes('何 km') ? 100000 : 100),
  // 縮図の長さ ÷ 実際の長さ (cm にそろえる)
  ({ nums: [m, cm] }) => cm / (m * 100),
  // 棒の高さは影の何倍か。木も同じ倍になる
  ({ fig, nums: [stick, shade, tree] }) => { const [a, b, c] = numbers(fig.label); return both(tree * (stick / shade), c * (a / b)); },
] satisfies Solve[];
