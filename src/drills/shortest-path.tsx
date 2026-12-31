import type { P2 } from '../lib/charts';
import { n, num, pick, type Drill, type Rand } from '../lib/drill';
import { Geo, pt, seg } from '../lib/shapes';
import { range } from '../lib/svg';
import { Web } from '../lib/web';

/** 駅の名前と場所、線でつなぐ 2 駅。0 番が S 駅 */
type Town = { names: string[]; at: P2[]; ways: [number, number][] };
const SMALL: Town = { names: ['S', 'A', 'B', 'G'], at: [[0, 0], [1, 0.8], [1, -0.8], [2, 0]], ways: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3]] };
const LARGE: Town = { names: ['S', 'A', 'B', 'C', 'G'], at: [[0, 0], [1, 1], [1.5, -1], [2, 1], [3, 0]], ways: [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [3, 4], [2, 4]] };
/** S 駅から、X、A、B の 3 駅へ直接行ける町 */
const ROUND: Town = { names: ['S', 'X', 'A', 'B'], at: [[0, 0], [2, 0], [1, 0.9], [1, -0.9]], ways: [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3]] };

/** 線。[駅, 駅, 乗る時間] */
type Road = [a: number, b: number, t: number];
/** 道。通る駅と、時間の合計 */
type Trip = { path: number[]; t: number };
/** S 駅から goal 駅までの、全部の道。同じ駅は 2 回通らない */
const trips = (roads: Road[], goal: number, { path, t }: Trip = { path: [0], t: 0 }): Trip[] => {
  const here = path[path.length - 1];
  if (here === goal) return [{ path, t }];
  return roads.flatMap(([a, b, more]) => {
    if (a !== here && b !== here) return [];
    const to = a === here ? b : a;
    return path.includes(to) ? [] : trips(roads, goal, { path: [...path, to], t: t + more });
  });
};
/** 時間の決め方。全部の道を数え上げて、どの駅へもいちばん早い道が 1 つに決まり、着く時間が全部ちがう組だけを使う */
const lay = (r: Rand, { names, ways }: Town, ok: (best: Trip[], times: number[]) => boolean) => {
  for (;;) {
    const roads = ways.map(([a, b]): Road => [a, b, r.int(1, 9)]);
    const all = names.map((_, i) => trips(roads, i).sort((p, q) => p.t - q.t));
    const best = all.map(([first]) => first);
    const clear = all.every(([first, second]) => !second || first.t < second.t) && new Set(best.map((b) => b.t)).size === names.length;
    if (clear && ok(best, roads.map((road) => road[2]))) return { roads, best, order: range(0, names.length - 1).sort((i, j) => best[i].t - best[j].t) };
  }
};
/** 路線図。done は時間が決まった駅で、青くなる。subs は、点の横の字 */
const map = ({ names, at }: Town, roads: Road[], label: string, done: number[] = [], subs: string[] = []) => (
  <Web max={225} dots={names.map((name, i) => ({ name, at: at[i], sub: subs[i], c: done.includes(i) ? 'blue' : undefined }))} links={roads.map(([a, b, t]) => ({ a, b, name: `${t} 分` }))} label={label} />
);
/** 決まった駅だけを通って、to 駅に着く時間。つながっていなければ Infinity */
const soon = (roads: Road[], best: Trip[], done: number[], to: number) => Math.min(...roads.flatMap(([a, b, t]) => (b === to && done.includes(a) ? [best[a].t + t] : a === to && done.includes(b) ? [best[b].t + t] : [])));

/** a × b のます目の道。S が左下、G が右上 */
const Streets = ({ a, b }: { a: number; b: number }) => (
  <Geo box={[-0.4, -0.4, a + 0.4, b + 0.4]} max={200} label={`横に ${a} つ、たてに ${b} つ並んだ、ます目の線の図。左下の角が S、右上の角が G`} items={[
    ...range(0, b).map((y) => seg([0, y], [a, y], { c: 'soft', w: 3 })), ...range(0, a).map((x) => seg([x, 0], [x, b], { c: 'soft', w: 3 })),
    pt([0, 0], 'S', { d: [-10, -6], c: 'blue' }), pt([a, b], 'G', { d: [10, 6], c: 'red' }),
  ]} />
);
/** 右か上へだけ進んで、横に a、たてに b 進む道の数。左から来る道と、下から来る道を足す */
const rightUp = (a: number, b: number): number => (a && b ? rightUp(a - 1, b) + rightUp(a, b - 1) : 1);

export default [
  // いちばん短い時間。駅の数がいちばん少ない道は、いちばん早い道ではない
  (r) => {
    const town = r.pick([SMALL, LARGE]);
    const goal = town.names.length - 1;
    const { roads, best, order } = lay(r, town, (b) => b[goal].path.length > 3);
    const told = order.slice(1, order.indexOf(goal) + 1).map((i) => {
      const from = best[best[i].path[best[i].path.length - 2]].t;
      return `${town.names[i]} が ${from ? `$${from} + ${best[i].t - from} = ${best[i].t}$` : best[i].t} 分`;
    });
    return num('数字は、となりの駅まで乗る時間です。乗りかえの時間は考えません。S 駅から G 駅まで、いちばん早くて何分？', best[goal].t, `S 駅に近い順に決めると、${told.join('、')}です。道は ${best[goal].path.map((i) => town.names[i]).join(' → ')} です。通る駅がいちばん少ない道よりも、早く着きます。`, { unit: '分', fig: map(town, roads, '駅と、乗る時間の図') });
  },
  // 次に時間が決まる駅
  (r) => {
    const { names } = LARGE;
    const { roads, best, order } = lay(r, LARGE, () => true);
    const k = r.pick([1, 2, 2]);
    const done = order.slice(0, k);
    const rest = range(1, names.length - 1).filter((i) => !done.includes(i));
    const next = order[k];
    const subs = names.map((_, i) => { const t = soon(roads, best, done, i); return done.includes(i) ? `${best[i].t} 分` : t < Infinity ? `仮 ${t} 分` : 'まだ'; });
    return pick('青い駅は、S 駅からのいちばん短い時間が決まった駅です。「仮」は、青い駅だけを通って着く、いちばん短い時間です。時間の短い駅から順に決めるとき、次に決まる駅は？', rest.map((i) => `${names[i]} 駅`), `仮の時間がいちばん小さいのは、${names[next]} 駅の ${best[next].t} 分です。まだ決まっていない駅を先に通ると、そこまでで ${best[next].t} 分より長くかかります。そのあとの時間も 0 以上なので、これより早くは着けません。`, {
      keep: rest.indexOf(next), fig: map(LARGE, roads, `近い駅から順に、時間を決めている途中の図。青い駅は ${done.map((i) => names[i]).join('、')}`, done, subs),
    });
  },
  // 決まった駅を通ると、となりの駅の仮の時間がいくつに直るか
  (r) => {
    const { roads, best } = lay(r, ROUND, (_, [x, a, b, p, q]) => x < Math.min(a, b) && (x + p < a || x + q < b));
    const [x, a, b, p, q] = roads.map((road) => road[2]);
    const told = ([['A', a, p], ['B', b, q]] as const).map(([name, was, more]) => `${name} 駅は $${x} + ${more} = ${x + more}$ 分で、${was} 分より${x + more < was ? '早いので直します。' : `遅いので、${was} 分のままです。`}`);
    return num(`「仮」は、S 駅から直接乗ったときの時間です。いま、X 駅が ${x} 分に決まりました。X 駅を通る行き方とくらべ、早いほうを新しい仮の時間にします。A 駅と B 駅は、それぞれ何分？`, [best[2].t, best[3].t], told.join(''), {
      parts: [['A 駅は', '分'], ['B 駅は', '分']], fig: map(ROUND, roads, '近い駅から順に、時間を決めている途中の図。青い駅は S、X', [0, 1], ['0 分', `${x} 分`, `仮 ${a} 分`, `仮 ${b} 分`]),
    });
  },
  // 道の数と、点の数
  (r) => {
    const [a, b] = r.shuffle(r.pick([[2, 2], [3, 2], [3, 3], [4, 2], [4, 3], [5, 2], [5, 3], [4, 4], [5, 4], [5, 5]]));
    const [all, spots] = [rightUp(a, b), (a + 1) * (b + 1)];
    return num('図の線が道です。S から G まで、右か上へだけ進む道は何通り？ また、たての線と横の線が出合う点 (S、G、角もふくむ) は何個？', [all, spots], `右へ ${a} 回、上へ ${b} 回を並べる順番の数なので、道は $_{${a + b}}C_${a} = ${all}$ 通りです。点は $${a + 1} × ${b + 1} = ${spots}$ 個です。ます目が増えると、道の数のほうが、ずっと急に増えます。`, { parts: [['道は', '通り'], ['点は', '個']], fig: <Streets a={a} b={b} /> });
  },
  // 近い順に決めてよいわけ。または、負の数があると使えないこと
  (r) => {
    if (r.pick([true, false])) {
      const [one, two, three] = r.shuffle(['A', 'B', 'C']);
      const [s, t, u] = r.some(3, 2, 12).sort((a, b) => a - b);
      const rest = [two, three].sort();
      const told = ['A', 'B', 'C'].map((name) => `${name} 駅が ${{ [one]: s, [two]: t, [three]: u }[name]} 分`).join('、');
      return pick(`どの線の時間も 0 以上です。仮の時間は、${told}で、ほかの駅はまだ分かりません。${one} 駅を ${s} 分と決めてよいのは、なぜ？`, [
        `${rest[0]} 駅か ${rest[1]} 駅を先に通ると、そこまでで ${t} 分以上かかるから`, `${one} 駅へ行く道を全部調べて、${s} 分がいちばん早かったから`, `${one} 駅へは、ほかのどの駅よりも、通る駅の数が少ないから`, `${one} 駅は、路線図の中で、S 駅のいちばん近くにあるから`,
      ], `${one} 駅へのほかの道は、まだ決まっていない ${rest[0]} 駅か ${rest[1]} 駅を、先に通ります。そこまでで ${t} 分以上かかり、そのあとの時間も 0 以上なので、${s} 分より早くは着けません。だから、残りの道は調べなくて済みます。`);
    }
    const a = r.int(3, 8);
    const [b, ans] = [a + r.int(1, 4), r.int(1, a - 1)];
    return num('矢印の数字は、車が使う電気の量です。B から A へは下り坂で、電気が戻るので、負の数です。S から A まで、使う量はいちばん少なくていくつ？', ans, `直接行くと ${a}、B を通ると $${b} − ${b - ans} = ${ans}$ です。近い順に決めると、A を先に ${a} と決めてしまい、${ans} を見落とします。この決め方が必ず正しいと言えるのは、どの線の数も 0 以上のときです。`, {
      fig: <Web arrow max={200} dots={[{ name: 'S', at: [0, 0] }, { name: 'A', at: [2, 0] }, { name: 'B', at: [1, 0.9] }]} links={[{ a: 0, b: 1, name: n(a) }, { a: 0, b: 2, name: n(b) }, { a: 2, b: 1, name: n(ans - b) }]} label="場所と、そのあいだで使う電気の量の図" />,
    });
  },
] satisfies Drill;
