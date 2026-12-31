import { Plane, type P2 } from '../lib/charts';
import { co, look, n, num, pick, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range, tidy } from '../lib/svg';

/** パンとケーキの店。1 箱に使う粉 (kg) と作業 (時間)、使える量 P と W、どちらも使い切る角 (p, q)、軸の上の角 */
type Shop = { flour: P2; work: P2; p: number; q: number; P: number; W: number; top: number; side: number };
/** 1 箱に使う粉と作業 [パン, ケーキ]。作業の線のほうが、いつも急 */
const USES: [P2, P2][] = [[[1, 2], [3, 2]], [[1, 1], [2, 1]], [[1, 1], [3, 1]], [[1, 2], [1, 1]], [[1, 3], [1, 1]], [[2, 3], [2, 1]], [[1, 3], [2, 1]]];
/** 角が全部、整数になる店 */
const SHOPS: Shop[] = USES.flatMap(([flour, work]) => range(1, 6).flatMap((p) => range(1, 6).flatMap((q) => {
  const [P, W] = [flour, work].map(([a, b]) => a * p + b * q);
  const [top, side] = [P / flour[1], W / work[0]];
  return [top, side].every((v) => Number.isInteger(v) && v >= 4 && v <= 8) ? [{ flour, work, p, q, P, W, top, side }] : [];
})));
const corners = ({ p, q, top, side }: Shop): P2[] => [[0, 0], [side, 0], [p, q], [0, top]];
const at = ([x, y]: P2) => `$(${n(x)}, ${n(y)})$`;
const form = ([a, b]: P2) => `${co(a)}x + ${co(b)}y`;
const value = ([a, b]: P2, [x, y]: P2) => tidy(a * x + b * y);
/** 式に数を入れた形。1 倍は書かない */
const put = ([a, b]: P2, [x, y]: P2) => [[a, x], [b, y]].map(([k, v]) => (k === 1 ? n(v) : `${k} × ${n(v)}`)).join(' + ');
/** ax + by = k の直線 */
const line = ([a, b]: P2, k: number) => (x: number) => (k - a * x) / b;

/** 直線 ix + jy = k の、範囲の中の部分。粉と作業の条件に y = (k − ix) / j を入れて、x の端を出す */
const chord = (s: Shop, [i, j]: P2, k: number) => {
  const cuts = ([[s.flour, s.P], [s.work, s.W]] as [P2, number][]).map(([[a, b], all]) => [a - (b * i) / j, all - (b * k) / j]);
  const ends = (sign: number) => cuts.filter(([c]) => c * sign > 0).map(([c, d]) => d / c);
  return { f: line([i, j], k), from: Math.max(0, ...ends(-1)), to: Math.min(k / i, ...ends(1)) };
};

/** もうけの直線を右上へずらすと、最後に触れる所。0: 上の角、1: 粉の辺、2: 使い切る角、3: 作業の辺、4: 右の角 */
const last = ({ flour, work }: Shop, [i, j]: P2) => {
  const [u, v] = [flour, work].map(([a, b]) => (i * b) / (j * a));
  return u < 0.75 ? 0 : u === 1 ? 1 : u > 1.2 && v < 0.85 ? 2 : v === 1 ? 3 : v > 1.3 ? 4 : -1; // −1 は、向きが近すぎて見分けにくいもの
};
const GOALS = range(1, 5).flatMap((i) => range(1, 5).map((j): P2 => [i, j]));
/** 店ともうけの組。最後に触れる所ごとに分ける */
const CASES = range(0, 4).map((k) => SHOPS.flatMap((shop) => GOALS.filter((goal) => last(shop, goal) === k).map((goal) => ({ shop, goal }))));

/** 使い切る角がいちばん得な店で、粉か作業を 1 か 2 増やす組と、動いた先の角。角が範囲の外 (x か y が負) や、図の枠の外に出る組と、作業の線が左に寄って、名前が線に重なる店は除く */
const GROWS = CASES[2].filter(({ shop }) => shop.side > 4).flatMap(({ shop: s, goal }) => [true, false].flatMap((flour) => [1, 2].flatMap((more) => {
  const [[a, b], [c, d]] = [s.flour, s.work];
  const [P, W] = flour ? [s.P + more, s.W] : [s.P, s.W + more];
  const det = a * d - b * c;
  const [x, y] = [tidy((P * d - b * W) / det), tidy((a * W - c * P) / det)];
  return x >= 0 && y >= 0 && x <= 9.5 && y <= 8.4 ? [{ s, goal, flour, more, now: [x, y] as P2 }] : [];
})));

/** 作れる範囲と、粉の線と作業の線。ほかの線を先に描き、名前を上に重ねる。粉の名前は線の右の端に、作業の名前は上の端に付ける。low なら、作業の名前を範囲の中の下に置く (上の端に、ほかの線が来るとき) */
type More = Omit<Partial<Parameters<typeof Plane>[0]>, 'label'> & { low?: boolean };
const zone = (s: Shop, label: string, { curves = [], low, ...more }: More = {}) => {
  const high = low ? 1.3 : Math.min(7.6, (s.W / s.work[1]) * 0.9);
  return (
    <Plane x={[0, 10]} y={[0, 8.8]} h={176} grid={2} num={2} polys={[{ at: corners(s) }]}
      curves={[...curves, { f: line(s.flour, s.P), c: 'gold', name: '粉', at: 0.97 }, { f: line(s.work, s.W), c: 'green', name: '作業', at: (s.W - s.work[1] * high) / s.work[0] / 10 }]} label={label} {...more} />
  );
};
const about = (s: Shop) => `青い範囲は、角が ${corners(s).map(at).join('、')} の四角形`;
const limits = (s: Shop) => `粉は $${form(s.flour)} ≤ ${s.P}$ (kg)、作業は $${form(s.work)} ≤ ${s.W}$ (時間) です。`;
const MAKE = 'パンを $x$ 箱、ケーキを $y$ 箱作ります。';

/** 表の場面。[することと表の説明, 列の名前 (何あたりか、x、y), 行の名前, 1 行目を何倍にするか, 「以上」か] */
const SCENES: [string, [string, string, string], [string, string], number, boolean][] = [
  [`${MAKE}表は、1 箱に使う量と、使える量です。`, ['1 箱に', 'パン', 'ケーキ'], ['粉 (kg)', '作業 (時間)'], 1, false],
  ['いすを $x$ 脚、机を $y$ 台作ります。表は、1 つに使う量と、使える量です。', ['1 つに', 'いす', '机'], ['板 (枚)', '作業 (時間)'], 3, false],
  ['おかず A を $x$ 皿、B を $y$ 皿食べます。表は、1 皿に入っている量と、とりたい量です (作った数です)。', ['1 皿に', 'A', 'B'], ['たんぱく質 (g)', '食物せんい (g)'], 5, true],
];
/** 1 つに使う量と、全部の量の表 */
const Needs = ({ cols, names, rows, least }: { cols: [string, string, string]; names: [string, string]; rows: [number, number, number][]; least: boolean }) => (
  <Tab head={[...cols, least ? 'とりたい量' : '使える量']} rows={rows.map(([a, b, all], i) => [names[i], a, b, `${all} ${least ? '以上' : 'まで'}`])}
    label={`表。${rows.map(([a, b, all], i) => `${names[i]}: ${cols[0]}、${cols[1]} ${a}、${cols[2]} ${b}。${least ? 'とりたい量は' : '使える量は'} ${all} ${least ? '以上' : 'まで'}`).join('。')}`} />
);

export default [
  // 表から、条件の式を立てる
  (r) => {
    const [scene, cols, names, k, least] = r.pick(SCENES);
    const s = r.pick(SHOPS.filter(({ flour, work }) => flour[1] * k !== work[0])); // たてに読んでも同じ式になる表は出さない
    const rows: P2[] = [[s.flour[0] * k, s.flour[1] * k], s.work];
    const [all, turned] = [[s.P * k, s.W], [[rows[0][0], rows[1][0]], [rows[0][1], rows[1][1]]] as P2[]];
    const [good, bad] = least ? ['≥', '≤'] : ['≤', '≥'];
    const both = (m: P2[], sign: string) => m.map((row, i) => `$${form(row)} ${sign} ${all[i]}$`).join(', ');
    return pick(`${scene}$x ≥ 0$, $y ≥ 0$ のほかに要る条件は？`, [both(rows, good), both(turned, good), both(rows, bad), both(turned, bad)], `表を横に読みます。1 行目の合計は $${form(rows[0])}$、2 行目の合計は $${form(rows[1])}$ です。${least ? '「以上」は、それより多くてもよいので' : '「まで」は、それより少なくてもよいので'} $${good}$ を使います。`, {
      fig: <Needs cols={cols} names={names} rows={rows.map(([a, b], i) => [a, b, all[i]])} least={least} />,
    });
  },
  // 粉も作業も使い切る所。2 本の直線の交わる角
  (r) => {
    const s = r.pick(SHOPS);
    const [ans, ticks]: P2[] = [[s.p, s.q], [s.side, s.top]];
    return num(`${MAKE}${limits(s)}粉も作業もちょうど使い切るのは、何箱ずつ？`, ans, `$${form(s.flour)} = ${s.P}$ と $${form(s.work)} = ${s.W}$ の連立方程式を解くと、$x = ${s.p}$、$y = ${s.q}$ です。図の、2 本の線が交わる角です。たしかめると、粉は $${put(s.flour, ans)} = ${s.P}$、作業は $${put(s.work, ans)} = ${s.W}$ です。`, {
      parts: [['パン', '箱'], ['ケーキ', '箱']], fig: zone(s, `青い範囲は、粉の線と作業の線の、どちらの下にもある所。角は $(0, 0)$、${at([s.side, 0])}、${at([0, s.top])} と、2 本の線が交わる所`, { grid: 0, xt: [[ticks[0], `${ticks[0]}`]], yt: [[ticks[1], `${ticks[1]}`]] }),
    });
  },
  // 角でない所や、ほかの角で、余る量
  (r) => {
    const s = r.pick(SHOPS);
    const inside = range(0, s.side).flatMap((x) => range(0, s.top).map((y): P2 => [x, y])).filter((v) => v[0] + v[1] > 2 && value(s.flour, v) <= s.P && value(s.work, v) <= s.W && (v[0] !== s.p || v[1] !== s.q));
    const P = r.pick(inside);
    const [f, w] = [value(s.flour, P), value(s.work, P)];
    const tell = s.P === f ? '点 $P$ は粉の線の上なので、粉は余りません。' : s.W === w ? '点 $P$ は作業の線の上なので、作業は余りません。' : '点 $P$ はどちらの線の上でもないので、どちらも余ります。';
    return num(`${MAKE}${limits(s)}図の点 $P$${at(P)} の作り方では、粉と作業は、それぞれどれだけ余る？`, [s.P - f, s.W - w], `使う粉は $${put(s.flour, P)} = ${f}$ で、余りは $${s.P} − ${f} = ${s.P - f}$ kg です。作業は $${put(s.work, P)} = ${w}$ で、余りは $${s.W} − ${w} = ${s.W - w}$ 時間です。${tell}`, {
      parts: [['粉', 'kg'], ['作業', '時間']], fig: zone(s, `${about(s)}。点 $P$ は ${at(P)}`, { points: [{ at: P, name: '$P$' }] }),
    });
  },
  // いちばん大きいのは、角か、辺の全体か。または、もうけの直線を選ぶ
  (r) => {
    if (r.pick([true, false])) {
      const { shop: s, goal } = r.pick(CASES[2]);
      const [top, best] = [value(goal, [s.p, s.q]), at([s.p, s.q])];
      return look(`パン $x$ 箱とケーキ $y$ 箱のもうけは、$${form(goal)}$ (千円) です。作れるのは青い範囲で、赤い直線の上では、もうけが同じです。作れる中で、もうけがいちばん大きい直線は？`, [1, 0.35, 0.7, 1.25].map((k) => (
        <Plane small x={[0, s.side * 1.5]} y={[0, s.top * 1.5]} num={0} grid={0} h={112} polys={[{ at: corners(s) }]} curves={[{ f: line(goal, Math.round(top * k)), c: 'red' }]} label={`${about(s)}。赤い直線は $${form(goal)} = ${Math.round(top * k)}$`} />
      )), `もうけを増やすと、直線は平行のまま右上へずれます。範囲の中を通る直線は、まだずらせます。範囲からはなれた直線の上には、作れる所がありません。最後に触れるのは、角 ${best} です。`);
    }
    const k = r.pick([0, 1, 2, 2, 3, 4]);
    const { shop: s, goal } = r.pick(CASES[k]);
    const [A, B, D]: P2[] = [[0, s.top], [s.p, s.q], [s.side, 0]];
    const [most, half] = [Math.max(...[A, B, D].map((v) => value(goal, v))), Math.round(value(goal, B) / 2)];
    const edge = ([u, v]: P2[]) => `${at(u)} と ${at(v)} を結ぶ辺の全体`;
    const [flour, work] = [edge([A, B]), edge([B, D])];
    const only = [A, B, D].map((v) => `${at(v)} だけ`);
    const ans = [only[0], flour, only[1], work, only[2]][k];
    const side = k === 1 ? flour : k === 3 ? work : r.pick([flour, work]);
    return pick(`パン $x$ 箱とケーキ $y$ 箱のもうけは、$${form(goal)}$ (千円) です。作れるのは青い範囲で、赤い点線の上では、もうけが同じです。もうけがいちばん大きいのは？`, [ans, ...[...only, side].filter((v) => v !== ans)], k % 2
      ? `もうけの直線は、${k === 1 ? '粉' : '作業'}の線と平行です。右上へずらすと、最後は ${k === 1 ? at(A) : at(B)} と ${k === 1 ? at(B) : at(D)} を結ぶ辺に重なります。この辺の上では、どこでも ${most} 千円です。`
      : `もうけの直線を、傾きを変えずに右上へずらすと、最後に触れるのは角 ${at([A, B, D][k / 2])} です。角のもうけは、${[A, B, D].map((v) => `${at(v)} で ${value(goal, v)}`).join('、')} です。`, {
      fig: zone(s, `${about(s)}。赤い点線は $${form(goal)} = ${half}$`, { curves: [{ ...chord(s, goal, half), c: 'red', dash: true }] }),
    });
  },
  // 粉か作業を増やすと、もうけの最大がいくら増えるか。余っているものを増やしても、増えない
  (r) => {
    if (r.int(0, 3) === 0) {
      const [right, more] = [r.pick([true, false]), r.pick([1, 2])];
      const { shop: s, goal } = r.pick(CASES[right ? 4 : 0]);
      const spot: P2 = right ? [s.side, 0] : [0, s.top];
      const [what, unit, all, use] = right ? ['粉', 'kg ', s.P, s.flour] as const : ['作業', '時間', s.W, s.work] as const;
      const spare = all - value(use, spot);
      return num(`パン $x$ 箱とケーキ $y$ 箱のもうけは、$${form(goal)}$ (千円) です。いちばん得な角 ${at(spot)} では、${what}が ${spare} ${unit}余ります。${what}を ${all} ${unit}から ${all + more} ${unit}に増やすと、もうけの最大は何千円増える？`, 0, `${what}は、いまでも余っています。増やしても、いちばん得な角は ${at(spot)} のまま動かないので、増えるのは 0 千円です。使い切っている${right ? '作業' : '粉'}を増やせば、もうけは増えます。`, {
        unit: '千円', fig: zone(s, `${about(s)}。赤い点は、いちばん得な角 ${at(spot)}`, { points: [{ at: spot }] }),
      });
    }
    const { s, goal, flour, more, now } = r.pick(GROWS);
    const old: P2 = [s.p, s.q];
    const [before, after] = [value(goal, old), value(goal, now)];
    const [what, unit, from] = flour ? ['粉', 'kg ', s.P] as const : ['作業', '時間', s.W] as const;
    return num(`パン $x$ 箱とケーキ $y$ 箱のもうけは、$${form(goal)}$ (千円) です。半端な箱も作れるとします。${what}を ${from} ${unit}から ${from + more} ${unit}に増やすと、いちばん得な角は ${at(old)} から ${at(now)} へ動きます。もうけの最大は何千円増える？`, tidy(after - before), `もうけは、$${put(goal, old)} = ${n(before)}$ から $${put(goal, now)} = ${n(after)}$ になるので、${n(tidy(after - before))} 千円増えます。${flour ? '作業は増えないので、パンを減らして、ケーキを増やします。' : '粉は増えないので、ケーキを減らして、パンを増やします。'}`, {
      unit: '千円', fig: zone(s, `${about(s)}。${what}を増やすと、${what}の線が点線の所へ動き、角は ${at(old)} から ${at(now)} へ動く`, { low: true, curves: [{ f: flour ? line(s.flour, s.P + more) : line(s.work, s.W + more), c: flour ? 'gold' : 'green', dash: true }], points: [{ at: old, c: 'blue' }, { at: now }] }),
    });
  },
] satisfies Drill;
