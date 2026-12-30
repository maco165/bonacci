import { Plane } from '../lib/charts';
import { co, frac, n, num, pick, reduce, surd, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { ang, Geo, poly, right, seg } from '../lib/shapes';

type Three = [number, number, number];
/** 負の分数は − を前に出す */
const part = (a: number, b: number) => `${a < 0 ? '−' : ''}${fr(Math.abs(a), b)}`;
/** 直角三角形。横 w、高さ h、斜辺 c。左下の角に name を付ける */
const tri = (left: number, k: number, [w, h, c]: Three, name: string) => {
  const [o, a, b]: [number, number][] = [[left, 0], [left + w * k, 0], [left + w * k, h * k]];
  return [poly([o, a, b], { fill: 'blue', c: 'blue' }), ang(a, o, b, { name: `$${name}$` }), right(o, a, b), seg(o, a, { name: String(w) }), seg(a, b, { name: String(h) }), seg(o, b, { name: String(c), side: -1 })];
};

export default [
  // 知っている角に分ける
  (r) => {
    const [deg, how, plus] = r.pick<[number, [number, number], boolean]>([[75, [45, 30], true], [15, [45, 30], false], [105, [60, 45], true], [165, [120, 45], true]]);
    const isSin = r.pick([true, false]);
    const v = Math.sin((deg * Math.PI) / 180) * (isSin ? 1 : 0) + Math.cos((deg * Math.PI) / 180) * (isSin ? 0 : 1);
    const [big, small] = [fr('√6 + √2', 4), fr('√6 − √2', 4)];
    const [size, other] = Math.abs(v) > 0.5 ? [big, small] : [small, big];
    const sign = v < 0 ? ['−', ''] : ['', '−'];
    const [p, q] = how;
    const [op, back] = plus ? ['+', '−'] : ['−', '+'];
    const ans = `$${sign[0]}${size}$`;
    return pick(`加法定理で、$${isSin ? 'sin' : 'cos'} ${deg}°$ の値を求めると？`, [ans, `$${sign[1]}${size}$`, `$${sign[0]}${other}$`, `$${sign[1]}${other}$`], `$${deg}° = ${p}° ${op} ${q}°$ と分けます。$${isSin ? `sin ${p}° cos ${q}° ${op} cos ${p}° sin ${q}°` : `cos ${p}° cos ${q}° ${back} sin ${p}° sin ${q}°`}$ を計算して、${ans}`);
  },
  // 2 つの三角形から、足した角・引いた角の値
  (r) => {
    const A = r.pick<Three>([[4, 3, 5], [3, 4, 5]]);
    const B = r.pick<Three>([[12, 5, 13], [5, 12, 13], [15, 8, 17]]);
    const [isSin, plus] = [r.pick([true, false]), r.pick([true, false])];
    const [[aw, ah, ac], [bw, bh, bc]] = [A, B];
    const s = plus ? 1 : -1;
    const [first, second] = isSin ? [[ah, bw], [aw, bh]] : [[aw, bw], [ah, bh]];
    const sum = isSin ? first[0] * first[1] + s * second[0] * second[1] : first[0] * first[1] - s * second[0] * second[1];
    const ans = reduce(sum, ac * bc);
    const op = isSin === plus ? '+' : '−';
    const mul = ([u, v]: number[]) => `${fr(u, ac)} × ${fr(v, bc)}`;
    const [f, g] = isSin ? ['sin', 'cos'] : ['cos', 'sin'];
    return frac(`図の角 $α$, $β$ について、$${f}(α ${plus ? '+' : '−'} β)$ の値は？`, ans, `$${f} α cos β ${op} ${g} α sin β$ にあてはめます。$${mul(first)} ${op} ${mul(second)} = ${part(sum, ac * bc)}$`, {
      neg: true,
      fig: <Geo box={[0, 0, 15, 6]} max={180} label={`直角三角形が 2 つ。角 α の三角形は、横 ${aw}、高さ ${ah}、斜辺 ${ac}。角 β の三角形は、横 ${bw}、高さ ${bh}、斜辺 ${bc}。どちらの角も、横の辺と斜辺の間`} items={[...tri(0.6, 5 / 4, A, 'α'), ...tri(8.4, bh > bw ? 5.5 / 12 : 5.6 / bw, B, 'β')]} />,
    });
  },
  // 2 倍角
  (r) => {
    const [p, q] = r.pick([[1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6]]);
    const know = r.pick(['sin', 'cos']);
    const top = know === 'cos' ? 2 * p * p - q * q : q * q - 2 * p * p;
    const ans = reduce(top, q * q);
    return frac(`$${know} θ = ${fr(p, q)}$ のとき、$cos 2θ$ の値は？`, ans, `加法定理の 2 つの角を、どちらも $θ$ にした 2 倍角の公式を使います。${know === 'cos' ? `$cos 2θ = 2 cos^2 θ − 1 = 2 × ${fr(p * p, q * q)} − 1` : `$cos 2θ = 1 − 2 sin^2 θ = 1 − 2 × ${fr(p * p, q * q)}`} = ${part(ans[0], ans[1])}$`, { neg: true });
  },
  // 合成を、点の位置から
  (r) => {
    const [a, b, big, p, q] = r.pick<[number, number, string, number, number]>([[1, 1, '√2', 1, 4], [2, 2, '2√2', 1, 4], [3, 1, '2', 1, 6], [1, 3, '2', 1, 3], [1, -1, '√2', -1, 4], [2, -2, '2√2', -1, 4], [3, -1, '2', -1, 6], [1, -3, '2', -1, 3]]);
    // 3 と書いた所は √3
    const [x, y] = [a, b].map((v) => (Math.abs(v) === 3 ? Math.sign(v) * Math.sqrt(3) : v));
    const mark = (v: number, s: string) => `${v < 0 ? '−' : ''}${Math.abs(v) === 3 ? '√3' : Math.abs(v) === 1 ? (s ? '' : '1') : Math.abs(v)}${Math.abs(v) === 1 ? s.trim() : s}`;
    const form = (m: string, u: number, v: number) => `$${m} sin(x ${u < 0 ? '−' : '+'} ${fr('π', v)})$`;
    const swap = q === 4 ? 6 : q === 6 ? 3 : 6;
    const ans = form(big, p, q);
    return pick(`$${mark(a, ' sin x')} ${b < 0 ? '−' : '+'} ${mark(Math.abs(b), ' cos x')}$ を $r sin(x + α)$ の形にすると？ 図の赤い線を使います。`, [ans, form(big, -p, q), form(big, p, swap), form(q === 4 ? '2' : '4', p, q)], `$sin x$ の係数を横、$cos x$ の係数をたてにとります。線の長さが $r = ${big}$、横の軸からの角が $α = ${p < 0 ? '−' : ''}${fr('π', q)}$ なので、${ans}`, {
      fig: <Plane x={[-3.4, 3.4]} y={[-2.2, 2.2]} num={0} names={['', '']} segs={[{ a: [x, 0], b: [x, y], dash: true, c: 'soft' }, { a: [0, y], b: [x, y], dash: true, c: 'soft' }, { a: [0, 0], b: [x, y], c: 'red' }]} points={[{ at: [x, y], name: `$(${mark(a, '')}, ${mark(b, '')})$`, d: [9, y > 0 ? -6 : 8] }]} label={`原点と、点 $(${mark(a, '')}, ${mark(b, '')})$ を結んだ赤い線`} />,
    });
  },
  // 合成と、最大値
  (r) => {
    const [a, b, c] = r.pick<Three>([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17]]);
    const [s, k, top] = [r.pick([1, -1]), r.signed(4), r.pick([true, false])];
    const v = (top ? c : -c) + k;
    return num(`$y = ${co(a)} sin x ${s < 0 ? '−' : '+'} ${b} cos x${term(k)}$ の${top ? '最大値' : '最小値'}は？`, v, `合成すると、$r = √{${a}^2 + ${b}^2} = ${surd(a * a + b * b)}$ で、$${c} sin(x + α)${term(k)}$ の形です。$sin$ は −1 から 1 までなので、$${top ? '' : '−'}${c}${term(k)} = ${n(v)}$`, { neg: true });
  },
] satisfies Drill;
