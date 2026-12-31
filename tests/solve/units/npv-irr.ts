import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { along, shown } from './lib/money';
import { worth, zeros } from './lib/prices';

const num = (s: string) => Number(s.replace('−', '-'));
/** いま now 万円 (出る額は負の数)、1 年後から順に flows 万円が動くときの、年 r% で割り引いた差し引き。受け取りごとに、1 年ずつ戻す */
const total = (now: number, flows: number[]) => (r: number) => now + worth(flows, r);
/** 差し引きが 0 になる率 (%) を、全部。因数分解はせず、0 を横切る所をさがす */
const roots = (f: (r: number) => number) => zeros(f, -90, 400, 500);
/** 0 になる率が 1 つだけのときの、その率 */
const root = (f: (r: number) => number, what: string) => {
  const all = roots(f);
  must(all.length === 1, `0 になる率が ${all.length} 個ある: ${what}`);
  return all[0];
};
/** 0% から 100% までのグラフの形を、図の説明と同じ言葉にする。0 を横切る回数と、始まりの向きと、上がり下がりで決める */
const shape = (f: (r: number) => number) => {
  const high = along(f, 0, 100, 100);
  const step = high.slice(1).map((v, i) => v - high[i]);
  const cross = zeros(f, 0, 100, 100).length;
  const turns = step.slice(1).filter((s, i) => s > 0 !== step[i] > 0).length;
  if (cross === 1 && turns === 0) return step[0] < 0 ? '0 の線より上から始まり、下へ出る、右下がりの曲線' : '0 の線より下から始まり、上へ出る、右上がりの曲線';
  must(cross === 2 && turns === 1, `まだ考えていない形: 0 を ${cross} 回横切り、${turns} 回折り返す`);
  return high[0] < 0 ? '山の形。0 の線より下から始まり、上へ出て、また下へ出る' : '谷の形。0 の線より上から始まり、下へ出て、また上へ出る';
};

export default [
  ({ ask }) => {
    const m = /^いま (\d+) 万円を出し、1 年後に ([\d.]+) 万円、2 年後に ([\d.]+) 万円が入ります。年 (\d+)% で割り引いた NPV \(いまの額に直した、入る額 − 出る額\) は何万円？ ([\d.]+)² = ([\d.]+) です。$/.exec(ask)!.slice(1).map(Number);
    must(near(m[4], 1 + m[3] / 100) && near(m[4] * m[4], m[5]), ask);
    return total(-m[0], [m[1], m[2]])(m[3]);
  },
  ({ ask }) => {
    const m = /^いま (\d+) 万円を出し、1 年後に ([\d.]+) 万円、2 年後に ([\d.]+) 万円が入ります。1 年の倍率を x とすると、(\d+)x² − ([\d.]+)x − ([\d.]+) = 0 です。NPV が 0 になる率 \(IRR\) は、年何 %？$/.exec(ask)!.slice(1).map(Number);
    const rate = root(total(-m[0], [m[1], m[2]]), ask);
    // 書いてある式も、その倍率で 0 になる
    const x = 1 + rate / 100;
    must(Math.abs(m[3] * x * x - m[4] * x - m[5]) < 1e-9 * m[0] && [0, 1, 2].every((k) => m[k] === m[k + 3]), `式が合わない: ${ask}`);
    return rate;
  },
  // グラフの高さを 1 年ずつ戻して作り直し、図と説明に照らしてから、0 を横切る所の近くの整数を取る
  ({ ask, fig }) => {
    const m = /^図は、いま (\d+) 万円を出し、1 年後から毎年 ([\d.]+) 万円が (\d+) 回入るときの、割り引く率と NPV のグラフです。IRR \(NPV が 0 になる率\) は、年約何 %？整数で答えます。$/.exec(ask)!.slice(1).map(Number);
    const f = total(-m[0], Array.from({ length: m[2] }, () => m[1]));
    const { label } = fig;
    const said = /^横が割り引く率、縦が NPV のグラフ。右下がりの曲線で、(.+)$/.exec(label)![1].split('、').map((s) => /^(\d+)% で約 (−?[\d.]+)$/.exec(s)!.slice(1).map(num));
    must(said.length === 17 && said.every(([r, v], i) => r === i && shown(v, f(r))), `説明の数がちがう: ${label}`);
    const [left, right] = fig.x;
    must(left === 0 && right === 16 && fig.curves.length === 1 && along((r) => r, 0, 16, 32).every((r) => near(fig.curves[0].f(r), f(r))), `曲線がちがう: ${label}`);
    must(f(left) < fig.y[1] && f(right) > fig.y[0], `曲線が図の外へ出る: ${label}`);
    const rate = root(f, ask);
    const whole = Math.round(rate);
    must(Math.abs(rate - whole) < 0.1 && whole > left && whole < right && fig.grid[0] === 1, `目もりから読めない ${rate}: ${ask}`);
    // 説明の数だけで解く人も、0 にいちばん近い率を選べば、同じ答えになる
    const best = Math.min(...said.map(([, v]) => Math.abs(v)));
    must(said.filter(([, v]) => Math.abs(v) === best).map(([r]) => r).join() === `${whole}`, `説明の数で選ぶと、ちがう答えになる: ${label}`);
    return whole;
  },
  // 2 つの案を、それぞれ計算する。IRR も 0 を横切る所をさがす
  ({ ask, fig, opts }) => {
    const m = /^いま (\d+) 万円を出す案が 2 つあります。A は (\d) 年後に ([\d.]+) 万円、B は (\d) 年後に ([\d.]+) 万円が入ります。図で、年 (\d+)% で割り引いた NPV が大きい案と、IRR が高い案は？$/.exec(ask)!.slice(1).map(Number);
    const [f, g] = [[m[1], m[2]], [m[3], m[4]]].map(([year, got]) => total(-m[0], Array.from({ length: year }, (_, i) => (i === year - 1 ? got : 0))));
    const at = m[5];
    const [ra, rb] = [root(f, ask), root(g, ask)];
    const { label } = fig;
    const [, a, b, cross] = /^横が割り引く率、縦が NPV のグラフ。A は (.+)。B は (.+)。2 本は (\d+)% で交わる$/.exec(label)!;
    ([[a, f, ra], [b, g, rb]] as const).forEach(([list, h, zero]) => {
      const items = list.split('、').map((s) => /^(約 )?([\d.]+)% で(約)? (−?[\d.]+)$/.exec(s)!);
      must(items.length === (at ? 3 : 2) && Number(items[0][2]) === 0 && (!at || Number(items[1][2]) === at), `説明の率がちがう: ${label}`);
      items.slice(0, -1).forEach((s) => must(s[1] === undefined && (s[3] ? shown(num(s[4]), h(Number(s[2]))) : Math.abs(num(s[4]) - h(Number(s[2]))) < 1e-9), `説明の数がちがう ${s[0]}: ${label}`));
      const last = items.at(-1)!;
      must(num(last[4]) === 0 && (last[1] ? shown(Number(last[2]), zero) : Math.abs(Number(last[2]) - zero) < 1e-6), `0 になる率がちがう ${zero}: ${label}`);
    });
    must(Math.abs(f(Number(cross)) - g(Number(cross))) < 1e-9, `交わる率がちがう: ${label}`);
    const mine = (r: number) => [f, g].map((h) => h(r));
    must(fig.curves.length === 2 && along((r) => r, fig.x[0], fig.x[1], 30).every((r) => mine(r).every((v, k) => near(fig.curves[k].f(r), v))), `曲線がちがう: ${label}`);
    // 図の中の A と B の字は、同じ名前の曲線のほうに近い
    must(fig.segs.length === 2 && fig.segs.every((s: { a: number[]; name: string }) => { const away = mine(s.a[0]).map((v) => Math.abs(v - s.a[1])); return away['AB'.indexOf(s.name)] < away['BA'.indexOf(s.name)]; }), `曲線の名前が、ちがう曲線の近くにある: ${label}`);
    // 差が、図の幅と高さの 3% より大きく、目で見分けられる
    must(Math.abs(f(at) - g(at)) > 0.03 * (fig.y[1] - fig.y[0]) && Math.abs(ra - rb) > 0.03 * (fig.x[1] - fig.x[0]) && [ra, rb, at].every((r) => r >= fig.x[0] && r < fig.x[1]), `2 つの案が近すぎる ${[f(at), g(at), ra, rb]}: ${ask}`);
    const [big, high] = [f(at) > g(at) ? 'A' : 'B', ra > rb ? 'A' : 'B'];
    const TRUE: Record<string, boolean> = { 'どちらも A': big === 'A' && high === 'A', 'どちらも B': big === 'B' && high === 'B', 'NPV は A、IRR は B': big === 'A' && high === 'B', 'NPV は B、IRR は A': big === 'B' && high === 'A' };
    return only(opts.map((o) => { must(o in TRUE, `まだ考えていない選択肢: ${o}`); return TRUE[o]; }));
  },
  // 本当の差し引きを何倍かに縮めたグラフを選ぶ。形の言葉でも選び、同じ図になることを見る
  ({ ask, figs }) => {
    const m = /^いま (\d+) 万円を(出し|借り)、1 年後に ([\d.]+) 万円(が入り|)、2 年後に(?: |(片付けの費用 ))([\d.]+) 万円(が入ります|を返します|を出します)。横を割り引く率 \(0% から 100%\)、縦を NPV にしたグラフは？$/.exec(ask)!;
    const [now, one, two] = [m[1], m[3], m[6]].map(Number);
    must((m[2] === '借り') === (m[7] === 'を返します') && (m[5] !== undefined) === (m[7] === 'を出します') && (m[4] !== '') === (m[5] !== undefined), ask);
    const f = m[2] === '借り' ? total(now, [-one, -two]) : total(-now, [one, m[5] ? -two : two]);
    must(figs.length === 4 && figs.every((g) => g.x[0] === 0 && g.x[1] === 100 && g.y[0] < 0 && g.y[1] > 0 && g.curves.length === 1), ask);
    figs.forEach((g) => must(shape(g.curves[0].f) === g.label, `図と説明がちがう: ${g.label}`));
    const words = shape(f);
    // 0% での高さで倍率をそろえると、ほかの率でも全部同じ高さになる
    const same = figs.map((g) => { const k = g.curves[0].f(0) / f(0); return k > 0 && along((r) => r, 0, 100, 25).every((r) => Math.abs(g.curves[0].f(r) - k * f(r)) < 1e-9); });
    must(figs.map((g) => g.label === words).join() === same.join(), `形の言葉と、曲線の高さとで、選ぶ図がちがう: ${ask}`);
    return only(same);
  },
] satisfies Solve[];
