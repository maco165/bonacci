import { Plane, type P2 } from '../lib/charts';
import { n, num, pick, plot, rat, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range } from '../lib/svg';

const FACT = [1, 1, 2, 6, 24, 120, 720, 5040];
/** i を k 回掛けた数。[符号, i] を、k を 4 で割った余りの順に */
const TURN: [string, string][] = [['', ''], ['', 'i'], ['−', ''], ['−', 'i']];
const VALUES = ['1', '$i$', '−1', '$−i$'];
/** π の a ÷ b 倍の角 */
const pi = (a: number, b = 1) => {
  const [p, q] = rat(a, b).replace(/[−{}]/g, '').split('|');
  return `${a < 0 ? '−' : ''}${q ? fr(p === '1' ? 'π' : `${p}π`, q) : a === 0 ? '0' : p === '1' ? 'π' : `${p}π`}`;
};
/** 半径 k の円を、右のはしから左まわりに 1 周を 12 とした目もりの所 */
const spot = (at: number, k = 1): P2 => [+(k * Math.cos((at * Math.PI) / 6)).toFixed(3), +(k * Math.sin((at * Math.PI) / 6)).toFixed(3)];
/** 実部と虚部に √3 が 1 つだけ出る角。[π の何倍か, cos の符号, sin の符号, 実部のほうが √3 か] */
const ANGLES: [number, number, number, number, boolean][] = [
  [1, 3, 1, 1, false], [2, 3, -1, 1, false], [4, 3, -1, -1, false], [5, 3, 1, -1, false],
  [1, 6, 1, 1, true], [5, 6, -1, 1, true], [7, 6, -1, -1, true], [11, 6, 1, -1, true],
];

export default [
  // 展開の x に iθ を入れて、i をまとめる
  (r) => {
    const kind = r.pick(['term', 'term', 'power', 'part']);
    if (kind === 'part') {
      const real = r.pick([true, false]);
      return pick(`$e^{iθ} = 1 + iθ − {θ^2|2} − {iθ^3|6} + {θ^4|24} + {iθ^5|120} − …$ です。$i$ の${real ? '付かない項だけを集めると' : '付く項を集めて、$i$ でくくると、かっこの中は'}、どの関数の展開と同じ？`, [real ? '$cos θ$' : '$sin θ$', real ? '$sin θ$' : '$cos θ$', '$e^θ$', '$e^{−θ}$'], real ? '集めると $1 − {θ^2|2} + {θ^4|24} − …$ で、$cos θ$ の展開と同じ形です。$i$ の付く項からは、$sin θ$ の展開が出ます。' : 'くくると $i(θ − {θ^3|6} + {θ^5|120} − …)$ で、かっこの中は $sin θ$ の展開と同じ形です。$i$ の付かない項からは、$cos θ$ の展開が出ます。');
    }
    const k = kind === 'term' ? r.int(2, 7) : r.int(8, 19);
    const up = `θ^${k > 9 ? `{${k}}` : k}`;
    const all = [0, 1, 2, 3].map((s) => { const [sign, i] = TURN[(k + s) % 4]; return `$${sign}${kind === 'term' ? fr(`${i}${up}`, FACT[k]) : `${i}${up}`}$`; });
    const turned = ['1', 'i', '−1', '−i'][k % 4];
    const why = k === 2 ? '$i^2 = −1$' : k === 3 ? '$i^3 = i^2 × i = −i$' : k === 4 ? '$i^4 = i^2 × i^2 = 1$' : `$i$ は 4 回掛けると 1 に戻ります。$${k} = 4${k > 7 ? ` × ${Math.floor(k / 4)}` : ''}${k % 4 ? ` + ${k % 4}` : ''}$ なので、$i^${k > 9 ? `{${k}}` : k} = ${k % 4 > 1 ? `i^${k % 4} = ` : ''}${turned}$`;
    if (kind === 'term') return pick(`$e^x$ の展開の $x$ に、$iθ$ を入れます。$x^${k}$ の項 $${fr(`x^${k}`, FACT[k])}$ は、何に変わる？`, all, `$(iθ)^${k} = i^${k} θ^${k}$ です。${why} です。だから、${all[0]} に変わります。`);
    return pick(`$(iθ)^${k > 9 ? `{${k}}` : k}$ を、$i$ のべき乗の無い形にすると？`, all, `${why} です。だから、${all[0]} です。`);
  },
  // e^{iθ} の何倍かを、平面の点として打つ
  (r) => {
    const [size, k] = [r.int(1, 5), r.pick([-3, -2, -1, 1, 2, 3, 4, 5, 6, 7])];
    const [a, b] = [[size, 0], [0, size], [-size, 0], [0, -size]][(k + 8) % 4];
    const goal = (k * Math.PI) / 2;
    const what = `${size === 1 ? '' : size}e^{iθ}`;
    return plot(`x 軸を実軸、y 軸を虚軸とします。$θ = ${pi(k, 2)}$ のとき、$${what}$ を表す点を打ってください。`, { x: [-6, 6], y: [-6, 6], need: 1, on: (x, y) => x === a && y === b, show: [{ p: (t) => [size * Math.cos(t), size * Math.sin(t)], t: [0, goal] }] }, `$e^{iθ} = cos θ + i sin θ$ は、半径 1 の円の上の、角が $θ$ の点です。${size === 1 ? '' : `${size} 倍なので、半径は ${size} です。`}$${pi(k, 2)}$ は ${n(k * 90)}° なので、$(${n(a)}, ${n(b)})$ に着きます。`);
  },
  // 実部と虚部
  (r) => {
    const [a, b, c, s, wide] = r.pick(ANGLES);
    const size = r.pick([4, 6, 8, 10, 12]);
    const half = size / 2;
    const [re, im] = [c * half, s * half];
    const sign = (v: number) => (v < 0 ? '−' : '');
    const [cos, sin] = [`${sign(c)}${fr(wide ? '√3' : 1, 2)}`, `${sign(s)}${fr(wide ? 1 : '√3', 2)}`];
    return num(`$θ = ${pi(a, b)}$ のとき、$${size}e^{iθ}$ の実部と虚部は？`, [re, im], `$${size}e^{iθ} = ${size}(cos θ + i sin θ)$ です。$cos ${pi(a, b)} = ${cos}$、$sin ${pi(a, b)} = ${sin}$ なので、実部は $${n(re)}${wide ? '√3' : ''}$、虚部は $${n(im)}${wide ? '' : '√3'}$ です。`, { neg: true, parts: wide ? [['実部', '$√3$'], ['虚部']] : [['実部'], ['虚部', '$√3$']] });
  },
  // 円の上の 2 つの点を掛けると、角が足される
  (r) => {
    const p = r.int(1, 8);
    return mul(p, r.int(1, 8, [p]), r.shuffle([0, 1, 2, 3]));
  },
  // 1 周より大きい角
  (r) => {
    const k = r.pick([r.int(5, 20), 2 * r.int(2, 10) + 1]);
    const [laps, rest] = [Math.floor(k / 4), k % 4];
    return pick(`$θ = ${pi(k, 2)}$ のとき、$e^{iθ}$ の値は？`, VALUES, `$${pi(k, 2)} = 2π${laps > 1 ? ` × ${laps}` : ''}${rest ? ` + ${pi(rest, 2)}` : ''}$ です。円を ${laps} 周${rest ? `してから、さらに $${pi(rest, 2)}$ だけ進んだ所に着きます。` : 'して、1 の点に戻ります。'}${rest ? `$cos ${pi(rest, 2)} + i sin ${pi(rest, 2)}$ は、${VALUES[rest]} です。` : '$e^{iθ} = cos 0 + i sin 0 = 1$ です。'}`, { keep: rest });
  },
] satisfies Drill;

/** p 目もりと q 目もりの点を掛ける問題。order は、4 つの点の並べ方 */
function mul(p: number, q: number, order: number[]) {
  const turn = (v: number) => ((v % 12) + 12) % 12;
  const goal = turn(p + q);
  const wrong = [Math.abs(p - q), p + q + 6, -p - q, p + q + 1, p + q - 1, p + q + 3].map(turn).filter((v, i, all) => all.indexOf(v) === i && ![goal, p, q].includes(v)).slice(0, 3);
  const four = [goal, ...wrong].map((_, i, all) => all[order[i]]); // A から D までの点の目もり
  const names = ['A', 'B', 'C', 'D'];
  const out = (v: number): P2 => { const [x, y] = spot(v, 15); return [Math.round(x), Math.round(y < 0 ? -y - 2 : Math.min(4 - y, 0))]; };
  return pick('半径 1 の円の、1 周を 12 等分しました。$P = e^{iα}$、$Q = e^{iβ}$ のとき、積 $PQ$ を表す点は？', names, `掛けると、角が足されます。1 目もりは 30° です。右のはしの 1 から左まわりに、P は ${p}、Q は ${q} 目もり進んだ所なので、積は $${p} + ${q} = ${p + q}$ 目もりの ${names[four.indexOf(goal)]} です。${p + q > 11 ? '12 目もりで 1 周します。' : ''}`, {
    keep: four.indexOf(goal),
    fig: <Plane x={[-2, 2]} y={[-1.35, 1.5]} grid={0} xt={[]} yt={[]} names={['実軸', '虚軸']} curves={[{ p: (t) => [Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], c: 'soft' }]} segs={range(0, 11).map((v) => ({ a: spot(v, 0.95), b: spot(v, 1.05), c: 'soft' }))}
      points={[...four.map((v, i) => ({ at: spot(v), name: names[i], open: true, c: 'blue' as const, d: out(v) })), { at: spot(p), name: 'P', d: out(p) }, { at: spot(q), name: 'Q', d: out(q) }]}
      label={`半径 1 の円の、1 周を 12 等分した図。右のはしの 1 から左まわりに数えて、P は ${p}、Q は ${q}、${four.map((v, i) => `${names[i]} は ${v}`).join('、')} 目もり進んだ所にある`} />,
  });
}
