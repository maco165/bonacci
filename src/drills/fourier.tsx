import { Plane } from '../lib/charts';
import { look, n, num, rat, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range } from '../lib/svg';

const PI = Math.PI;
const ROUND: [number, string][] = [[PI, '$π$'], [2 * PI, '$2π$']];
/** 大きさ a の波。3 sin 2x のように書く */
const wave = (a: number, k: number) => `${a === 1 ? '' : a === -1 ? '−' : `${n(a)} `}sin ${k === 1 ? '' : k}x`;
/** 波の和 */
const total = (all: [number, number][]) => all.map(([a, k], i) => (i ? ` ${a < 0 ? '−' : '+'} ${wave(Math.abs(a), k)}` : wave(a, k))).join('');
/** 文の途中に置く数。小数第 2 位までで書ききれない値には、「約」を付ける */
const about = (v: number) => `${Math.abs(v - +v.toFixed(2)) > 1e-9 ? '約 ' : ''}${n(+v.toFixed(2))}`;

/** sin x に足す波。[何回波打つか, 符号, 大きさの分母] */
type Add = [number, number, number];
/** 山の形。左へ寄る・右へ寄る・真ん中が高い・真ん中が低い、の 4 つに分ける */
const shape = ([k, s]: Add) => (k === 2 ? s * 2 : k === 3 ? -s : s);
const ADDS: Add[] = [[2, 1, 2], [2, 1, 3], [2, -1, 2], [2, -1, 3], [3, 1, 3], [3, 1, 2], [3, -1, 3], [3, -1, 2], [5, 1, 5], [5, 1, 3], [5, -1, 5], [5, -1, 3]];

export default [
  // 波の図から、大きさと、2π までの波の数を読む
  (r) => {
    const [a, k] = [r.int(1, 4), r.int(1, 6)];
    return num('図は、$y = a sin nx$ のグラフです。$a$ は正の数です。$a$ と $n$ は？', [a, k], `いちばん高い所が ${a} なので、$a = ${a}$ です。0 から $2π$ までに山が ${k} つあるので、$n = ${k}$ です。`, {
      parts: [['$a =$'], ['$n =$']],
      fig: <Plane x={[0, 2 * PI]} y={[-4.6, 4.6]} h={180} grid={[PI / 2, 1]} xt={ROUND} yt={[-4, -3, -2, 1, 2, 3, 4].map((v) => [v, n(v)])} curves={[{ f: (x) => a * Math.sin(k * x), c: 'blue' }]} label={`0 から上がり始める波。いちばん高い所は ${a}、いちばん低い所は −${a}。0 から $2π$ までに、山が ${k} つ、谷が ${k} つある`} />,
    });
  },
  // 2 つの波の和の、グラフを選ぶ
  (r) => {
    const right = r.pick(ADDS);
    const [k, s, d] = right;
    const name = (x: string) => `sin x ${s > 0 ? '+' : '−'} ${fr(1, d)} sin ${k}${x}`;
    const others = r.shuffle(ADDS).filter((w, i, all) => shape(w) !== shape(right) && all.findIndex((v) => shape(v) === shape(w)) === i); // 形ごとに 1 つずつ
    const draw = ([a, b, c]: Add) => {
      const f = (x: number) => Math.sin(x) + (b * Math.sin(a * x)) / c;
      return <Plane small x={[0, 2 * PI]} y={[-1.65, 1.65]} h={120} grid={0} xt={ROUND} yt={[[1, '1']]} curves={[{ f, c: 'blue' }]} label={`0 から $2π$ までの波。高さは、$x = {π|4}$ で ${about(f(PI / 4))}、$x = {π|2}$ で ${about(f(PI / 2))}、$x = {3π|4}$ で ${about(f((3 * PI) / 4))}`} />;
    };
    const mid = shape(right);
    const why = k === 2
      ? `$sin 2x$ は、$x = ${fr('π', 4)}$ で 1、$x = ${fr('3π', 4)}$ で −1 です。${s > 0 ? '足す' : '引く'}と、山の${s > 0 ? '左' : '右'}が持ち上がって、反対側が下がります。`
      : `$x = ${fr('π', 2)}$ では、$sin x = 1$、$sin ${k}x = ${k === 3 ? '−1' : '1'}$ です。高さは $1 ${mid > 0 ? '+' : '−'} ${fr(1, d)} = ${rat(d + mid, d)}$ なので、山の真ん中が${mid > 0 ? '高く' : '低く'}なります。`;
    return look(`$y = ${name('x')}$ のグラフは、どれ？`, [right, ...others].map(draw), why);
  },
  // 2 つの波を掛けて積分する。ちがう波なら 0
  (r) => {
    const [a, b, m] = [r.int(1, 3), r.int(1, 3), r.int(1, 4)];
    const k = r.pick([true, false]) ? m : r.int(1, 4, [m]);
    const top = a * b;
    const f = (x: number) => a * Math.sin(m * x) * b * Math.sin(k * x);
    // いちばん高い所と低い所。0 から π までを粗く見て、いちばんの所の前後を細かく見る (π から先は、同じ形か、上下を返した形)
    const [high, low] = [Math.max, Math.min].map((g) => {
      const all = range(0, 200).map((i) => f((i * PI) / 200));
      const at = all.indexOf(g(...all));
      return +g(...range(-50, 50).map((i) => f(((at + i / 50) * PI) / 200))).toFixed(4);
    });
    return num(`図は、$f(x) = ${wave(a, m)} × ${wave(b, k)}$ のグラフです。$∫_0^{2π} f(x) dx$ は、$π$ の何倍？`, m === k ? top : 0, m === k
      ? `同じ波の積は $${top === 1 ? '' : `${top} `}sin^2 ${m === 1 ? '' : m}x$ です。0 から ${top} までを行き来し、平均の高さは、その半分の ${top / 2} です。幅が $2π$ なので、面積は $${top / 2} × 2π$ で、$π$ の ${top} 倍です。`
      : '波打つ回数がちがう波の積は、0 から $2π$ まで積分すると 0 です。図でも、軸の上の面積と下の面積が同じです。だから、$π$ の 0 倍です。', {
      unit: '倍',
      fig: <Plane x={[0, 2 * PI]} y={m === k ? [-0.25 * top, top * 1.1] : [-top * 1.1, top * 1.1]} h={150} grid={0} xt={ROUND} yt={m === k ? [[top, n(top)]] : [[top, n(top)], [-top, n(-top)]]} curves={[{ f, c: 'ink' }]}
        fill={range(0, 3).flatMap((q) => [{ f: (x: number) => Math.max(f(x), 0), from: (q * PI) / 2, to: ((q + 1) * PI) / 2, c: 'blue' as const }, { f: (x: number) => Math.min(f(x), 0), from: (q * PI) / 2, to: ((q + 1) * PI) / 2, c: 'red' as const }])}
        label={`$${wave(a, m)} × ${wave(b, k)}$ のグラフ。0 から $2π$ まで。${m === k ? 'いつも 0 以上で、' : '軸の上と下を行き来し、'}いちばん高い所は ${about(high)}、いちばん低い所は ${about(low)}`} />,
    });
  },
  // 波の和から、1 つの波の大きさを取り出す
  (r) => {
    const all = r.shuffle([1, 2, 3, 4, 5, 6]);
    const parts = all.slice(0, 3).sort((a, b) => a - b).map((k): [number, number] => [r.signed(7), k]);
    const lost = r.pick([true, false, false, false]);
    const [ans, k] = lost ? [0, all[3]] : r.pick(parts);
    return num(`$f(x) = ${total(parts)}$ に、$${wave(1, k)}$ を掛けて、0 から $2π$ まで積分します。それを $π$ で割ると、いくつ？`, ans, lost
      ? `$f(x)$ には、$${wave(1, k)}$ の項がありません。どの項も、波打つ回数がちがいます。だから、掛けて積分すると、全部 0 になります。`
      : `波打つ回数がちがう項は、掛けて積分すると 0 です。残るのは $${wave(ans, k)}$ の項だけで、$${wave(1, k)}$ との積の積分は $${ans === 1 ? '' : ans === -1 ? '−' : n(ans)}π$ です。$π$ で割ると ${n(ans)} です。`, { neg: true });
  },
  // 段の所では、和が 2 つの高さの真ん中になる
  (r) => {
    const low = r.int(-3, 3);
    const high = low + r.int(2, 5);
    const at = r.pick([1, 2]);
    const mid = (high + low) / 2;
    const flat = (v: number, from: number) => ({ f: () => v, from: from * PI, to: (from + 1) * PI, c: 'blue' as const });
    return num(`図の波を、$c + b_1 sin x + b_2 sin 2x + b_3 sin 3x + …$ と表します。$c$ は、平均の高さです。段のある $x = ${at === 1 ? '' : at}π$ では、この和はいくつ？`, mid, `$x = ${at === 1 ? '' : at}π$ では、$sin x$ も $sin 2x$ も、どの波も 0 です。残るのは $c$ だけで、$(${n(high)} + ${low < 0 ? `(${n(low)})` : low}) ÷ 2 = ${n(mid)}$ です。段の、ちょうど真ん中の高さになります。`, {
      neg: true,
      fig: <Plane x={[0, 3 * PI]} y={[Math.min(low, 0) - 1, Math.max(high, 0) + 1]} h={160} grid={[PI, 1]} xt={[...ROUND, [3 * PI, '$3π$']]} yt={[low, high].filter(Boolean).map((v) => [v, n(v)])} curves={[flat(high, 0), flat(low, 1), flat(high, 2)]} segs={[1, 2].map((k) => ({ a: [k * PI, low], b: [k * PI, high], c: 'soft', dash: true }))}
        label={`段のある波。0 から $π$ までは高さ ${n(high)}、$π$ から $2π$ までは高さ ${n(low)}、$2π$ から $3π$ までは高さ ${n(high)}。これをくり返す`} />,
    });
  },
] satisfies Drill;
