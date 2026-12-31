import type { Solve } from '../check';
import { calc, maths, must, near, only } from './lib/calc';
import { binomial, moments } from './lib/chance';
import { area } from './lib/m3c';
import { crossing, zTail } from './lib/trials';

type Curve = (x: number) => number;
const kept = new Map<string, number>();
/** 同じ計算は 1 度だけにする */
const once = (key: string, make: () => number) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key)!; };
/** 五分五分の勝負を n 回したときの、勝率の標準偏差。0 勝から n 勝までの確率を全部使って出す */
const swing = (n: number) => once(`揺れ ${n}`, () => { const chance = binomial(n, 0.5); return Math.sqrt(moments(chance.map((_, k) => k / n), chance)[1]); });
/** 両側 level の検定の線が、真ん中から標準偏差の何個分か。釣り鐘の右の端が level の半分になる所 */
const edge = (level: number) => once(`線 ${level}`, () => crossing(zTail, level / 2, 0, 6));
/** 偶然の 50% との差が gap のとき、上の線を超える確率。釣り鐘の幅は、五分五分のときと同じと見る */
const above = (gap: number, n: number, level = 0.05) => zTail(edge(level) - gap / (0.5 / Math.sqrt(n)));
/** 検出力。両側の検定なので、下の線を下回る分も足す (ほとんど 0) */
const power = (gap: number, n: number, level = 0.05) => above(gap, n, level) + above(-gap, n, level);
/** 検出力が goal になる回数。回数を増やすと見のがしが減るので、見のがしが 1 − goal になる所を探す */
const needed = (gap: number, goal: number, level = 0.05) => crossing((n) => 1 - power(gap, n, level), 1 - goal, 1, 1e5);
/** 五分五分のとき、step 回ごとに most 回まで両側 5% の検定をして、1 度でも線を超える確率。線を超えた分を除きながら、1 回ずつ進める */
const peeking = (step: number, most: number) => once(`途中 ${step} ${most}`, () => {
  let [at, out] = [[1], 0];
  for (let n = 1; n <= most; n++) {
    at = Array.from({ length: n + 1 }, (_, k) => ((at[k] ?? 0) + (at[k - 1] ?? 0)) / 2);
    if (n % step === 0) at = at.map((p, k) => { if (Math.abs(k / n - 0.5) <= edge(0.05) * swing(n)) return p; out += p; return 0; });
  }
  return out;
});

export default [
  // 図の山の面積を測る。点線の右が検出力、左が見のがし
  ({ ask, fig }) => {
    const [, times, part, side, , want] = /^図は、(\d+) 回試した勝率の散らばりです \(正規分布の近い値\)。点線は、両側 5% の線です。赤い山の約 (\d+)% は、点線より(左|右)にあります。本当の勝率が (\d+)% のとき、(検出力|見のがす確率)は約何 %？$/.exec(ask)!;
    const [n, truth] = [Number(times), Number(/本当の勝率が (\d+)% のとき/.exec(ask)![1])];
    const { label } = fig;
    const told = /^2 つの山。青は偶然だけで真ん中が 50%、赤は本当の勝率が (\d+)% のときで真ん中が (\d+)%。両側 5% の線は約 ([\d.]+)% の所。赤い山の約 (\d+)% が、線より(左|右)にある$/.exec(label)!;
    must(Number(told[1]) === truth && Number(told[2]) === truth && told[4] === part && told[5] === side, label);
    const [blue, red] = fig.curves.map((c: { f: Curve }) => c.f) as Curve[];
    const [line, width] = [fig.segs[0].a[0] as number, 100 * swing(n)];
    // 山の真ん中と幅が、n 回試したときのものか。線が、青い山の右の端 2.5% の所か
    must([[blue, 50], [red, truth]].every(([f, mid]) => [-2, -1, 1, 2].every((k) => Math.abs((f as Curve)((mid as number) + k * width) / (f as Curve)(mid as number) - Math.exp((-k * k) / 2)) < 1e-6)), `${label} 山の形が合わない`);
    must(Math.abs((line - 50) / width - edge(0.05)) < 1e-3 && fig.segs[0].b[0] === line && fig.fill[0].from === line && fig.fill[0].c === 'red' && fig.fill[0].f(line + 1) === red(line + 1) && Math.abs(Number(told[3]) - line) <= 0.05, label);
    const right = 100 * (area(red, line, truth + 8 * width) / area(red, truth - 8 * width, truth + 8 * width));
    must(Math.round(side === '右' ? right : 100 - right) === Number(part) && Math.abs(right - 100 * above(truth / 100 - 0.5, n)) < 0.02, `${ask} 点線の右は ${right}%`);
    // 問いの割合から引いても、図の面積から出しても同じか
    const got = Math.round(want === '検出力' ? right : 100 - right);
    must((want === '検出力') === (side === '左') && got === 100 - Number(part), ask);
    return got;
  },
  // グラフの曲線を、釣り鐘の面積から計算した検出力と照らしてから読む
  ({ ask, fig }) => {
    const [, truth, asked] = /^図は、本当の勝率が (\d+)% のときの、試す回数と検出力です \(両側 5%、正規分布の近い値\)。(\d+ 回での検出力は約何 %|検出力が \d+% になるのは約何回)？ いちばん近い目もりで答えます。$/.exec(ask)!;
    const { label } = fig;
    const [f, [dx, dy]] = [fig.curves[0].f as Curve, fig.grid as [number, number]];
    const points = [...label.matchAll(/(\d+) 回で約 (\d+)%/g)].map((m) => m.slice(1).map(Number));
    must(label.startsWith(`横が試す回数、縦が検出力のグラフ。本当の勝率は ${truth}%。`) && points.length > 5 && points.every(([n, p], i) => n === dx * (i + 1) && Math.round(f(n)) === p && Math.abs(f(n) - 100 * once(`力 ${truth} ${n}`, () => power(Number(truth) / 100 - 0.5, n))) < 0.02), label);
    /** いちばん近い目もり。目もりの真ん中あたりなら、読む人が迷う */
    const nearest = (v: number, step: number) => { const got = Math.round(v / step) * step; must(Math.abs(v - got) <= step * 0.25, `${ask} ${v} は、目もりのあいだにある`); return got; };
    const given = Number(/\d+/.exec(asked)![0]);
    if (asked.startsWith('検出力')) {
      const got = nearest(crossing((n) => -f(n), -given, 1, fig.x[1]), dx);
      // 読み上げだけを聞いて、いちばん近い所を選んでも同じか
      must([...points].sort((p, q) => Math.abs(p[1] - given) - Math.abs(q[1] - given))[0][0] === got, label);
      return got;
    }
    return nearest(points.find(([n]) => n === given)![1], dy);
  },
  // 問いの式の値が、差とちょうど同じになる回数をはさむ。その回数で、本当に問いのとおりの検出力になるかも見る
  ({ ask, raw }) => {
    const [, goal, truth, gap] = /の検出力は約 (\d+)% です \(正規分布の近い値\)。本当の勝率 (\d+)% と偶然の 50% を見分けるとき、差は ([\d.]+) です。この n は？$/.exec(ask)!.map(Number);
    const form = maths(raw)[1];
    must(/^回数 n で、.+ が差と等しいとき、両側 5% の検出力は/.test(ask) && near(truth / 100 - 0.5, gap), ask);
    const n = Math.round(crossing((v) => calc(form, { n: v }), gap, 1, 1e5));
    must(near(calc(form, { n }), gap) && Math.abs(100 * once(`力 ${truth} ${n}`, () => power(gap, n)) - goal) < 0.5, `${ask} ${n} 回での検出力は ${100 * power(gap, n)}%`);
    return n;
  },
  // 検出力が同じになる回数を、釣り鐘の面積から探す
  ({ ask, raw }) => {
    const [, truth, n, goal, other] = /本当の勝率が (\d+)% なら、(\d+) 回で検出力は約 (\d+)% です。本当の勝率が (\d+)% のとき、検出力を同じにするには何回？$/.exec(ask)!.map(Number);
    must(/^両側 5% の検定です。n 回の勝率の標準偏差は .+ とみます \(正規分布の近い値\)。/.test(ask) && truth !== other, ask);
    must([25, n].every((v) => near(calc(maths(raw)[1], { n: v }), 0.5 / Math.sqrt(v))), `${ask} 標準偏差の式がちがう`);
    const now = once(`力 ${truth} ${n}`, () => power(truth / 100 - 0.5, n));
    must(Math.abs(100 * now - goal) < 0.5, `${ask} 検出力は ${100 * now}%`);
    const got = once(`回数 ${truth} ${n} ${other}`, () => needed(other / 100 - 0.5, now));
    must(near(got / Math.round(got), 1) || Math.abs(got - Math.round(got)) < 1e-4, `${ask} ${got} 回`);
    return Math.round(got);
  },
  ({ ask, opts }) => {
    /** 知っている選択肢だけで、合うものがちょうど 1 つか */
    const right = (yes: string, no: string[]) => only(opts.map((o) => { must(o === yes || no.includes(o), `まだ考えていない選択肢: ${o}`); return o === yes; }));
    const strong = (truth: number, n: number, told: number) => must(Math.round(100 * once(`力 ${truth} ${n}`, () => power(truth / 100 - 0.5, n))) === told, `${ask} 検出力がちがう`);
    // 有意でないのは、「あるとは言えない」まで。検出力が低いほど、見のがしやすい
    const miss = /^(\d+) 回試して、有意になりませんでした。本当の勝率が (\d+)% のとき、(\d+) 回での検出力は約 (\d+)% です \(両側 5%、正規分布の近い値\)。言えることは？$/.exec(ask);
    if (miss) { const [n, truth, again, told] = miss.slice(1).map(Number); must(n === again, ask); strong(truth, n, told); return right('実力があるとは言えない', ['実力は無い', '本当の勝率は、ちょうど 50% である', `実力が無い確率は、約 ${100 - told}% である`]); }
    // 検出力は、本当の勝率を決めたときに、有意になる確率
    const mean = /^本当の勝率が (\d+)% のとき、(\d+) 回での検出力は約 (\d+)% です \(両側 5%、正規分布の近い値\)。この意味は？$/.exec(ask);
    if (mean) { const [truth, n, told] = mean.slice(1).map(Number); strong(truth, n, told); return right(`本当の勝率が ${truth}% なら、${n} 回試すと、約 ${told}% の確率で有意になる`, [`${n} 回試すと、約 ${told}% の回で勝てる`, `${n} 回試せば、実力があるかどうかが必ず分かる`, `${n} 回試して有意になれば、約 ${told}% の確率で実力がある`]); }
    // 線を引き直して、同じ検出力になる回数を比べる
    const level = /^本当の勝率と検出力は変えずに、有意水準を両側 (\d+)% から (\d+)% に変えます。必要な回数は？$/.exec(ask);
    if (level) {
      const [a, b] = level.slice(1).map((v) => Number(v) / 100);
      const more = once(`水準 ${a}`, () => needed(0.1, 0.8, a)) < once(`水準 ${b}`, () => needed(0.1, 0.8, b));
      must(more === edge(a) < edge(b), ask);
      const FALSE = ['変わらない。検出力が同じだから', '変わらない。本当の勝率が同じだから', '増える。まちがって「有る」と言うことが増えるから', '減る。まちがって「有る」と言うことが減るから'];
      return right(more ? '増える。線が、偶然の 50% から遠くなるから' : '減る。線が、偶然の 50% に近くなるから', FALSE);
    }
    // 途中で見るたびに、線を超えた分を取り除いて足す
    const [, step, most] = /^本当の勝率は 50% です。(\d+) 回ごとに、(\d+) 回まで、両側 5% の検定をします。有意になったら止めて「50% ではない」と言います。まちがって言う確率は？$/.exec(ask)!.map(Number);
    must(peeking(step, most) > 0.08, `${ask} ${peeking(step, most)}`);
    return right('5% より大きい。見るたびに、線を超える機会が増えるから', ['5% より小さい。早く止めれば、試す回数が減るから', '0%。本当の勝率は 50% だから', 'ちょうど 5%。線は、いつも両側 5% だから']);
  },
] satisfies Solve[];
