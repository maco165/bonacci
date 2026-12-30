import type { P2 } from '../../lib/charts';
import { fig, h, steps, type Doc } from '../../lib/reading';
import { Geo, poly, pt, seg, txt } from '../../lib/shapes';

const [A, B, C]: P2[] = [[4, 7], [0, 0], [12, 0]];
const [M, N, G]: P2[] = [[6, 0], [8, 3.5], [16 / 3, 7 / 3]];
const mean = (...ps: P2[]): P2 => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];

export default {
  lead: '中線で切ると、同じ面積の小さな三角形が並ぶからです。頂点の側には 2 つ分、辺の側には 1 つ分の面積があります。高さが同じなら、面積の比は長さの比と同じです。',
  body: [
    h('中線は、面積を半分にする'),
    '三角形の頂点と、向かいの辺の真ん中を結ぶ線を **中線** といいます。M が BC の真ん中なら、△ABM と △ACM は、底辺も高さも同じです。だから、中線は三角形の面積をちょうど半分にします。',
    '中線 AM と BN の交わる点を G とします。G と C も結ぶと、小さな三角形ができます。同じ考えで、GM は △GBC を半分に、GN は △GCA を半分にします。半分どうしの面積を、$x$ と $y$ で書きます。',
    fig(<Geo box={[0, 0, 12, 7]} max={230} label="三角形 ABC に、中線 AM と BN、線分 GC を引いた図。△GBM と △GCM の面積は x、△GCN と △GAN の面積は y" items={[
      poly([A, B, G], { c: 'blue', fill: 'blue' }), poly([A, B, C]), seg(A, M), seg(B, N), seg(G, C, { dash: true, c: 'soft' }),
      seg(B, M, { ticks: 1 }), seg(M, C, { ticks: 1 }), seg(A, N, { ticks: 2 }), seg(N, C, { ticks: 2 }),
      txt(mean(G, B, M), '$x$', { size: 16 }), txt(mean(G, M, C), '$x$', { size: 16 }), txt(mean(G, C, N), '$y$', { size: 16 }), txt(mean(G, N, A), '$y$', { size: 16 }), txt(mean(A, B, G), 'ABG', { size: 14, c: 'blue' }),
      pt(G, 'G', { d: [-9, -11] }), pt(A, 'A', { none: true, d: [0, 12] }), pt(B, 'B', { none: true, d: [-10, -6] }), pt(C, 'C', { none: true, d: [10, -6] }), pt(M, 'M', { none: true, d: [0, -13] }), pt(N, 'N', { none: true, d: [11, 8] }),
    ]} />),
    h('2 本の中線から、式を 2 つ作る'),
    steps(['$△ABG + x = x + 2y$', '中線 AM の、左と右が同じ面積'], ['$△ABG = 2y$', '両辺から $x$ を引く'], ['$△ABG + y = 2x + y$', '中線 BN の、上と下が同じ面積'], ['$△ABG = 2x$', '両辺から $y$ を引く']),
    'だから △ABG は、△GBM の 2 倍の面積です。この 2 つは、底辺がどちらも直線 AM の上にあり、頂点 B を共有しています。高さが同じなので、面積の比は底辺の比です。$AG : GM = 2 : 1$ になります。',
    h('3 本目の中線も、同じ点を通る'),
    'C からの中線でも、同じ計算ができます。その線も AM を $2 : 1$ に分ける点を通ります。AM の上にそういう点は 1 つしか無いので、3 本の中線は 1 点で交わります。この点が **重心** です。',
    '重心は、重さがつり合う点でもあります。同じ厚さの板を、BC に平行な細い帯に切ります。どの帯の真ん中も中線 AM の上に来るので、板は AM の上でつり合います。3 本の中線の交わる点なら、指 1 本で支えられます。',
    '$2 : 1$ は、[[similar|相似]]でも示せます。M と N を結ぶと AB に平行で、長さは半分です。△GAB と △GMN の相似の比が、そのまま $2 : 1$ です。[[vectors|ベクトル]]を使うと、重心は 3 つの頂点の平均の場所だと分かります。',
  ],
} satisfies Doc;
