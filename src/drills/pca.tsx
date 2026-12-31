import { Plane, type P2 } from '../lib/charts';
import { col, look, mat, n, num, type Drill } from '../lib/drill';
import { fr } from '../lib/math';

const by = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
/** 固有値の組。大きい順。どの割合も、きりのよい % になる */
const TWO: number[][] = [[9, 1], [8, 2], [7, 3], [6, 2], [15, 5], [17, 3], [12, 8], [19, 1], [13, 7], [18, 7], [22, 3]];
const THREE: number[][] = [[6, 3, 1], [5, 3, 2], [14, 4, 2], [16, 3, 1], [12, 5, 3], [10, 7, 3], [15, 8, 2], [20, 3, 2]];
/** 細長く並んだ 8 人の点。長いほうの位置と、短いほうの位置。どちらも平均は 0 */
const ALONG = [-3, -2.2, -1.4, -0.5, 0.5, 1.4, 2.2, 3];
const ACROSS = [-1, -1, 0, 0, 0, 0, 1, 1];
/** 4 つの軸。[向き, 言い方] */
const AXES: [P2, string][] = [[[1, 0], '横'], [[1, 1], '右上がり'], [[0, 1], 'たて'], [[1, -1], '右下がり']];

export default [
  // 共分散の行列を、対角の向きに掛ける
  (r) => {
    const a = r.int(3, 9);
    const b = r.int(1, a - 1) * r.pick([1, 1, -1]);
    const s = r.pick([1, -1]);
    const ans = a + s * b;
    const [m, v] = [mat([[a, b], [b, a]]), col(1, s)];
    return num(`2 つの教科の点は、分散がどちらも ${a}、共分散が ${n(b)} です。$${m}${v} = □${v}$ の □ に入る数は？`, ans, `上の成分は $${a} × 1 + ${by(b)} × ${by(s)} = ${ans}$、下の成分は $${by(b)} × 1 + ${a} × ${by(s)} = ${n(s * ans)}$ です。$${v}$ の ${ans} 倍になったので、□ は ${ans} です。これが、$(1, ${n(s)})$ の向きの分散になります。`);
  },
  // いちばん散らばる向きの軸を選ぶ
  (r) => {
    const k = r.int(0, 3);
    const [[a, b], name] = AXES[k];
    let wide: number[];
    do wide = r.shuffle(ACROSS); while (Math.abs(ALONG.reduce((s, u, i) => s + u * wide[i], 0)) >= 1); // 並びが傾いて、ほかの軸と見分けにくくなる組は使わない
    const flip = r.pick([1, 0.6]); // 点の並びの太さ
    const size = a && b ? 1 : 1.3;
    const points = ALONG.map((u, i): P2 => [5 + u * a * size - wide[i] * b * flip * 0.7, 5 + u * b * size + wide[i] * a * flip * 0.7].map((v) => +v.toFixed(2)) as P2);
    const draw = ([way, word]: [P2, string]) => (
      <Plane small x={[0, 10]} y={[0, 10]} h={150} grid={0} num={0} names={['数学', '理科']} curves={[{ p: (t) => [5 + way[0] * t, 5 + way[1] * t], t: way[0] && way[1] ? [-3.1, 3.1] : [-4.5, 4.5], c: 'red' }]} points={points.map((at) => ({ at, c: 'blue' }))}
        label={`横が数学、たてが理科の平面。8 つの点は、${name}の向きに細長く並んでいる。赤い軸の向きは${word}で、平均の点を通る`} />
    );
    return look('8 人の点から軸へ直角に線を下ろし、軸の上の位置だけを残します。散らばりが、いちばん多く残る赤い軸は？', [AXES[k], ...AXES.filter((_, i) => i !== k)].map(draw), `点は、${name}の向きに細長く並んでいます。その向きに軸を引くと、下ろした点がいちばん広く散らばるので、人によるちがいが多く残ります。`);
  },
  // 固有値から、軸に残る割合を出す
  (r) => {
    const three = r.pick([true, false]);
    const all = r.pick(three ? THREE : TWO);
    const keep = three ? r.int(1, 2) : 1;
    const [sum, kept] = [all, all.slice(0, keep)].map((vs) => vs.reduce((s, v) => s + v, 0));
    const ans = (kept * 100) / sum;
    return num(`${three ? '3' : '2'} 教科の点の、共分散の行列の固有値は ${all.join('、')} です。大きいほうから ${keep} 本の軸だけを残すと、散らばり (分散の合計) の何 % が残る？`, ans, `固有値は、それぞれの軸の上の分散です。合計は $${all.join(' + ')} = ${sum}$、残るのは ${keep > 1 ? `$${all.slice(0, keep).join(' + ')} = ${kept}$` : kept} です。$${fr(kept, sum)} = ${ans / 100}$ なので、${ans}% です。`, { unit: '%' });
  },
  // 軸の上の位置を、内積で出す
  (r) => {
    const [p, q] = r.pick<P2>([[0.6, 0.8], [0.8, 0.6]]);
    const [x, y] = [r.signed(5), r.signed(5)];
    const ans = +(x * p + y * q).toFixed(4);
    const gap = (v: number, last: boolean) => `${Math.abs(v)} 点${v > 0 ? (last ? '高い' : '高く') : last ? '低い' : '低く'}`;
    return num(`平均より、数学が ${gap(x, false)}、理科が ${gap(y, true)}人がいます。平均の点を 0 として、向き $(${p}, ${q})$ の軸へ直角に線を下ろすと、軸の上の位置は？ 向きの長さは 1 です。`, ans, `向きの長さが 1 なら、位置は内積です。$${n(x)} × ${p} + ${by(y)} × ${q} = ${n(+(x * p).toFixed(4))} ${y < 0 ? '−' : '+'} ${+Math.abs(y * q).toFixed(4)} = ${n(ans)}$ です。2 つの数が、1 つの数にまとまりました。`, { neg: true });
  },
  // 軸を回したときの分散のグラフから、いちばんよい軸に残る割合を読む
  (r) => {
    const [high, low] = r.pick(TWO.filter(([a, b]) => a + b <= 20 && a - b > 3));
    const best = r.pick([30, 45, 60, 105, 120, 135, 150]);
    const worst = (best + 90) % 180;
    const [sum, ans] = [high + low, (high * 100) / (high + low)];
    const f = (t: number) => sum / 2 + ((high - low) / 2) * Math.cos(((t - best) * Math.PI) / 90);
    return num('図は、軸を回した角と、軸の上の分散です。分散がいちばん大きい軸 1 本には、散らばり (分散の合計) の何 % が残る？', ans, `いちばん大きいのは ${best}° のときの ${high} です。合計は、直角な 2 本の軸の分散の和なので、90° ちがう ${worst}° のときの ${low} を足して ${sum} です。$${fr(high, sum)} = ${ans / 100}$ なので、${ans}% です。`, {
      unit: '%',
      fig: <Plane x={[0, 180]} y={[0, high * 1.18]} h={150} grid={0} zero xt={[...[best, worst].map((v): [number, string] => [v, `${v}°`]), [180, '180°']]} yt={[[low, n(low)], [high, n(high)]]} names={['角', '分散']} curves={[{ f, c: 'blue' }]} segs={[{ a: [0, high], b: [best, high], c: 'soft', dash: true }, { a: [best, 0], b: [best, high], c: 'soft', dash: true }, { a: [0, low], b: [worst, low], c: 'soft', dash: true }, { a: [worst, 0], b: [worst, low], c: 'soft', dash: true }]} points={[{ at: [best, high] }, { at: [worst, low], c: 'blue' }]}
        label={`横は軸の角で 0° から 180°、たては軸の上の分散。いちばん高いのは ${best}° のときの ${high}、いちばん低いのは ${worst}° のときの ${low}`} />,
    });
  },
] satisfies Drill;
