import { Plane } from '../lib/charts';
import { n, num, pick, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** 揺れ (%) と、シャープレシオ。余分に増える率が、整数で 20% までになる組 */
const PAIRS = [5, 10, 20, 25, 40].flatMap((sd) => [-0.2, 0.2, 0.4, 0.6, 0.8, 1, 1.2].map((ratio) => [sd, ratio])).filter(([sd, ratio]) => sd * ratio <= 20);
/** 1 年あたりのシャープレシオと、t が 2 になる年数。目もりの間隔 (年) は、図のかき方 */
const GROWTH = [[0.2, 100, 20], [0.25, 64, 8], [0.4, 25, 5], [0.5, 16, 4]];
const two = (v: number) => Math.round(v * 100) / 100;
/** 日ごとと月ごとの比。√ を近い値にしても、くわしい値でも、同じ小数第 2 位になる数だけ。ちょうど 5 で終わる数は除く */
const safe = (vs: number[], near: number, days: number) => vs.filter((v) => two(v * near) === two(v * Math.sqrt(days)) && Math.round(v * near * 10000) % 100 !== 50);
const DAILY = safe(range(0.01, 0.08, 0.01), 15.8, 250);
const MONTHLY = safe(range(0.05, 0.35, 0.05), 3.46, 12);
/** 平面の 4 つの点。横 (揺れ) は 10・20・30・40%。いちばん急な点は、いちばん高い点でも、いちばん左の点でもない */
const SPOTS = (() => {
  const steep = range(0.2, 0.9, 0.1);
  const out: number[][] = [];
  for (const a of steep) for (const b of steep) for (const c of steep) for (const d of steep) {
    const best = Math.max(a, b, c, d);
    const highs = [10 * a, 20 * b, 30 * c, 40 * d].map(tidy);
    const top = Math.max(...highs);
    const at = [a, b, c, d].indexOf(best);
    if (new Set([a, b, c, d]).size === 4 && (at === 1 || at === 2) && top <= 20 && highs[at] < top && highs.filter((v) => v === top).length === 1) out.push([a, b, c, d]);
  }
  return out;
})();

export default [
  // 余分に増えた分を、揺れで割る
  (r) => {
    const [[sd, ratio], base] = [r.pick(PAIRS), r.int(1, 3)];
    const mean = tidy(base + sd * ratio);
    const after = ratio < 0 ? 'マイナスになるのは、揺れの無いものほどは増えなかったからです。' : `揺れ 1% につき、余分に ${ratio}% ずつ増えたことになります。`;
    return num(`1 年の収益率の平均が ${n(mean)}%、揺れ (標準偏差) が ${sd}% の例です。揺れの無いもので増える率は、年 ${base}% とします。シャープレシオは？`, ratio, `余分に増えた分を、揺れで割ります。$(${n(mean)} − ${base}) ÷ ${sd} = ${n(ratio)}$ です。${after}`, { neg: true });
  },
  // 額を変えても、比は同じ
  (r) => {
    const [sd, ratio, k, base] = [r.pick([10, 20, 30, 40]), r.pick([0.2, 0.3, 0.4, 0.5, 0.6]), r.pick([0.5, 2, 3]), r.int(1, 3)];
    const extra = tidy(sd * ratio);
    const [up, wide] = [tidy(extra * k), sd * k];
    const [how, times, since] = k < 1 ? [`手もとの額の半分だけを動かし、残りを年 ${base}% のものに置くと`, '半分', '置いた残りは、余分には増えず、揺れもしません。'] : [`足りない額を年 ${base}% で借りて、${k} 倍の額を動かすと`, ` ${k} 倍`, `借りた分も、借りる率より平均で ${extra}% 多く増えます。`];
    return num(`揺れの無いものの率 (年 ${base}%) より、平均で ${extra}% 多く増えて、揺れが ${sd}% のものを考えます。${how}、余分に増える率、揺れ、その比は？`, [up, wide, ratio], `${since}余分に増える率は${times}の $${extra} × ${k} = ${up}$ で ${up}%、揺れも${times}の $${sd} × ${k} = ${wide}$ で ${wide}% です。比は $${up} ÷ ${wide} = ${ratio}$ で、もとの $${extra} ÷ ${sd} = ${ratio}$ と同じです。`, { parts: [['余分に増える率は', '%'], ['揺れは', '%'], ['比は']] });
  },
  // 原点から引いた線の傾きを比べる
  (r) => {
    const slopes = r.pick(SPOTS);
    const names = r.shuffle(['A', 'B', 'C', 'D']);
    const spots = slopes.map((v, i) => ({ v, name: names[i], x: 10 * (i + 1), y: tidy(10 * (i + 1) * v) }));
    const [best, high] = [spots.reduce((p, q) => (q.v > p.v ? q : p)), spots.reduce((p, q) => (q.y > p.y ? q : p))];
    return pick('図は、4 つの成績の例です。横が揺れ、縦が余分に増えた率 (揺れの無いものの率を引いた分) です。シャープレシオがいちばん大きいのは？', ['A', 'B', 'C', 'D'], `シャープレシオは、原点から点へ引いた線の傾きです。左の点から順に ${spots.map(({ v }) => v).join(', ')} なので、いちばん急なのは ${best.name} です。いちばん高い所の ${high.name} は、揺れも大きい分、傾きは小さくなります。`, {
      keep: 'ABCD'.indexOf(best.name),
      fig: <Plane x={[0, 46]} y={[0, 22]} h={180} grid={[10, 5]} zero num={0} xt={range(10, 40, 10).map((v) => [v, `${v}`])} yt={range(5, 20, 5).map((v) => [v, `${v}`])} names={['揺れ (%)', '余分に増えた率 (%)']} points={spots.map(({ name, x, y }) => ({ at: [x, y], name, c: 'blue' }))} label={`横が揺れ (%)、縦が余分に増えた率 (%) の平面。点は (横, 縦) で、${[...spots].sort((p, q) => (p.name < q.name ? -1 : 1)).map(({ name, x, y }) => `${name} (${x}, ${y})`).join('、')}`} />,
    });
  },
  // 年数と、t の値
  (r) => {
    const [ratio, goal, step] = r.pick(GROWTH);
    const roots = range(2, 9).filter((v) => v * v < goal);
    const open = `日ごとの成績に関係が無いとき、1 年あたりのシャープレシオが ${ratio} なら、$T$ 年分の $t$ の値は $${ratio}√T$ です。図は、そのグラフです。`;
    const far = goal + step;
    const graph = (line: boolean) => <Plane x={[0, far]} y={[0, 2.5]} h={150} grid={[step, 0.5]} zero xt={range(step, far - step, step).map((v) => [v, `${v}`])} yt={[0.5, 1, 1.5, 2].map((v) => [v, `${v}`])} names={['$T$ (年)', '$t$ の値']} curves={[{ f: (x) => ratio * Math.sqrt(x), c: 'blue' }]} segs={line ? [{ a: [0, 2], b: [far, 2], c: 'red', dash: true }] : []} label={`横が年数 T、縦が t の値のグラフ。t = ${ratio}√T の曲線で、原点から始まり、右へ行くほどゆるやかになる${line ? '。t が 2 の高さに、赤い点線がある' : ''}`} />;
    if (r.pick([true, false])) {
      const root = tidy(2 / ratio);
      return num(`${open}$t$ が 2 になるのは、何年分？`, goal, `$${ratio} × √T = 2$ なので、$√T = 2 ÷ ${ratio} = ${root}$ です。$${root}^2 = ${goal}$ なので、${goal} 年分です。$t$ が 2 という線は、余分に増えた率の本当の平均が 0 という仮定を、両側 5% で見るときの、大まかな目安です。`, { unit: '年', fig: graph(true) });
    }
    const root = r.pick(roots);
    const t = tidy(ratio * root);
    return num(`${open}${root ** 2} 年分の $t$ の値は？`, t, `$${ratio} × √{${root ** 2}} = ${ratio} × ${root} = ${t}$ です。両側 5% の大まかな目安の 2 に届きません。余分に増えた率の本当の平均が 0 でも、偶然で出ることのある大きさです。`, { fig: graph(false) });
  },
  // 測る期間をそろえる
  (r) => {
    let [d, m] = [r.pick(DAILY), r.pick(MONTHLY)];
    while (Math.abs(d * 15.8 - m * 3.46) < 0.1) [d, m] = [r.pick(DAILY), r.pick(MONTHLY)];
    const [a, b] = [tidy(d * 15.8), tidy(m * 3.46)];
    const say = (v: number) => (two(v) === v ? ` ${v}` : `約 ${two(v)}`);
    return num(`A のシャープレシオは日ごとの成績で ${d}、B は月ごとで ${m} です。日や月の間に関係が無いとして、1 年 (250 日、12 か月) あたりに直すと？ $√{250} ≒ 15.8$, $√{12} ≒ 3.46$ とし、小数第 3 位を四捨五入してください。`, [two(a), two(b)], `日ごとの成績を 1 年分足すと、平均は 250 倍、揺れは $√{250}$ 倍なので、比は $√{250}$ 倍です (月ごとは $√{12}$ 倍)。A は $${d} × 15.8 = ${a}$ で${say(a)}、B は $${m} × 3.46 = ${b}$ で${say(b)} です。測る期間がちがう数は、そろえてから比べます。`, { parts: [['A は'], ['B は']] });
  },
] satisfies Drill;
