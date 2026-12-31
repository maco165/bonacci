import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { chiTail, crossing, redraws } from './lib/trials';

const sum = (v: number[]) => v.reduce((s, x) => s + x, 0);
/** どれも同じ割合で出るときの、カイ二乗の値。1 つずつのずれは使わず、2 乗を開いた形「回数の 2 乗 ÷ 目安」の和から、全体の回数を引く */
const chi = (counts: number[]) => { const [all, each] = [sum(counts), sum(counts) / counts.length]; return sum(counts.map((c) => (c * c) / each)) - all; };

const known = new Map<string, number>();
const once = (key: string, make: () => number) => { if (!known.has(key)) known.set(key, make()); return known.get(key)!; };
/** kinds 種類のどれが出るかを数えるときの自由度。どれも同じ割合のとき、3 回分の出方を全部並べたカイ二乗の値の平均は、自由度と等しい */
const free = (kinds: number) => once(`自由度 ${kinds}`, () => {
  const all = redraws(Array.from({ length: kinds }, (_, i) => i), 3);
  const mean = sum(all.map((got) => chi(Array.from({ length: kinds }, (_, i) => got.filter((v) => v === i).length)))) / all.length;
  must(near(mean, Math.round(mean)), `自由度が ${mean}`);
  return Math.round(mean);
});
/** 右の端の確率がちょうど 5% になる線を、数値積分ではさんで出す */
const line = (df: number) => once(`線 ${df}`, () => crossing((x) => chiTail(x, df), 0.05, 0, 40));
/** 表の読み上げ「自由度 1 は 3.84」から、その自由度の線。どの行も、くわしい値を小数第 2 位までに丸めたものか見る */
const cut = (label: string, of: number[], df: number) => {
  const rows = [...label.matchAll(/自由度 (\d+) は ([\d.]+)/g)].map((m) => [Number(m[1]), m[2]] as const);
  must(label.startsWith('有意水準 5% の線の表。') && rows.map(([d]) => d).join() === of.join() && rows.every(([d, v]) => line(d).toFixed(2) === v), label);
  return Number(rows[only(rows.map(([d]) => d === df))][1]);
};

/** 棒の名前と値。目もりの線の上にあって、読み上げと同じか見る。label は、取るたびに図を描くので、1 度だけ取って渡す */
const bars = (fig: { [prop: string]: any }, label: string) => {
  const told = label.split('。')[2].split('、').map((s) => { const [, name, v] = /^(.+) (\d+)$/.exec(s)!; return [name, Number(v)] as const; });
  must(told.length === fig.data.length && told.every(([name, v], i) => name === fig.data[i][0] && v === fig.data[i][1] && v % fig.minor === 0 && v <= fig.max) && fig.max % fig.step === 0 && fig.step % fig.minor === 0, label);
  return told;
};
/** 数えたものが、何種類あるか */
const KINDS: Record<string, number> = { 'さいころの 6 つの目': 6, 'じゃんけんの 3 つの手': 3, 'コインの表と裏': 2, '平日の 5 つの曜日': 5, '4 色のくじ': 4 };

/** 60 回振って、カイ二乗の値が value になる目の回数を 1 つ探す。目安 10 回からのずれを、合計が 0、2 乗の和が value × 10 になるように並べる */
const rolls = (value: number) => {
  const go = (gaps: number[], total: number, left: number): number[] | null => {
    if (gaps.length === 6) return total === 0 && left === 0 ? gaps : null;
    for (let d = -Math.floor(Math.sqrt(left)); d * d <= left; d++) { const got = go([...gaps, d], total + d, left - d * d); if (got) return got; }
    return null;
  };
  must(near(value * 10, Math.round(value * 10)), `60 回で ${value} にはならない`);
  const gaps = go([], 0, Math.round(value * 10));
  must(gaps !== null && gaps.every((d) => d >= -10), `60 回で ${value} になる目の出方が無い`);
  return gaps!.map((d) => 10 + d);
};

export default [
  // 目安は、振った回数を 6 つの目で等しく分けたもの。(回数 − 目安) の 2 乗は、開いた形で足す
  ({ ask, fig }) => {
    const [, all, face] = /^さいころを (\d+) 回振った結果です。公平だとすると、(\d) の目の \(\(回数 − 目安\)²\)\/目安 は？$/.exec(ask)!.map(Number);
    const { label } = fig;
    const told = bars(fig, label);
    must(told.map(([name]) => name).join() === [1, 2, 3, 4, 5, 6].map((k) => `${k} の目`).join() && sum(told.map(([, v]) => v)) === all && fig.hi === face - 1 && label.endsWith(`。赤い棒は ${face} の目`), label);
    const [count, each] = [told[face - 1][1], all / 6];
    return Math.round(((count * count) / each - 2 * count + each) * 1e6) / 1e6;
  },
  ({ ask, fig }) => {
    const [, what, all] = /^(じゃんけんの手|平日の忘れ物|\d 色の玉のくじ)を、(\d+) [回個](?:分数えました|引きました)。どれも同じ割合で出るとすると、カイ二乗の値と自由度は？$/.exec(ask)!;
    const told = bars(fig, fig.label);
    const names = told.map(([name]) => name).join();
    must(what.startsWith('じゃんけん') ? names === 'グー,チョキ,パー' : what.startsWith('平日') ? names === '月,火,水,木,金' : told.length === Number(what[0]) && new Set(names.split(',')).size === told.length, `${ask} ${names}`);
    must(sum(told.map(([, v]) => v)) === Number(all), `${ask} 棒の合計は ${sum(told.map(([, v]) => v))}`);
    // この単元の線は、目安の回数が 5 より小さい所では使わない
    must(Number(all) / told.length >= 5, ask);
    return [Math.round(chi(told.map(([, v]) => v)) * 1e6) / 1e6, free(told.length)];
  },
  // 自由度を出して、その行の線と比べる。公平なときにその値以上になる確率 (p 値) でも、同じ判断になるか見る
  ({ ask, fig, opts }) => {
    const [, what, value] = /^(.+)の回数から出した、カイ二乗の値は ([\d.]+) でした。有意水準 5% で、どう判断する？ 線は表から選びます。$/.exec(ask)!;
    const df = free(KINDS[what]);
    const at = cut(fig.label, fig.of, df);
    must(Math.abs(Number(value) - at) > 0.05, `${ask} 線 ${at} とほとんど同じ`);
    const far = once(`端 ${value}/${df}`, () => chiTail(Number(value), df)) < 0.05;
    must(far === Number(value) > at, ask);
    return only(opts.map((o) => { must(['かたよっていると判断する', 'かたよっているとは言えない', 'かたよりは無いと証明できた'].includes(o), o); return o === (far ? 'かたよっていると判断する' : 'かたよっているとは言えない'); }));
  },
  // 関係が無いなら、行の名札と列の名札は、だれとだれが組になってもよい。全部の組み合わせのうち、その行とその列になる割合に、人数を掛ける
  ({ ask, fig }) => {
    const [, all, one, two, row, col] = /^(\d+) 人を調べた表です。(.+?)と、(.+?)に関係が無いとすると、「(.+)・(.+)」の目安は何人？$/.exec(ask)!;
    const { label } = fig;
    const [, topic, rows] = /^(.+?)の表。(.+)$/.exec(label)!;
    const table = rows.split('。').map((s) => { const [, name, cells] = /^(.+?) ?は (.+)$/.exec(s)!; return { name, cells: cells.split('、').map((c) => { const [, head, v] = /^(.+) (\d+) 人$/.exec(c)!; return [head, Number(v)] as const; }) }; });
    must(topic === `${one}と、${two}` && table.length === 2 && table.flatMap((r) => r.cells.map(([, v]) => v)).join() === fig.cells.join() && sum(fig.cells) === Number(all), `${ask} ${label}`);
    const rowTags = table.flatMap((r) => r.cells.flatMap(([, v]) => Array<string>(v).fill(r.name)));
    const colTags = table.flatMap((r) => r.cells.flatMap(([head, v]) => Array<string>(v).fill(head)));
    const [mine, those] = [rowTags.filter((t) => t === row).length, colTags.filter((t) => t === col).length];
    must(mine > 0 && those > 0 && rowTags.length === colTags.length, ask);
    let pairs = 0;
    for (let i = 0; i < mine; i++) for (let j = 0; j < those; j++) pairs++;
    const want = (pairs / rowTags.length ** 2) * rowTags.length;
    must(near(want, Math.round(want)), `${ask} 目安が ${want}`);
    return Math.round(want);
  },
  // その値になる目の回数を実際に作り、割合を変えずに回数だけを増やして、計算し直す
  ({ ask }) => {
    const more = /^さいころを 60 回振って、カイ二乗の値は ([\d.]+) でした。(\d+) 回振って、どの目の割合も同じだったら、値は？$/.exec(ask);
    const reach = /^さいころを 60 回振って、カイ二乗の値は ([\d.]+) でした。目の割合を変えずに、回数を 2 倍、3 倍と増やすと、値がはじめて ([\d.]+) を超えるのは何倍のとき？$/.exec(ask);
    const value = Number((more ?? reach)![1]);
    const counts = rolls(value);
    must(sum(counts) === 60 && near(chi(counts), value), ask);
    const at = (times: number) => chi(counts.map((c) => c * times));
    if (more) return Math.round(at(Number(more[2]) / 60) * 1e6) / 1e6;
    const limit = Number(reach![2]);
    must(line(free(6)).toFixed(2) === reach![2] && value < limit, `${ask} 線は ${line(free(6))}`);
    let times = 2;
    while (at(times) <= limit) times++;
    must([times - 1, times].every((t) => Math.abs(at(t) - limit) > 0.05), `${ask} 線とほとんど同じになる倍がある`);
    return times;
  },
] satisfies Solve[];
