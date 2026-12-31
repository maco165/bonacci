import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { area } from './lib/m3c';
import { mean } from './lib/spread';
import { redraws, weights, zTail } from './lib/trials';

type Curve = (x: number) => number;
const kept = new Map<string, unknown>();
/** 同じ計算は 1 度だけにする */
const once = <T>(key: string, make: () => T): T => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key) as T; };

/** 点にいちばん合う d 次式。横は −1 から 1 に直して合わせる (次数は変わらない) */
const best = (xs: number[], ys: number[], d: number): Curve => {
  const [low, high] = [Math.min(...xs), Math.max(...xs)];
  const t = (x: number) => (2 * x - low - high) / (high - low);
  const w = weights(ys, ...Array.from({ length: d }, (_, k) => xs.map((x) => t(x) ** (k + 1))));
  return (x) => w.reduce((s, c, k) => s + c * t(x) ** k, 0);
};
/** ずれの 2 乗の平均 */
const miss = (f: Curve, xs: number[], ys: number[]) => mean(xs.map((x, i) => (ys[i] - f(x)) ** 2));
/** 横の位置が xs の点を、高さがどんな値でも通せるか。1 つだけ高さ 1、ほかは 0 の点を、どれも通せればよい (足し合わせると、どんな高さにもなる) */
const reaches = (xs: number[], d: number) => xs.every((_, k) => { const ys = xs.map((_, i) => Number(i === k)); return miss(best(xs, ys, d), xs, ys) < 1e-16; });

/** 決まった順に出る、でたらめな −1 から 1 の数 */
const noise = (() => { let s = 20261231; return () => { s = (s * 48271) % 2147483647; return (2 * s) / 2147483647 - 1; }; })();
/** もとの形が shape 次式の点を 300 組作り、d 次式を合わせる。[合わせるのに使った点でのずれ, 同じ所にあとから来た点でのずれ] の平均 */
const trial = (shape: number, d: number) => once(`試し ${shape} ${d}`, () => {
  const xs = [1, 2, 3, 4, 5, 6, 7];
  const all = Array.from({ length: 300 }, () => {
    const form = (x: number) => (shape === 1 ? x : (x - 4) ** 2);
    const [used, fresh] = [0, 1].map(() => xs.map((x) => form(x) + noise()));
    const f = best(xs, used, d);
    return [miss(f, xs, used), miss(f, xs, fresh)];
  });
  return [0, 1].map((k) => mean(all.map((v) => v[k])));
});
/** 成績が −1、0、1 のどれかになる、力の無い決まりを 3 個、2 つの期間で試す。起こり方を全部並べ、はじめの期間で選んだ 1 つの [その期間の平均, 別の期間の平均] */
const picked = once('選ぶ', () => {
  const [first, second] = [0, 0].map(() => redraws([-1, 0, 1], 3));
  const all = first.flatMap((a) => second.map((b) => { const k = a.indexOf(Math.max(...a)); return [a[k], b[k]]; }));
  return [0, 1].map((k) => mean(all.map((v) => v[k])));
});
/** 真ん中が 0、標準偏差が 1 の釣り鐘から n 個出したときの、いちばん大きい値の平均。x を超える確率を足し、−x を下回る確率を引く */
const top = (n: number) => once(`最大 ${n}`, () => area((x) => 1 - (1 - zTail(x)) ** n - zTail(x) ** n, 0, 9));

const nums = (s: string) => [...s.matchAll(/−?\d+(?:\.\d+)?/g)].map((m) => Number(m[0].replace('−', '-')));

export default [
  // 棒の値と読み上げを照らしてから比べる
  ({ ask, fig }) => {
    must(ask.startsWith('1 次式から 5 次式までを、同じデータに合わせました。図は、ずれの 2 乗の平均です。'), ask);
    const { label } = fig;
    const bars = fig.data as [string, number, number][];
    const told = [...label.matchAll(/(\d) 次式 使ったデータ (\d+)・新しいデータ (\d+)/g)].map((m) => m.slice(1).map(Number));
    must(fig.names.join() === '使ったデータ,新しいデータ' && told.length === 5 && told.every((v, i) => v[0] === i + 1 && bars[i][0] === `${i + 1} 次式` && bars[i][1] === v[1] && bars[i][2] === v[2]) && told.flat().every((v) => v >= 0 && v <= fig.max), label);
    // 次数の低い式は、次数の高い式の仲間でもある。だから、使ったデータでのずれは増えない
    must(told.every((v, i) => i === 0 || v[1] <= told[i - 1][1]), `${label} 次数を上げて、使ったデータでのずれが増えた`);
    const lowest = (k: 1 | 2) => { const low = Math.min(...told.map((v) => v[k])); return told[only(told.map((v) => v[k] === low))]; };
    if (ask.endsWith('新しいデータに、いちばん近いのは何次式？')) return lowest(2)[0];
    must(ask.endsWith('使ったデータだけを見て、ずれが最小の式を選びます。その式の、新しいデータでのずれは？ 新しいデータでの最小との差は？'), ask);
    return [lowest(1)[2], lowest(1)[2] - lowest(2)[2]];
  },
  // 次数を 0 から 1 つずつ上げて、どんな高さの点でも通せるようになる所を探す
  ({ ask, fig }) => {
    must(ask === '図の点は、横の位置がどれもちがいます。高さがどんな値でも、全部の点を通せるようにするには、何次式まで要る？ a や b のような、決める数は何個？', ask);
    const at = (fig.points as { at: [number, number] }[]).map((p) => p.at);
    const xs = at.map(([x]) => x);
    must(new Set(xs).size === xs.length && nums(fig.label.split('左から')[1]).join() === at.flat().join(), fig.label);
    const d = once(`通す ${xs}`, () => { let k = 0; while (!reaches(xs, k)) k++; return k; });
    return [d, once(`数 ${xs}`, () => weights(xs, ...Array.from({ length: d }, (_, k) => xs.map((x) => x ** (k + 1)))).length)];
  },
  // 曲線の式は使わず、4 つの点から、横が 5 の所の高さを出し直す
  ({ ask, fig }) => {
    must(ask === '青い点の近くを通る直線と、4 つとも通る 3 次の曲線 (赤) です。あとから、白い丸の点が来ました。白い丸の、たてのずれの大きさは、それぞれいくつ？', ask);
    const { label } = fig;
    const [line, curve] = (fig.curves as { f: Curve }[]).map((c) => c.f);
    const at = (fig.points as { at: [number, number]; open?: boolean }[]);
    must(at.length === 5 && at.every((p, i) => !!p.open === (i === 4)), label);
    const [blue, [x, y]] = [at.slice(0, 4).map((p) => p.at), at[4].at];
    const through: Curve = (v) => blue.reduce((s, [a, b], i) => s + b * blue.reduce((p, [c], j) => (j === i ? p : (p * (v - c)) / (a - c)), 1), 0);
    must([0.4, 1.7, 3.3, 5.6].every((v) => near(line(v), line(0) + v * (line(1) - line(0)))) && [1, 1.7, 2.6, 3.3, 4.4, x].every((v) => Math.abs(curve(v) - through(v)) < 1e-9), `${label} 線の形がちがう`);
    // 4 つの点を通る 2 次式があるなら、3 次の曲線とは言えない
    must(!near(miss(best(blue.map(([a]) => a), blue.map(([, b]) => b), 2), blue.map(([a]) => a), blue.map(([, b]) => b)) + 1, 1), `${label} 3 次より低い式で通せる`);
    must(blue.every(([a, b]) => Math.abs(line(a) - b) <= 1 + 1e-9), `${label} 直線が、青い点から離れている`);
    const [one, two] = [line(x), through(x)];
    must([one, two, y].every((v) => near(v, Math.round(v))), `${label} 横が ${x} の所の高さが、目もりの間にある`);
    const inside = (v: number) => v >= fig.y[0] && v <= fig.y[1];
    must(at.every((p) => inside(p.at[1])) && Array.from({ length: 41 }, (_, k) => 1 + k / 10).every((v) => inside(line(v)) && inside(through(v))), `${label} 線か点が、図の外に出る`);
    must(nums(label).join() === [...blue.flat(), x, one, two, y].map((v) => Math.round(v)).join(), label);
    return [one, two].map((v) => Math.abs(y - Math.round(v)));
  },
  // 前の期間の良い順に並べて、先頭の点を見る
  ({ ask, fig }) => {
    must(ask === '図の点は、8 個の決まりの成績です。横が前の期間、縦が次の期間の点数です。前の期間でいちばん良い決まりの成績は、次の期間に何点下がった？', ask);
    const all = (fig.points as { at: [number, number] }[]).map((p) => p.at);
    must(all.length === 8 && nums(fig.label.split('は、')[1]).join() === all.flat().join() && all.flat().every((v) => Number.isInteger(v)) && all.every(([a, b]) => a > fig.x[0] && a < fig.x[1] && b > fig.y[0] && b < fig.y[1]), fig.label);
    const [first, second] = [...all].sort((p, q) => q[0] - p[0]);
    must(first[0] > second[0] && first[1] < first[0], fig.label);
    return first[0] - first[1];
  },
  ({ ask, opts }) => {
    /** 知っている選択肢だけで、合うものがちょうど 1 つか */
    const right = (yes: string, no: string[]) => only(opts.map((o) => { must(o === yes || no.includes(o), `まだ考えていない選択肢: ${o}`); return o === yes; }));
    const [SHAKE, NEARER, SHORT] = ['使ったデータの、偶然の揺れまで形に取りこんだ', 'もとの形に、前より近づいた', '次数が足りず、もとの形を表せていない'];
    /** もとの形より次数を上げると、使った点でだけ合う。もとの形に届くと、どちらでも合う */
    const [over, reach] = [[trial(1, 1), trial(1, 4)], [trial(2, 1), trial(2, 2)]];
    must(over[1][0] < over[0][0] && over[1][1] > over[0][1] && reach[1][0] < reach[0][0] / 5 && reach[1][1] < reach[0][1] / 5, `試した結果 ${JSON.stringify([over, reach])}`);
    const up = /^式の次数を上げました。ずれは、合わせるのに使ったデータで ([\d.]+) から ([\d.]+) に、新しいデータで ([\d.]+) から ([\d.]+) になりました。何が起きた？$/.exec(ask);
    if (up) { const [a, b, c, d] = up.slice(1).map(Number); must(b < a && d > c, ask); return right(SHAKE, [NEARER, SHORT]); }
    const low = /^(\d) 次式のずれは、使ったデータで ([\d.]+)、新しいデータで ([\d.]+) でした。(\d) 次式では ([\d.]+) と ([\d.]+) でした。(\d) 次式のずれが大きいわけは？$/.exec(ask);
    if (low) { const [p, a, c, q, b, d, r] = low.slice(1).map(Number); must(p === r && q === p + 1 && b < a / 2 && d < c / 2, ask); return right('次数が足りず、もとの形を表せていないから', ['偶然の揺れまで、形に取りこんだから', `決める数が、${q} 次式より多いから`]); }
    // 選ぶのに使った期間の成績は、力が無くても 0 より良く見える。別の期間では 0 に戻る
    must(picked[0] > 0.3 && Math.abs(picked[1]) < 1e-12, `選んだ 1 つの平均 ${picked}`);
    if (/^前の期間で決まりを \d+ 個作り、あとの期間で全部を試しました。いちばん良い 1 つを選びました。その 1 つの、あとの期間での成績について、正しいのは？$/.test(ask)) return right('運の良さが入っている。あとの期間を、選ぶのに使ったから', ['運の良さは入っていない。前の期間より、あとの期間だから', '運の良さは入っていない。作るのに使わなかったから']);
    const luck = /^本当の平均が 0 の決まりを、たがいに関係なく (\d+) 個試します。いちばん良い t の値の平均は約 ([\d.]+) です \(正規分布の近い値\)。選んだ 1 つを、関係の無い別のデータで試すと、t の値の平均は？$/.exec(ask);
    if (luck) { must(Math.abs(top(Number(luck[1])) - Number(luck[2])) < 0.005, `${ask} 数え直すと ${top(Number(luck[1]))}`); return right('0。選んだときの運は、別のデータには続かないから', ['0 より小さい。運が良かった分の、反動が来るから', `約 ${luck[2]}。いちばん良い決まりだから`]); }
    // 同じ点に 2 つの式を合わせて、大きさを比べる
    const same = /^同じ点に、いちばん合う (\d) 次式と、いちばん合う (\d) 次式を作りました。合わせるのに使った点での、ずれの 2 乗の和は？$/.exec(ask);
    if (same) {
      const [p, q] = same.slice(1).map(Number);
      const gaps = once(`比べる ${p} ${q}`, () => Array.from({ length: 200 }, () => { const xs = [1, 2, 3, 4, 5, 6, 7]; const ys = xs.map(noise); return miss(best(xs, ys, p), xs, ys) - miss(best(xs, ys, q), xs, ys); }));
      must(p !== q && (gaps.every((g) => g > -1e-12) || gaps.every((g) => g < 1e-12)), `${ask} どちらが大きいこともある`);
      const [big, small] = gaps.some((g) => g > 1e-6) ? [p, q] : [q, p];
      return right(`${small} 次式のほうは、${big} 次式より大きくならない`, [`${big} 次式のほうは、${small} 次式より大きくならない`, '点によって、どちらが大きいこともある']);
    }
    must(ask === '日ごとに続いているデータで決まりを作り、別の期間で確かめます。これから先に当たるかを知りたいとき、どう分ける？', ask);
    // 確かめる日が、どれも、作るのに使った日よりあとか
    const [early, late, odd, even] = [[1, 2, 3], [4, 5, 6], [1, 3, 5], [2, 4, 6]];
    const DAYS: Record<string, [make: number[], check: number[]]> = { '前の期間で作り、あとの期間で確かめる': [early, late], 'あとの期間で作り、前の期間で確かめる': [late, early], '日をばらばらに混ぜて、半分ずつに分ける': [odd, even] };
    return only(opts.map((o) => { must(o in DAYS, `まだ考えていない選択肢: ${o}`); const [make, check] = DAYS[o]; return Math.min(...check) > Math.max(...make); }));
  },
] satisfies Solve[];
