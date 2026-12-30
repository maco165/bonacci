import type { P2 } from '../lib/charts';
import { look, num, pick, type Drill, type Rand } from '../lib/drill';
import { ang, Geo, grid, polar, poly, right, seg, txt } from '../lib/shapes';

const O: P2 = [0, 0];
const add = (p: P2, q: P2, k = 1): P2 => [p[0] + q[0] * k, p[1] + q[1] * k];
/** 直線の進み方。上へ進む向きで言う */
const go = ([x, y]: P2) => { const s = y < 0 ? -1 : 1; return `${x * s > 0 ? '右' : '左'}へ ${Math.abs(x)}、上へ ${Math.abs(y)}`; };

/** 方眼に置ける四角形。横 6 ます、たて 4 ます */
const SHAPES: Record<string, P2[][]> = {
  平行四辺形: [[[0, 0], [4, 0], [6, 3], [2, 3]], [[0, 1], [3, 0], [6, 3], [3, 4]], [[0, 0], [2, 0], [5, 4], [3, 4]], [[1, 0], [6, 1], [5, 4], [0, 3]]],
  ひし形: [[[0, 2], [3, 0], [6, 2], [3, 4]], [[0, 2], [3, 1], [6, 2], [3, 3]], [[1, 0], [4, 1], [5, 4], [2, 3]], [[2, 0], [3, 2], [2, 4], [1, 2]]],
  台形: [[[0, 0], [6, 0], [4, 3], [1, 3]], [[0, 0], [5, 0], [5, 3], [2, 3]], [[1, 0], [4, 0], [6, 4], [0, 4]], [[0, 0], [4, 0], [4, 4], [0, 2]]],
  ほか: [[[0, 2], [2, 0], [6, 2], [2, 4]], [[3, 0], [5, 3], [3, 4], [1, 3]], [[0, 0], [6, 1], [4, 4], [1, 2]], [[0, 0], [6, 0], [3, 4], [1, 2]]],
};
const Quad = ({ at }: { at: P2[] }) => <Geo w={190} box={[0, 0, 6, 4]} label={`方眼の上の四角形。頂点は、左から数えたますと下から数えたますで、${at.map(([x, y]) => `${x} と ${y}`).join('、')}`} items={[grid([0, 0, 6, 4]), poly(at, { c: 'blue', fill: 'blue', w: 2.5 })]} />;
/** 名前の四角形を 1 つ。左右と上下を、たまに裏返す */
const quad = (r: Rand, name: string): P2[] => {
  const [fx, fy, at] = [r.pick([true, false]), r.pick([true, false]), r.pick(SHAPES[name])];
  return at.map(([x, y]) => [fx ? 6 - x : x, fy ? 4 - y : y]);
};

export default [
  // 方眼の上で、平行・垂直な直線をさがす
  (r) => {
    const [a, b] = r.pick([[3, 1], [1, 3], [3, 2], [2, 3]]);
    const d: P2 = [a * r.pick([1, -1]), b];
    const para = r.pick([true, false]);
    const [same, turned, other]: P2[] = [d, [-d[1], d[0]], [-d[0], d[1]]];
    const names = r.shuffle(['イ', 'ウ', 'エ']);
    const lines: [string, P2][] = [['ア', d], [names[0], same], [names[1], turned], [names[2], other]];
    const spots = r.shuffle([[2.5, 6.5], [7.5, 6.5], [2.5, 2.5], [7.5, 2.5]] as P2[]);
    const ans = para ? names[0] : names[1];
    return pick(`直線 ア と${para ? '平行' : '垂直'}な直線は？`, [ans, ...names.filter((v) => v !== ans)], para
      ? `直線 ア は、${go(d)} に進みます。${ans} も同じ進み方なので、どこまでのばしても交わりません。これが平行です。`
      : `直線 ア は、${go(d)} に進みます。それを 90 度回すと、${go(turned)} の進み方です。${ans} がこの向きなので、垂直です。`, {
      fig: <Geo box={[0, 0, 10, 9]} max={250} label={`方眼にかいた 4 本の直線。${[...lines].sort().map(([name, v]) => `${name} は、${go(v)} に進む`).join('、')}`} items={[grid([0, 0, 10, 9]), ...lines.flatMap(([name, v], i) => {
        // ます目の角を通るように置く
        const from: P2 = [Math.round(spots[i][0] - v[0] / 2), Math.round(spots[i][1] - v[1] / 2)];
        const to = add(from, v);
        const top = v[1] > 0 ? to : from;
        const up = v[1] > 0 ? v : ([-v[0], -v[1]] as P2);
        return [seg(from, to, { c: name === 'ア' ? 'red' : 'blue', w: 3 }), txt(add(top, up, 0.6 / Math.hypot(...up)), name, { bold: true })];
      })]} />,
    });
  },
  // 平行な直線は、ほかの直線と同じ角度で交わる
  (r) => {
    const v = r.int(8, 15) * 5;
    const s = r.pick([1, -1]);
    const lean = 2 / Math.tan((v * Math.PI) / 180);
    const [low, high]: P2[] = [[-lean / 2, -1], [lean / 2, 1]];
    const flip = ([x, y]: P2): P2 => [x * s, y];
    const [L, U] = [flip(low), flip(high)];
    return num('2 本の横の直線は平行です。あ と い の角は、それぞれ何度？', [v, 180 - v], `平行な直線は、ほかの直線と同じ角度で交わります。だから あ は ${v} 度。い は、直線の 180 度から引いて、$180 − ${v} = ${180 - v}$ 度です。`, {
      parts: [['あ は', '度'], ['い は', '度']],
      fig: <Geo box={[-3.4, -2, 3.4, 2]} max={220} label={`平行な 2 本の直線に、ななめの直線が交わる。下の直線とは ${v} 度で交わる。あ は、上の直線の同じ場所の角。い は、そのとなりの角`} items={[...[-1, 1].flatMap((y) => [seg([-3.4, y], [-1.8, y], { para: 1 }), seg([-1.8, y], [3.4, y])]), seg(add(L, [L[0] - U[0], -2], 0.45), add(U, [U[0] - L[0], 2], 0.45)), ang(add(L, [s, 0]), L, U, { name: `${v}°` }), ang(add(U, [s, 0]), U, add(U, [U[0] - L[0], 2]), { name: 'あ', c: 'blue' }), ang(add(U, [U[0] - L[0], 2]), U, add(U, [-s, 0]), { name: 'い', c: 'blue' })]} />,
    });
  },
  // 平行四辺形の、向かい合う辺と角
  (r) => {
    const [w, h] = [r.int(6, 9), r.int(3, 5)];
    const v = r.int(10, 26, [17, 18, 19]) * 5;
    const [B, D] = [[w, 0] as P2, polar(O, h, v)];
    const C = add(B, D);
    return num('平行四辺形の、辺 あ の長さと、角 い の大きさは？', [h, v], `平行四辺形では、向かい合う辺の長さも、向かい合う角の大きさも等しくなります。辺 あ は、向かいの辺と同じ ${h} cm。角 い は、向かいの角と同じ ${v} 度です。`, {
      parts: [['辺 あ は', 'cm'], ['角 い は', '度']],
      // 左に、辺の長さの字が入る余白を取る
      fig: <Geo box={[Math.min(0, D[0]) - w * 0.1, 0, Math.max(w, C[0]), C[1]]} max={200} label={`平行四辺形。下の辺は ${w} cm、左の辺は ${h} cm、左下の角は ${v} 度。あ は右の辺、い は右上の角`} items={[poly([O, B, C, D], { c: 'blue', fill: 'blue' }), seg(O, B, { c: 'blue', name: `${w} cm` }), seg(D, O, { c: 'blue', name: `${h} cm` }), seg(B, C, { c: 'blue', name: 'あ' }), ang(B, O, D, { name: `${v}°` }), ang(D, C, B, { name: 'い' })]} />,
    });
  },
  // 名前に合う四角形
  (r) => {
    const [name, wrong, why] = r.pick([
      ['平行四辺形', ['台形', 'ほか', 'ほか'], '平行四辺形は、向かい合う辺が 2 組とも平行な四角形です。方眼で、向かい合う辺の進み方が同じかどうかを見ます。'],
      ['ひし形', ['平行四辺形', '台形', 'ほか'], 'ひし形は、4 つの辺の長さが全部等しい四角形です。どの辺も、ますの進み方 (3 ますと 2 ます など) が同じなら、長さは等しくなります。'],
      ['台形', ['ほか', 'ほか', 'ほか'], '台形は、向かい合う辺が平行な組のある四角形です。ほかの 3 つには、平行な辺が 1 組もありません。'],
    ] as const);
    const ans = quad(r, name);
    const others: P2[][] = [];
    while (others.length < 3) { const q = quad(r, wrong[others.length]); if (!others.some((o) => String([...o].sort()) === String([...q].sort()))) others.push(q); }
    return look(`${name}は？`, [ans, ...others].map((at, i) => <Quad key={i} at={at} />), why);
  },
  // 対角線から、四角形が決まる
  (r) => {
    const [same, square] = [r.pick([true, false]), r.pick([true, false])];
    const p = r.int(6, 10);
    const q = same ? p : r.int(4, p - 1);
    const v = square ? 90 : r.pick([50, 60, 70, 110, 120, 130]);
    const ans = same ? (square ? '正方形' : '長方形') : square ? 'ひし形' : '平行四辺形';
    const [a, b] = [p / 2, polar(O, q / 2, v)];
    const why = { 正方形: '長さが等しく、垂直に交わるので、正方形です。', 長方形: '長さは等しいけれど、垂直ではないので、長方形です。', ひし形: '垂直に交わるけれど、長さがちがうので、ひし形です。', 平行四辺形: '長さがちがい、垂直でもないので、平行四辺形です。' }[ans];
    return pick('2 本の対角線が、それぞれの真ん中で交わっています。端を順に結んでできる四角形に、いちばんぴったりの名前は？', [ans, ...['正方形', '長方形', 'ひし形', '平行四辺形'].filter((s) => s !== ans)], `真ん中どうしで交わるので、どれも平行四辺形の仲間です。${why}`, {
      fig: <Geo box={[-5, -4.6, 5, 4.6]} max={230} label={`${p} cm と ${q} cm の 2 本の線が、どちらも真ん中で、${v} 度で交わる`} items={[seg([-a, 0], [a, 0], { c: 'blue', w: 3 }), seg([-b[0], -b[1]], b, { c: 'blue', w: 3 }), square ? right([1, 0], O, b) : ang([1, 0], O, b, { name: `${v}°` }), txt([v > 90 ? 0.9 - a : a - 0.9, -0.75], `${p} cm`), txt([-b[0] + (v > 90 ? 1.2 : -1.2), -b[1] + 0.4], `${q} cm`)]} />,
    });
  },
] satisfies Drill;
