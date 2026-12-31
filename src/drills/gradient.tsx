import { Plane, type P2 } from '../lib/charts';
import { co, look, n, num, term, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';
import { twin } from '../plays/downhill';

const at = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
/** かけ算の相手。負の数は、かっこに入れる */
const by = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
/** 1 歩の式。v から、傾き m の rate 倍を引く */
const step = (v: number, rate: number, m: number) => `$${n(v)} − ${n(rate)} × ${by(m)} = ${n(tidy(v - rate * m))}$`;

/** 谷が 2 つのグラフ。左の谷底、あいだの山の頂上、右の谷底の x */
const HILLS = [[1, 2, 7], [1, 6, 7], [1, 2, 6], [1, 5, 6], [2, 3, 7], [2, 6, 7], [1, 2.5, 7], [1, 5.5, 7], [1, 3, 6], [1, 4, 6], [2, 4, 7], [2, 5, 7]];
/** f = ax^2 + by^2 の a と b、進む割合。1 歩で谷底をとびこえない組だけにする */
const BOWLS = [[1, 3, 0.1], [3, 1, 0.1], [1, 2, 0.1], [2, 1, 0.1], [1, 2, 0.2], [2, 1, 0.2], [1, 4, 0.1], [2, 3, 0.1]];
const [WIDE, TALL] = [4.7, 2.9];

export default [
  // 1 つの文字で進む。1 歩か、続けて 2 歩
  (r) => {
    if (r.pick([true, false])) {
      const a = r.int(1, 3);
      const rate = r.pick(a === 1 ? [0.1, 0.2] : [0.1, 0.05]);
      const b = 2 * r.signed(5);
      const x = r.pick(range(-6, 6).filter((v) => v && 2 * a * v + b));
      const m = 2 * a * x + b;
      return num(`$f = ${co(a)}x^2${term(b, 'x')}$ の値を小さくします。$x = ${n(x)}$ から、下がる向きへ、傾きの大きさの ${rate} 倍だけ進むと、$x$ は？`, tidy(x - rate * m), `微分すると $${2 * a}x${term(b)}$ で、$x = ${n(x)}$ では ${n(m)} です。傾きが${m > 0 ? '正なので、左' : '負なので、右'}へ進むと下がります。${step(x, rate, m)}`, { neg: true });
    }
    const [x, rate] = [r.signed(10, [1, -1]), r.pick([0.1, 0.2, 0.3])];
    const next = tidy(x - rate * 2 * x);
    const last = tidy(next - rate * 2 * next);
    return num(`$f = x^2$ の値を小さくします。$x = ${n(x)}$ から、下がる向きへ、その場の傾きの大きさの ${rate} 倍ずつ、2 歩進みます。それぞれの $x$ は？`, [next, last], `傾きは $2x$ なので、1 歩目は ${step(x, rate, 2 * x)} です。そこでの傾きは ${n(2 * next)} なので、2 歩目は ${step(next, rate, 2 * next)} です。坂がゆるくなった分、進む幅も小さくなります。`, { neg: true, parts: [['1 歩目'], ['2 歩目']] });
  },
  // 谷が 2 つのグラフで、着く谷を読む
  (r) => {
    const [p, m, q] = r.pick(HILLS);
    const [left, deep, inner] = [r.pick([true, false]), r.pick([true, false]), r.pick([true, true, false])]; // 着く谷は左か。もう片方の谷より低いか。P は 2 つの谷のあいだか
    const f = twin([p, left === deep ? 1 : 2.6], [m, 5], [q, left === deep ? 2.6 : 1]);
    const [goal, other] = left ? [p, q] : [q, p];
    const x = inner ? tidy(goal + (m - goal) * r.pick([0.4, 0.55, 0.7])) : left ? p - 0.8 : q + 0.8;
    const up = left === inner;
    const more = !deep ? `$x = ${other}$ の谷のほうが低くても、途中の山は越えません。` : Math.abs(x - other) < Math.abs(x - goal) ? `$x = ${other}$ の谷のほうが近くても、途中の山は越えません。` : '谷底では傾きが 0 なので、そこで止まります。';
    return num('$f$ のグラフの点 P から、下がる向きへ少しずつ進みます。1 歩の幅が十分に小さいとき、最後に着く所の $x$ は？', goal, `点 P では${up ? '右上がり' : '右下がり'}なので、${up ? '左' : '右'}へ進むと下がります。そのまま下り続けて、$x = ${goal}$ の谷底に着きます。${more}`, {
      fig: <Plane x={[0, 8]} y={[0, 6.4]} h={180} num={1} grid={1} yt={[]} names={['$x$', '$f$']} curves={[{ f, c: 'blue' }]} points={[{ at: [x, f(x)], name: 'P', d: [up ? -8 : 8, -8] }]}
        label={`谷が 2 つある、$f$ のグラフ。谷底は $x = ${p}$ と $x = ${q}$ で、${left === deep ? '左' : '右'}の谷のほうが低い。あいだの山の頂上は $x = ${m}$。点 P は $x = ${n(x)}$ の所にある`} />,
    });
  },
  // 等高線の図から点を読み、2 つの文字で 1 歩進む
  (r) => {
    const [a, b, rate] = r.pick(BOWLS);
    const f = (x: number, y: number) => a * x * x + b * y * y;
    const most = Math.floor(f(WIDE * 0.8, TALL * 0.8)); // これより低い等高線なら、字まで図の中に入る
    const p = r.pick(range(-4, 4).flatMap((x) => range(-2, 2).map((y): P2 => [x, y])).filter(([x, y]) => x && y && f(x, y) > 7 && f(x, y) * 1.35 < most)); // 高さが 7 より大きければ、軸の目もりの字とまぎれない
    const g: P2 = [2 * a * p[0], 2 * b * p[1]];
    const to: P2 = [tidy(p[0] - rate * g[0]), tidy(p[1] - rate * g[1])];
    const own = f(...p);
    const rings = [Math.round(own * 0.4), own, Math.min(Math.round(own * 1.9), most)];
    // 高さの字は、点 P・軸・図の端から、いちばん離れる向きに並べる
    const spot = (z: number, t: number): P2 => [Math.sqrt(z / a) * Math.cos(t), Math.sqrt(z / b) * Math.sin(t)];
    const room = (t: number) => Math.min(...rings.map((z) => { const [x, y] = spot(z, t); return Math.min(Math.abs(x), Math.abs(y), WIDE - Math.abs(x), TALL - Math.abs(y), Math.hypot(x - p[0], y - p[1])); }));
    const turn = range(0, 6.2, 0.05).reduce((best, t) => (room(t) > room(best) ? t : best));
    return num(`青い線は、高さ $f = ${co(a)}x^2 + ${co(b)}y^2$ の等高線です。点 P から、勾配と逆の向きへ、勾配の ${rate} 倍だけ進むと、着く点は？`, to, `勾配は $(${2 * a}x, ${2 * b}y)$ で、点 $P${at(p)}$ では $${at(g)}$ なので、その逆へ進みます。${rate} 倍を引くと、${step(p[0], rate, g[0])}、${step(p[1], rate, g[1])} です。高さは ${own} から ${n(tidy(f(...to)))} に下がります。`, {
      neg: true, parts: [['$x =$'], ['$y =$']],
      fig: <Plane x={[-WIDE, WIDE]} y={[-TALL, TALL]} num={1} levels={{ f, at: rings, name: (z) => spot(z, turn), c: 'blue' }} points={[{ at: p, name: 'P', d: [p[0] > 0 ? 8 : -8, p[1] > 0 ? -8 : 8] }]}
        label={`高さ $f = ${co(a)}x^2 + ${co(b)}y^2$ の等高線が 3 本あり、高さは内がわから順に ${rings.join(', ')}。点 $P${at(p)}$ は、高さ ${own} の線の上にある`} />,
    });
  },
  // 進む割合で、進み方がどう変わるか
  (r) => {
    const from = r.pick([2, 3, 4]);
    const four = [r.pick([0.1, 0.2]), 0.5, r.pick([0.8, 0.9]), 1.1];
    const rate = r.pick(four);
    const draw = (v: number) => {
      const xs = range(0, 4).map((k) => tidy(from * tidy(1 - 2 * v) ** k));
      return (
        <Plane small x={[0, 5.4]} y={[-9, 9]} h={170} grid={[1, 5]} xt={[[2, '2'], [4, '4']]} yt={[[-5, '−5'], [5, '5']]} names={['回数', '$x$']}
          segs={xs.slice(1).map((x, k) => ({ a: [k, xs[k]], b: [k + 1, x], c: 'blue' }))} points={xs.map((x, k) => ({ at: [k, x], c: 'blue' }))}
          label={`横の軸が進んだ回数、たての軸が $x$ のグラフ。0 回から順に、およそ ${xs.map((x) => n(Math.round(x * 100) / 100)).join(', ')}`} />
      );
    };
    const times = tidy(1 - 2 * rate);
    return look(`$f = x^2$ の値を小さくします。$x = ${n(from)}$ から、下がる向きへ、その場の傾きの大きさの ${rate} 倍ずつ進みます。進んだ回数と $x$ のグラフは？`, [rate, ...four.filter((v) => v !== rate)].map(draw), `傾きは $2x$ なので、1 歩で $x$ は $x − ${rate} × 2x${times ? ` = ${n(times)}x` : ' = 0'}$ になります。${times > 0 ? '同じがわから、少しずつ谷底の 0 に近づきます。' : times === 0 ? '1 歩でちょうど谷底の 0 に着き、そこで止まります。' : `1 歩ごとに谷底の 0 をとびこえ、${times > -1 ? '左右に揺れながら近づきます' : '谷底から離れていきます'}。`}`);
  },
  // 点に合わせる直線の傾きを、1 歩直す
  (r) => {
    const far = r.pick([2, 3]);
    const rate = r.pick(far === 2 ? [0.05, 0.02, 0.01] : [0.02, 0.01]);
    const a = r.int(1, 3);
    const [d, e] = r.pick([[1, 1], [1, 2], [2, 1], [-1, 2], [1, -1], [-1, -1], [1, -2], [2, -1], [1, 3], [2, 2]].filter(([u, v]) => a + u > 0 && far * a + v > 0 && far * a + v < 10 && u + far * v)); // いまの直線から見た、2 つの点の高さ。微分が 0 になる組は入れない
    const [p, q] = [a + d, far * a + e];
    const m = -2 * (d + far * e);
    const top = Math.max(p, q, far * a) + 1.5;
    return num(`図の 2 点に、直線 $y = ax$ を合わせます。たてのずれの 2 乗の和は $S = (a − ${p})^2 + (${far}a − ${q})^2$ です。$a = ${a}$ から、$S$ が減る向きへ、微分した値の大きさの ${rate} 倍だけ動かすと、$a$ は？`, tidy(a - rate * m), `$S$ を微分すると $2(a − ${p}) + ${2 * far}(${far}a − ${q}) = ${2 + 2 * far * far}a − ${2 * p + 2 * far * q}$ です。$a = ${a}$ では ${n(m)} なので、$a$ を${m < 0 ? '増やす' : '減らす'}と $S$ が減ります。${step(a, rate, m)}`, {
      fig: <Plane x={[0, far + 0.8]} y={[0, top]} h={180} num={1} grid={1} curves={[{ f: (x) => a * x, c: 'blue' }]} segs={[{ a: [1, a], b: [1, p], c: 'red', dash: true }, { a: [far, far * a], b: [far, q], c: 'red', dash: true }]} points={[{ at: [1, p] }, { at: [far, q] }]}
        label={`点 $(1, ${p})$ と点 $(${far}, ${q})$、いまの直線 $y = ${co(a)}x$。赤い点線は、点と直線の、たてのずれ`} />,
    });
  },
] satisfies Drill;
