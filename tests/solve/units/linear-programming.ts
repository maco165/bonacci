import type { Shown } from '../asked';
import type { Solve } from '../check';
import { points as spots } from './lib/arrows';
import { must, near, only } from './lib/calc';

type P = number[];
/** 条件 ax + by ≤ c。least なら ≥ */
type Rule = { a: number; b: number; c: number; least?: boolean };
const value = ({ a, b }: { a: number; b: number }, [x, y]: P) => a * x + b * y;
const holds = (r: Rule, p: P) => (r.least ? value(r, p) > r.c - 1e-9 : value(r, p) < r.c + 1e-9);
/** 箱の数は 0 以上 */
const FLOOR: Rule[] = [{ a: 1, b: 0, c: 0, least: true }, { a: 0, b: 1, c: 0, least: true }];
/** 文の「3x + y」の、x と y に掛ける数 */
const coef = (s: string) => (s ? Number(s) : 1);
const same = (p: P, q: P) => near(p[0], q[0]) && near(p[1], q[1]);

/** 境目の直線の上の 2 点 */
const ends = ({ a, b, c }: Rule): [P, P] => (a && b ? [[c / a, 0], [0, c / b]] : a ? [[c / a, 0], [c / a, 1]] : [[0, c / b], [1, c / b]]);
/** 境目の直線の交わる点。1 本目の上を進み、2 本目の値がちょうど c になる所で止まる。平行なら無い */
const meet = (p: Rule, q: Rule): P[] => {
  const [u, v] = ends(p);
  const [from, to] = [value(q, u), value(q, v)];
  if (near(from, to)) return [];
  const t = (q.c - from) / (to - from);
  return [[u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]];
};
/** 範囲の角。境目の直線の交わる点を全部出して、どの条件も満たすものだけを残す */
const corners = (rules: Rule[]) => {
  const all = rules.flatMap((p, i) => rules.slice(i + 1).flatMap((q) => meet(p, q))).filter((c) => rules.every((r) => holds(r, c)));
  return all.filter((c, i) => all.findIndex((d) => same(c, d)) === i);
};
/** 4 つの角を、6 分の 1 きざみの重みで混ぜた点。へこみの無い四角形の、辺の上と内側にちらばる */
const MIX = [0, 1, 2, 3, 4, 5, 6].flatMap((i) => [0, 1, 2, 3, 4, 5, 6].flatMap((j) => [0, 1, 2, 3, 4, 5, 6].map((k) => [i, j, k, 6 - i - j - k]))).filter((w) => w[3] >= 0);
const inside = (four: P[]) => MIX.map((w) => [0, 1].map((k) => w.reduce((s, v, i) => s + v * four[i][k], 0) / 6));

/** 図の青い四角形の角。説明の角と、描いた角が同じで、2 つずつの隣どうしが 1 つの辺になっているか */
const shape = ({ label, polys }: Shown, rules?: Rule[]) => {
  const [, told] = /^青い範囲は、角が (.+?) の四角形。/.exec(label)!;
  const four: P[] = polys[0].at;
  must(polys.length === 1 && four.length === 4 && spots(told).every((p, i) => same(p, four[i])) && spots(told).length === 4, `角の説明と図: ${label}`);
  if (rules) outline(four, rules, label);
  return four;
};
/** 条件から出した角と、描いた四角形が同じか。隣どうしの角は、同じ境目の上にある */
const outline = (four: P[], rules: Rule[], label: string) => {
  const mine = corners(rules);
  must(mine.length === 4 && mine.every((c) => four.some((d) => same(c, d))), `範囲の角: ${label} / ${JSON.stringify(mine)}`);
  must(four.every((c, i) => rules.some((r) => [c, four[(i + 1) % 4]].every((d) => near(value(r, d), r.c)))), `角の順番: ${label}`);
};
/** 名前の付いた線が、その条件の境目か */
const drawn = (fig: Shown, name: string, r: Rule) => {
  const line = fig.curves.filter((c: { name?: string }) => c.name === name);
  must(line.length === 1 && [0, 1, 2.5].every((x) => near(value(r, [x, line[0].f(x)]), r.c)), `${name}の線: ${fig.label}`);
};

const FLOUR_WORK = String.raw`^パンを x 箱、ケーキを y 箱作ります。粉は (\d*)x \+ (\d*)y ≤ (\d+) \(kg\)、作業は (\d*)x \+ (\d*)y ≤ (\d+) \(時間\) です。`;
/** 粉と作業の条件と、文の残り */
const makes = (ask: string) => {
  const m = new RegExp(`${FLOUR_WORK}(.+)$`).exec(ask)!;
  const [flour, work]: Rule[] = [{ a: coef(m[1]), b: coef(m[2]), c: Number(m[3]) }, { a: coef(m[4]), b: coef(m[5]), c: Number(m[6]) }];
  return { flour, work, rest: m[7] };
};
const PROFIT = String.raw`^パン x 箱とケーキ y 箱のもうけは、(\d*)x \+ (\d*)y \(千円\) です。`;

export default [
  // 1 つ作るごとに、使う量を足していく。範囲に入る組が、どの x と y でも、選択肢の式と同じになるものをさがす
  ({ ask, opts, fig }) => {
    const [, first, second] = /^(?:(パン|いす)を x (?:箱|脚)、(ケーキ|机)を y (?:箱|台)作ります。表は、1 (?:箱|つ)に使う量と、使える量です|おかず (?:A) を x 皿、(?:B) を y 皿食べます。表は、1 皿に入っている量と、とりたい量です \(作った数です\))。x ≥ 0, y ≥ 0 のほかに要る条件は？$/.exec(ask)!;
    const { label, cols, rows, least } = fig;
    must(cols[1] === (first ?? 'A') && cols[2] === (second ?? 'B') && least === !first, label);
    const told = [...label.matchAll(/([^。]+?) \([^)]+\): 1 (?:箱|つ|皿)に、([^ ]+) (\d+)、([^ ]+) (\d+)。(使える|とりたい)量は (\d+) (まで|以上)/g)];
    must(told.length === 2 && told.every((t, i) => t[2] === cols[1] && t[4] === cols[2] && [t[3], t[5], t[7]].every((v, k) => Number(v) === rows[i][k]) && (t[6] === 'とりたい') === least && (t[8] === '以上') === least), label);
    const SIZE = 26;
    // 使った量の表。1 つ増えるごとに足す
    const used = rows.map(([a, b]: P) => { const t = [[0]]; for (let x = 0; x < SIZE; x++) { if (x) t.push([t[x - 1][0] + a]); for (let y = 1; y < SIZE; y++) t[x].push(t[x][y - 1] + b); } return t; });
    const right = (x: number, y: number) => rows.every((row: P, i: number) => (least ? used[i][x][y] >= row[2] : used[i][x][y] <= row[2]));
    return only(opts.map((o) => {
      const rules = o.split(', ').map((s): Rule => { const m = /^(\d*)x \+ (\d*)y ([≤≥]) (\d+)$/.exec(s)!; return { a: coef(m[1]), b: coef(m[2]), c: Number(m[4]), least: m[3] === '≥' }; });
      must(rules.length === 2, o);
      for (let x = 0; x < SIZE; x++) for (let y = 0; y < SIZE; y++) if (rules.every((r) => holds(r, [x, y])) !== right(x, y)) return false;
      return true;
    }));
  },
  // 粉をちょうど使い切る組を、全部ためす。その中で、作業もちょうどのものは 1 つだけ
  ({ ask, fig }) => {
    const { flour, work, rest } = makes(ask);
    must(rest === '粉も作業もちょうど使い切るのは、何箱ずつ？', ask);
    const both: P[] = [];
    for (let x = 0; x <= 40; x++) for (let y = 0; y <= 40; y++) if (value(flour, [x, y]) === flour.c && value(work, [x, y]) === work.c) both.push([x, y]);
    must(both.length === 1 && meet(flour, work).every((p) => same(p, both[0])), ask);
    // 説明には、答えになる角の数を書かない。ほかの 3 つの角は、書いてあるとおり
    const { label } = fig;
    const told = /^青い範囲は、粉の線と作業の線の、どちらの下にもある所。角は (.+) と、2 本の線が交わる所$/.exec(label)!;
    outline(fig.polys[0].at, [...FLOOR, flour, work], label);
    must(spots(told[1]).length === 3 && fig.polys[0].at.every((c: P) => same(c, both[0]) !== spots(told[1]).some((d) => same(c, d))), label);
    must(!label.includes(`(${both[0].join(', ')})`), `答えが説明に出ている: ${label}`);
    must(Number(fig.xt[0][1]) === fig.xt[0][0] && Number(fig.yt[0][1]) === fig.yt[0][0] && [[fig.xt[0][0], 0], [0, fig.yt[0][0]]].every((p) => spots(told[1]).some((d) => same(p, d))), `軸の目もり: ${label}`);
    drawn(fig, '粉', flour);
    drawn(fig, '作業', work);
    return both[0];
  },
  // 使える量から、1 箱作るごとに引いていく
  ({ ask, fig }) => {
    const { flour, work, rest } = makes(ask);
    const p = /^図の点 P\((\d+), (\d+)\) の作り方では、粉と作業は、それぞれどれだけ余る？$/.exec(rest)!.slice(1).map(Number);
    const { label } = fig;
    const four = shape(fig, [...FLOOR, flour, work]);
    must(four.length === 4 && label.endsWith(`。点 P は (${p.join(', ')})`) && fig.points.length === 1 && same(fig.points[0].at, p), label);
    drawn(fig, '粉', flour);
    drawn(fig, '作業', work);
    const left = [flour, work].map(({ a, b, c }) => { for (let i = 0; i < p[0]; i++) c -= a; for (let i = 0; i < p[1]; i++) c -= b; return c; });
    must(left.every((v) => v >= 0), `作れない点: ${ask}`);
    return left;
  },
  // 範囲の中の点を全部くらべる。1 つの角だけか、辺の全体かは、途中の点でも見る
  ({ ask, opts, fig, figs }) => {
    const [, a, b, rest] = new RegExp(`${PROFIT}(.+)$`).exec(ask)!;
    const profit = { a: coef(a), b: coef(b) };
    /** 赤い線の上で同じもうけ k と、描いた線が合っているか */
    const level = (f: Shown, kind: string) => {
      const m = new RegExp(`。赤い${kind}は (\\d*)x \\+ (\\d*)y = ([\\d.]+)$`).exec(f.label)!;
      const [line] = f.curves.filter((c: { c: string }) => c.c === 'red');
      const k = Number(m[3]);
      must(coef(m[1]) === profit.a && coef(m[2]) === profit.b && [line.from ?? 0, 1, line.to ?? 2].every((x) => near(value(profit, [x, line.f(x)]), k)), `赤い線: ${f.label}`);
      return k;
    };
    if (opts.length) {
      must(rest === '作れるのは青い範囲で、赤い点線の上では、もうけが同じです。もうけがいちばん大きいのは？', ask);
      level(fig, '点線');
      const all = inside(shape(fig));
      const best = Math.max(...all.map((p) => value(profit, p)));
      const winners = all.filter((p) => near(value(profit, p), best));
      return only(opts.map((o) => {
        const ps = spots(o);
        if (o.endsWith(' だけ')) { must(ps.length === 1, o); return winners.every((w) => same(w, ps[0])); }
        must(ps.length === 2 && o.endsWith(' を結ぶ辺の全体'), o);
        // 辺の途中のどの点でも、もうけが同じで、いちばん大きい。ほかに、いちばん大きい点は無い
        const way = [0, 0.13, 0.5, 0.71, 1].map((t) => [0, 1].map((k) => ps[0][k] + (ps[1][k] - ps[0][k]) * t));
        const on = (w: P) => near((w[0] - ps[0][0]) * (ps[1][1] - ps[0][1]), (w[1] - ps[0][1]) * (ps[1][0] - ps[0][0]));
        return way.every((p) => near(value(profit, p), best)) && winners.every(on);
      }));
    }
    must(rest === '作れるのは青い範囲で、赤い直線の上では、もうけが同じです。作れる中で、もうけがいちばん大きい直線は？', ask);
    const four = shape(figs[0]);
    must(figs.every((f) => shape(f).every((c, i) => same(c, four[i]))), ask);
    const most = Math.max(...inside(four).map((p) => value(profit, p)));
    const ks = figs.map((f) => level(f, '直線'));
    const reach = ks.filter((k) => k < most + 1e-9); // 範囲に触れる線
    must(near(Math.max(...reach), most), `いちばん大きいもうけ ${most} の線が無い: ${ask}`);
    return only(ks.map((k) => k === Math.max(...reach)));
  },
  // 条件の量を変えて、角を全部出し直し、もうけの最大の差を見る
  ({ ask, fig }) => {
    const [, a, b, rest] = new RegExp(`${PROFIT}(.+)$`).exec(ask)!;
    const profit = { a: coef(a), b: coef(b) };
    const moved = /^半端な箱も作れるとします。(粉|作業)を (\d+) (?:kg |時間)から (\d+) (?:kg |時間)に増やすと、いちばん得な角は \(([\d.]+), ([\d.]+)\) から \(([\d.]+), ([\d.]+)\) へ動きます。もうけの最大は何千円増える？$/.exec(rest);
    const spare = /^いちばん得な角 \(([\d.]+), ([\d.]+)\) では、(粉|作業)が (\d+) (?:kg |時間)余ります。\3を (\d+) (?:kg |時間)から (\d+) (?:kg |時間)に増やすと、もうけの最大は何千円増える？$/.exec(rest);
    const [what, had, gets] = moved ? [moved[1], Number(moved[2]), Number(moved[3])] : [spare![3], Number(spare![5]), Number(spare![6])];
    must(gets > had && rest.includes(what === '粉' ? 'kg' : '時間') && !rest.includes(what === '粉' ? '時間' : 'kg'), ask);
    const { label } = fig;
    // 図の角から、2 つの条件を読む。粉の線は (0, Y) と (p, q)、作業の線は (X, 0) と (p, q) を通る
    const [zero, [X, low], [p, q], [left, Y]] = shape(fig);
    must(same(zero, [0, 0]) && low === 0 && left === 0, label);
    const flour = (c: number): Rule => ({ a: (c - (c / Y) * q) / p, b: c / Y, c });
    const work = (c: number): Rule => ({ a: c / X, b: (c - (c / X) * p) / q, c });
    const before = what === '粉' ? [flour(had), work(1)] : [flour(1), work(had)];
    const now = what === '粉' ? [{ ...flour(had), c: gets }, work(1)] : [flour(1), { ...work(had), c: gets }];
    shape(fig, [...FLOOR, ...before]);
    drawn(fig, '粉', before[0]);
    drawn(fig, '作業', before[1]);
    /** いちばん大きいもうけと、その角。角は 1 つだけのはず */
    const top = (rules: Rule[]) => {
      const all = corners([...FLOOR, ...rules]);
      const best = Math.max(...all.map((c) => value(profit, c)));
      const at = all.filter((c) => near(value(profit, c), best));
      must(at.length === 1, `いちばん得な角が ${at.length} つある: ${ask}`);
      return { best, at: at[0] };
    };
    const [old, next] = [top(before), top(now)];
    if (moved) {
      const [from, to] = [moved.slice(4, 6).map(Number), moved.slice(6, 8).map(Number)];
      must(same(old.at, from) && same(next.at, to), `動く角: ${ask} ${JSON.stringify([old, next])}`);
      must(label.endsWith(`。${what}を増やすと、${what}の線が点線の所へ動き、角は (${from.join(', ')}) から (${to.join(', ')}) へ動く`), label);
      const dash = fig.curves.filter((c: { dash?: boolean }) => c.dash);
      const rule = now[what === '粉' ? 0 : 1];
      must(dash.length === 1 && [0, 1, 2.5].every((x) => near(value(rule, [x, dash[0].f(x)]), rule.c)), `点線: ${label}`);
      must(fig.points.length === 2 && same(fig.points[0].at, from) && same(fig.points[1].at, to), `点: ${label}`);
    } else {
      const at = spare!.slice(1, 3).map(Number);
      const rule = before[what === '粉' ? 0 : 1];
      must(same(old.at, at) && near(had - value(rule, at), Number(spare![4])) && Number(spare![4]) > 0, `余り: ${ask}`);
      must(label.endsWith(`。赤い点は、いちばん得な角 (${at.join(', ')})`) && fig.points.length === 1 && same(fig.points[0].at, at), label);
    }
    return next.best - old.best;
  },
] satisfies Solve[];
