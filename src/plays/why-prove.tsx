import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** 点の置き方 (度)。6 つのときは、3 本の線が 1 点で交わらず、どの部分にも番号が入るように、間を 52° と 68° にする */
const PLACES = [[90], [90, 270], [90, 210, 330], [45, 135, 225, 315], [90, 162, 234, 306, 18], [10, 62, 130, 182, 250, 302]];
const on = (deg: number): P2 => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];

/** 多角形を、a と b を通る直線で 2 つに切る */
function cut(p: P2[], a: P2, b: P2): P2[][] {
  const side = p.map(([x, y]) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]));
  if (side.every((v) => v > -1e-9) || side.every((v) => v < 1e-9)) return [p];
  const [left, right]: [P2[], P2[]] = [[], []];
  p.forEach((q, i) => {
    const k = (i + 1) % p.length;
    const [u, v, next] = [side[i], side[k], p[k]];
    if (u > -1e-9) left.push(q);
    if (u < 1e-9) right.push(q);
    if (u * v < 0 && Math.min(Math.abs(u), Math.abs(v)) > 1e-9) {
      const t = u / (u - v);
      const m: P2 = [q[0] + (next[0] - q[0]) * t, q[1] + (next[1] - q[1]) * t];
      left.push(m);
      right.push(m);
    }
  });
  return [left, right];
}
/** 円の中が分かれてできる部分。数は、実際に切って数える */
const PARTS = PLACES.map((degs) => {
  let all: P2[][] = [[...new Set([...range(0, 358, 2), ...degs])].sort((a, b) => a - b).map(on)];
  degs.forEach((d, i) => degs.slice(i + 1).forEach((e) => { all = all.flatMap((p) => cut(p, on(d), on(e))); }));
  const middle = (p: P2[]) => {
    // 面積の重心
    let [s, x, y] = [0, 0, 0];
    p.forEach((q, i) => { const w = p[(i + 1) % p.length]; const c = q[0] * w[1] - w[0] * q[1]; s += c; x += (q[0] + w[0]) * c; y += (q[1] + w[1]) * c; });
    return [x / (3 * s), y / (3 * s)] as P2;
  };
  // 弧と 1 本の線に挟まれた細い部分では、数が線に触れないように、少し外へ寄せる
  const lean = (p: P2[]) => (p.every((q) => Math.hypot(...q) > 0.9999) ? 1.012 : 1);
  return all.map((p) => ({ p, at: middle(p).map((v) => v * lean(p)) as P2 })).sort((a, b) => Math.round((b.at[1] - a.at[1]) * 4) || a.at[0] - b.at[0]);
});

export default play({
  sliders: [{ key: 'n', name: '円周の点の数', min: 1, max: 6, start: 4, unit: '個' }],
  draw: ({ n }) => {
    const [cx, cy, r] = [118, 118, 108];
    const xy = ([x, y]: P2) => `${r1(cx + x * r)} ${r1(cy - y * r)}`;
    const [degs, parts] = [PLACES[n - 1], PARTS[n - 1]];
    return (
      <Svg h={236} label={`円周の点 ${n} 個を、全部線で結んだ図。円の中は ${parts.length} 個の部分に分かれている`}>
        <circle cx={cx} cy={cy} r={r} fill={C.blue} fill-opacity=".14" stroke={C.ink} stroke-width="2" />
        {degs.flatMap((d, i) => degs.slice(i + 1).map((e) => <path key={`${d}-${e}`} d={`M${xy(on(d))}L${xy(on(e))}`} stroke={C.blue} stroke-width="1.6" />))}
        {parts.map(({ at }, i) => <Tx key={i} x={r1(cx + at[0] * r)} y={r1(cy - at[1] * r + 4)} s={i + 1} size={n > 5 ? 11 : 13} />)}
        {degs.map((d) => <circle key={d} cx={r1(cx + on(d)[0] * r)} cy={r1(cy - on(d)[1] * r)} r="5" fill={C.red} />)}
        <Tx x={262} y={24} s="点" at="end" size={13} c="soft" /><Tx x={322} y={24} s="部分" at="end" size={13} c="soft" />
        {range(1, n).map((k) => <g key={k}><Tx x={262} y={24 + k * 32} s={k} at="end" size={16} /><Tx x={318} y={24 + k * 32} s={PARTS[k - 1].length} at="end" size={k === n ? 21 : 16} bold={k === n} c={k === 6 ? 'red' : 'ink'} /></g>)}
      </Svg>
    );
  },
  say: ({ n }) => {
    const now = PARTS[n - 1].length;
    if (n === 1) return '点が 1 つだけなら、線は引けません。円の中は 1 つのままです。';
    return n < 6 ? `点が ${n} つなら、円の中は **${now} 個** に分かれます。${n - 1} つのときの、ちょうど 2 倍です。` : `点が 6 つなら、32 個になりそうですが、数えると **${now} 個** です。2 倍ずつ増えるきまりは、続きません。`;
  },
});
