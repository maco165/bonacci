import type { P2 } from '../lib/charts';
import { co, n, term } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx, type Color } from '../lib/svg';

/** 空間の点 */
export type P3 = [number, number, number];
/** a = (1, 0, 1) の s 倍と、b = (0, 1, 1) の t 倍の和。a と b が作る平面は、z = x + y */
const mix = (s: number, t: number): P3 => [s, t, s + t];
/** 見る人の立つ向きと、目の高さ (ななめ上、平面の真横)。真横から見ると、平面は 1 本の線になる */
const TURN = Math.PI / 6;
const RISE = [(55 * Math.PI) / 180, Math.atan(Math.sin(TURN) - Math.cos(TURN))];
/** 平面を描く範囲。a と b の、何倍から何倍までか */
const [LOW, S, T] = [-1.2, 2.2, 1.2];

/**
 * 空間の 3 本の矢印と、a と b が作る平面。at は原点を置く所、k は 1 の長さ。side なら、平面を真横から見る。
 * route に [s, t] を書くと、a の s 倍を通って c の先へ行く点線を引く
 */
export function Space({ c, side, route, notes = [], w = 340, h = 240, at: [ox, oy], k, label }: { c: P3; side?: boolean; route?: P2; notes?: string[]; w?: number; h?: number; at: P2; k: number; label: string }) {
  const e = RISE[side ? 1 : 0];
  const put = ([x, y, z]: P3): P2 => [r1(ox + k * (x * Math.cos(TURN) + y * Math.sin(TURN))), r1(oy - k * (Math.sin(e) * (y * Math.cos(TURN) - x * Math.sin(TURN)) + z * Math.cos(e)))];
  const line = (...ps: P3[]) => `M${ps.map(put).join('L')}`;
  const O = put([0, 0, 0]);
  /** 原点から p への向き (長さ 1)。p が原点なら、左下 */
  const way = (p: P2): P2 => {
    const size = Math.hypot(p[0] - O[0], p[1] - O[1]);
    return size ? [(p[0] - O[0]) / size, (p[1] - O[1]) / size] : [-0.8, 0.6];
  };
  // 真横から見ると 3 本が重なるので、a と b を、平面の線から右下へ少しずつずらす
  const [ux, uy] = way(put(mix(1, 1)));
  /** c が、a か b の途中で終わる。名前を先に置くと、その矢印に重なるので、左上へよける */
  const inside = Math.min(c[0], c[1]) === 0 && c[2] > 0 && c[2] < 1;
  const arrows = ([
    [mix(1, 0), 'blue', '$~a$', 9, side ? [14, 4] : [8, 15]],
    [mix(0, 1), 'green', '$~b$', 18, side ? [7, 17] : [-13, 2]],
    [c, 'red', '$~c$', 0, side ? [-13, -3] : inside ? [-4, -11] : undefined],
  ] as [P3, Color, string, number, P2?][]).map(([v, color, name, off, near]) => {
    const [x, y] = way(put(v));
    const [a, b] = [O, put(v)].map((p): P2 => (side ? [r1(p[0] - off * uy), r1(p[1] + off * ux)] : p));
    const [dx, dy] = near ?? [x * 15, y * 15];
    return { a, b, x, y, color, name: <Tx key={name} x={r1(b[0] + dx)} y={r1(b[1] + dy + 5)} s={name} size={17} c={color} bold halo /> };
  });
  const far = side ? 2.1 : 2.6;
  /** 軸。ななめ上から見ると、x 軸と y 軸は平面の向こう側に隠れるので、点線にする */
  const axis = (name: string, v: P3) => {
    const [q, [x, y]] = [put(v), way(put(v))];
    const [dx, dy] = name === 'z' ? [-9, 4] : [x * 9, y * 9];
    return <><path d={line([0, 0, 0], v)} stroke={C.soft} stroke-width="1.2" stroke-dasharray={side || name === 'z' ? undefined : '3 3'} /><Tx x={r1(q[0] + dx)} y={r1(q[1] + dy + 5)} s={`$${name}$`} size={14} c="soft" halo /></>;
  };
  const z = axis('z', [0, 0, far]);
  return (
    <Svg w={w} h={h} label={label}>
      {axis('x', [far, 0, 0])}
      {axis('y', [0, far, 0])}
      {side && z}
      <path d={`${line(mix(LOW, LOW), mix(S, LOW), mix(S, T), mix(LOW, T))}z`} fill={C.blue} fill-opacity=".12" stroke={C.blue} stroke-opacity={side ? 0.55 : 0} stroke-width="4" stroke-linejoin="round" />
      {!side && <path d={[...range(-1, 2).map((v) => line(mix(v, LOW), mix(v, T))), ...range(-1, 1).map((v) => line(mix(LOW, v), mix(S, v)))].join('')} stroke={C.blue} stroke-width="1.1" opacity=".5" />}
      {!side && z}
      {route && !side && <path d={line([0, 0, 0], mix(route[0], 0), c)} fill="none" stroke={C.ink} stroke-width="1.6" stroke-dasharray="4 4" />}
      {arrows.map(({ a, b, x, y, color }) => (a.join() === b.join()
        ? <circle key={color} cx={a[0]} cy={a[1]} r="5" fill={C[color]} />
        : <path key={color} d={`M${a}L${b}M${r1(b[0] - x * 10 - y * 5)} ${r1(b[1] - y * 10 + x * 5)}L${b}L${r1(b[0] - x * 10 + y * 5)} ${r1(b[1] - y * 10 - x * 5)}`} fill="none" stroke={C[color]} stroke-width="3" stroke-linejoin="round" />))}
      {arrows.map(({ name }) => name)}
      {notes.map((s, i) => <Tx key={i} x={12} y={26 + i * 24} s={s} at="start" size={16} bold />)}
    </Svg>
  );
}

const sum = (s: number, t: number) => (s ? `${co(s)}~a${term(t, '~b')}` : t ? `${co(t)}~b` : '~0');

export default play({
  sliders: [
    { key: 's', name: '$~a$ を何倍', min: -1, max: 2, step: 0.5, start: 2, unit: '倍' },
    { key: 't', name: '$~b$ を何倍', min: -1, max: 1, step: 0.5, start: -1, unit: '倍' },
  ],
  switches: [{ key: 'side', name: '見る向き', opts: ['ななめ上から', '平面の真横から'] }],
  draw: ({ s, t, side }) => {
    const c = mix(s, t);
    const at = `(${c.map(n).join(', ')})`;
    return (
      <Space c={c} side={!!side} route={[s, t]} notes={[`$~c = ${sum(s, t)}$`, `$= ${at}$`]} h={214} at={side ? [156, 130] : [180, 112]} k={side ? 35 : 51}
        label={`空間の原点から、青い矢印 $~a = (1, 0, 1)$ と、緑の矢印 $~b = (0, 1, 1)$ が伸びる。${side ? '2 本が作る平面を真横から見ると、1 本の線になる' : '2 本が作る平面が、ます目で描いてある'}。赤い矢印 $~c = ${sum(s, t)}$ の先は $${at}$ で、同じ平面の上にある`} />
    );
  },
  say: ({ s, t, side }) => {
    const c = `$~c = ${sum(s, t)}$`;
    if (!s && !t) return `$~a$ も $~b$ も 0 倍なので、$~c$ は長さの無い矢印です。先は、平面の上の原点にあります。`;
    return side ? `真横から見ると、平面は 1 本の線です。${c} も、この線から離れません。重なるので、$~a$ と $~b$ を少しずらして描いています。`
      : `${c} の先は、$~a$ と $~b$ が作る平面の上です。つまみをどう動かしても、この平面から出られません。`;
  },
});
