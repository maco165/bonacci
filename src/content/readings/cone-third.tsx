import { fig, h, type Doc } from '../../lib/reading';
import { Pair } from '../../lib/shapes';
import { C, r1, Svg, type Color } from '../../lib/svg';

type P3 = [number, number, number];
/** 立方体と、奥の頂点 V から 1 つの面へ引いた四角すい */
const V: P3 = [0, 1, 0];
const at = ([x, y, z]: P3) => `${r1(24 + 108 * x + 46 * y)} ${r1(158 - 108 * z - 38 * y)}`;
const path = (...ps: P3[]) => `M${ps.map(at).join('L')}`;
const Third = ({ face, c, label }: { face: P3[]; c: Color; label: string }) => (
  <Svg w={200} h={172} label={label}>
    <g fill="none" stroke={C.soft} stroke-width="1.500"><path d={`${path([0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1])}z${path([0, 0, 1], [0, 1, 1], [1, 1, 1], [1, 0, 1])}${path([1, 1, 1], [1, 1, 0], [1, 0, 0])}`} /><path d={`${path([0, 0, 0], V, [1, 1, 0])}${path(V, [0, 1, 1])}`} stroke-dasharray="4 4" /></g>
    <path d={`${path(...face)}z`} fill={C[c]} fill-opacity=".3" stroke={C[c]} stroke-width="2.400" stroke-linejoin="round" />
    <path d={face.map((p) => path(p, V)).join('')} fill="none" stroke={C[c]} stroke-width="1.800" />
    <circle cx={at(V).split(' ')[0]} cy={at(V).split(' ')[1]} r="5" fill={C.ink} />
  </Svg>
);
const FRONT: P3[] = [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]];
const UPPER: P3[] = [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
const SIDE: P3[] = [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]];

/** 半分の高さで、底面に平行に切った図。四角すいか円すい */
const Cut = ({ round, label }: { round?: boolean; label: string }) => {
  const [top, foot] = [14, 142];
  /** 高さ t (0 が頂点、1 が底面) の切り口 */
  const slice = (t: number) => {
    const [y, w] = [top + (foot - top) * t, 74 * t];
    return round ? `M${r1(100 - w)} ${r1(y)}a${r1(w)} ${r1(w * 0.26)} 0 0 0 ${r1(w * 2)} 0a${r1(w)} ${r1(w * 0.26)} 0 0 0 ${r1(-w * 2)} 0z` : `M${r1(100 - w)} ${r1(y + w * 0.12)}L${r1(100 + w * 0.42)} ${r1(y + w * 0.28)}L${r1(100 + w)} ${r1(y - w * 0.12)}L${r1(100 - w * 0.42)} ${r1(y - w * 0.28)}z`;
  };
  const w = 74;
  const sides = round ? [[-w, 0], [w, 0]] : [[-w, w * 0.12], [w * 0.42, w * 0.28], [w, -w * 0.12]];
  return (
    <Svg w={200} h={172} label={label}>
      <path d={slice(1)} fill={C.blue} fill-opacity=".2" stroke={C.blue} stroke-width="2" stroke-linejoin="round" />
      <path d={slice(0.5)} fill={C.red} fill-opacity=".45" stroke={C.red} stroke-width="2" stroke-linejoin="round" />
      <path d={sides.map(([dx, dy]) => `M100 ${top}L${r1(100 + dx)} ${r1(foot + dy)}`).join('')} fill="none" stroke={C.blue} stroke-width="2" />
      {!round && <path d={`M100 ${top}L${r1(100 - w * 0.42)} ${r1(foot - w * 0.28)}`} fill="none" stroke={C.blue} stroke-width="1.500" stroke-dasharray="4 4" />}
    </Svg>
  );
};

export default {
  lead: '立方体は、同じ形の四角すい 3 つに分けられます。円すいも、四角すいと同じ割合で細くなるので、底面と高さが同じ柱の 3 分の 1 になります。',
  body: [
    h('立方体は、同じ四角すい 3 つに分かれる'),
    '立方体の奥の頂点を 1 つ選びます。その頂点と、頂点を通らない 3 つの面をそれぞれ結ぶと、立方体は 3 つの四角すいに分かれます。',
    fig(<Pair names={['手前の面', '上の面', '右の面']} figs={[<Third face={FRONT} c="blue" label="立方体。奥の下の頂点と、手前の正方形の 4 つの頂点を結んだ四角すい" />, <Third face={UPPER} c="red" label="立方体。同じ頂点と、上の正方形の 4 つの頂点を結んだ四角すい" />, <Third face={SIDE} c="green" label="立方体。同じ頂点と、右の正方形の 4 つの頂点を結んだ四角すい" />]} />, '大きな点は、どれも同じ頂点です。3 つを合わせると、立方体になります。'),
    '3 つは、向きがちがうだけで同じ形です。だから 1 つの体積は、立方体の ${1|3}$ です。底面は立方体の面で、高さは立方体の 1 辺です。つまり、この四角すいは、底面と高さが同じ角柱の **3 分の 1** です。',
    '高さを 2 倍にのばすと、角柱の体積も、四角すいの体積も 2 倍になります。何倍にのばしても、3 分の 1 は変わりません。',
    h('円すいも、同じ割合で細くなる'),
    '底面積と高さが同じ四角すいと円すいを、頂点と底面のちょうど真ん中で、底面に平行に切ります。',
    fig(<Pair names={['1 辺が半分', '半径が半分']} figs={[<Cut label="四角すいを、半分の高さで底面に平行に切った図。切り口は、小さい正方形" />, <Cut round label="円すいを、半分の高さで底面に平行に切った図。切り口は、小さい円" />]} />, '面積は、どちらも底面の ${1|2} × {1|2} = {1|4}$ です。'),
    'ほかの高さでも同じです。頂点から測って、全体の高さの $a$ 倍の所で切れば、長さが $a$ 倍なので、面積は $a × a$ 倍です。四角すいでも円すいでも変わりません。',
    '2 つの立体を、うすい板の積み重ねと考えます。同じ高さの板は、体積が同じです。板を横にずらしても体積は変わらないので、頂点の位置がちがってもかまいません。全部を合わせた体積も同じになり、円すいも円柱の 3 分の 1 です。',
    h('板の考え方に残る、すき間'),
    '本当の円すいの側面は、なめらかです。板には厚みがあるので、積み重ねると階段のようになります。いちばん上の動く図では、円すいを包む円板は大きすぎ、収まる円板は小さすぎました。細かく分けるほど、どちらも 3 分の 1 に近づきます。',
    'ちょうど 3 分の 1 だと言い切るには、板を限りなくうすくする考えが要ります。高校で習う[[integral-use|積分]]です。中学校では、円すいの容器で水を 3 回移すと、円柱の容器がいっぱいになる実験などで確かめます。',
    h('答えが先、証明は後'),
    '円すいが円柱の 3 分の 1 だと最初に述べたのは、古代ギリシャのデモクリトスです。アルキメデスの本に、そう書いてあります。エウドクソスが証明したのは、50 年以上あとでした。[^j1Democritus]',
    'デモクリトスは、切り口の大きさでも悩みました。となり合う切り口の大きさがちがえば、円すいは階段のようにでこぼこになります。同じなら、円柱になってしまうからです。[^j1Democritus]',
    '同じ考え方で、[[r:sphere|球の体積]]の公式も説明できます。',
  ],
} satisfies Doc;
