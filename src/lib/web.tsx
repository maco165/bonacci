// 点と線の図 (路線、状態の移り変わり、余りの輪)
import type { P2 } from './charts';
import { C, r1, Svg, Tx, wide, type Color } from './svg';

/** 点。at は [右, 上]。sub は点の外に付く字、c は塗りつぶす色 */
export type Dot = { name: string; at: P2; sub?: string; c?: Color };
/** 線。a と b は点の番号で、同じ番号なら、自分へ戻る輪。name は線の上の字 */
export type Link = { a: number; b: number; name?: string; c?: Color; dash?: boolean };
/** 場所を取るもの。at からの真ん中のずれと、横・たての半分の大きさ */
type Box = { at: P2; off: P2; half: P2 };

const go = ([x, y]: P2, [u, v]: P2, d = 1): P2 => [x + u * d, y + v * d];
/** a から b への、長さ 1 の向き */
const way = (a: P2, b: P2): P2 => { const [x, y] = go(b, a, -1); const d = Math.hypot(x, y); return d > 1e-6 ? [x / d, y / d] : [0, -1]; };
const turn = ([x, y]: P2, deg: number): P2 => { const t = (deg * Math.PI) / 180; return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]; };
/** 英数字の名前の前後だけ、間を空ける */
const say = (s: string) => (/^[!-~]+$/.test(s) ? ` ${s} ` : s);

/** 点と線の図。大きさは枠に合わせて決まる。arrow を付けると、a から b への矢印になる。線と字は、読み上げの説明にも自動で入る */
export function Web({ dots, links, arrow, max = 240, label }: { dots: Dot[]; links: Link[]; arrow?: boolean; max?: number; label: string }) {
  const R = Math.max(15, ...dots.map((d) => wide(d.name) / 2 + 6));
  // ここから先は、画面の向き (下が正) で数える
  const spot = dots.map(({ at: [x, y] }): P2 => [x, -y]);
  const heart = spot.reduce((s, p) => go(s, p, 1 / spot.length), [0, 0]);
  const out = spot.map((p) => way(heart, p));
  const under = out.map(([, v]): P2 => [0, (v > 0.1 ? 1 : -1) * (R + 13)]);
  const lines = links.map((l) => {
    const loop = l.a === l.b;
    const [u, v] = loop ? out[l.a] : way(spot[l.a], spot[l.b]);
    const w = l.name ? wide(l.name) / 2 + 3 : 0;
    // 行きと帰りの矢印は、左右に分けて曲げる
    const pair = arrow && links.some((m) => m.a === l.b && m.b === l.a);
    const off: P2 = loop ? [u * (R + 28 + w), v * (R + 34)] : pair ? [v * 18, -u * 18] : [0, 0];
    return { ...l, loop, w, off, at: go([0, 0], go(spot[l.a], spot[l.b]), 0.5), half: [w, w && 10] as P2 };
  });
  const boxes: Box[] = [
    ...spot.map((at): Box => ({ at, off: [0, 0], half: [R + 3, R + 3] })),
    ...dots.flatMap((d, i): Box[] => (d.sub ? [{ at: spot[i], off: under[i], half: [wide(d.sub) / 2 + 2, 9] }] : [])),
    ...lines,
    ...lines.filter((l) => l.loop).map((l): Box => ({ at: l.at, off: go([0, 0], out[l.a], R + 4), half: [23, 23] })),
  ];
  /** 全部が size に入る、いちばん大きい倍率 */
  const fit = (size: number, i: 0 | 1) => Math.min(999, ...boxes.flatMap((p) => boxes.filter((q) => q.at[i] - p.at[i] > 1e-6).map((q) => (size - q.off[i] - q.half[i] + p.off[i] - p.half[i]) / (q.at[i] - p.at[i]))));
  const k = Math.min(fit(340, 0), fit(max, 1));
  const low = (i: 0 | 1) => Math.min(...boxes.map((b) => b.at[i] * k + b.off[i] - b.half[i]));
  const high = (i: 0 | 1) => Math.max(...boxes.map((b) => b.at[i] * k + b.off[i] + b.half[i]));
  const at = (p: P2): P2 => go([(340 - low(0) - high(0)) / 2, -low(1)], p, k);
  const xy = (...ps: P2[]) => ps.map((p) => p.map(r1).join(' ')).join(' ');
  const told = [
    label,
    links.length && (arrow ? '矢印は、' : '線は、') + links.map(({ a, b, name }) => `${say(dots[a].name)}${arrow ? 'から' : 'と'}${say(dots[b].name)}${arrow ? `へ ${name ?? ''}` : name ? `が ${name}` : ''}`.trim()).join('、'),
    dots.some((d) => d.sub) && `点の横の字は、${dots.filter((d) => d.sub).map((d) => `${say(d.name)}が ${d.sub}`.trim()).join('、')}`,
  ];
  return (
    <Svg h={r1(high(1) - low(1))} label={told.filter(Boolean).join('。')}>
      {lines.map((l, i) => {
        const [p, q, mid] = [spot[l.a], spot[l.b], l.at].map(at);
        // 線を引っぱる点。輪なら 2 つ
        const via = l.loop ? [-42, 42].map((deg) => go(p, turn(out[l.a], deg), R + 44)) : [go(mid, l.off, 2)];
        const tip = way(via.at(-1)!, q);
        const end = go(q, tip, -R - (arrow ? 3 : 0));
        const back = go(end, tip, -10);
        const [x, y] = go(mid, l.off);
        return (
          <g key={i}>
            <path d={`M${xy(go(p, way(p, via[0]), R))}${l.loop ? 'C' : 'Q'}${xy(...via, arrow ? go(end, tip, -7) : end)}`} fill="none" stroke={C[l.c ?? 'soft']} stroke-width={l.c ? 3.5 : 2} stroke-dasharray={l.dash ? '6 5' : undefined} />
            {arrow && <path d={`M${xy(end)}L${xy(go(back, turn(tip, 90), 5))}L${xy(go(back, turn(tip, 90), -5))}z`} fill={C[l.c ?? 'soft']} />}
            {l.name && <><rect x={r1(x - l.w)} y={r1(y - 9)} width={r1(l.w * 2)} height="18" fill={C.face} /><Tx x={r1(x)} y={r1(y + 5)} s={l.name} /></>}
          </g>
        );
      })}
      {dots.map((d, i) => {
        const [x, y] = at(spot[i]).map(r1);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r1(R)} fill={C[d.c ?? 'face']} stroke={C[d.c ?? 'ink']} stroke-width="2" />
            <Tx x={x} y={r1(y + 5)} s={d.name} c={d.c ? 'on' : 'ink'} bold />
            {d.sub && <Tx x={x} y={r1(y + under[i][1] + 5)} s={d.sub} halo />}
          </g>
        );
      })}
    </Svg>
  );
}
