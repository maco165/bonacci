import type { P2 } from '../../lib/charts';
import { fig, h, type Doc } from '../../lib/reading';
import { arc, Geo, Pair, poly, pt, seg } from '../../lib/shapes';

const [A, B]: P2[] = [[0, 0], [8, 0]];
const HIGH = Math.sqrt(25 - 2.5 ** 2);
/** 4 本の棒の枠。倒した分だけ、上の辺が右へずれる */
const frame = (lean: number): P2[] => { const up = Math.sqrt(16 - lean * lean); return [[0, 0], [4, 0], [4 + lean, up], [lean, up]]; };
const box: [number, number, number, number] = [-0.5, 0, 7, 4];

export default {
  lead: '底辺を置くと、残りの 2 本の先が出会う所は、底辺の上側に 1 か所しかないからです。だから、同じ 3 つの長さで作った三角形は、どれもぴったり重なります。',
  body: [
    h('ぴったり重なる形を、合同という'),
    'ぴったり重ね合わせられる 2 つの図形は、**合同** であるといいます。裏返して重なる場合も入ります。重なる辺の長さは等しく、重なる角の大きさも等しくなります。',
    h('円と円の交わる所に、頂点が決まる'),
    '8 cm の底辺をかいて、左の端から 5 cm、右の端から 7 cm の頂点をさがします。左の端から 5 cm の点は、コンパスでかいた円の上に並びます。右の端から 7 cm の点も、もう 1 つの円の上です。両方に合うのは、2 つの円が交わる所だけです。',
    fig(<Geo box={[-2, -5, 10, 5]} max={230} label="8 cm の底辺の両端から、半径 5 cm と 7 cm の円の一部をかいた図。2 つの円は、底辺の上側と下側の 2 か所で交わる" items={[
      poly([A, B, [2.5, HIGH]], { c: 'blue', fill: 'blue' }),
      poly([A, B, [2.5, -HIGH]], { c: 'soft', dash: true }),
      arc(A, 5, -85, 85, { c: 'red', w: 1.6 }), arc(B, 7, 125, 235, { c: 'green', w: 1.6 }),
      seg(A, B, { name: '8 cm' }), pt([2.5, HIGH], undefined, { c: 'red' }), pt([2.5, -HIGH], undefined, { c: 'red' }),
    ]} />, '底辺の下側にも、交わる所があります。下の三角形は上の三角形を裏返した形なので、合同です。'),
    'いちばん上の図で赤い棒を動かすと、同じことが分かります。左へ倒すほど、その先は右の端から遠ざかります。だから、ちょうど 7 cm になる向きは 1 つだけです。',
    h('四角形は、4 つの長さだけでは決まらない'),
    '4 本の棒をつないだ四角形は、横から押すとつぶれます。棒の長さは同じでも、角の大きさが変わるからです。ななめに 1 本足すと、三角形が 2 つできます。三角形の形は変わらないので、枠も動かなくなります。',
    fig(<Pair figs={[
      <Geo w={200} max={150} box={box} label="4 本の棒の四角形。正方形が、同じ長さのまま、つぶれたひし形に変わる" items={[poly(frame(0), { c: 'soft', dash: true }), poly(frame(2.6), { c: 'blue', w: 4 }), ...frame(2.6).map((p) => pt(p, undefined, { c: 'blue' }))]} />,
      <Geo w={200} max={150} box={box} label="4 本の棒の四角形に、ななめの棒を 1 本足して、2 つの三角形に分けた図" items={[poly(frame(0), { c: 'blue', w: 4 }), seg([0, 0], [4, 4], { c: 'red', w: 4 }), ...frame(0).map((p) => pt(p, undefined, { c: 'blue' }))]} />,
    ]} names={['4 本だけ。つぶれる', '1 本足す。動かない']} />),
    '三角形を並べた骨組みを、トラスといいます。橋によく使われるのは、力がかかっても三角形の形がくずれないからです。[^trussTriangle]',
    '三角形が決まる条件は、ほかにもあります。2 つの辺とその間の角でも、1 つの辺とその両端の角でも決まります。[[scale-drawing|拡大図]]をかくときにも、この 3 つの条件を使います。',
  ],
} satisfies Doc;
