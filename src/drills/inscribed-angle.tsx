import type { P2 } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { ang, circ, Geo, polar, pt, seg, type Item } from '../lib/shapes';

const O: P2 = [0, 0];
const R = 3;
const at = (deg: number) => polar(O, R, deg);
/** 円周の上の点。字は、円の外側に付ける */
const dot = (deg: number, name: string): Item => { const [x, y] = polar(O, 15, deg); return pt(at(deg), name, { d: [x, y] }); };
const box: [number, number, number, number] = [-R - 0.4, -R - 0.4, R + 0.4, R + 0.4];
const X = { name: '$x$', c: 'blue' as const, n: 2 };

export default [
  // 中心角と円周角
  (r) => {
    const half = r.int(7, 16) * 5; // 円周角。30° だと、P の角の字が O の字に重なる
    const [a, b, p] = [270 - half, 270 + half, 90 + r.pick([-30, -20, 0, 20, 30])];
    const up = r.pick([true, false]); // 円周角を求めるか
    return num('図の $∠x$ は何度？ 点 $O$ は円の中心です。', up ? half : half * 2, up ? `円周角は、同じ弧に対する中心角の半分です。$${half * 2} ÷ 2 = ${half}$` : `中心角は、同じ弧に対する円周角の 2 倍です。$${half} × 2 = ${half * 2}$`, {
      unit: '度',
      fig: <Geo box={box} max={210} label={`中心が O の円。同じ弧 AB に対する${up ? `中心角が ${half * 2}° で、円周角が ∠x` : `円周角が ${half}° で、中心角が ∠x`}`} items={[
        circ(O, R), seg(at(p), at(a), { c: 'blue' }), seg(at(p), at(b), { c: 'blue' }), seg(O, at(a), { c: 'red' }), seg(O, at(b), { c: 'red' }),
        ang(at(a), at(p), at(b), up ? X : { name: `${half}°` }), ang(at(a), O, at(b), up ? { name: `${half * 2}°` } : X), pt(O, '$O$', { d: [0, 13] }), dot(a, 'A'), dot(b, 'B'), dot(p, 'P'),
      ]} />,
    });
  },
  // 同じ弧に対する円周角を、三角形の外角につなぐ
  (r) => {
    const [s, t] = [r.int(5, 9) * 5, r.int(5, 9) * 5]; // ∠ADB と ∠DBC
    const low = (180 - s - t) / 2; // 弧 BC の半分の、中心角
    const [b, c] = [270 - low, 270 + low];
    const [A, B, C, D] = [b - 2 * s, b, c, c + 2 * t].map(at);
    // 対角線の交点
    const k = ((B[0] - A[0]) * (D[1] - B[1]) - (B[1] - A[1]) * (D[0] - B[0])) / ((C[0] - A[0]) * (D[1] - B[1]) - (C[1] - A[1]) * (D[0] - B[0]));
    const E: P2 = [A[0] + (C[0] - A[0]) * k, A[1] + (C[1] - A[1]) * k];
    return num('4 点 $A$、$B$、$C$、$D$ は円周の上にあります。図の $∠x$ は何度？', s + t, `弧 AB に対する円周角なので、$∠ACB$ も ${s}° です。三角形の外角は、となりに無い 2 つの内角の和なので、$${s} + ${t} = ${s + t}$`, {
      unit: '度',
      fig: <Geo box={box} max={220} label={`円周の上に、A、B、C、D が順に並ぶ。∠ADB は ${s}°、∠DBC は ${t}°。AC と BD の交点を E とすると、∠AEB が ∠x`} items={[
        circ(O, R), seg(A, D, { c: 'blue' }), seg(B, C, { c: 'blue' }), seg(A, C, { c: 'blue' }), seg(B, D, { c: 'blue' }),
        ang(A, D, B, { name: `${s}°` }), ang(D, B, C, { name: `${t}°` }), ang(A, E, B, X), dot(b - 2 * s, 'A'), dot(b, 'B'), dot(c, 'C'), dot(c + 2 * t, 'D'),
      ]} />,
    });
  },
  // 直径と円周角
  (r) => {
    const a = r.int(4, 14) * 5;
    const [A, B, P] = [180, 0, 2 * a].map(at);
    return num('AB は円の直径です。図の $∠x$ は何度？', 90 - a, `半円の弧に対する中心角は 180° なので、円周角 $∠APB$ は 90° です。$180 − 90 − ${a} = ${90 - a}$`, {
      unit: '度',
      fig: <Geo box={box} max={200} label={`AB を直径とする円。円周の上に点 P がある。∠PAB は ${a}°、∠PBA が ∠x`} items={[circ(O, R), seg(A, B, { c: 'blue' }), seg(A, P, { c: 'blue' }), seg(B, P, { c: 'blue' }), ang(P, A, B, { name: `${a}°` }), ang(P, B, A, X), pt(O, '$O$', { d: [0, -14] }), dot(180, 'A'), dot(0, 'B'), dot(2 * a, 'P')]} />,
    });
  },
  // 弧の長さと円周角
  (r) => {
    const parts = r.pick([9, 10, 12]);
    const k = r.int(2, 5); // 弧 AB は、何個分か
    const one = 180 / parts;
    const deg = (i: number) => 270 + (360 / parts) * (i - k / 2);
    const p = k + Math.floor((parts - k) / 2);
    return num(`円周を ${parts} 等分しました。図の $∠x$ は何度？`, one * k, `弧 1 つ分の中心角は $360 ÷ ${parts} = ${one * 2}$ で、円周角はその半分の ${one}° です。弧 AB は ${k} つ分なので、$${one} × ${k} = ${one * k}$`, {
      unit: '度',
      fig: <Geo box={box} max={210} label={`円周を ${parts} 等分する点がある。弧 AB は ${k} つ分の長さで、弧 AB に対する円周角 ∠APB が ∠x`} items={[
        circ(O, R), seg(at(deg(p)), at(deg(0)), { c: 'blue' }), seg(at(deg(p)), at(deg(k)), { c: 'blue' }), ang(at(deg(0)), at(deg(p)), at(deg(k)), X),
        ...Array.from({ length: parts }, (_, i) => (i === 0 ? dot(deg(i), 'A') : i === k ? dot(deg(i), 'B') : i === p ? dot(deg(i), 'P') : pt(at(deg(i))))),
      ]} />,
    });
  },
  // 円の内側・外側と、角の大きさ
  (r) => {
    const half = r.int(8, 13) * 5;
    const place = r.int(0, 2); // 内側、円周の上、外側
    const seen = half + [r.int(6, 20), 0, -r.int(6, 20)][place];
    const [a, b] = [270 - half, 270 + half];
    return pick(`直線 AB について、点 P は点 Q と同じ側にあります。$∠APB$ は ${seen}° でした。P がある所は？`, ['円の内側', '円周の上', '円の外側'], `同じ側の円周の上なら、どこでも ${half}° です。${[`内側では、それより大きくなります。${seen}° は大きいので、内側です。`, `同じ側で ${half}° になる点は、円周の上だけです。`, `外側では、それより小さくなります。${seen}° は小さいので、外側です。`][place]}`, {
      keep: place,
      fig: <Geo box={box} max={200} label={`円周の上に、3 点 A、B、Q がある。円周角 ∠AQB は ${half}°`} items={[circ(O, R), seg(at(a), at(b), { c: 'blue' }), seg(at(100), at(a), { c: 'blue' }), seg(at(100), at(b), { c: 'blue' }), ang(at(a), at(100), at(b), { name: `${half}°` }), dot(a, 'A'), dot(b, 'B'), dot(100, 'Q')]} />,
    });
  },
] satisfies Drill;
