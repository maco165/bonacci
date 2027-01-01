import { renderToString } from 'preact-render-to-string';
import { expect, test } from 'vitest';
import { UNITS } from '../src/content/units';
import { M, parse, plain, spoken, T, typed } from '../src/lib/math';
import { Svg, Tx } from '../src/lib/svg';

const html = (s: string) => renderToString(<T s={s} />);
const text = (s: string) => html(s).replace(/<span class="vh">.*?<\/span>/g, '').replace(/<[^>]+>/g, '');

test('式を、ふつうの文字にする', () => {
  expect(plain('${1|2}$ と ${2|4}$')).toBe('1/2 と 2/4');
  expect(plain('$(a + b)^2$')).toBe('(a + b)²');
  expect(plain('$2^{−1}$, $x^{10}$, $e^x$')).toBe('2⁻¹, x¹⁰, e^x');
  expect(plain('${sin x|x}$')).toBe('(sin x)/x');
  expect(plain('$√{−16} = 4i$')).toBe('√(−16) = 4i');
  expect(plain('$_{10}C_5$')).toBe('₁₀C₅');
  expect(plain('$log_2 8$, $a_{n + 1}$, $S_A$')).toBe('log₂ 8, aₙ₊₁, S_A');
  expect(plain('$∫_0^2 3x^2 dx$')).toBe('∫₀² 3x² dx');
  expect(plain('$2^{x + 1}$, $lim_{x→0} {sin x|x}$')).toBe('2^(x+1), lim_(x→0) (sin x)/x');
  expect(plain('$~a + ~{AB}$')).toBe('a + AB');
  // AI に渡す文では、矢印と上の線を落とさない
  expect(typed('$|~a| = {~a · ~b|2}$, $¯z$, $¯{A ∪ B}$, $x^2$')).toBe('|a\u20d7| = (a\u20d7 · b\u20d7)/2, z\u0304, \\overline{A ∪ B}, x²');
  expect(plain('**強く** [^zero]')).toBe('強く ');
  // 帯分数は、11/4 に読めないように分ける
  expect(plain('$1{1|4} + 2{3|4}$')).toBe('1と1/4 + 2と3/4');
  // 行列。a + b のような成分は { } で囲む。横に並ぶときは、となりの成分とまざらないように ( ) が付く
  expect(plain('$det [3 1; 1 2] = 5$, $[{a + b}; c]$, $A^{−1}$')).toBe('det (3 1; 1 2) = 5, (a + b; c), A⁻¹');
  expect(typed('$det [{2 − λ} 1; 1 {2 − λ}] = 0$, $[1 −2;]$')).toBe('det ((2 − λ) 1; 1 (2 − λ)) = 0, (1 −2)');
  expect(plain('${∂f|∂x}$, $∇f$, $∬_D f dx dy$')).toBe('∂f/∂x, ∇f, ∬_D f dx dy');
  // ギリシャ文字は、1 文字ずつの文字として斜体にする
  expect(plain('$χ^2 = 8.2$, $λe^{−λ}$')).toBe('χ² = 8.2, λe^(−λ)');
  expect(html('$2χ$')).toContain(html('$2x$').replace('x', 'χ'));
});

test('図の中の字も、ちがう式に読めない形で書く', () => {
  const drawn = (s: string) => renderToString(<Svg h={20} label=""><Tx x={0} y={10} s={s} at="start" size={10} /></Svg>);
  const words = (s: string) => drawn(s).replace(/<[^>]+>/g, '');
  expect(['$y = {sin x|x}$', '${x + 1|2}$', '$√{x + 1}$', '$√{12}$', '$√x$', '$1{1|4}$', '$|x − 1|$'].map(words)).toEqual(['y = (sin x)/x', '(x + 1)/2', '√(x + 1)', '√12', '√x', '1と1/4', '|x − 1|']);
  // 矢印は、2 つ目も字の真上に来る。b の幅 5、「 − 」の幅 11.2
  const over = (s: string) => [...drawn(s).matchAll(/d="M([\d.]+) [\d.]+H([\d.]+)(l)?/g)].map(([, a, b, head]) => [+(+a).toFixed(1), +(+b).toFixed(1), !!head]);
  expect(over('$~b − ~a$')).toEqual([[0, 6, true], [16.2, 22.2, true]]);
  expect(over('$¯x$')).toEqual([[0, 6, false]]);
});

test('読み上げの文は、形が無くても伝わる', () => {
  expect(spoken('${3|4}$')).toBe('4 分の 3');
  expect(spoken('$1{1|4}$')).toBe('1 と 4 分の 1');
  expect(spoken('$x^2 + 1$')).toBe('x の 2 乗 + 1');
  expect(spoken('$√2$')).toBe('ルート 2');
  expect(spoken('$~a$')).toBe('ベクトル a');
  expect(spoken('$∫_0^2 3x^2 dx$')).toBe('∫ 0 から 2 まで 3x の 2 乗 dx');
  expect(spoken('$[x^3]_0^2$')).toBe('[x の 3 乗 ] 0 から 2 まで');
  expect(spoken('$∑_{k=1}^n k$')).toBe('∑ k=1 から n まで k');
  expect(spoken('$log_2 8$')).toBe('底 2 の log 8');
  expect(spoken('$lim_{x→0} x$')).toBe('lim x→0 のとき x');
  expect(spoken('$A = [2 1; 0 1]$')).toBe('A = 行列 2、1、次の行 0、1');
  expect(spoken('$[{2 − λ} 1; 1 {2 − λ}]$')).toBe('行列 2 − λ、1、次の行 1、2 − λ');
  expect(spoken('$det A$ と ${∂f|∂x}$')).toBe('det A と ∂x 分の ∂f');
  expect(spoken('$100 ≡ 2 (mod 7)$')).toBe('100 合同 2 (モッド 7)');
  expect(plain('$100 ≡ 2 (mod 7)$')).toBe('100 ≡ 2 (mod 7)');
  expect(html('$100 ≡ 2 (mod 7)$')).toMatch(/<span class="vh">100 合同 2 \(モッド 7\)<\/span>.*<span class="fn">mod<\/span>\u00a0<span>7<\/span>/);
  // 形のない式には、読み上げの文を足さない
  expect(html('$8 + 5 = 13$')).not.toContain('vh');
  expect(html('${3|4}$')).toContain('<span class="vh">4 分の 3</span><span aria-hidden="true">');
});

test('変数は斜体、数と関数の名前は立てる', () => {
  expect(renderToString(<M s="3x + sin θ" />)).toBe('<span class="m short"><span>3</span><i>x</i> <span>+</span> <span class="fn">sin</span>\u00a0<i>θ</i></span>');
  expect(renderToString(<M s="△ABC" />)).not.toContain('<i>');
  expect(renderToString(<M s="ε" />)).toContain('<i>ε</i>');
  expect(renderToString(<M s="det A" />)).toContain('<span class="fn">det</span>');
});

test('数と単位、lim とその相手の間では、行を折らない', () => {
  expect(html('調べました。16 時は 8 kg で、x が 3 から 6 まで')).toBe('調べました。16\u00a0時は 8\u00a0kg で、x が 3\u00a0から 6\u00a0まで');
  expect(html('1 + 2 は 3、A 4 枚')).toBe('1 + 2\u00a0は 3、A 4\u00a0枚');
  expect(html('何 % 増えれば、長さは何 cm？')).toBe('何\u00a0% 増えれば、長さは何\u00a0cm？');
  expect(html('$lim_{n→∞} {n|n + 1} + 1$')).toMatch(/<\/sub>\u00a0<span class="fr">/);
});

test('「、」のすぐ後ろが「−」や「|」でも、行を折れる', () => {
  // 文字の決まりでは、「、」と − の間で折れない。折れないと、続けて書いた式が、せまい画面からはみ出す
  expect(html('$4 − 4 = 0$、$−1 − 4 = −5$')).toMatch(/、<wbr\/?><span class="m short">/);
  expect(html('$x$、$|x| < 1$ と、−5 と「y」**−3**').match(/<wbr/g)).toHaveLength(3);
  expect(html('直角なら、$¦~c¦^2$ は')).toMatch(/、<wbr\/?><span class="m/);
  expect(html('$x$、$y$ と、3 と $−5$')).not.toContain('<wbr');
});

test('問いと選択肢では、言葉の途中で折れない', () => {
  const asked = (s: string) => renderToString(<T s={s} whole />);
  expect(asked('正方形を **半分** に。$x$ は「はい」か？')).toBe(`<span class="pr">正方形</span>を <b><span class="pr">半分</span></b> に。${html('$x$')} は「<span class="pr">はい</span>」か？`);
  expect(html('正方形を半分に')).toBe('正方形を半分に');
});

test('長い式は、記号の前後の空白でだけ折れる', () => {
  // 空白の無い続きは、1 つにまとめる。まとめないと、800 と、背の高いかっこの間で折れる
  expect(html('$800(w − {1|2})^2 + 200 = 1000$')).toMatch(/<span aria-hidden="true"><span><span>800<\/span><span class="pa pr">.+<\/span><sup><span>2<\/span><\/sup><\/span> <span>\+<\/span> <span>200<\/span> /);
  // 長いかっこは、中で折ってよい。かっこの記号だけを、行の終わりや頭に残さない
  expect(html('$(12 × 3 + 25 × 4 + 38 × 3) ÷ 10$')).toMatch(/<span class="pa long"><span><span>\(<\/span><span>12<\/span><\/span> .+ <span><span>3<\/span><span>\)<\/span><\/span><\/span> /);
  expect(html('$(x + 10)(x + 20) + (x + 30)(x + 40)$')).not.toContain('long');
  // 数の並びは、, のあとでだけ折れる
  const lines = (s: string) => html(s).replace(/<[^>]+>/g, '').split(' ').map((x) => x.replaceAll('\u00a0', ' '));
  expect(lines('$(2 − b, 2 − a − b, 8 − 2a − b)$')).toEqual(['(2 − b,', '2 − a − b,', '8 − 2a − b)']);
});

test('かっこの対応と、分数の入ったかっこ', () => {
  expect(html('$({1|2})^{10}$')).toContain('class="big"');
  expect(html('$(x + 2)(x + 3)$')).not.toContain('class="big"');
  expect(() => parse('{1|2')).toThrow('閉じていない');
  expect(() => parse('(a + b')).toThrow('閉じていない');
  expect(() => parse('{1|2|3}')).toThrow('| が多い');
  expect(() => parse('x^')).toThrow('相手が無い');
});

test('行列は、; で行を分ける', () => {
  const sizes = (s: string) => parse(s).map((m) => m.t === 'matrix' && m.rows.map((r) => r.length));
  expect(['[1 −2; 3 a]', '[1; 2; 3]', '[1 2 3;]'].map(sizes)).toEqual([[[2, 2]], [[1, 1, 1]], [[3]]]);
  expect(parse('[0, 1]')[0]).toMatchObject({ t: 'text' });
});

test('文の中のリンクと、強める印', () => {
  expect(html('[[area-triangle|面積]]')).toBe('<a href="./practice/area-triangle/">面積</a>');
  expect(html('[[r:stack|積む話]]')).toBe('<a href="./readings/stack/">積む話</a>');
  expect(html('**$3 × 4$ が大事**')).toMatch(/^<b><span class="m short">.*<\/span> が大事<\/b>$/);
  // 長い式は、途中で折ってよい
  expect(html('$1 + 2 + 3 + 4 + 5 + 6$')).toMatch(/^<span class="m">/);
});

test('単元の文は、全部描ける', () => {
  for (const u of UNITS) {
    for (const s of [u.name, u.ask, ...u.ex.flat().filter((x): x is string => !!x)]) {
      expect(text(s), `${u.id}: ${s}`).not.toMatch(/[${}^~¯¦]|\*\*|undefined/);
      expect(plain(s)).not.toMatch(/[$~]|\*\*/);
    }
  }
});
