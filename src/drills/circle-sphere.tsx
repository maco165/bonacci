import { num, pick, type Drill } from '../lib/drill';
import { circ, Geo, polar, pt, seg, type Item } from '../lib/shapes';
import { C, range, Svg, Tx } from '../lib/svg';

/** 箱に、ぴったり 1 列に並んだボール */
function Balls({ count, wide }: { count: number; wide: number }) {
  const s = Math.min(84, 300 / count);
  const left = (340 - s * count) / 2;
  return (
    <Svg h={s + 50} label={`同じ大きさのボールが ${count} 個、箱にすき間なく 1 列に並ぶ。箱の横の長さは ${wide} cm`}>
      <rect x={left} y="10" width={s * count} height={s} fill="none" stroke={C.ink} stroke-width="2" />
      {range(0, count - 1).map((i) => <circle key={i} cx={left + (i + 0.5) * s} cy={10 + s / 2} r={s / 2 - 1.5} fill={C.blue} fill-opacity=".25" stroke={C.blue} stroke-width="2" />)}
      <path d={`M${left} ${s + 18}v12M${left} ${s + 24}H${left + s * count}M${left + s * count} ${s + 18}v12`} stroke={C.ink} stroke-width="1.400" />
      <Tx x={170} y={s + 45} s={`${wide} cm`} size={15} bold />
    </Svg>
  );
}

/** となりの中心を通るように重ねた円 */
const Chain = ({ count, radius }: { count: number; radius: number }) => (
  <Geo
    max={170}
    box={[-1.15, -1, count + 0.15, 1]}
    label={`半径 ${radius} cm の円が ${count} つ、横に重なって並ぶ。どの円も、となりの円の中心を通る。アは左の端、イは右の端`}
    items={[
      ...range(0, count - 1).map((i) => circ([i, 0], 1, { c: 'blue' })),
      seg([-1, 0], [count, 0], { c: 'red' }),
      ...range(0, count - 1).map((i) => pt([i, 0])),
      pt([-1, 0], 'ア', { d: [-9, 0], c: 'red' }),
      pt([count, 0], 'イ', { d: [9, 0], c: 'red' }),
    ]}
  />
);

export default [
  // 半径から直径へ
  (r) => {
    const [v, deg] = [r.int(3, 19), r.pick([0, 25, 50, 130, 155])];
    const end = polar([0, 0], 1, deg);
    return num('円の直径は何 cm？', v * 2, `中心から円までが半径です。直径は、中心を通って円の端から端までなので、半径の 2 倍です。$${v} × 2 = ${v * 2}$`, { unit: 'cm', fig: <Geo box={[-1, -1, 1, 1]} max={180} label={`円。中心から円のまわりまでの長さは ${v} cm`} items={[circ([0, 0], 1, { c: 'blue', fill: 'blue' }), seg([0, 0], end, { name: `${v} cm`, c: 'red' }), pt([0, 0], '中心', { d: [-8, -14] })]} /> });
  },
  // 直径から半径へ。コンパスと、球
  (r) => {
    const v = r.int(3, 15);
    const round = r.pick(v < 10 ? ['ボール', 'ゴムボール'] : ['ボール', '地球儀', '丸いすいか']);
    return r.pick([true, false])
      ? num(`直径 ${v * 2} cm の円を、コンパスでかきます。針と鉛筆の間は、何 cm に開く？`, v, `コンパスの開きは、円の半径になります。半径は直径の半分なので、$${v * 2} ÷ 2 = ${v}$`, { unit: 'cm' })
      : num(`${round}を球と見ます。直径は ${v * 2} cm です。半径は何 cm？`, v, `球の半径も、中心から表面までの長さで、直径の半分です。$${v * 2} ÷ 2 = ${v}$`, { unit: 'cm' });
  },
  // 直径がいちばん長いこと。球の切り口
  (r) => {
    const kind = r.int(0, 4);
    if (kind === 0) return pick('球を、まっすぐ 2 つに切ります。切り口が、いちばん大きな円になるのは？', ['中心を通るように切ったとき', '端の近くを切ったとき', 'どこを切っても同じ'], '球は、どこで切っても切り口が円です。中心を通ると、切り口の円の直径が球の直径と同じになり、いちばん大きくなります。');
    const deg = r.pick([0, 30, 60, 90, 120, 150]);
    const order = r.shuffle([0, 0.45, -0.65]); // 中心からのずれ。0 が直径
    const names = ['ア', 'イ', 'ウ'];
    const lines: Item[] = order.flatMap((d, i) => {
      const [half, side] = [Math.sqrt(1 - d * d), polar([0, 0], d, deg + 90)];
      const [a, b] = [polar(side, half, deg + 180), polar(side, half, deg)];
      return [seg(a, b, { c: 'blue' }), pt([b[0] * 1.14, b[1] * 1.14], names[i], { none: true, d: [0, 0] })]; // 名前は、円の線に重ならないように真外へ置く
    });
    const ok = order.indexOf(0);
    return pick('円の中に引いた 3 本の線のうち、いちばん長いのは？', names, `円の中に引いた線は、中心を通るときがいちばん長くなります。中心を通る${names[ok]}が直径です。`, { keep: ok, fig: <Geo box={[-1.15, -1.15, 1.15, 1.15]} max={200} label={`円の中に、端から端まで線が 3 本。${order.map((d, i) => `${names[i]}は${d ? `中心から${Math.abs(d) > 0.5 ? '遠い' : '少し外れた'}所を通る` : '中心を通る'}`).join('、')}`} items={[circ([0, 0], 1), ...lines, pt([0, 0], undefined, { c: 'red' })]} /> });
  },
  // 箱に並んだボール
  (r) => {
    const [count, v] = [r.int(2, 4), r.int(2, 6)];
    const wide = count * v * 2;
    return num('同じ大きさのボールが、箱にぴったり入っています。ボールの半径は何 cm？', v, `横の長さは、ボールの直径 ${count} つ分です。直径は $${wide} ÷ ${count} = ${v * 2}$ cm、半径はその半分で $${v * 2} ÷ 2 = ${v}$ cm です。`, { unit: 'cm', fig: <Balls count={count} wide={wide} /> });
  },
  // 重なった円の、端から端まで
  (r) => {
    const [count, v] = [r.int(2, 4), r.int(3, 9)];
    return num(`半径 ${v} cm の円が、となりの円の中心を通って並びます。アからイまで何 cm？`, v * (count + 1), `アからイまでに、半径がいくつ並ぶかを数えます。円が ${count} つなら、半径は ${count + 1} つ分です。$${v} × ${count + 1} = ${v * (count + 1)}$`, { unit: 'cm', fig: <Chain count={count} radius={v} /> });
  },
] satisfies Drill;
