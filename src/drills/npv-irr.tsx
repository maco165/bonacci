import { Plane } from '../lib/charts';
import { look, n as sign, num, pick, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** いま、1 年後、2 年後、… の出入り (万円。出る額は負) を、年 i% で割り引いて足す */
const npv = (flows: number[], i: number) => flows.reduce((s, v, t) => s + v / (1 + i / 100) ** t, 0);
const one = (v: number) => tidy(Math.round(v * 10) / 10);
/** 図の説明に書く数。小数第 1 位までに丸めたときだけ「約」を付ける */
const told = (v: number) => `${Math.abs(v - one(v)) > 1e-9 ? '約' : ''} ${sign(one(v))}`;
/** 率 (%) と、1 年後と 2 年後の分のいまの額 (万円)。受け取る額が、小数第 2 位までに収まる組 */
const BACK = [[5, 20, 40], [5, 40, 40], [5, 40, 80], [5, 60, 80], [10, 50, 50], [10, 20, 60], [10, 30, 100], [10, 40, 70], [20, 50, 50], [20, 30, 100], [20, 40, 75], [25, 40, 64], [25, 60, 32]];
/** 1 年後に a 万円、2 年後に b 万円。2 つの案の NPV は、c% で同じになる */
const PAIRS = [[120, 132, 10], [125, 137.5, 10], [130, 143, 10], [115, 120.75, 5], [120, 126, 5], [130, 156, 20], [140, 168, 20]];
/** NPV が 0 になる、2 つの倍率 */
const TWICE = [[1.2, 1.8], [1.1, 1.5], [1.1, 1.6], [1.1, 1.8], [1.1, 1.9], [1.2, 1.9]];
/** NPV が 0 になる倍率と、1 年後、2 年後の額 (いまの 100 万円に対して) */
const ONCE = [[1.2, 60, 72], [1.2, 70, 60], [1.25, 45, 100], [1.25, 85, 50], [1.5, 100, 75], [1.5, 90, 90]];

export default [
  // 全部をいまの額に直して、入る額から出る額を引く
  (r) => {
    const [i, p, q] = r.pick(BACK);
    const ans = r.pick([-15, -10, -5, 5, 10, 15]);
    const k = tidy(1 + i / 100);
    const [k2, out, first, second] = [tidy(k * k), p + q - ans, tidy(p * k), tidy(q * k * k)];
    return num(`いま ${out} 万円を出し、1 年後に ${first} 万円、2 年後に ${second} 万円が入ります。年 ${i}% で割り引いた NPV (いまの額に直した、入る額 − 出る額) は何万円？ $${k}^2 = ${k2}$ です。`, ans, `いまの額は、1 年後の分が $${first} ÷ ${k} = ${p}$ 万円、2 年後の分が $${second} ÷ ${k2} = ${q}$ 万円です。出る額を引いて、$${p} + ${q} − ${out} = ${sign(ans)}$ 万円です。${ans > 0 ? '入る額のほうが、いまの額で大きくなっています' : '出る額のほうが、いまの額で大きくなっています'}。`, { unit: '万円', neg: true });
  },
  // NPV が 0 になる率を、二次方程式で
  (r) => {
    const [x, y] = [r.pick([1.05, 1.1, 1.2, 1.25, 1.5]), r.pick([0.3, 0.4, 0.5, 0.6, 0.7, 0.8])];
    const [b, c] = [tidy(100 * (x - y)), tidy(100 * x * y)];
    const i = tidy((x - 1) * 100);
    const roots = `{${b} ± ${tidy(100 * (x + y))}|200}`;
    return num(`いま 100 万円を出し、1 年後に ${b} 万円、2 年後に ${c} 万円が入ります。1 年の倍率を $x$ とすると、$100x^2 − ${b}x − ${c} = 0$ です。NPV が 0 になる率 (IRR) は、年何 %？`, i, `解の公式で $x = ${roots}$ です。倍率は正なので、$x = ${x}$ です。IRR は年 ${i}% で、この率で割り引くと、入る額のいまの額の合計が、出した 100 万円と同じになります。`, { unit: '%' });
  },
  // グラフから IRR を読む
  (r) => {
    const [n, i] = [r.pick([3, 4, 5, 8, 10]), r.int(3, 13)];
    const c = one(i / (1 - (1 + i / 100) ** -n));
    const flows = [-100, ...range(1, n).map(() => c)];
    const f = (x: number) => npv(flows, x);
    const step = f(0) - f(16) > 70 ? 20 : 10;
    const y: [number, number] = [Math.floor(f(16) / step) * step - step / 2, Math.ceil(f(0) / step) * step + step];
    return num(`図は、いま 100 万円を出し、1 年後から毎年 ${c} 万円が ${n} 回入るときの、割り引く率と NPV のグラフです。IRR (NPV が 0 になる率) は、年約何 %？整数で答えます。`, i, `曲線は、約 ${i}% の所で 0 の線と交わります。それより低い率では NPV が 0 より大きく、高い率では 0 より小さくなります。率が高いほど、あとで入る額のいまの額が小さくなるからです。`, {
      unit: '%', fig: <Plane zero x={[0, 16]} y={y} h={200} grid={[1, step]} names={['率 (%)', 'NPV (万円)']} xt={range(2, 16, 2).map((v) => [v, `${v}`])} yt={range(Math.ceil(y[0] / step) * step, y[1] - 1, step).filter((v) => v !== 0).map((v) => [v, sign(v)])} curves={[{ f, c: 'blue' }]}
        label={`横が割り引く率、縦が NPV のグラフ。右下がりの曲線で、${range(0, 16).map((x) => `${x}% で約 ${sign(one(f(x)))}`).join('、')}`} />,
    });
  },
  // 2 つの案の順番は、割り引く率で入れかわる
  (r) => {
    const [a, b, cross] = r.pick(PAIRS);
    const [near, far] = r.pick([['A', 'B'], ['B', 'A']]); // 1 年後に入る案と、2 年後に入る案
    const low = r.pick([true, false]);
    const i = low ? cross - 5 : cross + 5;
    const flows = { [near]: [-100, a], [far]: [-100, 0, b] };
    const f = (name: string) => (x: number) => npv(flows[name], x);
    const irr = one((Math.sqrt(b / 100) - 1) * 100);
    const end = 5 * Math.ceil((a - 100) / 4.1); // 横軸の名前が、線と 0 の交わる所に掛からない広さ
    const [bottom, top] = [Math.floor(f(far)(end) / 10) * 10, Math.ceil(b / 10) * 10 - 95];
    const by = (13 * (top - bottom + 5)) / 200; // 線の名前と、線のあいだ
    const tick = top - bottom + 5 < 100 ? 10 : 20; // 0 のすぐ下の目もりの字が、原点の字に隠れない間隔
    const at = end * 0.06;
    const mark = (name: string, y: number) => ({ a: [at, y] as [number, number], b: [at, y] as [number, number], name });
    const tell = (name: string) => `${name} は 0% で${told(f(name)(0))}、${i ? `${i}% で${told(f(name)(i))}、` : ''}${name === near ? `${a - 100}%` : `約 ${irr}%`} で 0`;
    return pick(`いま 100 万円を出す案が 2 つあります。${near === 'A' ? `A は 1 年後に ${a} 万円、B は 2 年後に ${b} 万円` : `A は 2 年後に ${b} 万円、B は 1 年後に ${a} 万円`}が入ります。図で、年 ${i}% で割り引いた NPV が大きい案と、IRR が高い案は？`, low ? [`NPV は ${far}、IRR は ${near}`, `NPV は ${near}、IRR は ${far}`, `どちらも ${near}`, `どちらも ${far}`] : [`どちらも ${near}`, `どちらも ${far}`, `NPV は ${far}、IRR は ${near}`, `NPV は ${near}、IRR は ${far}`],
      `${i}% の所では、${low ? far : near} の線が上にあります。IRR は線が 0 と交わる率で、${near} が ${a - 100}%、${far} が約 ${irr}% です。2 本が交わる ${cross}% より低い率では、NPV と IRR の順番が食いちがい、高い率ではそろいます。`, {
        fig: <Plane x={[0, end]} y={[bottom - 5, top]} h={200} grid={[5, tick]} names={['率 (%)', 'NPV (万円)']} xt={range(5, end, 5).map((v) => [v, `${v}`])} yt={range(Math.ceil(bottom / tick) * tick, top - 5, tick).filter((v) => v !== 0).map((v) => [v, sign(v)])}
          curves={[{ f: f('A'), c: 'blue' }, { f: f('B'), c: 'red' }]} segs={[mark(near, f(near)(at) - by), mark(far, f(far)(at) + by)]}
          label={`横が割り引く率、縦が NPV のグラフ。${tell('A')}。${tell('B')}。2 本は ${cross}% で交わる`} />,
      });
  },
  // 出入りの向きの順番と、グラフの形
  (r) => {
    const kind = r.pick([0, 1, 2, 2]);
    const [x, b, c] = r.pick(ONCE);
    const [p, q] = r.pick(TWICE);
    const [mid, last] = [tidy(100 * (p + q)), tidy(100 * p * q)];
    const [one2, two] = [[-100, b, c], [-100, mid, -last]];
    const flip = (vs: number[]) => vs.map((v) => -v);
    const labels = ['0 の線より上から始まり、下へ出る、右下がりの曲線', '0 の線より下から始まり、上へ出る、右上がりの曲線', '山の形。0 の線より下から始まり、上へ出て、また下へ出る', '谷の形。0 の線より上から始まり、下へ出て、また上へ出る'];
    const shapes = [one2, flip(one2), two, flip(two)].map((flows, k) => {
      const big = Math.max(...range(0, 100, 5).map((v) => Math.abs(npv(flows, v))));
      return <Plane small x={[0, 100]} y={[-10, 10]} h={120} num={0} grid={0} names={['', '']} curves={[{ f: (v) => (8.5 * npv(flows, v)) / big, c: 'blue' }]} label={labels[k]} />;
    });
    const ask = [`いま 100 万円を出し、1 年後に ${b} 万円、2 年後に ${c} 万円が入ります。`, `いま 100 万円を借り、1 年後に ${b} 万円、2 年後に ${c} 万円を返します。`, `いま 100 万円を出し、1 年後に ${mid} 万円が入り、2 年後に片付けの費用 ${last} 万円を出します。`][kind];
    const why = [`率が 0% なら、$−100 + ${b} + ${c} = ${b + c - 100}$ 万円で、0 より上です。率を上げると、あとで入る額のいまの額が小さくなって、下がります。${tidy(x * 100 - 100)}% で 0 になり、その先は 0 より下です。`, `率が 0% なら、$100 − ${b} − ${c} = ${sign(100 - b - c)}$ 万円で、0 より下です。率を上げると、あとで返す額のいまの額が小さくなって、上がります。${tidy(x * 100 - 100)}% で 0 になり、その先は 0 より上です。`, `率が 0% なら、$−100 + ${mid} − ${last} = ${sign(mid - last - 100)}$ 万円で、0 より下です。${tidy(p * 100 - 100)}% と ${tidy(q * 100 - 100)}% で 0 になり、その間は 0 より上です。出入りの向きが 2 回変わると、このように、0 になる率が 2 つ出ることがあります。`][kind];
    return look(`${ask}横を割り引く率 (0% から 100%)、縦を NPV にしたグラフは？`, [kind, ...[0, 1, 2, 3].filter((k) => k !== kind)].map((k) => shapes[k]), why);
  },
] satisfies Drill;
