import { co, expr, n, num, pick, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Geo, poly, seg, txt } from '../lib/shapes';
import { range, Svg, Tx } from '../lib/svg';

const choose = (m: number, k: number): number => (k === 0 ? 1 : (choose(m, k - 1) * (m - k + 1)) / k);
/** パスカルの三角形。0 段目から last 段目まで */
const Rows = ({ last }: { last: number }) => (
  <Svg h={last * 26 + 34} label={`(a + b) の 0 乗から ${last} 乗までの係数を、上から 1 段ずつ並べた図。${range(0, last).map((m) => range(0, m).map((k) => choose(m, k)).join(' ')).join('、')}`}>
    {range(0, last).flatMap((m) => range(0, m).map((k) => <Tx key={`${m}-${k}`} x={196 + (k - m / 2) * 44} y={22 + m * 26} s={choose(m, k)} size={16} />))}
    {range(1, last).map((m) => <Tx key={m} x={6} y={22 + m * 26} s={`$(a + b)${m > 1 ? `^${m}` : ''}$`} at="start" size={12.500} c="soft" />)}
  </Svg>
);

export default [
  // 三次の展開
  (r) => {
    const a = r.signed(4);
    const inner = `x ${a < 0 ? '−' : '+'} ${Math.abs(a)}`;
    const sq = (v: number) => (v < 0 ? `(${n(v)})` : `${v}`);
    return num(`$(${inner})^3$ を展開すると？`, [3 * a, 3 * a * a, a ** 3], `$(x + a)^3 = x^3 + 3ax^2 + 3a^2x + a^3$ で、$a = ${n(a)}$ です。$3 × ${sq(a)} = ${n(3 * a)}$、$3 × ${sq(a)}^2 = ${3 * a * a}$、$${sq(a)}^3 = ${n(a ** 3)}$ です。合わせると、$${expr([1, 3 * a, 3 * a * a, a ** 3])}$`, { neg: true, parts: [['$x^3 +$', '$x^2 +$'], ['', '$x +$'], ['']] });
  },
  // 二項定理の係数
  (r) => {
    const m = r.int(4, 6);
    const k = r.int(1, m - 1);
    const c = r.pick([1, 1, 2]);
    const up = (s: string, v: number) => (v === 1 ? s : `${s}^${v}`);
    const [left, right] = [choose(m - 1, k - 1), choose(m - 1, k)];
    const all = choose(m, k) * c ** k;
    const what = c === 1 ? `$(a + b)^${m}$ を展開したとき、$${up('a', m - k)}${up('b', k)}$` : `$(x + ${c})^${m}$ を展開したとき、$${up('x', m - k)}$`;
    return num(`図は、$(a + b)^${m - 1}$ までの係数です。${what} の係数は？`, all, `次の段の数は、すぐ上の、となりどうしの和です。${c === 1 ? `$b$ を ${k} 回選ぶ所は $${left} + ${right} = ${all}$ なので、係数は ${all}` : `2 を ${k} 回選ぶ所は $${left} + ${right} = ${choose(m, k)}$。2 の累乗も掛けて、$${choose(m, k)} × ${up(String(c), k)} = ${all}$`}`, { fig: <Rows last={m - 1} /> });
  },
  // 多項式のわり算
  (r) => {
    const [q, d, b, c] = [r.int(1, 3), r.signed(3), r.int(1, 6), r.int(1, 9)];
    const by = `x${term(d)}`;
    const mid = b + q * d;
    const [head, whole] = [`${q === 1 ? '' : q}x`, expr([q, mid, b * d + c])];
    return num(`$(${whole}) ÷ (${by})$ の商と余りは？`, [b, c], `$x^2$ の項を合わせるので、商は $${head}$ から始まります。$${head} × (${by})$ を引くと、残りは $${co(b)}x${term(b * d + c)}$ です。次に $${b} × (${by})$ を引くと ${c} が残るので、商は $${head} + ${b}$、余りは ${c}`, { parts: [[`商は $${head} +$`], ['余りは']] });
  },
  // 因数分解と、分数式
  (r) => {
    const kind = r.int(0, 3);
    if (kind === 0) {
      const a = r.signed(4);
      const [s, t] = [a < 0 ? '−' : '+', a < 0 ? '+' : '−'];
      const m = Math.abs(a);
      const side = m === 1 ? 'x' : `${m}x`;
      return pick(`$x^3 ${s} ${m ** 3}$ を因数分解すると？`, [`$(x ${s} ${m})(x^2 ${t} ${side} + ${m * m})$`, `$(x ${s} ${m})(x^2 ${s} ${side} + ${m * m})$`, `$(x ${s} ${m})^3$`, `$(x ${t} ${m})(x^2 ${s} ${side} + ${m * m})$`], `$x = ${n(-a)}$ で 0 になるので、$x ${s} ${m}$ が因数です。割ると、$x^3 ${s} ${m ** 3} = (x ${s} ${m})(x^2 ${t} ${side} + ${m * m})$`);
    }
    if (kind === 1) {
      const p = r.int(2, 5);
      const q = r.int(1, 6, [p]);
      return pick(`$${fr(`x^2 − ${p * p}`, expr([1, p + q, p * q]))}$ を約分すると？`, [`$${fr(`x − ${p}`, `x + ${q}`)}$`, `$${fr(`x + ${p}`, `x + ${q}`)}$`, `$${fr(`−${p * p}`, `${p + q}x + ${p * q}`)}$`, `$${fr(`x − ${q}`, `x + ${p}`)}$`], `分母と分子を因数分解して、同じ因数で割ります。$${fr(`(x + ${p})(x − ${p})`, `(x + ${p})(x + ${q})`)} = ${fr(`x − ${p}`, `x + ${q}`)}$`);
    }
    if (kind === 2) {
      const a = r.int(1, 5);
      const p = r.int(2, 5, [a]);
      const [one, two, split] = [fr(`x + ${a}`, `x − ${p}`), fr(`x^2 − ${p * p}`, expr([1, a, 0])), fr(`(x + ${p})(x − ${p})`, `x(x + ${a})`)];
      const ans = fr(`x + ${p}`, 'x');
      const times = r.pick([true, false]);
      return pick(times ? `$${one} × ${two}$ を計算すると？` : `$${two} ÷ ${fr(`x − ${p}`, `x + ${a}`)}$ を計算すると？`, [`$${ans}$`, `$${fr(`x − ${p}`, 'x')}$`, `$${fr(`x + ${p}`, `x + ${a}`)}$`, `$${fr(`x + ${a}`, 'x')}$`], `${times ? '因数分解してから、分母と分子の同じ因数で割ります。' : 'わり算は、割る式の分母と分子を入れかえて掛けます。'}$${times ? `${one} × ${split}` : `${split} × ${one}`} = ${ans}$`);
    }
    const [a, d] = [r.int(1, 4), r.int(1, 5)];
    const [top, ax] = [`${a + 1}x + ${d}`, a === 1 ? 'x' : `${a}x`];
    return pick(`$${fr(1, 'x')} + ${fr(a, `x + ${d}`)}$ を計算すると？`, [`$${fr(top, `x(x + ${d})`)}$`, `$${fr(a + 1, `2x + ${d}`)}$`, `$${fr(a + 1, `x(x + ${d})`)}$`, `$${fr(`${ax} + ${d}`, `x(x + ${d})`)}$`], `分母を $x(x + ${d})$ にそろえます。分子は $(x + ${d}) + ${ax}$ なので、$${fr(top, `x(x + ${d})`)}$`);
  },
  // 相加平均と相乗平均
  (r) => {
    const [k, edge] = [r.int(2, 9), r.pick([true, false])];
    const [w, h] = [1.35 * k, k / 1.35];
    const area = k * k;
    return num(edge ? `面積が ${area} cm² の長方形で、まわりの長さがいちばん短いのは何 cm？` : `面積が ${area} の長方形で、たて $x$ と横 $y$ の和 $x + y$ の最小値は？`, edge ? 4 * k : 2 * k, `$x$ も $y$ も正の数なので、相加平均と相乗平均の関係が使えます。$x + y ≥ 2√{xy} = 2√{${area}} = ${2 * k}$ で、$x = y = ${k}$ の正方形のとき、いちばん小さくなります。${edge ? `まわりの長さは $2 × ${2 * k} = ${4 * k}$ cm` : `最小値は ${2 * k}`}`, {
      ...(edge ? { unit: 'cm' } : {}),
      fig: <Geo box={[0, 0, w, h]} max={170} label={`たて x、横 y、面積 ${area} の長方形`} items={[poly([[0, 0], [w, 0], [w, h], [0, h]], { fill: 'blue', c: 'blue' }), seg([0, 0], [w, 0], { name: '$y$', c: 'blue' }), seg([0, h], [0, 0], { name: '$x$', c: 'blue' }), txt([w / 2, h / 2], `面積 ${area}`)]} />,
    });
  },
] satisfies Drill;
