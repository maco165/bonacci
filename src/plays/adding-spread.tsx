import { n } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

/** 矢印の図は 1 が 34、帯は 1 が 30 */
const [UNIT, OX, OY, BAND, LONG] = [34, 62, 160, 74, 30];
/** 和の標準偏差。3^2 + 4^2 + 2 × r × 3 × 4 の平方根 */
const both = (r: number) => Math.sqrt(25 + 24 * r);
/** 矢印の形 */
const head = (x: number, y: number, dx: number, dy: number) => {
  const d = Math.hypot(dx, dy);
  const [u, v] = [dx / d, dy / d];
  const [bx, by] = [x - u * 11, y - v * 11];
  return `M${r1(x)} ${r1(y)}L${r1(bx - v * 5)} ${r1(by + u * 5)}L${r1(bx + v * 5)} ${r1(by - u * 5)}z`;
};
const Arrow = ({ from: [a, b], to: [c, d], color, wide = 3.4 }: { from: [number, number]; to: [number, number]; color: string; wide?: number }) => {
  const size = Math.hypot(c - a, d - b);
  const cut = Math.max(size - 9, 0) / size; // 線は、矢の先の手前で止める
  return <><path d={`M${r1(a)} ${r1(b)}L${r1(a + (c - a) * cut)} ${r1(b + (d - b) * cut)}`} stroke={color} stroke-width={wide} /><path d={head(c, d, c - a, d - b)} fill={color} /></>;
};

export default play({
  sliders: [{ key: 'r', name: '相関係数', min: -1, max: 1, step: 0.1, start: 0 }],
  draw: ({ r }) => {
    const angle = Math.acos(r);
    const tip = [OX + 3 * UNIT, OY] as [number, number];
    const end = [tip[0] + 4 * UNIT * Math.cos(angle), OY - 4 * UNIT * Math.sin(angle)] as [number, number];
    // 1 本の線に重なるときは、和の矢印を下に、逆向きの矢印を上にずらす
    const flat = Math.abs(r) === 1;
    const [drop, lift] = [flat ? 16 : 0, r === -1 ? 14 : 0];
    const [ax, ay] = [tip[0] + 24 * Math.cos(angle), OY - 24 * Math.sin(angle)];
    const name = [tip[0] + (end[0] - tip[0]) * 0.64 + 14 * Math.sin(angle), tip[1] + (end[1] - tip[1]) * 0.64 + 14 * Math.cos(angle)];
    const far = angle < 0.8 ? 54 : 38; // 角が小さいときは、θ を先のほうに置く
    const long = both(r);
    return (
      <Svg h={240} label={`長さ 3 の青い矢印の先に、長さ 4 の金色の矢印をつないだ図。向きのちがいを角 θ とすると、cos θ は ${n(r)}。始めから終わりまでの赤い矢印の長さは ${long.toFixed(2)}。下の帯で、3 + 4 = 7 の長さと比べている`}>
        {!flat && <path d={`M${tip[0]} ${OY}h${4 * UNIT + 4}`} stroke={C.soft} stroke-width="1.3" stroke-dasharray="4 4" />}
        {!flat && <path d={`M${tip[0] + 24} ${OY}A24 24 0 0 0 ${r1(ax)} ${r1(ay)}`} fill="none" stroke={C.ink} stroke-width="1.4" />}
        {!flat && <Tx x={r1(tip[0] + far * Math.cos(angle / 2))} y={r1(OY - (far - 2) * Math.sin(angle / 2) + 5)} s="$θ$" size={15} halo />}
        <Arrow from={[OX, OY]} to={tip} color={C.blue} />
        <Arrow from={[tip[0], OY - lift]} to={[end[0], end[1] - lift]} color={C.gold} />
        <Arrow from={[OX, OY + drop]} to={[end[0], end[1] + drop]} color={C.red} wide={4} />
        <Tx x={lift ? tip[0] + 14 : OX + 1.5 * UNIT} y={lift ? OY + 6 : flat ? OY - 10 : OY + 19} s="3" size={15} bold halo />
        <Tx x={flat ? tip[0] + 2 * UNIT * r : r1(name[0])} y={flat ? OY - lift - 10 : r1(name[1] + 5)} s="4" size={15} bold halo />
        <Tx x={334} y={18} s={`$cos θ = ${n(r)}$`} at="end" size={14} />
        <rect x={BAND} y="188" width={3 * LONG} height="16" fill={C.blue} />
        <rect x={BAND + 3 * LONG + 1.5} y="188" width={4 * LONG - 1.5} height="16" fill={C.gold} />
        <Tx x={BAND - 8} y={201} s="3 + 4" at="end" size={13.5} />
        <Tx x={BAND + 7 * LONG + 8} y={201} s="7" at="start" size={14} />
        <rect x={BAND} y="214" width={r1(long * LONG)} height="16" fill={C.red} />
        <Tx x={BAND - 8} y={227} s="和の揺れ" at="end" size={13.5} />
        <Tx x={r1(BAND + long * LONG + 8)} y={227} s={n(+long.toFixed(2))} at="start" size={14} bold />
      </Svg>
    );
  },
  say: ({ r }) => {
    const all = Math.round((25 + 24 * r) * 10) / 10;
    const line = `和の分散は $9 + 16 + 2 × ${r < 0 ? `(${n(r)})` : n(r)} × 3 × 4 = ${n(all)}$ です。`;
    if (r === 1) return `${line}向きがそろうので、標準偏差もそのまま足せて、$3 + 4 = 7$ です。`;
    if (r === -1) return `${line}逆を向いて打ち消し合い、標準偏差は $4 − 3 = 1$ です。`;
    if (r === 0) return `${line}標準偏差は $√{25} = 5$ で、直角三角形の斜めの辺と同じです。`;
    return `${line}標準偏差は約 ${both(r).toFixed(2)} で、7 より小さくなります。`;
  },
});
