import type { P2 } from '../lib/charts';
import { look, n, num, pick, rat, type Drill } from '../lib/drill';
import { ang, arc, circ, Geo, grid, polar, poly, pt, seg, txt } from '../lib/shapes';
import { Construct, type Kind } from '../plays/bisect';

/** 作図の名前、図の説明、わけ */
const WORKS: Record<Kind, [string, string, string]> = {
  angle: ['角の二等分線', '角 XOY の頂点 O から弧をかき、2 辺との交点から同じ半径の弧をかいて交わらせた図。赤い線は、O とその交点を通る', '頂点から同じ距離に 2 点を取り、その 2 点から同じ半径の弧をかいています。頂点と、弧の交点を結ぶと、角が半分になります。'],
  segment: ['線分の垂直二等分線', '線分 AB の両端から、同じ半径の弧をかいて、2 か所で交わらせた図。赤い線は、2 つの交点を通る', '線分の両端から、同じ半径の弧をかいています。2 つの交点を通る線は、線分の真ん中を垂直に通ります。'],
  on: ['直線上の点を通る垂線', '直線 ℓ の上に点 P がある。P から弧をかき、ℓ との 2 つの交点から同じ半径の弧をかいて交わらせた図。赤い線は、P とその交点を通る', '直線の上の点から、両側に同じ長さを取り、その 2 点から同じ半径の弧をかいています。180° の角の二等分線と同じ手順です。'],
  off: ['直線上にない点を通る垂線', '直線 ℓ から離れた所に点 P がある。P から弧をかいて ℓ と 2 か所で交わらせ、その 2 点から同じ半径の弧をかいた図。赤い線は、P と弧の交点を通る', '直線の外の点から弧をかいて、直線と 2 か所で交わらせています。その 2 点から同じ半径の弧をかき、交点と結びます。'],
};
const KINDS = Object.keys(WORKS) as Kind[];

/** 移動。先頭が正しい動かし方、残りはまちがい。どれも、右上のます目から、同じます目へ移る */
type Move = (p: P2) => P2;
const MOVES: { ask: string; axis?: boolean; to: Move[]; why: string }[] = [
  { ask: '左へ 5 ます、下へ 5 ます平行移動', to: [([x, y]) => [x - 5, y - 5], ([x, y]) => [-x, -y], ([x, y]) => [-x, y - 5], ([x, y]) => [x - 5, -y]], why: '平行移動では、どの点も同じ向きに、同じ長さだけ動きます。三角形の向きは変わりません。' },
  { ask: '直線 ℓ を対称の軸として対称移動', axis: true, to: [([x, y]) => [-x, y], ([x, y]) => [x - 5, y], ([x, y]) => [-y, x], ([x, y]) => [-x, 5 - y]], why: '対称移動した図は、ℓ で折ると、もとの図に重なります。対応する 2 点は、ℓ から同じ距離にあります。' },
  { ask: '点 O を中心に 180° 回転移動', to: [([x, y]) => [-x, -y], ([x, y]) => [x - 5, y - 5], ([x, y]) => [-x, y - 5], ([x, y]) => [x - 5, -y]], why: '180° の回転移動では、対応する 2 点と O が一直線に並び、O からの距離が等しくなります。' },
  { ask: '点 O を中心に、時計回りに 90° 回転移動', to: [([x, y]) => [y, -x], ([x, y]) => [x, y - 5], ([x, y]) => [x, -y], ([x, y]) => [5 - y, x - 5]], why: '回転移動では、どの点も O からの距離を変えずに、同じ角度だけ回ります。右上にあった形は、右下に来ます。' },
];
const SHAPES: P2[][] = [[[1, 1], [4, 1], [1, 3]], [[1, 1], [3, 1], [3, 4]], [[2, 1], [4, 1], [2, 4]], [[1, 2], [4, 2], [4, 4]], [[1, 1], [4, 1], [4, 2]], [[1, 1], [2, 1], [1, 4]]];
const BOARD: [number, number, number, number] = [-5, -5, 5, 5];
const spots = (ps: P2[]) => ps.map(([x, y]) => `(${n(x)}, ${n(y)})`).join('、');
const board = (from: P2[], to: P2[], axis?: boolean) => (
  <Geo w={200} max={200} box={BOARD} label={`方眼の真ん中${axis ? 'をたてに通る直線が ℓ' : 'が点 O'}。真ん中を (0, 0) とすると、青い三角形の頂点は ${spots(from)}、赤い三角形の頂点は ${spots(to)}`} items={[
    grid(BOARD), poly(from, { c: 'blue', fill: 'blue' }), poly(to, { c: 'red', fill: 'red' }),
    axis ? seg([0, -5], [0, 5], { w: 2.6 }) : pt([0, 0], 'O', { d: [-11, 10] }), axis && txt([0.6, -4.5], 'ℓ', { size: 17 }),
  ]} />
);

/** 弧の長さと面積が整数になる、おうぎ形の [半径, 中心角] */
const SECTORS: [number, number][] = [[3, 120], [3, 240], [4, 90], [4, 270], [6, 60], [6, 120], [6, 240], [8, 45], [8, 90], [9, 40], [9, 80], [9, 120], [10, 36], [10, 72], [12, 30], [12, 60]];

export default [
  // 何の作図か
  (r) => {
    const kind = r.pick(KINDS);
    const [name, label, why] = WORKS[kind];
    return pick('青い弧がコンパスの跡、赤い線が最後に引いた線です。何の作図？', [name, ...KINDS.filter((k) => k !== kind).map((k) => WORKS[k][0])], why, {
      fig: <Construct kind={kind} v={kind === 'angle' ? r.pick([50, 60, 70, 80, 90, 100]) : r.pick([5, 6])} turn={r.pick([-15, 0, 15])} label={label} />,
    });
  },
  // 垂直二等分線の上の点は、両端から同じ距離。3 回に 1 回は、円の弦で同じことを見る
  (r) => {
    if (r.int(0, 2) === 0) {
      const [half, far, long] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15]]);
      const [O, A, B, M]: P2[] = [[0, 0], [-half, -far], [half, -far], [0, -far]];
      const e = long * 0.08;
      return num('円 O の周の上に、2 点 A、B があります。O から弦 AB に垂直な線を引き、AB との交点を M としました。AB と OB の長さは？', [half * 2, long], `円周の 2 点を結ぶ線分を、弦といいます。半径なので、OB は OA と等しく ${long} cm です。O は A と B から同じ距離にあるので、OM は AB の垂直二等分線です。$${half} × 2 = ${half * 2}$ cm`, {
        parts: [['AB', 'cm'], ['OB', 'cm']],
        fig: <Geo box={[-long - e, -long - e, long + e, long + e]} max={270} label={`円 O の中に、弦 AB がある。O から AB に垂直に下ろした線と、AB との交点が M。OA は ${long} cm、AM は ${half} cm`} items={[
          circ(O, long, { c: 'ink' }), seg(O, M, { c: 'red' }), seg(A, M, { w: 2.4, name: `${half} cm`, side: -1 }), seg(M, B, { w: 2.4 }), seg(O, A, { c: 'blue', name: `${long} cm`, side: 1 }), seg(O, B, { c: 'blue' }),
          pt(O, 'O', { d: [0, 13] }), pt(A, 'A', { d: [-12, -8] }), pt(B, 'B', { d: [12, -8] }), pt(M, 'M', { d: [12, 11] }),
        ]} />,
      });
    }
    const am = r.int(3, 6);
    const pa = am + r.int(1, 4);
    const high = Math.sqrt(pa ** 2 - am ** 2);
    const [A, B, M, P]: P2[] = [[-am, 0], [am, 0], [0, 0], [0, high]];
    return num('直線 ℓ は、線分 AB の垂直二等分線です。ℓ の上に点 P があります。PB と AB の長さは？', [pa, am * 2], `ℓ で折ると、A と B が重なります。だから PB は PA と等しく、${pa} cm です。M は AB の真ん中なので、AB は $${am} × 2 = ${am * 2}$ cm です。`, {
      parts: [['PB', 'cm'], ['AB', 'cm']],
      fig: <Geo box={[-am - 0.8, -1.3, am + 0.8, high + 1.2]} max={230} label={`線分 AB と、AB の真ん中 M を垂直に通る直線 ℓ。ℓ の上の点 P と A、B を結ぶ。PA は ${pa} cm、AM は ${am} cm`} items={[
        seg([0, -1.3], [0, high + 1.2], { c: 'red' }), txt([0, high + 1.2], 'ℓ', { size: 17, c: 'red' }),
        seg(A, M, { w: 2.4, name: `${am} cm` }), seg(M, B, { w: 2.4 }), seg(P, A, { c: 'blue', name: `${pa} cm`, side: 1 }), seg(P, B, { c: 'blue' }),
        pt(A, 'A', { d: [-12, 0] }), pt(B, 'B', { d: [12, 0] }), pt(M, 'M', { d: [12, -13] }), pt(P, 'P', { d: [13, 5] }),
      ]} />,
    });
  },
  // 図形の移動
  (r) => {
    const [{ ask, axis, to, why }, shape] = [r.pick(MOVES), r.pick(SHAPES)];
    return look(`青い三角形を、${ask}しました。赤い三角形が正しい図は？`, to.map((move) => board(shape, shape.map(move), axis)), why);
  },
  // おうぎ形の弧の長さと面積
  (r) => {
    const [a, deg] = r.pick(SECTORS);
    const [long, area] = [(2 * a * deg) / 360, (a * a * deg) / 360];
    const [left, right] = [polar([0, 0], a, 90 + deg / 2), polar([0, 0], a, 90 - deg / 2)];
    const part = rat(deg, 360);
    return num(`半径 ${a} cm、中心角 ${deg}° のおうぎ形です。弧 (円周の一部) の長さと、面積は？`, [long, area], `中心角は 1 周の $${part}$ です。弧は $2π × ${a} × ${part} = ${long === 1 ? '' : long}π$ (cm)、面積は $π × ${a}^2 × ${part} = ${area}π$ (cm²) です。`, {
      parts: [['弧', 'π cm'], ['面積', 'π cm²']],
      fig: <Geo box={[Math.min(left[0], deg > 180 ? -a : 0), Math.min(0, left[1]), Math.max(right[0], deg > 180 ? a : 0), a]} max={190} label={`半径 ${a} cm、中心角 ${deg}° のおうぎ形`} items={[
        arc([0, 0], a, 90 - deg / 2, 90 + deg / 2, { pie: true, c: 'blue', fill: 'blue' }),
        ang(right, [0, 0], left, { name: `${deg}°`, big: deg > 180 }), seg([0, 0], left, { c: 'blue', name: `${a} cm`, side: -1 }), pt([0, 0]),
      ]} />,
    });
  },
  // 円の接線と、角の二等分線
  (r) => {
    const deg = 2 * r.int(20, 50);
    const [t, P] = [(deg * Math.PI) / 360, [0, 0] as P2];
    const [center, near, wide] = [polar(P, 6, deg / 2), 6 * Math.cos(t), 6 * Math.sin(t)];
    const [A, B] = [polar(P, near, 0), polar(P, near, deg)];
    const ends = [polar(P, near + 2, 0), polar(P, near + 2, deg)];
    return num(`円 O は、角 P の 2 つの辺に、点 A と B で接しています。∠APB が ${deg}° のとき、∠AOP は何度？`, 90 - deg / 2, `O は 2 つの辺から同じ距離にあるので、PO は角 P の二等分線で、∠APO は ${deg / 2}° です。接線 (円に 1 点で接する直線) は、接点を通る半径と垂直なので、$180 − 90 − ${deg / 2} = ${90 - deg / 2}$ 度です。`, {
      unit: '度',
      fig: <Geo box={[Math.min(-0.4, ends[1][0]), -0.5, center[0] + wide, Math.max(ends[1][1], center[1] + wide)]} max={250} label={`角 P の 2 つの辺に、点 A と B で接する円 O。O と A、B、P を結んだ図。角 APB は ${deg}°`} items={[
        circ(center, wide, { c: 'blue', fill: 'blue' }), seg(P, ends[0], { w: 2.4 }), seg(P, ends[1], { w: 2.4 }),
        seg(center, A), seg(center, B), seg(P, center, { dash: true, c: 'red' }), ang(A, center, P, { c: 'red', r: 18 }), ang(ends[0], P, ends[1], { name: `${deg}°`, c: 'ink' }),
        pt(P, 'P', { d: [-11, -6] }), pt(A, 'A', { d: [0, -15] }), pt(B, 'B', { d: [-12, 8] }), pt(center, 'O', { d: [13, 5] }),
      ]} />,
    });
  },
] satisfies Drill;
