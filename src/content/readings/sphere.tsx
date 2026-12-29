import { fig, h, steps, type Doc } from '../../lib/reading';
import { circ, Geo, pt, right, seg } from '../../lib/shapes';
import { C, Svg, Tx } from '../../lib/svg';

/** 球がぴったり入る円柱の見取り図 */
const Fit = () => {
  const [x, top, r, e] = [170, 28, 64, 18];
  const mid = top + r;
  const blue = { fill: 'none', stroke: C.blue, 'stroke-width': 2.2 };
  const thin = { fill: 'none', stroke: C.red, 'stroke-width': 1.5 };
  const bow = (y: number, front: boolean) => `M${x - r} ${y}a${r} ${e} 0 0 ${front ? 0 : 1} ${2 * r} 0`;
  return (
    <Svg h={186} label="底面の半径が r、高さが 2r の円柱に、半径 r の球がぴったり入っている">
      <circle cx={x} cy={mid} r={r} fill={C.red} fill-opacity="0.2" stroke={C.red} stroke-width="2.200" />
      <path d={bow(mid, true)} {...thin} /><path d={bow(mid, false)} {...thin} stroke-dasharray="4 4" />
      <ellipse cx={x} cy={top} rx={r} ry={e} {...blue} />
      <path d={`M${x - r} ${top}v${2 * r}M${x + r} ${top}v${2 * r}${bow(top + 2 * r, true)}`} {...blue} /><path d={bow(top + 2 * r, false)} {...blue} stroke-width="1.500" stroke-dasharray="4 4" />
      <path d={`M${x} ${mid}h${r}`} stroke={C.ink} stroke-width="2" /><circle cx={x} cy={mid} r="3.500" fill={C.ink} />
      <Tx x={x + r / 2} y={mid - 7} s="$r$" halo /><Tx x={x + r + 9} y={mid + 5} s="$2r$" at="start" />
    </Svg>
  );
};

export default {
  lead: '球をうすく切った円板の体積を、端から端まで足すと、${4|3}πr^3$ になります。中心から $x$ の所の切り口は、面積が $π(r^2 − x^2)$ の円です。',
  body: [
    h('切り口の円の面積を、式にする'),
    '半径 $r$ の球を、中心から $x$ だけはなれた平面で切ります。切り口は円で、その半径を $s$ とします。',
    fig(<Geo box={[-5, -5, 5, 5]} max={210} label="球を横から見た円。中心から上へ x の所で切っていて、切り口の半径 s、中心からの距離 x、球の半径 r が直角三角形になる" items={[circ([0, 0], 5, { c: 'blue' }), seg([-4, 3], [4, 3], { c: 'red' }), seg([0, 0], [0, 3], { name: '$x$', side: -1 }), seg([0, 3], [4, 3], { c: 'red', name: '$s$', side: -1, w: 3.5 }), seg([0, 0], [4, 3], { name: '$r$' }), right([0, 0], [0, 3], [4, 3]), pt([0, 0])]} />, '$x$ と $s$ と $r$ は、直角三角形の 3 つの辺です。'),
    '[[pythagoras]]から $x^2 + s^2 = r^2$ です。だから、切り口の面積は $πs^2 = π(r^2 − x^2)$ になります。中心で切ると $x = 0$ でいちばん大きく、端の $x = r$ では 0 です。',
    h('うすい円板を、全部足す'),
    '厚さ $dx$ の円板の体積は、$π(r^2 − x^2) dx$ です。これを、下の端 $−r$ から上の端 $r$ まで足します。',
    steps(
      ['$∫_{−r}^r π(r^2 − x^2) dx$', 'うすい円板の体積の和'],
      ['$π[r^2x − {x^3|3}]_{−r}^r$', '$r$ は決まった数として、$x$ で積分する'],
      ['$2π(r^3 − {r^3|3}) = {4|3}πr^3$', '上半分と下半分は、同じ体積'],
    ),
    h('円柱から円すいをくりぬいても、同じ体積'),
    '積分の計算をしない見方もあります。いちばん上の動く図のように、半球と、「円柱から円すいをくりぬいた立体」を並べます。円柱も円すいも、底面の半径と高さが $r$ です。',
    'どの高さ $x$ で切っても、切り口の面積は等しくなります。円すいの切り口は半径 $x$ の円なので、くりぬいた残りの輪は $πr^2 − πx^2$ だからです。うすい板の面積がいつも同じなら、全部足した体積も同じです。',
    '円柱の体積は $πr^3$、円すいはその 3 分の 1 です。引くと ${2|3}πr^3$ で、これが半球の体積になります。3 分の 1 になる理由は、[[r:cone-third|円すいの読み物]]にあります。',
    h('球は、ぴったり入る円柱の 3 分の 2'),
    fig(<Fit />, '円柱の体積は $πr^2 × 2r = 2πr^3$ です。'),
    '球の ${4|3}πr^3$ は、この円柱のちょうど 3 分の 2 です。古代ギリシャのアルキメデスは、著作『球と円柱について』でこの比を示しました。円柱と球の図を、比といっしょに自分の墓に刻むよう頼んだといいます。[^archimedesSphere]',
    '切り口を足す方法は、回転してできる形なら何にでも使えます。[[integral-use]]で練習できます。',
  ],
} satisfies Doc;
