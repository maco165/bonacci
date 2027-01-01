import type { P2 } from '../lib/charts';
import { frac, n, num, pick, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { ang, circ, Geo, polar, poly, pt, seg } from '../lib/shapes';

const cos = (deg: number) => Math.cos((deg * Math.PI) / 180);
const sin = (deg: number) => Math.sin((deg * Math.PI) / 180);
/** sin の値を、式で書く */
const SIN: Record<number, string> = { 30: '{1|2}', 45: '{1|√2}', 60: '{√3|2}', 120: '{√3|2}', 135: '{1|√2}', 150: '{1|2}' };
/** 外接円の半径が R のとき、角 deg に向かい合う辺。[係数, 根号の中身] */
const across = (R: number, deg: number): [number, string] => [R, deg % 45 === 0 ? '√2' : deg % 60 === 0 ? '√3' : ''];

/** 角 A と、それをはさむ 2 辺から三角形をかく。names は AC、AB、BC の順 */
const tri = (b: number, c: number, deg: number, names: [string, string, string?], label: string) => {
  const [A, B, C]: P2[] = [[0, 0], [c, 0], [b * cos(deg), b * sin(deg)]];
  return (
    <Geo box={[Math.min(0, C[0]), 0, Math.max(c, C[0]), C[1]]} max={200} label={label} items={[
      poly([A, B, C], { c: 'blue', fill: 'blue' }), ang(B, A, C, { name: `${deg}°`, ...(deg > 90 ? { r: 12 } : {}) }),
      seg(A, B, { c: 'blue', name: names[1] }), seg(C, A, { c: 'blue', name: names[0] }), seg(B, C, { c: names[2] ? 'red' : 'blue', w: names[2] ? 3 : 2, name: names[2] }),
      pt(A, 'A', { none: true, d: [-9, -8] }), pt(B, 'B', { none: true, d: [9, -8] }), pt(C, 'C', { none: true, d: [0, 11] }),
    ]} />
  );
};

/** cos A が、分母 12 までの分数になる 3 辺 [a, b, c] */
const THREE = [4, 5, 6, 7, 8].flatMap((b) => [3, 4, 5, 6].filter((c) => c < b).flatMap((c) => [3, 4, 5, 6, 7, 8, 9].filter((a) => {
  const [p, q] = reduce(b * b + c * c - a * a, 2 * b * c);
  return a < b + c && a > b - c && a !== b && a !== c && p !== 0 && q > 1 && q <= 12;
}).map((a) => [a, b, c])));

export default [
  // 2 辺と、その間の角から面積を出す
  (r) => {
    const deg = r.pick([30, 45, 60, 120, 135, 150]);
    const root = deg % 45 === 0 ? '√2' : deg % 60 === 0 ? '√3' : '';
    // S = bc/4 (に √2 か √3 が付く)
    const [b, c] = r.pick(root ? [[8, 5], [6, 4], [4, 6], [8, 3], [8, 7], [10, 6], [4, 5], [6, 8]] : [[8, 5], [6, 5], [7, 4], [10, 6], [5, 4], [9, 8], [3, 4], [7, 6]]);
    const k = (b * c) / 4;
    return num(`図の △ABC の面積は、何 cm²？`, k, `2 辺を $b$, $c$ とすると、高さは $b sin A$ なので、面積は $${fr(1, 2)}bc sin A$ です。$${fr(1, 2)} × ${b} × ${c} × ${SIN[deg]} = ${n(k)}${root}$ cm² です。`, {
      ...(root ? { parts: [['', `$${root}$ cm²`]] as [string, string][] } : { unit: 'cm²' }),
      fig: tri(b, c, deg, [`${b} cm`, `${c} cm`], `2 辺が ${b} cm と ${c} cm で、その間の角 A が ${deg}° の三角形 ABC`),
    });
  },
  // 正弦定理。外接円の半径か、もう 1 つの辺
  (r) => {
    const [A, B] = r.pick([[45, 60], [60, 45], [30, 45], [45, 30], [120, 30], [30, 120]]);
    const R = r.pick([2, 3, 4, 5, 6, 8]);
    const [[p, s], [q, t]] = [across(R, A), across(R, B)];
    const wantR = r.pick([true, false]);
    // BC を下に置き、円の上に 3 点を取る
    const [PB, PC, PA] = [polar([0, 0], R, -90 - A), polar([0, 0], R, -90 + A), polar([0, 0], R, -90 + A + 2 * B)];
    const fig = (
      <Geo box={[-R * 1.08, -R * 1.08, R * 1.08, R * 1.08]} max={230} label={`円に内接する三角形 ABC。BC は ${p}${s}、角 A は ${A}°${wantR ? '。円の半径が R' : `、角 B は ${B}°。求めるのは AC`}`} items={[
        circ([0, 0], R, { c: 'soft' }), poly([PA, PB, PC], { c: 'blue', fill: 'blue' }), ang(PB, PA, PC, { name: `${A}°`, ...(A > 90 ? { r: 12 } : {}) }), !wantR && ang(PA, PB, PC, { name: `${B}°`, n: 2, ...(B === 30 ? { r: 20 } : B > 90 ? { r: 10 } : {}) }),
        wantR && seg([0, 0], polar([0, 0], R, A > 90 ? -60 : 150), { c: 'red', w: 3, name: '$R$' }), wantR && pt([0, 0], undefined, { c: 'red' }),
        seg(PB, PC, { c: 'blue', name: `$${p}${s}$`, gap: A === 30 ? 27 : 15 }), !wantR && seg(PC, PA, { c: 'red', w: 3, name: '？' }),
        ...([[PA, 'A'], [PB, 'B'], [PC, 'C']] as [P2, string][]).map(([at, name]) => pt(at, name, { none: true, d: [(at[0] / R) * 13, (at[1] / R) * 13] })),
      ]} />
    );
    if (wantR) return num(`△ABC で、$BC = ${p}${s}$, $A = ${A}°$ です。外接円の半径 $R$ は？`, R, `正弦定理 $${fr('BC', 'sin A')} = 2R$ を使います。$2R = ${p}${s} ÷ ${SIN[A]} = ${2 * R}$ なので、$R = ${R}$ です。`, { fig });
    return num(`△ABC で、$BC = ${p}${s}$, $A = ${A}°$, $B = ${B}°$ です。$AC$ の長さは？`, q, `正弦定理 $${fr('BC', 'sin A')} = ${fr('AC', 'sin B')}$ を使います。$AC = ${p}${s} ÷ ${SIN[A]} × ${SIN[B]} = ${q}${t}$ です。`, { ...(t ? { parts: [['', `$${t}$`]] as [string, string][] } : {}), fig });
  },
  // 余弦定理で、残りの辺を出す
  (r) => {
    const [b, c, deg, a] = r.pick([[8, 5, 60, 7], [8, 3, 60, 7], [15, 7, 60, 13], [15, 8, 60, 13], [16, 6, 60, 14], [16, 10, 60, 14], [3, 5, 120, 7], [7, 8, 120, 13], [6, 10, 120, 14], [5, 16, 120, 19]]);
    const [u, v] = r.pick([[b, c], [c, b]]);
    const pond = r.pick([true, false]);
    const unit = pond ? 'm' : 'cm';
    const k = pond ? 10 : 1;
    const ask = pond ? `池の両岸の B と C の間は、直接には測れません。A からの長さと角を測ると、図のようになりました。$BC$ は何 m？` : `図の △ABC で、$BC$ の長さは何 cm？`;
    return num(ask, a * k, `2 辺を $b$, $c$ とすると、$BC^2 = b^2 + c^2 − 2bc cos A$ です。$cos ${deg}° = ${deg === 60 ? '' : '−'}${fr(1, 2)}$ なので、$BC^2 = ${(b * b + c * c) * k * k} ${deg === 60 ? '−' : '+'} ${b * c * k * k} = ${a * a * k * k}$。だから $BC = ${a * k}$ ${unit} です。`, {
      unit, fig: tri(u, v, deg, [`${u * k} ${unit}`, `${v * k} ${unit}`, '？'], `AC が ${u * k} ${unit}、AB が ${v * k} ${unit}、角 A が ${deg}° の三角形 ABC。求めるのは BC`),
    });
  },
  // 3 辺から、角の cos を出す
  (r) => {
    const [a, b, c] = r.pick(THREE);
    const top = b * b + c * c - a * a;
    const [p, q] = reduce(top, 2 * b * c);
    return frac(`△ABC の辺は、$BC = ${a}$, $CA = ${b}$, $AB = ${c}$ です。$cos A$ の値は？`, [p, q], `余弦定理を $cos A$ について解くと、$${fr('CA^2 + AB^2 − BC^2', '2 × CA × AB')}$ です。$${fr(`${b * b} + ${c * c} − ${a * a}`, `2 × ${b} × ${c}`)} = ${top < 0 ? '−' : ''}${fr(Math.abs(p), q)}$ です。${top < 0 ? '負なので、A は鈍角です。' : ''}`, { neg: true });
  },
  // 辺の 2 乗をくらべて、角の種類を見分ける
  (r) => {
    const kind = r.int(0, 3);
    const [x, y, z] = r.pick([
      [[4, 5, 6], [5, 6, 7], [6, 7, 8], [7, 8, 10], [5, 7, 8], [6, 6, 7], [7, 9, 11]],
      [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]],
      [[2, 3, 4], [3, 5, 6], [4, 5, 7], [5, 6, 8], [4, 6, 8], [3, 5, 7], [5, 7, 10]],
      [[2, 3, 6], [3, 4, 8], [4, 5, 10], [3, 6, 10], [2, 6, 9], [5, 6, 12]],
    ][kind]);
    const [sum, top] = [x * x + y * y, z * z];
    const names = ['鋭角三角形', '直角三角形', '鈍角三角形', '三角形にならない'];
    const compare = `いちばん長い辺の 2 乗は $${z}^2 = ${top}$、残りの 2 乗の和は $${x}^2 + ${y}^2 = ${sum}$ です。`;
    return pick(`${x} cm、${y} cm、${z} cm の 3 本の棒を、端どうしでつなぎます。どんな三角形になる？`, names, kind === 3 ? `短い 2 本を合わせても $${x} + ${y} = ${x + y}$ で、${z} に届きません。だから、三角形になりません。` : `${compare}${kind === 1 ? '等しいので、三平方の定理が成り立つ直角三角形です。' : `${z} cm の向かいの角の cos は${kind ? '負' : '正'}になるので、${names[kind]}です。`}`, { keep: kind });
  },
] satisfies Drill;
