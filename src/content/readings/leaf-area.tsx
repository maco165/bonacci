import { fig, h, steps, type Doc } from '../../lib/reading';
import { Tab } from '../../lib/shapes';
import { areas, LEAF, OnGrid } from '../../plays/leaf-area';

const { full, part } = areas(1);
const all = full + part;
const short = (v: number) => +v.toFixed(2);
/** 1 ますの 1 辺ごとに、青だけの面積、青と赤の面積、その差 */
const rows = [[2, '2 cm'], [1, '1 cm'], [0.5, '5 mm'], [0.25, '2.5 mm']].map(([s, name]) => { const { low, gap } = areas(s as number); return [name, short(low), short(low + gap), short(gap)]; });

export default {
  lead: '方眼にのせて、ますを数えます。全部入るますは 1 つ分、一部だけ入るますは半分と数えます。ますを細かくするほど、本当の面積とのずれを小さくおさえられます。',
  body: [
    h('本当の面積は、2 つの数の間'),
    `葉を、1 ますが 1 cm² の方眼にのせます。全部入るます (青) は ${full} 個なので、葉の面積は ${full} cm² より大きいはずです。一部だけ入るます (赤) は ${part} 個です。`,
    fig(<OnGrid blob={LEAF} w={10} h={6} label={`方眼にのせた葉。全部入るます (青) は ${full} 個、一部だけ入るます (赤) は ${part} 個`} />, `青が ${full} 個、赤が ${part} 個。葉は、青と赤のますの中におさまります。`),
    `青と赤を全部合わせると、$${full} + ${part} = ${all}$ cm² です。葉はその中におさまるので、${all} cm² より小さいはずです。葉の面積は、${full} cm² と ${all} cm² の間にあります。`,
    h('だから、赤いますは半分と数える'),
    '赤いますには、葉がたくさん入るますも、少しだけ入るますもあります。ならして半分ずつと考えると、2 つの数のちょうど真ん中になります。',
    steps(
      [`$${full} + ${part} ÷ 2 = ${full + part / 2}$`, `葉の面積は、約 ${full + part / 2} cm²`],
      [`$${part} ÷ 2 = ${part / 2}$`, `本当の面積とのずれは、${part / 2} cm² より小さい`],
    ),
    h('ますを細かくすると、差が縮む'),
    '赤いますは、葉のふちにそって並びます。だから、1 ますの 1 辺を半分にすると、赤いますの数はおよそ 2 倍です。1 ますの広さは 4 分の 1 になるので、赤い所の広さは、およそ半分に減ります。',
    fig(<Tab head={['1 ますの 1 辺', '青だけ', '青と赤', '差']} rows={rows} label="ますの大きさごとの、青だけの面積と、青と赤の面積 (cm²)" />, '単位は cm²。2.5 mm の行は、小数第 2 位までの概数です。'),
    '手早く測りたいときは、葉を[[area-triangle|三角形]]や長方形に見立てます。はみ出した所と、足りない所が同じくらいになる形を選びます。細かく分けて面積をはさむ考えは、高校の[[integral-first|積分]]でも使います。',
  ],
} satisfies Doc;
