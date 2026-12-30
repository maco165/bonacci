import { Plane } from '../lib/charts';
import { look, n, num, pick, plot, type Drill, type Rand } from '../lib/drill';

/** y = ax² の a。[値, 式の中の書き方, グラフが通る、読みやすい点の x] */
const KS: [number, string, number][] = [[1, '', 2], [2, '2', 1], [3, '3', 1], [1 / 2, '{1|2}', 2], [1 / 4, '{1|4}', 4], [1 / 3, '{1|3}', 3]];
const eq = (tex: string, minus: boolean) => `$y = ${minus ? '−' : ''}${tex}x^2$`;
const HOURS = [1, 2, 3, 4, 5];
const into = (v: number) => (v < 0 ? `(${n(v)})` : `${v}`);

export default [
  // グラフから、式を読む
  (r) => {
    const minus = r.pick([true, false]);
    const [k, tex, p] = r.pick(KS);
    const s = minus ? -1 : 1;
    const q = s * k * p * p;
    // 逆数を a にした式、符号をまちがえた式、読みちがえた式
    const other = KS.find(([v]) => Math.abs(v * k - 1) < 1e-9 && v !== k)?.[1] ?? (k === 1 ? '2' : '{1|2}');
    const third = r.pick(KS.filter(([, t]) => t !== tex && t !== other))[1];
    return pick('このグラフの式は？', [eq(tex, minus), eq(other, minus), eq(tex, !minus), eq(third, minus)], `$y = ax^2$ のグラフは、放物線という曲線です。点 $(${p}, ${n(q)})$ を通るので、$${n(q)} = a × ${p}^2$ から、$a = ${minus ? '−' : ''}${tex || 1}$ です。`, {
      fig: <Plane x={[-5, 5]} y={minus ? [-7, 2] : [-2, 7]} num={2} curves={[{ f: (x) => s * k * x * x, c: 'blue' }]} points={[{ at: [p, q] }]} label={`原点を通り、${minus ? '下' : '上'}に開いた放物線。点 (${p}, ${n(q)}) を通る`} />,
    });
  },
  // 式から、グラフを選ぶ
  (r) => {
    const [one, two] = r.pick([[2, 1 / 2], [3, 1 / 3], [1, 1 / 4], [1, 3], [2, 1 / 4]]);
    const [a, b] = r.shuffle([one, two]);
    const s = r.pick([1, -1]);
    const tex = KS.find(([v]) => v === a)![1];
    const draw = (k: number) => <Plane small x={[-5, 5]} y={[-5, 5]} curves={[{ f: (x) => k * x * x, c: 'blue' }]} label={`原点を通り、${k > 0 ? '上' : '下'}に開いた放物線。${Math.abs(k) >= 1 ? `点 (1, ${n(k)})` : `点 (${Math.abs(k) === 1 / 2 ? 2 : Math.abs(k) === 1 / 3 ? 3 : 4}, ${n(k * (Math.abs(k) === 1 / 2 ? 4 : Math.abs(k) === 1 / 3 ? 9 : 16))})`} を通る`} />;
    const p = KS.find(([v]) => v === a)![2];
    return look(`${eq(tex, s < 0)} のグラフは？ 1 目もりは 1 です。`, [draw(s * a), draw(-s * a), draw(s * b), draw(-s * b)], `$x^2$ の前の数が${s < 0 ? '負なので、下' : '正なので、上'}に開きます。$x = ${p}$ のとき $y = ${n(s * a * p * p)}$ なので、点 $(${p}, ${n(s * a * p * p)})$ を通ります。`);
  },
  // グラフをかく
  (r) => {
    const [a, tex] = r.pick<[number, string]>([[1, ''], [2, '2'], [1 / 2, '{1|2}'], [1 / 4, '{1|4}']]);
    const s = r.pick([1, -1]);
    const [p, q] = { 1: [1, 2], 2: [1, 2], 0.5: [2, 4], 0.25: [2, 4] }[a]!;
    const f = (x: number) => s * a * x * x;
    return plot(`${eq(tex, s < 0)} のグラフが通る点を、3 つ打ってください。`, { x: [-5, 5], y: s > 0 ? [-1, 8] : [-8, 1], need: 3, on: (x, y) => Math.abs(y - f(x)) < 1e-9, show: [{ f }] }, `$x$ に数を入れて、$y$ を求めます。$(0, 0)$、$(${p}, ${n(f(p))})$、$(${q}, ${n(f(q))})$ を通ります。$y$ 軸の左右で同じ形なので、$(−${p}, ${n(f(p))})$ なども通ります。`);
  },
  // 変域。頂点の 0 を見落とさない。または、階段の形のグラフ (y が x の関数になる、ほかの例)
  (r) => {
    if (r.int(0, 2) === 0) return stairs(r);
    const a = r.pick([1, 2, 3, -1, -2, -3]);
    const over = r.pick([true, true, false]); // 変域が 0 をまたぐか
    const [p, q] = over ? [-r.int(1, 4), r.int(1, 4)] : r.pick([[1, 3], [2, 4], [1, 4], [-3, -1], [-4, -2], [2, 5]]);
    if (over && p === -q) return edge(a, p, q + 1);
    return edge(a, p, q);
  },
  // 変化の割合と、平均の速さ
  (r) => {
    const [p, q] = r.some(2, 1, 5).sort((s, t) => s - t);
    const ball = r.pick([true, false]);
    const a = ball ? r.int(1, 3) : r.signed(3); // 転がる球は、どんなに急な坂でも 3.5x² m ほどまで
    const [y1, y2] = [a * p * p, a * q * q];
    const calc = `$(${n(y2)} − ${into(y1)}) ÷ (${q} − ${p}) = ${n(a * (p + q))}$`;
    return ball
      ? num(`坂を転がる球が、$x$ 秒間に $${a === 1 ? '' : a}x^2$ m 進みます。${p} 秒後から ${q} 秒後までの、平均の速さは秒速何 m？`, a * (p + q), `平均の速さは、進んだ道のり ÷ かかった時間です。${p} 秒後は ${y1} m、${q} 秒後は ${y2} m です。${calc}`, { neg: true, unit: 'm' })
      : num(`関数 $y = ${n(a) === '1' ? '' : n(a) === '−1' ? '−' : n(a)}x^2$ で、$x$ が ${p} から ${q} まで増えるときの、変化の割合は？`, a * (p + q), `変化の割合は、$y$ の増えた量 ÷ $x$ の増えた量です。$y$ は ${n(y1)} から ${n(y2)} まで変わります。${calc}`, { neg: true });
  },
] satisfies Drill;

/** 階段の形のグラフ。段の右の端の点はふくみ、左の端の点はふくまない */
function stairs(r: Rand) {
  const [first, more] = [r.int(3, 5) * 100, r.pick([100, 200])];
  const fee = (k: number) => first + more * (k - 1); // k 時間までの料金
  const k = r.int(2, 4);
  const [at, ask, why] = r.pick<[number, string, string]>([
    [k, `ちょうど ${k} 時間`, `$x = ${k}$ の所は、${fee(k)} 円の段の右の端が ●、${fee(k + 1)} 円の段の左の端が ○ です。● のほうを読みます。`],
    [k - 0.5, `${k - 0.5} 時間`, `$x = ${k - 0.5}$ は、${k - 1} より大きく ${k} までの、${fee(k)} 円の段にあります。`],
  ]);
  return num(`駐車場にとめる時間 $x$ 時間と、料金 $y$ 円のグラフです。● はその点をふくみ、○ はふくみません。${ask}とめると、何円？`, fee(Math.ceil(at)), `${why}だから ${fee(k)} 円です。$x$ を決めると $y$ が 1 つに決まるので、$y$ は $x$ の関数です。`, {
    unit: '円',
    fig: <Plane x={[0, 5]} y={[0, 1300]} h={210} grid={[1, 100]} xt={HOURS.map((v) => [v, `${v}`])} yt={[200, 400, 600, 800, 1000, 1200].map((v) => [v, `${v}`])} names={['時間', '円']}
      curves={HOURS.map((v) => ({ f: () => fee(v), from: v - 1, to: v, c: 'blue' }))} points={HOURS.flatMap((v) => [{ at: [v - 1, fee(v)], open: true, c: 'ink' }, { at: [v, fee(v)], c: 'ink' }])}
      label={`階段の形のグラフ。${HOURS.map((v) => `${v - 1} 時間より長く ${v} 時間までは ${fee(v)} 円`).join('、')}`} />,
  });
}

/** y = ax² で、p ≤ x ≤ q のときの、y の最小値と最大値 */
function edge(a: number, p: number, q: number) {
  const over = p < 0 && q > 0;
  const far = Math.abs(p) > Math.abs(q) ? p : q; // 0 から遠い端
  const near = far === p ? q : p;
  const f = (x: number) => a * x * x;
  const at = (x: number) => `$x = ${n(x)}$ のとき $y = ${n(f(x))}$`;
  const ends = [over ? 0 : f(near), f(far)].sort((s, t) => s - t);
  const coef = Math.abs(a) === 1 ? (a < 0 ? '−' : '') : n(a);
  return num(`関数 $y = ${coef}x^2$ で、$x$ の変域が $${n(p)} ≤ x ≤ ${n(q)}$ のとき、$y$ の最小値と最大値は？`, ends, over ? `変域に 0 が入っているので、$x = 0$ のとき${a > 0 ? '最小' : '最大'}の 0 です。${a > 0 ? '最大' : '最小'}は 0 から遠いほうの端で、${at(far)} です。` : `変域に 0 は入っていないので、両端で決まります。${at(near)}、${at(far)} です。`, { neg: true, parts: [['最小値'], ['最大値']] });
}
