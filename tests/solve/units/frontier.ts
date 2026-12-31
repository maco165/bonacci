import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { num, run } from './lib/moves';

/** 1 つの点。[揺れ, 収益率の平均] (%) */
type Spot = [number, number];

/**
 * A が share%、残りが B の点。揺れの公式は使わない。
 * A と B は、それぞれ「平均 + 揺れ」か「平均 − 揺れ」になるとし、4 通りの起きやすさを相関から決める。
 * 年の始めの 100 を分けて 4 通りに動かし、4 つの結果を 2 つずつくらべて、散らばりを出す
 */
const mix = (a: Spot, b: Spot, share: number, relation: number): Spot => {
  const ends = WAYS.map(([p, q]) => run(share, [a[1] + p * a[0]]) + run(100 - share, [b[1] + q * b[0]]) - 100);
  const chance = WAYS.map(([p, q]) => (1 + p * q * relation) / 4);
  let [apart, middle] = [0, 0];
  for (let i = 0; i < 4; i++) { middle += ends[i] * chance[i]; for (let j = 0; j < i; j++) apart += chance[i] * chance[j] * (ends[i] - ends[j]) ** 2; }
  return [Math.sqrt(apart), middle];
};
const WAYS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const kept = new Map<string, Spot[]>();
/** A が 0%、1%、2%、…、100% の点を全部。step を書くと、その幅の分だけ */
const every = (a: Spot, b: Spot, relation = 0, step = 1) => {
  const key = `${a}/${b}/${relation}/${step}`;
  if (!kept.has(key)) { const all: Spot[] = []; for (let share = 0; share <= 100; share += step) all[share] = mix(a, b, share, relation); kept.set(key, all); }
  return kept.get(key)!;
};
/** 揺れがいちばん小さい割合。1% 大きくしても小さくしても揺れが同じだけ増えるので、底はちょうどその割合にある */
const lowest = (all: Spot[]) => {
  const at = all.reduce((k, p, i) => (p[0] < all[k][0] ? i : k), 0);
  must(at > 0 && at < 100 && near(all[at - 1][0], all[at + 1][0]), `揺れがいちばん小さい割合が、${at}% からずれている`);
  return at;
};

const alike = (p: number[], q: number[]) => p.length === q.length && p.every((v, i) => near(v, q[i]));
const STEPS = Array.from({ length: 21 }, (_, i) => i * 5);
/** 図に描いた曲線が、混ぜた点の並びと同じか。5% ごとに照らす。t が A の割合でも、B の割合でもよい */
const drawn = (p: (t: number) => number[], all: Spot[]) => STEPS.every((k) => alike(p(k), all[k])) || STEPS.every((k) => alike(p(100 - k), all[k]));
/** 説明の中の点「(約 16.8, 6)」を、書いてある順に */
const dots = (s: string) => [...s.matchAll(/\((約 )?([\d.]+), ([\d.]+)\)/g)].map((m) => ({ rough: !!m[1], at: [Number(m[2]), Number(m[3])] as Spot }));
/** 説明の数が、計算した数と合うか。「約」が付くのは、小数第 1 位までで書けないときだけ */
const says = (rough: boolean, told: number, v: number) => (rough ? Math.abs(v - told) <= 0.05 && !near(v, told) : near(v, told));
const fits = ({ rough, at }: { rough: boolean; at: Spot }, v: number[]) => says(rough, at[0], v[0]) && near(at[1], v[1]);
/** 図の点を、名前から */
const named = (points: { name: string; at: number[] }[], name: string) => points.find((p) => p.name === name)!.at;

const SCENE = '図は、A と B を混ぜるときの、揺れ (横) と収益率の平均 (縦) の例です。';

export default [
  // 年の始めの額を分けて、4 通りに動かす
  ({ ask }) => {
    const [, sa, ma, sb, mb, wa, wb] = /^例として、1 年の収益率は、A の揺れ \(標準偏差\) が (\d+)%、平均が (\d+)%、B の揺れが (\d+)%、平均が (\d+)% で、相関は 0 とします。年の始めに A を (\d+)%、B を (\d+)% 混ぜると、揺れと平均は何 %？$/.exec(ask)!.map(Number);
    must(wa + wb === 100, ask);
    return mix([sa, ma], [sb, mb], wa, 0);
  },
  // 割合を 1% ずつ動かして、揺れが問いの数になる点を全部さがし、平均が高いほうを取る。図の曲線の上でも、同じようにさがす
  ({ ask, fig }) => {
    const [, scene, target] = /^(.+?。)揺れが (\d+)% になる混ぜ方は、2 つあります。平均が高いほうの、平均は何 %？$/.exec(ask)!;
    must(scene === SCENE && /^A だけの点は \S+ \S+\)、B だけの点は \S+ \S+\)。曲線は A から左へふくらみ、右上へ曲がって \S+ \S+\) を通り、B へ続く$/.test(fig.label), `${ask} ${fig.label}`);
    const [a, b, through] = dots(fig.label);
    const all = every(a.at, b.at);
    const best = (list: number[][]) => { const same = list.filter((p) => near(p[0], Number(target))); must(same.length === 2, `揺れが ${target}% の混ぜ方は ${same.length} つ: ${fig.label}`); return Math.max(...same.map((p) => p[1])); };
    const answer = best(all);
    const { p } = fig.curves[0];
    must(drawn(p, all) && near(best(all.map((_, k) => p(k))), answer), `${fig.label} と、図の曲線`);
    must(alike(named(fig.points, 'A'), a.at) && alike(named(fig.points, 'B'), b.at) && fits(through, [Number(target), answer]) && all[99][0] < all[100][0] && b.at[1] > a.at[1], `${fig.label}、計算では (${target}, ${answer})`);
    // 読み取る点は、ます目の角にある
    must([Number(target) / fig.grid[0], answer / fig.grid[1]].every((v) => near(v, Math.round(v))), `(${target}, ${answer}) は、ます目の角に無い`);
    return answer;
  },
  // A だけ、B だけの揺れと平均から、全部の割合の点を作り直して、揺れがいちばん小さい所をさがす
  ({ ask, fig }) => {
    const [, scene, ma, mb] = /^(.+?。)点の横の字は、A の割合です。平均は A だけなら (\d+)%、B だけなら (\d+)% です。揺れがいちばん小さい点の、A の割合と平均は？$/.exec(ask)!;
    const [, list, top] = /^A の割合ごとの揺れは、(.+)。(上|下)の端が A だけ、(?!\2)[上下]の端が B だけの点$/.exec(fig.label)!;
    const told = list.split('、').map((s) => { const [, share, rough, v] = /^(\d+)% で(?: |(約 ))([\d.]+)$/.exec(s)!; return { share: Number(share), rough: !!rough, v: Number(v) }; });
    must(scene === SCENE && told[0].share === 0 && told.at(-1)!.share === 100 && (top === '上') === Number(ma) > Number(mb), `${ask} ${fig.label}`);
    const all = every([told.at(-1)!.v, Number(ma)], [told[0].v, Number(mb)]);
    const at = lowest(all);
    must(told.every(({ share, rough, v }) => says(rough, v, all[share][0])) && drawn(fig.curves[0].p, all), `${fig.label}、計算では ${told.map(({ share }) => all[share][0])}`);
    must(fig.points.length === told.length && told.every(({ share }) => alike(named(fig.points, `${share}%`), all[share])), `${fig.label} と、図の点`);
    // 説明の近い値だけで選んでも、同じ点になる
    const least = Math.min(...told.map((p) => p.v));
    must(told.filter((p) => p.v === least).length === 1 && told.find((p) => p.v === least)!.share === at, `${fig.label}、計算では ${at}%`);
    return [at, all[at][1]];
  },
  // P より平均の高い点を全部見て、揺れが P より大きくならない点があるかを調べる。わけも、1 つずつ確かめる
  ({ ask, opts, fig }) => {
    must(ask === `${SCENE}点 P から割合を変えて、揺れを大きくせずに、平均を上げられる？` && /^A だけの点は \S+ \S+\)、B だけの点は \S+ \S+\)。曲線は左へふくらみ、いちばん左は \((?:約 )?\S+ \S+\)。点 P は \((?:約 )?\S+ \S+\)$/.test(fig.label), `${ask} ${fig.label}`);
    const [a, b, left, spot] = dots(fig.label);
    const all = every(a.at, b.at);
    const p = all.find((v) => near(v[1], spot.at[1]))!;
    must(fits(spot, p) && fits(left, all[lowest(all)]) && drawn(fig.curves[0].p, all), `${fig.label}、計算では、いちばん左が (${all[lowest(all)]})、P が (${p})`);
    must(alike(named(fig.points, 'A'), a.at) && alike(named(fig.points, 'B'), b.at) && alike(named(fig.points, 'P'), p), `${fig.label} と、図の点`);
    const above = all.filter((v) => v[1] > p[1] && !near(v[1], p[1]));
    const can = above.some((v) => v[0] <= p[0]);
    const reasons: Record<string, boolean> = {
      'できない。P は、揺れがいちばん小さい点である': !can && all.every((v) => v[0] >= p[0]),
      'できない。平均を上げると、揺れも大きくなる': !can && above.every((v) => v[0] > p[0]),
      'できる。A の割合を増やすと、平均が上がる': can && a.at[1] > b.at[1],
      // P より上の点の揺れは、P より小さい所から、P と同じかそれより大きい所まで、とぎれずに続く
      'できる。真上に、揺れが同じで平均の高い点がある': can && above.some((v) => v[0] >= p[0] || near(v[0], p[0])),
    };
    must(opts.length === 4 && opts.every((o) => o in reasons), opts.join(' / '));
    return only(opts.map((o) => reasons[o]));
  },
  // 相関の分だけ、4 通りの起きやすさを変えて曲線を作り直し、同じ曲線の図を選ぶ
  ({ ask, figs }) => {
    const relation = num(/^点線は、相関 0 の A と B を混ぜるときの、揺れ \(横\) と収益率の平均 \(縦\) です。A と B の揺れと平均は変えずに、相関を (−?[\d.]+) にしたときの曲線 \(青\) は？$/.exec(ask)![1]);
    const seen = figs.map((f) => {
      const { label } = f;
      must(/^\S+ \S+\) と \S+ \S+\) を結ぶ線。A が 50% の所は、点線では \(.+?\)、青い線では \(.+?\)$/.test(label), label);
      const [a, b, dotted, blue] = dots(label);
      const [plain, other] = f.curves.map((c: { p: (t: number) => number[] }) => c.p) as ((t: number) => number[])[];
      must(f.curves[0].dash && drawn(plain, every(a.at, b.at, 0, 5)) && fits(dotted, plain(50)) && fits(blue, other(50)) && alike(f.points[0].at, a.at) && alike(f.points[1].at, b.at), `${label} と、図の線`);
      const want = every(a.at, b.at, relation, 5);
      return { right: drawn(other, want), byWord: fits(blue, want[50]), middle: other(50), label };
    });
    const at = only(seen.map((s) => s.right));
    must(only(seen.map((s) => s.byWord)) === at, `${ask} 説明の数だけで選ぶと、ちがう図になる`);
    // ほかの 3 つは、真ん中の点が、図の幅か高さの 1 割より大きくはなれている
    const [{ middle: [x, y] }, { x: [, wide], y: [, high] }] = [seen[at], figs[at]];
    must(seen.every((s, i) => i === at || Math.hypot((s.middle[0] - x) / wide, (s.middle[1] - y) / high) > 0.1), `${ask} 形の近い図がある: ${seen.map((s) => s.label).join(' / ')}`);
    return at;
  },
] satisfies Solve[];
