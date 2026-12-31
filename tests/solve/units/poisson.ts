import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { moments } from './lib/chance';
import { sums } from './lib/spread';
import { arrivals } from './lib/trials';

/** 期間の単位を、いちばん細かい単位 (分・日・ページ) の数にしたもの */
const SIZE: Record<string, [kind: string, size: number]> = { 分間: ['分', 1], 時間: ['分', 60], 日間: ['日', 1], 週間: ['日', 7], ページ: ['ページ', 1] };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const known = new Map<number, number[]>();
/** 平均 rate 件のときの、0 件・1 件・2 件…の確率。同じ平均は 1 度だけ計算する */
const counts = (rate: number) => { if (!known.has(rate)) known.set(rate, arrivals(rate)); return known.get(rate)!; };
/** base のあいだに平均 rate 件のとき、time のあいだの件数の確率。両方をちょうど分ける短い区切りの件数を、区切りの数だけ足し合わせる */
const within = (base: number, rate: number, time: number) => {
  const piece = gcd(base, time);
  const one = counts((rate * piece) / base);
  const mean = (chance: number[]) => moments(chance.map((_, k) => k), chance)[0];
  must(near(mean(sums(one, base / piece)), rate), `${base} のあいだの平均が ${rate} にならない`);
  return { chance: sums(one, time / piece), mean: mean(sums(one, time / piece)) };
};

const stills = new Map<string, number>();
/** 1 分に平均 rate 件のとき、t 分たってもまだ来ない確率。0.001 分ごとに、「来ない」確率を掛けていく */
const still = (rate: number, t: number) => {
  const key = `${rate}/${t}`;
  if (!stills.has(key)) { let p = 1; for (let i = 0; i < t * 1000; i++) p *= 1 - rate / 1000; stills.set(key, p); }
  return stills.get(key)!;
};

/** 数えるものの性質を、文から読んだもの: いつも同じ起きやすさか、1 つが次を呼ばないか */
const HABIT: Record<string, [steady: boolean, apart: boolean]> = {
  'どの時刻も同じくらい少なく、別々の人からかかる、まちがい電話の数': [true, true],
  'どのページも同じ見つかりやすさで、別々に起きた、打ちまちがいの数': [true, true],
  'どの日も同じ起きやすさで、別々の機械に起きる、故障の回数': [true, true],
  'どの秒も同じ鳴りやすさで、1 回ごとに関係の無い、検出器の音の回数': [true, true],
  '朝と夕方だけ増える、1 時間ごとの駅の落とし物の数': [false, true],
  '雨の日だけ増える、1 日ごとのかさの忘れ物の数': [false, true],
  '昼休みに集中し、夜は少ない、食堂に来る客の数': [false, true],
  '夏に多く、冬は少ない、週ごとの雷の回数': [false, true],
  '1 人がかかると、まわりにうつる、かぜの人数': [true, false],
  '1 人が来ると、友だちもいっしょに来る、店の客の数': [true, false],
  '1 台が止まると、後ろの車も続けてぶつかる、事故の台数': [true, false],
  '1 つ書きこむと、次々と返事が付く、掲示板の書きこみの数': [true, false],
};

export default [
  // 平均も、1 件も起きない確率も、短い区切りの件数を足し合わせた分布から読む。表の値は、同じ道具で確かめる
  ({ ask, fig }) => {
    const [, base, unit, rate, time, unit2] = /が、(\d+) (時間|日間|週間|ページ)に平均 (\d+) [件個回](?:来|届き|見え|起き|見つかり)ます。どの(?:時刻|日|ページ)も同じ\S+やすさで、\S+に関係はありません。(\d+) (分間|時間|日間|週間|ページ)の平均と、1 [件個回]も\S+ない確率は？ 値は表から選びます。$/.exec(ask)!;
    must(SIZE[unit][0] === SIZE[unit2][0], ask);
    const { chance, mean } = within(Number(base) * SIZE[unit][1], Number(rate), Number(time) * SIZE[unit2][1]);
    const { label } = fig; // 取るたびに表を描くので、1 度だけ
    const rows = [...label.matchAll(/x が (\d+) のとき ([\d.]+)/g)].map((m) => [Number(m[1]), m[2]] as const);
    must(label.startsWith('e の −x 乗の、およその値の表。') && rows.map(([x]) => x).join() === fig.xs.join() && rows.every(([x, v]) => counts(x)[0].toFixed(3) === v), label);
    const row = only(rows.map(([, v]) => v === chance[0].toFixed(3)));
    must(near(rows[row][0], mean), `${ask} 平均 ${mean} の行ではなく ${rows[row][0]} の行`);
    return [Math.round(mean * 1e6) / 1e6, Number(rows[row][1])];
  },
  // 件数ごとの確率を、時間を少しずつ進めて出し、棒の高さと比べる。読み上げの値も、棒と同じか見る
  ({ ask, figs }) => {
    const [, base, rate, time] = /が、(\d+ (?:時間|日間|週間|ページ))に平均 (\d+) [件個回](?:来|届き|見え|起き|見つかり)ます。どの(?:時刻|日|ページ)も同じ\S+やすさで、\S+に関係はありません。(\d+ (?:時間|日間|週間|ページ))の[件個回]数ごとの確率を表すグラフは？$/.exec(ask)!;
    must(base === time, ask);
    const chance = counts(Number(rate));
    return only(figs.map((f) => {
      const high = f.polys.map((p: { at: number[][] }) => p.at[1][1]) as number[];
      must(f.label === `棒グラフ。横は 0 から 9 まで。棒の高さは、0 から順に ${high.map((v) => v.toFixed(2)).join('、')}`, f.label);
      // 棒が、0 の線から始まり、その件数の字の真上に、同じ太さで立っているか
      must(f.polys.every(({ at }: { at: number[][] }, k: number) => at[0][1] === 0 && at[3][1] === 0 && at[1][1] === at[2][1] && near(at[2][0] - at[0][0], 0.8) && near((at[0][0] + at[2][0]) / 2, f.xt[k][0]) && f.xt[k][1] === String(k)), f.label);
      return high.every((v, k) => Math.abs(v - chance[k]) < 1e-7);
    }));
  },
  // 0 件の日数と、件数の確率の比から出す。問いの「λ/k 倍」が、その比と合っているかも見る
  ({ ask }) => {
    const [, rate, , times, days] = /^1 日の.+?の数を、平均 (\d+) ([件個回])のポアソン分布で見積もります。k \2の日数は、k − 1 \2の日数の (\d+)\/k 倍です。0 \2が (\d+) 日なら、1 \2、2 \2、3 \2の日数は？$/.exec(ask)!.map((v, i) => (i === 2 ? NaN : Number(v)));
    const chance = counts(rate);
    must([1, 2, 3].every((k) => Math.abs(chance[k] / chance[k - 1] - times / k) < 1e-6), ask);
    return [1, 2, 3].map((k) => { const v = (days * chance[k]) / chance[0]; must(Math.abs(v - Math.round(v)) < 1e-3, `${ask} ${k} の日数が ${v}`); return Math.round(v); });
  },
  // まだ来ない確率を、短い時間ごとに掛けていく。もう待った分は、その時間まで来なかった場合だけに絞って割る
  ({ ask, fig }) => {
    const [, rate, waited, more, time, within2] = /が、いつも同じ\S+やすさで、たがいに関係なく、1 時間に平均 (\d+) [件個人](?:来|見え)ます。図は、次の 1 [件個人]まで t 分より長く待つ確率です。(?:もう (\d+) 分待ちました。ここから(さらに)? )?(\d+) 分(以内に(?:来る|見える)|より長く待つ)確率は？ 値は図から読みます。$/.exec(ask)!;
    const p = (t: number) => still(Number(rate) / 60, t);
    const told = [...fig.label.matchAll(/(\d+) 分で ([\d.]+)/g)].map((m) => [Number(m[1]), m[2]] as const);
    must(fig.label.startsWith('t 分より長く待つ確率の曲線。0 分で 1、') && told.length === 4 && told.slice(1).every(([t, v]) => p(t).toFixed(2) === v), fig.label);
    must(fig.points.every((d: { at: number[]; name: string }, i: number) => d.at[0] === told[i + 1][0] && Math.abs(d.at[1] - p(d.at[0])) < 1e-4 && d.name === told[i + 1][1]) && [0, 0.5, 1.7, 2.6].every((k) => Math.abs(fig.curves[0].f(k * told[1][0]) - p(k * told[1][0])) < 1e-4), fig.label);
    const soon = within2.startsWith('以内');
    must(!more === (soon || !waited), ask);
    const long = p(Number(waited ?? 0) + Number(time)) / p(Number(waited ?? 0));
    // 図に書いてある値で答えても、くわしい値で答えても、小数第 2 位までは同じになるか
    const read = Number(told.find(([t]) => t === Number(time))![1]);
    const [rough, fine] = soon ? [1 - read, 1 - long] : [read, long];
    must(rough.toFixed(2) === fine.toFixed(2), `${ask} 図の値では ${rough}、くわしい値では ${fine}`);
    return Number(rough.toFixed(2));
  },
  // 2 つの条件を、別々に見る
  ({ ask, opts }) => {
    const [steady, apart] = HABIT[/^「(.+)」を、いつも同じ平均のポアソン分布で見積もります。この見積もりは？$/.exec(ask)![1]];
    const TRUE: Record<string, boolean> = { '起きやすさが変わるので、合わない': !steady, '1 つが次を呼ぶので、合わない': !apart, '2 つの条件に、合っている': steady && apart };
    return only(opts.map((o) => { must(o in TRUE, `まだ考えていない選択肢: ${o}`); return TRUE[o]; }));
  },
] satisfies Solve[];
