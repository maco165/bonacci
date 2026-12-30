import { Plane, type P2 } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { Geo, pt, seg } from '../lib/shapes';

const NAMES: [string, string] = ['横 (m)', 'たて (m)'];
const say = ([x, y]: P2) => `(横 ${x} m, たて ${y} m)`;
const where = ([x, y]: P2) => `もとの点から、右へ ${x} 目もり、上へ ${y} 目もり`;

/** 箱の頂点。[横, たて, 高さ] に、箱の大きさを使うかどうか */
const CORNERS = [[1, 1, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 0, 0], [0, 0, 1]];

export default [
  // 点の位置を読む
  (r) => {
    const [xs, ys] = [r.some(2, 1, 7), r.some(2, 1, 5)];
    const [a, b]: P2[] = [[xs[0], ys[0]], [xs[1], ys[1]]];
    return num(`左下の点をもとにします。点 A の位置は ${say(a)} です。点 B の位置は？`, b, `点 B から、まっすぐ下と、まっすぐ左を見ます。横は ${b[0]}、たては ${b[1]} の目もりなので、${say(b)} です。`, {
      parts: [['横', 'm'], ['たて', 'm']],
      fig: <Plane zero x={[0, 8]} y={[0, 6]} num={1} names={NAMES} points={[{ at: a, name: 'A', c: 'blue' }, { at: b, name: 'B' }]} label={`方眼。点 A は、${where(a)}。点 B は、${where(b)}`} />,
    });
  },
  // 位置に合う点を選ぶ。横とたてを取りちがえた点も置く
  (r) => {
    const [x, y] = r.some(2, 1, 5);
    const far = r.pick([[x, y > 3 ? y - 2 : y + 2], [x > 3 ? x - 2 : x + 2, y]] as P2[]);
    const last: P2 = [x > 3 ? x - 1 : x + 2, y > 3 ? y - 1 : y + 1];
    const spots: P2[] = [[x, y], [y, x], far, last].filter((p, i, all) => all.findIndex((q) => q[0] === p[0] && q[1] === p[1]) === i) as P2[];
    const names = r.shuffle(['A', 'B', 'C', 'D'].slice(0, spots.length));
    return pick(`左下の点をもとにします。${say([x, y])} の点は？`, names.map((v) => `点 ${v}`), `横の数は右へ、たての数は上へ進む長さです。右へ ${x}、上へ ${y} 進んだ所は、点 ${names[0]} です。点 ${names[1]} は、横とたてが逆になっています。`, {
      fig: <Plane zero x={[0, 7]} y={[0, 6]} num={1} names={NAMES} points={spots.map((at, i) => ({ at, name: names[i] }))} label={`方眼の上の点。${spots.map((at, i): [string, P2] => [names[i], at]).sort((p, q) => (p[0] < q[0] ? -1 : 1)).map(([name, at]) => `点 ${name} は、${where(at)}`).join('。')}`} />,
    });
  },
  // 進んだあとの位置
  (r) => {
    const [from, to] = r.pick([['学校', '図書館'], ['公園', 'パン屋'], ['病院', '郵便局']]);
    const [x, y] = [r.int(3, 7), r.int(4, 8)];
    const [dx, dy] = [r.int(2, 6), r.int(1, y - 1)];
    return num(`駅をもとにすると、${from}の位置は (東 ${x}00 m, 北 ${y}00 m) です。${from}から東へ ${dx}00 m、南へ ${dy}00 m 進むと、${to}があります。${to}の位置は？`, [(x + dx) * 100, (y - dy) * 100], `東へ進むと東の数が増え、南へ進むと北の数が減ります。$${x}00 + ${dx}00 = ${x + dx}00$ と $${y}00 − ${dy}00 = ${y - dy}00$ で、(東 ${x + dx}00 m, 北 ${y - dy}00 m) です。`, { parts: [['東', 'm'], ['北', 'm']] });
  },
  // 残りの頂点を決める
  (r) => {
    const [x, y, w, h, s] = [r.int(1, 2), r.int(1, 2), r.int(3, 4), r.int(2, 4), r.int(0, 2)];
    const [A, B, C, D]: P2[] = [[x, y], [x + w, y], [x + w + s, y + h], [x + s, y + h]];
    return num(`四角形 ABCD が${s ? '平行四辺形' : '長方形'}になるように、点 D を決めます。点 D の位置は？`, D, `向かい合う辺は平行で、長さも等しくなります。辺 AD は、辺 BC と同じ進み方です。点 A から${s ? `右へ ${s}、` : ''}上へ ${h} 進んで、${say(D)} です。`, {
      parts: [['横', 'm'], ['たて', 'm']],
      fig: <Plane zero x={[0, 8]} y={[0, 6]} num={1} names={NAMES} segs={[{ a: A, b: B, c: 'blue' }, { a: B, b: C, c: 'blue' }]} points={[{ at: A, name: 'A', d: [-6, 8] }, { at: B, name: 'B', d: [6, 8] }, { at: C, name: 'C' }]} label={`方眼。点 A は、${where(A)}。点 B は、${where(B)}。点 C は、${where(C)}。A と B、B と C が線で結んである`} />,
    });
  },
  // 空間の中の位置は、3 つの数で
  (r) => {
    const size = [r.int(4, 7), r.int(3, 5), r.int(3, 4)];
    const on = r.pick(CORNERS);
    const ans = size.map((v, i) => v * on[i]);
    const at = ([i, j, k]: number[]): P2 => [i * size[0] + j * size[1] * 0.5, k * size[2] + j * size[1] * 0.36];
    const lines = [[[0, 0, 0], [1, 0, 0]], [[1, 0, 0], [1, 0, 1]], [[1, 0, 1], [0, 0, 1]], [[0, 0, 1], [0, 0, 0]], [[0, 0, 1], [0, 1, 1]], [[0, 1, 1], [1, 1, 1]], [[1, 1, 1], [1, 0, 1]], [[1, 1, 1], [1, 1, 0]], [[1, 1, 0], [1, 0, 0]], [[0, 0, 0], [0, 1, 0]], [[0, 1, 0], [1, 1, 0]], [[0, 1, 0], [0, 1, 1]]];
    const [w, h] = at([1, 1, 1]);
    const path = [on[0] && `右へ ${size[0]} cm`, on[1] && `奥へ ${size[1]} cm`, on[2] && `上へ ${size[2]} cm`].filter(Boolean).join('、');
    return num('「もと」の点から見た、頂点 P の位置を、横・たて・高さの 3 つの数で表すと？', ans, `もとの点から P までは、${path} です。進まない向きは 0 とします。(横 ${ans[0]} cm, たて ${ans[1]} cm, 高さ ${ans[2]} cm) です。`, {
      parts: [['横', 'cm'], ['たて', 'cm'], ['高さ', 'cm']],
      fig: <Geo box={[-0.9, -0.5, w + 0.6, h + 0.4]} max={215} label={`横 ${size[0]} cm、たて (奥行き) ${size[1]} cm、高さ ${size[2]} cm の箱。もとの点は、下の面の手前の左の頂点。P は、${on[2] ? '上' : '下'}の面の、${on[1] ? '奥' : '手前'}の${on[0] ? '右' : '左'}の頂点`} items={[
        ...lines.map(([a, b], i) => seg(at(a), at(b), { c: 'blue', ...(i > 8 ? { dash: true, w: 1.5 } : {}) })),
        seg(at([0, 0, 0]), at([1, 0, 0]), { c: 'blue', name: `${size[0]} cm` }),
        seg(at([1, 0, 0]), at([1, 1, 0]), { c: 'blue', name: `${size[1]} cm`, side: 1 }),
        seg(at([0, 0, 1]), at([0, 0, 0]), { c: 'blue', name: `${size[2]} cm` }),
        pt(at([0, 0, 0]), 'もと', { d: [-10, -12] }),
        pt(at(on), 'P', { c: 'red', d: [on[0] ? 10 : -10, 10] }),
      ]} />,
    });
  },
] satisfies Drill;
