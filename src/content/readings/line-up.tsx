import { Pics } from '../../lib/charts';
import { fig, h, type Doc } from '../../lib/reading';
import { Pair, Tab } from '../../lib/shapes';
import { C, range, Svg, Tx } from '../../lib/svg';

const LIKES: [string, number][] = [['犬', 7], ['猫', 5], ['鳥', 2], ['魚', 4]];
/** 絵の大きさがそろっていない並べ方と、そろえた並べ方 */
const Stack = ({ cols, label }: { cols: [name: string, count: number, size: number][]; label: string }) => (
  <Svg w={170} h={156} label={label}>
    <path d="M14 131H156" stroke={C.ink} stroke-width="1.500" />
    {cols.map(([name, count, size], i) => <g key={name}>{range(1, count).map((k) => <circle key={k} cx={50 + i * 70} cy={130 - (k - 0.5) * size} r={size / 2 - 1.500} fill={i ? C.red : C.blue} />)}<Tx x={50 + i * 70} y={149} s={name} /></g>)}
  </Svg>
);

export default {
  lead: '数が多いほど、列が高くなるからです。同じ大きさの絵を、下の端をそろえて積めば、高さを見るだけで多い少ないが分かります。',
  body: [
    h('高さが、数の代わりになる'),
    'ばらばらの絵は、1 つずつ数えないと比べられません。下から積むと、1 つ増えるたびに、列が 1 つ分だけ高くなります。だから、高さを比べれば、数を比べたことになります。',
    h('絵の大きさは、そろえておく'),
    '高さで比べられるのは、絵の大きさが同じときだけです。',
    fig(<Pair figs={[<Stack cols={[['犬', 3, 32], ['猫', 5, 16]]} label="犬は大きい絵が 3 つ、猫は小さい絵が 5 つ。犬の列のほうが高い" />, <Stack cols={[['犬', 3, 22], ['猫', 5, 22]]} label="同じ大きさの絵で、犬が 3 つ、猫が 5 つ。猫の列のほうが高い" />]} names={['大きさが、ばらばら', '大きさをそろえた']} />, 'どちらも、犬が 3 匹、猫が 5 匹です。左の図は、犬のほうが多く見えてしまいます。'),
    '1920 年代のウィーンで、数を絵で伝える方法の 1 つが生まれました。のちに「アイソタイプ」と呼ばれます。そこでも、いちばんの決まりは同じです。大きな数を表すときは、絵を大きくせず、同じ大きさの絵を増やします。[^isotypeRule]',
    h('同じ中身を、なぜ表とグラフの両方で書く？'),
    '得意なことがちがうからです。**表** は、数を正確に伝えます。**グラフ** は、多い少ないをひと目で伝えます。',
    fig(<Tab head={['動物', ...LIKES.map((d) => d[0])]} rows={[['人数 (人)', ...LIKES.map((d) => d[1])]]} label="好きな動物を調べた表" />, '好きな動物の表。「猫は何人？」には、5 人とすぐ答えられます。'),
    fig(<Pics data={LIKES} />, '同じ中身のグラフ。「いちばん多いのは？」には、高い列を見て、犬とすぐ答えられます。'),
    '数を知りたいときは表、比べたいときはグラフを使います。目もりの付いたグラフは、[[bar-graph|棒グラフ]]で習います。',
  ],
} satisfies Doc;
