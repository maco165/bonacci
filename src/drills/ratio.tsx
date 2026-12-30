import type { P2 } from '../lib/charts';
import { frac, gcd, n, num, pick, rat, reduce, type Drill, type Rand } from '../lib/drill';
import { fr } from '../lib/math';
import { Geo, poly, seg } from '../lib/shapes';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** これ以上簡単にできない比。前も後ろも lo から hi まで */
const simple = (r: Rand, lo: number, hi: number): P2 => {
  for (let i = 0; i < 200; i++) { const [a, b] = [r.int(lo, hi), r.int(lo, hi)]; if (a !== b && gcd(a, b) === 1) return [a, b]; }
  return [2, 3];
};
const shown = (a: number, b: number) => (gcd(a, b) > 1 ? `${fr(a, b)} = ${rat(a, b)}` : rat(a, b));

/** 全体を a + b 個のますに分けた帯 */
const Tape = ({ a, b, names, total }: { a: number; b: number; names: [string, string]; total: string }) => {
  const w = 300 / (a + b);
  return (
    <Svg h={100} label={`${total.replace(/(mL|cm)$/, '$1 ')}を、同じ大きさの ${a + b} ますに分けた帯。${names[0]}が ${a} ます、${names[1]}が ${b} ます`}>
      <path d="M20 32v-7h300v7" fill="none" stroke={C.ink} stroke-width="1.500" />
      <Tx x={170} y={18} s={total} />
      {range(0, a + b - 1).map((i) => <rect key={i} x={r1(20 + i * w)} y="38" width={r1(w)} height="34" fill={i < a ? C.red : C.blue} fill-opacity=".25" stroke={i < a ? C.red : C.blue} stroke-width="1.800" />)}
      <Tx x={r1(20 + (a * w) / 2)} y={92} s={names[0]} c="red" /><Tx x={r1(20 + a * w + (b * w) / 2)} y={92} s={names[1]} c="blue" />
    </Svg>
  );
};

export default [
  // 等しい比を作る
  (r) => {
    const [[a, b], k] = [simple(r, 2, 9), r.int(2, 9)];
    const kind = r.int(0, 2);
    const eq = [`${a} : ${b} = ${a * k} : x`, `${a} : ${b} = x : ${b * k}`, `${a * k} : ${b * k} = x : ${b}`][kind];
    const why = [
      `${a} を ${k} 倍して ${a * k} なので、${b} も ${k} 倍します。$x = ${b} × ${k} = ${b * k}$`,
      `${b} を ${k} 倍して ${b * k} なので、${a} も ${k} 倍します。$x = ${a} × ${k} = ${a * k}$`,
      `${b * k} を ${k} で割って ${b} なので、${a * k} も ${k} で割ります。$x = ${a * k} ÷ ${k} = ${a}$`,
    ][kind];
    return num(`2 つの比は等しい比です。$${eq}$ の $x$ に当てはまる数は？`, [b * k, a * k, a][kind], why);
  },
  // 比の値
  (r) => {
    let [a, b] = [2, 3];
    do [a, b] = [r.int(2, 12), r.int(2, 12)]; while (a % b === 0);
    const [k, ask, what] = r.pick<[number, string, string]>([[1, `$${a} : ${b}$ の比の値は？`, '前の数が、後ろの数の何倍かを表す数'], [10, `酢 ${a * 10} mL と油 ${b * 10} mL を混ぜます。酢と油の量の比の値は？`, '酢の量が、油の量の何倍かを表す数']]);
    return frac(ask, reduce(a, b), `比の値は、${what}です。前の数を後ろの数で割って、$${a * k} ÷ ${b * k} = ${shown(a * k, b * k)}$`);
  },
  // 比で表し、簡単にする。整数・小数・分数
  (r) => {
    const [p, q] = simple(r, 2, 7);
    const kind = r.pick(['整数', '整数', '小数', '分数']);
    const g = r.pick([4, 5, 6, 8, 10, 12, 15]);
    const t = r.pick([2, 3, 4]);
    const d = r.pick([6, 8, 10, 12, 15]);
    const parted = kind === '分数' && p < d && q < d;
    const [names, why] = kind === '小数'
      ? [[`${n((p * t) / 10)} m`, `${n((q * t) / 10)} m`], `両方を 10 倍して、$${p * t} : ${q * t}$。両方を ${t} で割って、$${n((p * t) / 10)} : ${n((q * t) / 10)} = ${p} : ${q}$`]
      : parted
        ? [[`$${rat(p, d)}$ m`, `$${rat(q, d)}$ m`], `分母を ${d} にそろえると、分子の比になります。$${rat(p, d)} : ${rat(q, d)} = ${fr(p, d)} : ${fr(q, d)} = ${p} : ${q}$`]
        : [[`${p * g} cm`, `${q * g} cm`], `両方を、最大公約数の ${g} で割ります。$${p * g} : ${q * g} = ${p} : ${q}$`];
    const on = parted ? ['たて', '横'] : names; // 図の中の分数は 2/5 の形になるので、分数は問いの文に書く
    return num(`${parted ? `たて ${names[0]}、横 ${names[1]} の長方形です。` : '長方形の、'}たてと横の長さの比を、できるだけ小さい整数の比で表すと？`, [p, q], why, {
      parts: [['', '$ : $'], ['']],
      fig: <Geo box={[-q * 0.2, 0, q * 1.2, p]} max={190} label={`たて ${names[0]}、横 ${names[1]} の長方形`} items={[poly([[0, 0], [q, 0], [q, p], [0, p]], { c: 'blue', fill: 'blue' }), seg([0, p], [0, 0], { c: 'red', w: 3, name: on[0] }), seg([0, 0], [q, 0], { c: 'blue', w: 3, name: on[1] })]} />,
    });
  },
  // 同じ味になる組。同じ数を足すと、比が変わる
  (r) => {
    const [p, q] = simple(r, 2, 5);
    const [u, v] = r.some(2, 2, 6).map((k) => k * 10);
    const add = r.pick([10, 20, 30].filter((d) => p * u + d !== p * v && p * u + d !== q * v));
    const [what, a, b, same] = r.pick([['混ぜて、ドレッシングを作りました', '酢', '油', '味'], ['混ぜて、ミルクコーヒーを作りました', 'コーヒー', '牛乳', '味'], ['混ぜて、緑のペンキを作りました', '青', '黄', '色']]);
    const say = (s: number, t: number) => `${a} ${s} mL と${/^[ァ-ヶ]/.test(b) ? ' ' : ''}${b} ${t} mL`;
    return pick(`${say(p * u, q * u)} を${what}。同じ${same}になる組は？`, [say(p * v, q * v), say(p * u + add, q * u + add), say(q * v, p * v)], `比が等しい組をさがします。$${p * u} : ${q * u}$ も $${p * v} : ${q * v}$ も、簡単にすると $${p} : ${q}$ です。両方に同じ量を足した組は、比が変わります。`);
  },
  // 全体を、比で分ける
  (r) => {
    const [a, b] = (() => { for (;;) { const v = simple(r, 2, 6); if (v[0] + v[1] <= 9) return v; } })();
    const [ask, unit, names, us] = r.pick<[(t: number) => string, string, [string, string], number[]]>([
      [(t) => `${t} mL のドレッシングを、酢と油の量の比が $${a} : ${b}$ になるように作ります。`, ' mL', ['酢', '油'], [20, 30, 40, 50]],
      [(t) => `${t} mL のミルクコーヒーを、コーヒーと牛乳の量の比が $${a} : ${b}$ になるように作ります。`, ' mL', ['コーヒー', '牛乳'], [20, 30, 40, 50, 60]],
      [(t) => `${t} 枚の色紙を、姉と妹の枚数の比が $${a} : ${b}$ になるように分けます。`, '枚', ['姉', '妹'], [4, 5, 6, 8, 10, 12]],
      [(t) => `${t} cm のリボンを、赤い箱と青い箱に $${a} : ${b}$ の長さの比で使います。`, ' cm', ['赤い箱', '青い箱'], [10, 12, 15, 20, 30]],
    ]);
    const u = r.pick(us);
    const total = (a + b) * u;
    const k = r.pick([0, 1]);
    const mine = [a, b][k];
    return num(`${ask(total)}${names[k]}の分は何${unit}？`, mine * u, `全体は、$${a} + ${b} = ${a + b}$ ます分です。1 ます分は $${total} ÷ ${a + b} = ${u}$ なので、${mine} ます分は $${u} × ${mine} = ${u * mine}$`, { unit: unit.trim(), fig: <Tape {...{ a, b, names }} total={`全体 ${total} ${unit.trim()}`} /> });
  },
] satisfies Drill;
