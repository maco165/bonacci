// 図形と、数を見せる部品
import type { ComponentChildren } from 'preact';
import { T } from './math';
import { C, num, r1, range, Svg, Tx, type Color } from './svg';
import type { P2 } from './charts';

/** 図形の紙。box は [左, 下, 右, 上] で、上へ行くほど y が大きい。items に、下の poly や seg を重ねる順に並べる */
type Paper = { X: (v: number) => number; Y: (v: number) => number; k: number };
export type Item = (g: Paper) => ComponentChildren;
export function Geo({ box: [x0, y0, x1, y1], items, label, max = 250, w = 340 }: { box: [number, number, number, number]; items: (Item | false | undefined)[]; label: string; max?: number; w?: number }) {
  const pad = 20;
  const k = Math.min((w - pad * 2) / (x1 - x0), (max - pad * 2) / (y1 - y0));
  const h = (y1 - y0) * k + pad * 2;
  const left = (w - (x1 - x0) * k) / 2;
  const g: Paper = { k, X: (v) => r1(left + (v - x0) * k), Y: (v) => r1(pad + (y1 - v) * k) };
  return <Svg w={w} h={r1(h)} label={label}>{items.map((item, i) => item && <g key={i}>{item(g)}</g>)}</Svg>;
}
type Ink = { c?: Color; dash?: boolean; w?: number };
const line = ({ c = 'ink', dash, w = 2 }: Ink) => ({ stroke: C[c], 'stroke-width': w, 'stroke-dasharray': dash ? '5 4' : undefined, 'stroke-linejoin': 'round' as const, 'stroke-linecap': 'round' as const });

/** 多角形。fill を書くと、うすく塗る */
export const poly = (pts: P2[], o: Ink & { fill?: Color; solid?: boolean } = {}): Item => ({ X, Y }) => <path d={`M${pts.map(([a, b]) => `${X(a)} ${Y(b)}`).join('L')}z`} fill={o.fill ? C[o.fill] : 'none'} fill-opacity={o.solid ? 1 : 0.2} {...line(o)} />;
/** 線。name は真ん中に付く。side を -1 にすると、字が反対側に行く。ticks は等しい長さの印、para は平行の印 */
export const seg = (a: P2, b: P2, o: Ink & { name?: string; side?: 1 | -1; gap?: number; ticks?: number; para?: number; arrow?: boolean } = {}): Item => ({ X, Y }) => {
  const [p, q] = [[X(a[0]), Y(a[1])], [X(b[0]), Y(b[1])]];
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const [ux, uy] = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
  const [mx, my] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const off = (o.gap ?? 15) * (o.side ?? 1);
  const [nx, ny] = [-uy * off, ux * off];
  const n = o.ticks ?? o.para ?? 0;
  return (
    <>
      <path d={`M${p}L${q}`} fill="none" {...line(o)} />
      {o.arrow && <path d={`M${r1(q[0] - ux * 10 - uy * 5)} ${r1(q[1] - uy * 10 + ux * 5)}L${q}L${r1(q[0] - ux * 10 + uy * 5)} ${r1(q[1] - uy * 10 - ux * 5)}`} fill="none" {...line({ ...o, dash: false })} />}
      {range(0, n - 1).map((i) => {
        const s = (i - (n - 1) / 2) * 5;
        const [cx, cy] = [mx + ux * s, my + uy * s];
        return <path key={i} d={o.ticks ? `M${r1(cx - uy * 6)} ${r1(cy + ux * 6)}L${r1(cx + uy * 6)} ${r1(cy - ux * 6)}` : `M${r1(cx - ux * 5 - uy * 5)} ${r1(cy - uy * 5 + ux * 5)}L${r1(cx)} ${r1(cy)}L${r1(cx - ux * 5 + uy * 5)} ${r1(cy - uy * 5 - ux * 5)}`} fill="none" stroke={C.red} stroke-width="1.800" />;
      })}
      {o.name && <Tx x={r1(mx + nx)} y={r1(my + ny + 5)} s={o.name} at={Math.abs(nx) < 8 ? 'middle' : nx > 0 ? 'start' : 'end'} size={14} c={o.c === 'line' || o.c === 'soft' ? 'ink' : o.c ?? 'ink'} halo />}
    </>
  );
};
export const circ = (o: P2, r: number, s: Ink & { fill?: Color } = {}): Item => ({ X, Y, k }) => <circle cx={X(o[0])} cy={Y(o[1])} r={r1(r * k)} fill={s.fill ? C[s.fill] : 'none'} fill-opacity="0.2" {...line(s)} />;
const polar = (o: P2, r: number, deg: number): P2 => [o[0] + r * Math.cos((deg * Math.PI) / 180), o[1] + r * Math.sin((deg * Math.PI) / 180)];
export { polar };
/** 弧。角度は右を 0 として、左まわりに from から to まで。pie を付けると、おうぎ形 */
export const arc = (o: P2, r: number, from: number, to: number, s: Ink & { fill?: Color; pie?: boolean } = {}): Item => ({ X, Y, k }) => {
  const [a, b] = [polar(o, r, from), polar(o, r, to)];
  const big = Math.abs(to - from) > 180 ? 1 : 0;
  return <path d={`${s.pie ? `M${X(o[0])} ${Y(o[1])}L` : 'M'}${X(a[0])} ${Y(a[1])}A${r1(r * k)} ${r1(r * k)} 0 ${big} ${to > from ? 0 : 1} ${X(b[0])} ${Y(b[1])}${s.pie ? 'z' : ''}`} fill={s.fill ? C[s.fill] : 'none'} fill-opacity="0.2" {...line(s)} />;
};
/** 角の印。o が頂点。n は弧の数、name は角の大きさ */
export const ang = (a: P2, o: P2, b: P2, s: { name?: string; n?: number; c?: Color; r?: number; big?: boolean } = {}): Item => ({ X, Y }) => {
  const [ox, oy] = [X(o[0]), Y(o[1])];
  const dir = (p: P2) => Math.atan2(Y(p[1]) - oy, X(p[0]) - ox);
  let [t0, t1] = [dir(a), dir(b)];
  let turn = ((t1 - t0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI; // 小さい方の角
  if (s.big) turn -= Math.sign(turn) * Math.PI * 2;
  t1 = t0 + turn;
  const r = s.r ?? (Math.abs(turn) < 0.6 ? 34 : 22);
  const at = (t: number, d: number) => `${r1(ox + d * Math.cos(t))} ${r1(oy + d * Math.sin(t))}`;
  const mid = t0 + turn / 2;
  const far = r + (s.n ?? 1) * 4 + 13;
  return (
    <>
      {range(0, (s.n ?? 1) - 1).map((i) => <path key={i} d={`M${at(t0, r + i * 4)}A${r + i * 4} ${r + i * 4} 0 ${Math.abs(turn) > Math.PI ? 1 : 0} ${turn > 0 ? 1 : 0} ${at(t1, r + i * 4)}`} fill="none" stroke={C[s.c ?? 'red']} stroke-width="1.800" />)}
      {s.name && <Tx x={r1(ox + (far + 2) * Math.cos(mid))} y={r1(oy + far * Math.sin(mid) + 5)} s={s.name} size={14} halo />}
    </>
  );
};
/** 直角の印 */
export const right = (a: P2, o: P2, b: P2): Item => ({ X, Y }) => {
  const [ox, oy] = [X(o[0]), Y(o[1])];
  const to = (p: P2) => { const [dx, dy] = [X(p[0]) - ox, Y(p[1]) - oy]; const l = Math.hypot(dx, dy); return [(dx / l) * 11, (dy / l) * 11]; };
  const [p, q] = [to(a), to(b)];
  return <path d={`M${r1(ox + p[0])} ${r1(oy + p[1])}l${r1(q[0])} ${r1(q[1])}L${r1(ox + q[0])} ${r1(oy + q[1])}`} fill="none" stroke={C.red} stroke-width="1.800" />;
};
/** 点と名前。d は、点から字へのずれ (右・上が正) */
export const pt = (p: P2, name?: string, o: { d?: P2; c?: Color; open?: boolean; none?: boolean } = {}): Item => ({ X, Y }) => {
  const [dx, dy] = o.d ?? [0, 14];
  return <>{!o.none && <circle cx={X(p[0])} cy={Y(p[1])} r="4" fill={o.open ? C.face : C[o.c ?? 'ink']} stroke={C[o.c ?? 'ink']} stroke-width="1.800" />}{name && <Tx x={X(p[0]) + dx} y={Y(p[1]) - dy + 5} s={name} at={dx > 6 ? 'start' : dx < -6 ? 'end' : 'middle'} size={15} halo />}</>;
};
export const txt = (p: P2, s: string, o: { c?: Color; size?: number; bold?: boolean } = {}): Item => ({ X, Y }) => <Tx x={X(p[0])} y={Y(p[1]) + 5} s={s} size={o.size ?? 14} c={o.c} bold={o.bold} halo />;
/** 方眼。左下から、1 辺 step の正方形 */
export const grid = ([x0, y0, x1, y1]: [number, number, number, number], step = 1): Item => ({ X, Y }) => <path d={[...range(x0, x1, step).map((v) => `M${X(v)} ${Y(y0)}V${Y(y1)}`), ...range(y0, y1, step).map((v) => `M${X(x0)} ${Y(v)}H${X(x1)}`)].join('')} stroke={C.line} fill="none" />;

/** 立体の見取り図。names は [横, たて (奥行き), 高さ] か [半径, 高さ]。cubes を付けると、1 cm ごとの線を引く */
export function Solid({ kind, size, names = [], cubes, hidden = true, label }: { kind: 'box' | 'cylinder' | 'cone' | 'sphere' | 'prism' | 'pyramid'; size: number[]; names?: (string | undefined)[]; cubes?: boolean; hidden?: boolean; label: string }) {
  const [a, b, c = 0] = size;
  const s = { fill: 'none', stroke: C.blue, 'stroke-width': 2.200, 'stroke-linejoin': 'round' as const };
  const dash = { ...s, 'stroke-width': 1.500, 'stroke-dasharray': '4 4' };
  if (kind === 'box' || kind === 'prism' || kind === 'pyramid') {
    const [ux, uy] = [0.5, 0.36]; // 奥へ行く向き
    const k = Math.min(230 / (a + b * ux), 170 / (c + b * uy));
    const [w, d, h] = [a * k, b * k, c * k];
    const [x, y] = [(340 - w - d * ux) / 2, 18 + h + d * uy];
    const p = (i: number, j: number, m: number) => `${r1(x + i * w + j * d * ux)} ${r1(y - m * h - j * d * uy)}`;
    const H = r1(y + 26);
    const say = (
      <>
        {names[0] && <Tx x={r1(x + w / 2)} y={y + 19} s={names[0]} />}
        {names[1] && <Tx x={r1(x + w + (d * ux) / 2 + 7)} y={r1(y - (d * uy) / 2 + 12)} s={names[1]} at="start" />}
        {names[2] && <Tx x={r1(kind === 'box' ? x + w + d * ux + 7 : x - 8)} y={r1(kind === 'box' ? y - d * uy - h / 2 + 5 : y - h / 2 + 5)} s={names[2]} at={kind === 'box' ? 'start' : 'end'} />}
      </>
    );
    if (kind === 'pyramid') {
      const top = `${r1(x + (w + d * ux) / 2)} ${r1(y - (d * uy) / 2 - h)}`;
      const foot = `${r1(x + (w + d * ux) / 2)} ${r1(y - (d * uy) / 2)}`;
      return <Svg h={H} label={label}><path d={`M${p(0, 0, 0)}L${p(0, 1, 0)}L${p(1, 1, 0)}M${top}L${p(0, 1, 0)}`} {...dash} /><path d={`M${top}L${foot}`} {...dash} stroke={C.red} /><path d={`M${top}L${p(0, 0, 0)}L${p(1, 0, 0)}L${p(1, 1, 0)}zL${p(1, 0, 0)}`} {...s} />{names[0] && <Tx x={r1(x + w / 2)} y={y + 19} s={names[0]} />}{names[1] && <Tx x={r1(x + w + (d * ux) / 2 + 7)} y={r1(y - (d * uy) / 2 + 12)} s={names[1]} at="start" />}{names[2] && <Tx x={r1(x + (w + d * ux) / 2 - 7)} y={r1(y - (d * uy) / 2 - h * 0.3)} s={names[2]} at="end" halo />}</Svg>;
    }
    if (kind === 'prism') {
      // 底面が三角形の柱を、横に寝かせず立てて見せる
      return <Svg h={H} label={label}><path d={`M${p(0, 0, 0)}L${p(0.3, 1, 0)}L${p(1, 0, 0)}M${p(0.3, 1, 0)}L${p(0.3, 1, 1)}`} {...dash} /><path d={`M${p(0, 0, 1)}L${p(0.3, 1, 1)}L${p(1, 0, 1)}zV${y}H${r1(x + w)}V${r1(y - h)}`} {...s} />{names[0] && <Tx x={r1(x + w / 2)} y={y + 19} s={names[0]} />}{names[2] && <Tx x={r1(x + w + 8)} y={r1(y - h / 2 + 5)} s={names[2]} at="start" />}</Svg>;
    }
    return (
      <Svg h={H} label={label}>
        {hidden && !cubes && <path d={`M${p(0, 0, 0)}L${p(0, 1, 0)}L${p(1, 1, 0)}M${p(0, 1, 0)}L${p(0, 1, 1)}`} {...dash} />}
        {cubes && <path d={[...range(1, a - 1).flatMap((i) => [`M${p(i / a, 0, 0)}L${p(i / a, 0, 1)}L${p(i / a, 1, 1)}`]), ...range(1, b - 1).flatMap((j) => [`M${p(0, j / b, 1)}L${p(1, j / b, 1)}L${p(1, j / b, 0)}`]), ...range(1, c - 1).flatMap((m) => [`M${p(0, 0, m / c)}L${p(1, 0, m / c)}L${p(1, 1, m / c)}`])].join('')} {...s} stroke-width="1" />}
        <path d={`M${p(0, 0, 0)}L${p(1, 0, 0)}L${p(1, 0, 1)}L${p(0, 0, 1)}zM${p(0, 0, 1)}L${p(0, 1, 1)}L${p(1, 1, 1)}L${p(1, 0, 1)}M${p(1, 1, 1)}L${p(1, 1, 0)}L${p(1, 0, 0)}`} {...s} />
        {say}
      </Svg>
    );
  }
  const high = kind === 'sphere' ? a * 2 : b;
  const k = Math.min(180 / (a * 2), 170 / high);
  const [r, h] = [a * k, high * k];
  const [cx, top] = [170, 24];
  const ry = r * 0.28;
  if (kind === 'sphere') return <Svg h={r1(h + 40)} label={label}><circle cx={cx} cy={top + r} r={r1(r)} {...s} /><path d={`M${r1(cx - r)} ${r1(top + r)}a${r1(r)} ${r1(ry)} 0 0 0 ${r1(r * 2)} 0`} {...s} stroke-width="1.500" /><path d={`M${r1(cx - r)} ${r1(top + r)}a${r1(r)} ${r1(ry)} 0 0 1 ${r1(r * 2)} 0`} {...dash} />{names[0] && <><path d={`M${cx} ${r1(top + r)}h${r1(r)}`} {...s} stroke={C.red} /><circle cx={cx} cy={r1(top + r)} r="3.500" fill={C.red} /><Tx x={r1(cx + r / 2)} y={r1(top + r - 8)} s={names[0]} halo /></>}</Svg>;
  const y = top + (kind === 'cone' ? 0 : ry);
  return (
    <Svg h={r1(y + h + ry + 14)} label={label}>
      {kind === 'cylinder' && <ellipse cx={cx} cy={r1(y)} rx={r1(r)} ry={r1(ry)} {...s} />}
      <path d={`M${r1(cx - r)} ${r1(y + h)}a${r1(r)} ${r1(ry)} 0 0 1 ${r1(r * 2)} 0`} {...dash} />
      <path d={kind === 'cylinder' ? `M${r1(cx - r)} ${r1(y)}v${r1(h)}a${r1(r)} ${r1(ry)} 0 0 0 ${r1(r * 2)} 0v${r1(-h)}` : `M${r1(cx - r)} ${r1(y + h)}L${cx} ${r1(y)}L${r1(cx + r)} ${r1(y + h)}M${r1(cx - r)} ${r1(y + h)}a${r1(r)} ${r1(ry)} 0 0 0 ${r1(r * 2)} 0`} {...s} />
      {(names[0] || kind === 'cone') && <><path d={`M${cx} ${r1(y + h)}h${r1(r)}`} {...s} stroke={C.red} /><circle cx={cx} cy={r1(y + h)} r="3" fill={C.red} /></>}
      {kind === 'cone' && <path d={`M${cx} ${r1(y)}V${r1(y + h)}`} {...dash} stroke={C.red} />}
      {names[0] && <Tx x={r1(cx + r / 2)} y={r1(y + h - 7)} s={names[0]} halo />}
      {names[1] && <Tx x={r1(kind === 'cone' ? cx - 7 : cx + r + 8)} y={r1(y + h / 2 + 5)} s={names[1]} at={kind === 'cone' ? 'end' : 'start'} halo />}
      {names[2] && kind === 'cone' && <Tx x={r1(cx + r / 2 + 12)} y={r1(y + h / 2)} s={names[2]} at="start" halo />}
    </Svg>
  );
}

/** 正方形を並べた形 (展開図・面積のます目)。at は [左から, 上から]。hi の番号だけ赤い */
export function Cells({ at, hi = [], names = [], size = 34, label }: { at: P2[]; hi?: number[]; names?: string[]; size?: number; label: string }) {
  const [w, h] = [Math.max(...at.map((p) => p[0])) + 1, Math.max(...at.map((p) => p[1])) + 1];
  const s = Math.min(size, 320 / w);
  const left = (340 - w * s) / 2;
  return (
    <Svg h={r1(h * s + 10)} label={label}>
      {at.map(([x, y], i) => <g key={i}><rect x={r1(left + x * s)} y={r1(5 + y * s)} width={r1(s)} height={r1(s)} fill={hi.includes(i) ? C.red : C.blue} fill-opacity={hi.includes(i) ? 0.75 : 0.18} stroke={C.ink} stroke-width="1.500" />{names[i] && <Tx x={r1(left + (x + 0.5) * s)} y={r1(10 + (y + 0.5) * s)} s={names[i]} />}</g>)}
    </Svg>
  );
}

/** 点の並び。by を row にすると行ごと、col にすると列ごとに囲む */
export function Dots({ rows, cols, by, label }: { rows: number; cols: number; by?: 'row' | 'col'; label?: string }) {
  const s = Math.min(30, 320 / cols, 230 / rows);
  const [left, top] = [(340 - cols * s) / 2, 5];
  return (
    <Svg h={r1(rows * s + 10)} label={label ?? `点が、たてに ${rows}、横に ${cols} 並ぶ`}>
      {by === 'row' && range(0, rows - 1).map((i) => <rect key={i} x={r1(left - 2)} y={r1(top + i * s + 2)} width={r1(cols * s + 4)} height={r1(s - 4)} rx={r1(s / 2 - 2)} fill={C.red} fill-opacity=".12" stroke={C.red} stroke-width="1.500" />)}
      {by === 'col' && range(0, cols - 1).map((i) => <rect key={i} x={r1(left + i * s + 2)} y={r1(top - 2)} width={r1(s - 4)} height={r1(rows * s + 4)} rx={r1(s / 2 - 2)} fill={C.red} fill-opacity=".12" stroke={C.red} stroke-width="1.500" />)}
      {range(0, rows * cols - 1).map((i) => <circle key={i} cx={r1(left + ((i % cols) + 0.5) * s)} cy={r1(top + (Math.floor(i / cols) + 0.5) * s)} r={r1(s * 0.3)} fill={C.blue} />)}
    </Svg>
  );
}

/** 数のブロック。100 の板・10 の棒・1 の粒 */
export function Blocks({ n, label }: { n: number; label?: string }) {
  const [h, t, o] = [Math.floor(n / 100), Math.floor((n % 100) / 10), n % 10];
  const u = 8;
  let x = 0;
  const put = (w: number) => { const at = x; x += w; return at; };
  const parts: [number, number, number][] = [ // [左, 列, 行]
    ...range(1, h).map((): [number, number, number] => [put(u * 10 + 9), 10, 10]),
    ...range(1, t).map((): [number, number, number] => [put(u + 5), 1, 10]),
  ];
  const ones = o ? put(o > 5 ? u * 2 + 4 : u) + 5 : 0;
  const W = Math.max(x + 10, 150);
  return (
    <Svg w={W} h={u * 10 + 10} label={label ?? `ブロック。${[h && `100 の板 ${h} 枚`, t && `10 の棒 ${t} 本`, o && `1 の粒 ${o} 個`].filter(Boolean).join('、')}`}>
      {parts.map(([left, w, r], i) => <g key={i}><rect x={left + 3} y="5" width={w * u} height={r * u} fill={w > 1 ? C.red : C.blue} fill-opacity=".25" stroke={w > 1 ? C.red : C.blue} stroke-width="1.200" /><path d={[...range(1, w - 1).map((k) => `M${left + 3 + k * u} 5v${r * u}`), ...range(1, r - 1).map((k) => `M${left + 3} ${5 + k * u}h${w * u}`)].join('')} stroke={w > 1 ? C.red : C.blue} stroke-width=".5" /></g>)}
      {range(1, o).map((k) => <rect key={k} x={ones + (k > 5 ? u + 4 : 0)} y={5 + (((k - 1) % 5) + (5 - Math.min(o > 5 && k > 5 ? o - 5 : Math.min(o, 5), 5))) * (u + 4) + 22} width={u} height={u} fill={C.gold} stroke={C.gold} />)}
    </Svg>
  );
}

/** 分数の図。rows は [分子, 分母, 名前]。shape が circle なら円 */
export function Fracs({ rows, shape = 'bar', label }: { rows: [number, number, string?][]; shape?: 'bar' | 'circle'; label?: string }) {
  const say = label ?? rows.map(([a, b, name]) => `${name ? `${name}: ` : ''}全体を ${b} 等分した ${a} 個分`).join('、');
  if (shape === 'circle') {
    if (rows.some(([a, b]) => a > b)) throw new Error('円の図は、1 までの分数だけ。1 より大きい分数は bar で描く');
    const wide = 340 / rows.length;
    const r = Math.min(56, wide / 2 - 8);
    return (
      <Svg h={r1(r * 2 + 34)} label={say}>
        {rows.map(([a, b, name], i) => {
          const cx = r1(wide * (i + 0.5));
          const at = (k: number) => `${r1(cx + r * Math.sin((k / b) * Math.PI * 2))} ${r1(8 + r - r * Math.cos((k / b) * Math.PI * 2))}`;
          return <g key={i}><circle cx={cx} cy={8 + r} r={r} fill="none" stroke={C.ink} stroke-width="1.500" />{b === 1 && a === 1 && <circle cx={cx} cy={8 + r} r={r} fill={C.blue} fill-opacity=".45" />}{b > 1 && range(0, b - 1).map((k) => <path key={k} d={`M${cx} ${8 + r}L${at(k)}A${r} ${r} 0 0 1 ${at(k + 1)}z`} fill={k < a ? C.blue : 'none'} fill-opacity=".45" stroke={C.ink} stroke-width="1.500" stroke-linejoin="round" />)}{name && <Tx x={cx} y={r * 2 + 27} s={name} />}</g>;
        })}
      </Svg>
    );
  }
  const bars = rows.map(([a, b]) => Math.max(1, Math.ceil(a / b)));
  const most = Math.max(...bars);
  const left = rows.some((r) => r[2]) ? 56 : 10;
  const w = (326 - left - (most - 1) * 6) / most;
  return (
    <Svg h={rows.length * 38 + 6} label={say}>
      {rows.map(([a, b, name], i) => (
        <g key={i}>
          {name && <Tx x={left - 8} y={i * 38 + 25} s={name} at="end" />}
          {range(0, bars[i] - 1).map((m) => <g key={m}>{range(0, b - 1).map((k) => <rect key={k} x={r1(left + m * (w + 6) + (w * k) / b)} y={i * 38 + 6} width={r1(w / b)} height="28" fill={m * b + k < a ? C.blue : 'none'} fill-opacity=".45" stroke={C.ink} stroke-width="1.300" />)}</g>)}
        </g>
      ))}
    </Svg>
  );
}

/** 字のある目もりから、いくつ進んだ所か。読み上げに使う (1 目もりの大きさは言わない) */
const past = (name: string | number, ticks: number) => `${name}${ticks ? ` から ${num(ticks)} 目もり進んだ所` : ''}`;
/** 時計 */
export function Clock({ h, m, s, label }: { h: number; m: number; s?: number; label?: string }) {
  const at = (turn: number, d: number) => `${r1(75 + d * Math.sin(turn * Math.PI * 2))} ${r1(75 - d * Math.cos(turn * Math.PI * 2))}`;
  return (
    <Svg w={150} h={150} label={label ?? `時計。短い針は ${h % 12 || 12}${m ? ` と ${(h % 12) + 1} の間` : ''}、長い針は ${past(Math.floor(m / 5) || 12, m % 5)}`}>
      <circle cx="75" cy="75" r="70" fill="none" stroke={C.ink} stroke-width="3" />
      {range(0, 59).map((i) => <path key={i} d={`M${at(i / 60, i % 5 ? 66 : 62)}L${at(i / 60, 69)}`} stroke={C.ink} stroke-width={i % 5 ? 0.900 : 2} />)}
      <path d={`M75 75L${at((h % 12) / 12 + m / 720, 33)}`} stroke={C.red} stroke-width="6" stroke-linecap="round" /><path d={`M75 75L${at(m / 60, 56)}`} stroke={C.blue} stroke-width="4" stroke-linecap="round" />
      {s !== undefined && <path d={`M75 75L${at(s / 60, 60)}`} stroke={C.ink} stroke-width="1.500" />}
      {/* 数字は、針の上に重ねて読めるようにする */}
      {range(1, 12).map((i) => { const [x, y] = at(i / 12, 51).split(' ').map(Number); return <Tx key={i} x={x} y={y + 5} s={i} size={14} bold halo />; })}
      <circle cx="75" cy="75" r="4.500" fill={C.ink} />
    </Svg>
  );
}

/** ものさし。mm の長さのテープを、上に置く */
export function Ruler({ mm, max = Math.ceil(mm / 10) * 10 + 10 }: { mm: number; max?: number }) {
  const x = (v: number) => r1(12 + (v / max) * 312);
  return (
    <Svg h={84} label={`ものさしに、テープを当てた図。数字は 1 cm ごとで、その間は 10 目もり。テープの左の端は 0、右の端は ${past(Math.floor(mm / 10), mm % 10)}`}>
      <rect x={x(0)} y="6" width={r1(x(mm) - x(0))} height="18" fill={C.red} />
      <path d={`M${x(mm)} 24V34`} stroke={C.red} stroke-dasharray="3 3" />
      <rect x="4" y="32" width="332" height="46" fill={C.bone} stroke="#8a734b" />
      {range(0, max).map((v) => <path key={v} d={`M${x(v)} 32v${v % 10 ? (v % 5 ? 9 : 14) : 20}`} stroke="#14172b" stroke-width={v % 10 ? 0.800 : 1.500} />)}
      {range(0, max, 10).map((v) => <text key={v} class="tx" x={x(v)} y="69" text-anchor="middle" font-size="14" fill="#14172b">{v / 10}</text>)}
    </Svg>
  );
}

/** はかり。g の重さを針が指す。big ごとに字が付く */
export function Dial({ g, max, step, big }: { g: number; max: number; step: number; big: number }) {
  const at = (v: number, d: number) => { const t = (v / max) * Math.PI * 2; return [r1(100 + d * Math.sin(t)), r1(100 - d * Math.cos(t))]; };
  const kg = (v: number) => (v % 1000 ? `${v} g` : v ? `${v / 1000} kg` : '0');
  return (
    <Svg w={200} h={200} label={`はかり。${kg(max)} まで量れて、数字は ${kg(big)} ごと、その間は ${num(big / step)} 目もり。針は ${past(kg(Math.floor(g / big) * big), (g % big) / step)}`}>
      <circle cx="100" cy="100" r="95" fill="none" stroke={C.ink} stroke-width="3" />
      {range(0, max - step, step).map((v) => <path key={v} d={`M${at(v, v % big ? (v % (big / 2) ? 86 : 82) : 78)}L${at(v, 92)}`} stroke={C.ink} stroke-width={v % big ? 0.900 : 2} />)}
      {range(0, max - big, big).map((v) => { const [x, y] = at(v, 59); return <Tx key={v} x={x} y={y + 5} s={v ? kg(v) : '0'} size={11.500} />; })}
      <Tx x={100} y={g < max / 6 || g > (max * 5) / 6 ? 131 : 78} s={`${kg(max)} まで`} size={10.500} c="soft" /> {/* 針の向きと逆の側に書く */}
      <path d={`M100 100L${at(g, 80)}`} stroke={C.red} stroke-width="3.500" stroke-linecap="round" /><circle cx="100" cy="100" r="6" fill={C.red} />
    </Svg>
  );
}

/** ます。value まで水が入る。step ごとに目もり */
export function Cups({ cups, max, step, unit, big = max }: { cups: number[]; max: number; step: number; unit: string; big?: number }) {
  const w = Math.min(90, 320 / cups.length - 12);
  const left = (340 - cups.length * (w + 12) + 12) / 2;
  const y = (v: number) => r1(134 - (v / max) * 110);
  return (
    <Svg h={146} label={`${num(max)} ${unit} のます。1 つは ${num(max / step)} 目もり。${cups.map((v) => (v === max ? 'いっぱい' : `下から ${num(v / step)} 目もり`)).join('、')}`}>
      {cups.map((v, i) => {
        const x = r1(left + i * (w + 12));
        return (
          <g key={i}>
            <rect x={x} y={y(v)} width={w} height={r1(134 - y(v))} fill={C.blue} fill-opacity=".35" />
            <path d={`M${x} 14V134H${r1(x + w)}V14`} fill="none" stroke={C.ink} stroke-width="2.500" />
            {range(step, max, step).map((t) => { const main = Math.abs(t / big - Math.round(t / big)) < 1e-6; return <path key={t} d={`M${x} ${y(t)}h${main ? 18 : 10}`} stroke={C.ink} stroke-width={main ? 1.800 : 1} />; })}
            <Tx x={x + 22} y={y(max) + 5} s={`${num(max)} ${unit}`} at="start" size={12} halo />
          </g>
        );
      })}
    </Svg>
  );
}

/** そろばん。decimals は、小数点より下のけた数 */
export function Abacus({ n, digits = 5, decimals = 0 }: { n: number; digits?: number; decimals?: number }) {
  const ds = String(Math.round(n * 10 ** decimals)).padStart(digits, '0').split('').map(Number);
  const w = 34;
  const W = digits * w + 16;
  const bead = (x: number, y: number, on: boolean) => <path d={`M${x - 14} ${y}l8-7h12l8 7-8 7h-12z`} fill={on ? C.red : C.bone} stroke="#5b4322" stroke-width="1.200" />;
  return (
    <Svg w={W} h={150} label={`そろばん。右のけたから順に、${[...ds].reverse().map((d) => `五玉 ${d >= 5 ? 1 : 0} と一玉 ${d % 5}`).join('、')} が、はりに寄っている`}>
      <rect x="2" y="2" width={W - 4} height="146" fill="none" stroke="#8a734b" stroke-width="4" />
      <path d={`M4 45H${W - 4}`} stroke="#8a734b" stroke-width="6" />
      {ds.map((d, i) => {
        const x = 8 + w * (i + 0.5);
        const up = d % 5;
        return (
          <g key={i}>
            <path d={`M${x} 4V146`} stroke="#8a734b" stroke-width="2" />
            {bead(x, d >= 5 ? 33 : 14, d >= 5)}
            {range(0, 3).map((k) => <g key={k}>{bead(x, k < up ? 57 + k * 15 : 137 - (3 - k) * 15, k < up)}</g>)}
            {(digits - 1 - i - decimals) % 3 === 0 && <circle cx={x} cy="45" r="2.500" fill="#fff" />}
          </g>
        );
      })}
    </Svg>
  );
}

/** 分度器で角を測る図 */
export function Protractor({ deg }: { deg: number }) {
  const at = (d: number, r: number) => `${r1(170 + r * Math.cos((d * Math.PI) / 180))} ${r1(160 - r * Math.sin((d * Math.PI) / 180))}`;
  return (
    <Svg h={176} label={`分度器。数字は 10 度ごとで、その間は 10 目もり。角の 1 つの辺は 0、もう 1 つの辺は ${past(Math.floor(deg / 10) * 10, deg % 10)}`}>
      <path d={`M${at(0, 138)}A138 138 0 0 0 ${at(180, 138)}z`} fill={C.bone} stroke="#8a734b" />
      {range(0, 180).map((d) => <path key={d} d={`M${at(d, d % 10 ? (d % 5 ? 131 : 127) : 122)}L${at(d, 137)}`} stroke="#14172b" stroke-width={d % 10 ? 0.600 : 1.300} />)}
      <path d={`M${at(0, 150)}L170 160L${at(deg, 150)}`} fill="none" stroke="#c92d14" stroke-width="3" stroke-linejoin="round" />
      <path d={`M${at(0, 34)}A34 34 0 0 0 ${at(deg, 34)}`} fill="none" stroke="#c92d14" stroke-width="1.800" />
      {/* 数字は赤い線より後に、板の色のふちを付けて描く。0 と 180 は底の線の上に置く (下だと、板の外で地の色に消える) */}
      {range(0, 180, 10).map((d) => { const [x, y] = at(d, 111).split(' ').map(Number); return <text key={d} class="tx" x={x} y={y + (d % 180 ? 4 : -4)} text-anchor="middle" font-size="11" fill="#14172b" stroke={C.bone} stroke-width="3" paint-order="stroke">{d}</text>; })}
    </Svg>
  );
}

/** 樹形図。枝は [名前, その先の枝, 枝に付ける字] */
export type Branch = [name: string, next?: Branch[], on?: string];
export function Tree({ items, label, wide = 78 }: { items: Branch[]; label: string; wide?: number }) {
  const leaves = (b: Branch): number => (b[1]?.length ? b[1].reduce((n, c) => n + leaves(c), 0) : 1);
  const depth = (b: Branch): number => 1 + Math.max(0, ...(b[1] ?? []).map(depth));
  const deep = Math.max(...items.map(depth));
  const step = Math.min(wide, 300 / deep);
  const total = items.reduce((n, b) => n + leaves(b), 0);
  const out: ComponentChildren[] = [];
  const place = (b: Branch, col: number, from: number): number => {
    const n = leaves(b);
    const y = r1((from + n / 2) * 24 + 4);
    let at = from;
    for (const c of b[1] ?? []) {
      const cy = place(c, col + 1, at);
      const [x0, x1] = [r1(20 + col * step + 12), r1(20 + (col + 1) * step - 12)];
      out.push(<path d={`M${x0} ${y}L${x1} ${cy}`} stroke={C.soft} stroke-width="1.300" />);
      if (c[2]) out.push(<Tx x={r1((x0 + x1) / 2)} y={r1((y + cy) / 2 - 3)} s={c[2]} size={12} halo />);
      at += leaves(c);
    }
    out.push(<Tx x={r1(20 + col * step)} y={y + 5} s={b[0]} size={15} />);
    return y;
  };
  let at = 0;
  for (const b of items) { place(b, 0, at); at += leaves(b); }
  return <Svg w={r1(40 + (deep - 1) * step)} h={total * 24 + 8} label={label}>{out}</Svg>;
}

/** 2 つの集まりの重なりの図。nums は [A だけ, 両方, B だけ, どちらでもない] */
export function Venn({ names, nums = [], hi = [], label }: { names: [string, string]; nums?: (string | number | undefined)[]; hi?: ('a' | 'ab' | 'b' | 'out')[]; label: string }) {
  const [a, b, r] = [[130, 92], [210, 92], 66];
  const h = Math.sqrt(r * r - 1600);
  const lens = `M170 ${r1(92 - h)}A${r} ${r} 0 0 1 170 ${r1(92 + h)}A${r} ${r} 0 0 1 170 ${r1(92 - h)}z`;
  const moon = (left: boolean) => `M170 ${r1(92 - h)}A${r} ${r} 0 1 ${left ? 0 : 1} 170 ${r1(92 + h)}A${r} ${r} 0 0 ${left ? 1 : 0} 170 ${r1(92 - h)}z`;
  return (
    <Svg h={184} label={label}>
      <rect x="20" y="6" width="300" height="172" fill={hi.includes('out') ? C.red : 'none'} fill-opacity=".25" stroke={C.ink} stroke-width="1.500" />
      {hi.includes('out') && [a, b].map(([x, y]) => <circle key={x} cx={x} cy={y} r={r} fill={C.face} />)}
      {hi.map((part) => part !== 'out' && <path key={part} d={part === 'ab' ? lens : moon(part === 'a')} fill={C.red} fill-opacity=".3" />)}
      {[a, b].map(([x, y]) => <circle key={x} cx={x} cy={y} r={r} fill="none" stroke={C.blue} stroke-width="2.200" />)}
      <Tx x={68} y={38} s={names[0]} bold /><Tx x={272} y={38} s={names[1]} bold />
      {nums.map((n, i) => n !== undefined && <Tx key={i} x={[102, 170, 238, 296][i]} y={[97, 97, 97, 168][i]} s={n} size={15} />)}
    </Svg>
  );
}

/** 筆算。行を上から並べる。'―' は横線。small は、行の上に小さく書く字 (くり上がり) */
export function Sum({ rows, small, label }: { rows: string[]; small?: string; label?: string }) {
  const digits = Math.max(...rows.map((r) => [...r].length), [...(small ?? '')].length);
  const [cw, lh] = [22, 30];
  let y = small ? 14 : 2;
  const W = Math.max(digits * cw + 24, 120);
  const put = (s: string, top: number, size: number, c?: Color) => [...s].reverse().map((ch, i) => ch !== ' ' && <Tx key={`${top}-${i}`} x={r1(W - 14 - (i + 0.5) * cw)} y={top} s={ch} size={ch === '□' ? 19 : size} c={c} />); // □ は幅いっぱいの字なので、となりと離す
  const body = rows.map((r) => {
    if (r === '―') { y += 5; return <path key={y} d={`M10 ${y}H${W - 8}`} stroke={C.ink} stroke-width="2" />; }
    y += lh;
    return put(r, y - 6, 23);
  });
  return <Svg w={W} h={y + 8} label={label ?? `筆算。${rows.filter((r) => r !== '―').join('、')}`}>{small && put(small, 13, 13, 'red')}{body}</Svg>;
}
/** わり算の筆算。steps を減らすと、途中まで見せる */
export function LongDiv({ a, b, steps = 99, label }: { a: number; b: number; steps?: number; label?: string }) {
  const ds = String(a);
  const [cw, lh] = [22, 28];
  const bw = String(b).length * cw + 12;
  const W = Math.max(bw + ds.length * cw + 20, 130);
  const x = (i: number) => r1(bw + 12 + (i + 0.5) * cw);
  const word = (s: string, end: number, y: number, c?: Color) => [...s].reverse().map((ch, i) => <Tx key={`${y}-${end}-${i}`} x={x(end - i)} y={y} s={ch} size={22} c={c} />);
  const out: ComponentChildren[] = [];
  let [rest, y, n, started] = [0, 60, 0, false];
  for (let i = 0; i < ds.length; i++) {
    rest = rest * 10 + +ds[i];
    const q = Math.floor(rest / b);
    if (!q && !started && i < ds.length - 1) continue;
    if (n >= steps) break;
    if (started) { out.push(word(String(rest), i, y)); y += lh; }
    started = true;
    n++;
    out.push(word(String(q), i, 24, 'red'));
    const take = String(q * b);
    out.push(word(take, i, y + (n === 1 ? lh - 4 : 0)), <path d={`M${x(i - Math.max(take.length, String(rest).length) + 1) - 12} ${y + (n === 1 ? lh - 4 : 0) + 7}H${x(i) + 12}`} stroke={C.ink} stroke-width="1.600" />);
    y += n === 1 ? lh * 2 - 2 : lh + 2;
    rest -= q * b;
    if (i === ds.length - 1) out.push(word(String(rest), i, y));
  }
  return <Svg w={W} h={y + 10} label={label ?? `${a} ÷ ${b} の筆算`}>{word(String(b), -1 - 0.45, 58)}<path d={`M${bw + 1} 62q8-14 2-28H${W - 6}`} fill="none" stroke={C.ink} stroke-width="1.800" />{word(ds, ds.length - 1, 58)}{out}</Svg>;
}

/** 表。hi は、赤く見せるます [行, 列] (見出しは数えない) */
export const Tab = ({ head, rows, hi, label }: { head?: (string | number)[]; rows: (string | number)[][]; hi?: [number, number][]; label?: string }) => (
  <div class="tab" role="region" aria-label={label ?? '表'} tabIndex={0}>
    <table>
      {head && <thead><tr>{head.map((s, i) => <th key={i} scope="col"><T s={String(s)} /></th>)}</tr></thead>}
      <tbody>{rows.map((row, r) => <tr key={r}>{row.map((s, c) => (c === 0 && typeof s === 'string' ? <th key={c} scope="row"><T s={s} /></th> : <td key={c} class={hi?.some(([a, b]) => a === r && b === c) ? 'hi' : undefined}><T s={typeof s === 'number' ? num(s) : s} /></td>))}</tr>)}</tbody>
    </table>
  </div>
);

/** 計算や証明を、1 行ずつ理由と並べる */
export const Steps = ({ rows }: { rows: [string, string?][] }) => (
  <ol class="lines">{rows.map(([eq, why], i) => <li key={i}><b><T s={eq} /></b>{why && <span><T s={why} /></span>}</li>)}</ol>
);
/** 横に並べて比べる。names は、それぞれの下に付く */
export const Pair = ({ figs, names = [] }: { figs: ComponentChildren[]; names?: string[] }) => (
  <div class="pair">{figs.map((f, i) => <div key={i}>{f}{names[i] && <p><T s={names[i]} /></p>}</div>)}</div>
);
