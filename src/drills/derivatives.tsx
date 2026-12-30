import { Plane } from '../lib/charts';
import { co, expr, n, num, pick, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';

/** 文字式の前に付く係数。1 は書かない */
const times = (a: number, s: string) => (Math.abs(a) === 1 ? `${a < 0 ? '−' : ''}${s}` : `${n(a)} ${s}`);
const plus = (a: number, s: string) => ` ${a < 0 ? '−' : '+'} ${times(Math.abs(a), s)}`;

export default [
  // 合成関数。中の微分を掛ける
  (r) => {
    const [b, k] = [r.signed(5), r.int(3, 5)];
    const a = r.int(2, 6, [k]); // 誤答が重ならないように、指数とちがう数にする
    const line = expr([a, b]);
    const [f, right, wrong, why] = r.pick<[string, string, string[], string]>([
      [`(${line})^${k}`, `${k * a}(${line})^${k - 1}`, [`${k}(${line})^${k - 1}`, `${k * a}(${line})^${k}`, `${a}(${line})^${k - 1}`], `$${k}(${line})^${k - 1}$`],
      [`sin ${a}x`, `${a} cos ${a}x`, [`cos ${a}x`, `−${a} cos ${a}x`, `${a} cos x`], `$cos ${a}x$`],
      [`cos ${a}x`, `−${a} sin ${a}x`, [`${a} sin ${a}x`, `−sin ${a}x`, `−${a} sin x`], `$−sin ${a}x$`],
      [`e^{${line}}`, `${a}e^{${line}}`, [`e^{${line}}`, `(${line})e^{${line}}`, `${a}e^x`], `$e^{${line}}$ のまま`],
    ]);
    return pick(`$y = ${f}$ を微分すると？`, [right, ...wrong].map((s) => `$${s}$`), `外側を微分すると ${why}。それに、中の $${f.startsWith('sin') || f.startsWith('cos') ? `${a}x` : line}$ を微分した ${a} を掛けて、$${right}$ です。`);
  },
  // 積の微分
  (r) => {
    const k = r.int(1, 4);
    const [u, du] = [k === 1 ? 'x' : `x^${k}`, k === 1 ? '' : k === 2 ? '2x' : `${k}x^${k - 1}`];
    const [v, right, wrong, dv] = r.pick<[string, string, string[], string]>([
      ['sin x', `${du && `${du} `}sin x + ${u} cos x`, [`${du && `${du} `}cos x`, `${du && `${du} `}sin x − ${u} cos x`, `${u} sin x + ${du && `${du} `}cos x`], 'cos x'],
      ['cos x', `${du && `${du} `}cos x − ${u} sin x`, [`−${du && `${du} `}sin x`, `${du && `${du} `}cos x + ${u} sin x`, `${u} cos x − ${du && `${du} `}sin x`], '−sin x'],
      ['log x', `${du && `${du} `}log x + ${k === 1 ? '1' : k === 2 ? 'x' : `x^${k - 1}`}`, [k === 1 ? '{1|x}' : k === 2 ? '2' : k === 3 ? '3x' : `${k}x^${k - 2}`, `${du && `${du} `}log x`, `${du && `${du} `}log x − ${k === 1 ? '1' : k === 2 ? 'x' : `x^${k - 1}`}`], '{1|x}'],
    ]);
    return pick(`$y = ${u} ${v}$ を微分すると？${v === 'log x' ? ' 対数の底は $e$ です。' : ''}`, [right, ...wrong].map((s) => `$${s}$`), `片方ずつ微分して足します。$${u}$ の微分は $${du || '1'}$、$${v}$ の微分は $${dv}$ なので、$${right}$ です。`);
  },
  // 三角関数、指数関数、対数関数の微分係数
  (r) => {
    const [a, b, p] = [r.signed(6), r.signed(6), r.int(1, 4)];
    const kind = r.pick(['trig', 'exp', 'log']);
    if (kind === 'trig') {
      const [at, c, s] = r.pick<[string, number, number]>([['0', 1, 0], ['π', -1, 0], ['{π|2}', 0, 1]]);
      const ans = a * c - b * s;
      return num(`$f(x) = ${times(a, 'sin x')}${plus(b, 'cos x')}$ のとき、$f′(${at})$ の値は？`, ans, `$f′(x) = ${times(a, 'cos x')}${plus(-b, 'sin x')}$ です。$cos ${at} = ${n(c)}$, $sin ${at} = ${s}$ を入れて、${n(ans)} になります。`, { neg: true });
    }
    const k = r.int(2, 5);
    if (kind === 'exp') return num(`$f(x) = e^{${k}x}${term(b, 'x')}$ のとき、$f′(0)$ の値は？`, k + b, `$f′(x) = ${k}e^{${k}x}${term(b)}$ です。$e^0 = 1$ なので、$f′(0) = ${k}${term(b)} = ${n(k + b)}$`, { neg: true });
    return num(`$f(x) = ${n(a * p)} log x${term(b, 'x')}$ のとき、$f′(${p})$ の値は？ 対数の底は $e$ です。`, a + b, `$log x$ の微分は ${'${1|x}$'} なので、$f′(x) = ${a < 0 ? '−' : ''}${fr(Math.abs(a * p), 'x')}${term(b)}$ です。$f′(${p}) = ${n(a)}${term(b)} = ${n(a + b)}$`, { neg: true });
  },
  // e^x の傾きは、高さで決まる
  (r) => {
    const a = r.pick([1, 1, 2, 3, -1, -2]);
    const high = r.pick([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]);
    const at = Math.log(high) / a;
    const curve = `$y = e^{${co(a)}x}$`;
    return num(`図は、${curve} のグラフです。高さが ${n(high)} の点 P での、接線の傾きは？`, a * high, `微分すると $${co(a)}e^{${co(a)}x}$。${a === 1 ? 'もとの式と同じなので、傾きは、その点の高さと同じ' : `もとの式の ${n(a)} 倍なので、傾きは、その点の高さの ${n(a)} 倍で`} ${n(a * high)} です。`, { neg: true, fig: <Plane x={[-3, 3]} y={[0, 5]} h={210} num={1} curves={[{ f: (x) => Math.exp(a * x), c: 'blue' }]} points={[{ at: [at, high], name: 'P', d: [at < 0 ? -9 : 9, (a > 0) === (at < 0) ? -5 : 6] }]} label={`${curve} のグラフと、高さが ${n(high)} の点 P`} /> });
  },
  // 商の微分から、もとの式の数へ戻る
  (r) => {
    const [c, k, d] = [r.signed(5), r.signed(4), r.int(1, 2)];
    const p = d - c;
    const a = c - k * d * d;
    const low = `x${term(c)}`;
    return num(`関数 $f(x) = ${fr('x + a', low)}$ で、$f′(${n(p)}) = ${n(k)}$ です。$a$ の値は？`, a, `商の微分で、$f′(x) = ${fr(`(${low}) − (x + a)`, `(${low})^2`)} = ${fr(`${n(c)} − a`, `(${low})^2`)}$。$x = ${n(p)}$ を入れると分母は ${d * d} なので、$${n(c)} − a = ${n(k * d * d)}$ から $a = ${n(a)}$`, { neg: true });
  },
] satisfies Drill;
