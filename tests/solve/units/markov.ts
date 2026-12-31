import type { Shown } from '../asked';
import type { Solve } from '../check';
import { grids } from './lib/arrows';
import { must, near, only } from './lib/calc';

/** 移る確率の表。moves[今日][明日] で、0 が晴れ、1 が雨 */
type Moves = number[][];
const moves = (fair: number, rainy: number): Moves => [[fair, 1 - fair], [rainy, 1 - rainy]];

const known = new Map<string, number[]>();
/** 今日が start の天気のとき、n 日後の [晴れ, 雨] の確率。天気の道を全部書き出し、道ごとに確率を掛けて、最後の日の天気ごとに足す */
const ahead = (m: Moves, start: number, n: number) => {
  const key = `${m}/${start}/${n}`;
  if (!known.has(key)) {
    const end = [0, 0];
    for (let way = 0; way < 2 ** n; way++) {
      let [at, chance] = [start, 1];
      for (let day = 0; day < n; day++) { const next = (way >> day) & 1; chance *= m[at][next]; at = next; }
      end[at] += chance;
    }
    known.set(key, end);
  }
  return known.get(key)!;
};
/** 今日が晴れのときと、雨のときの、0 日後から 6 日後までの晴れの確率 */
const both = (m: Moves) => [0, 1].map((start) => Array.from({ length: 7 }, (_, n) => ahead(m, start, n)[0]));

/** 100 の町を並べて、明日が晴れの町を数える。10 列が今日の天気で、列の中の 10 の町が、明日の天気に分かれる */
const towns = (sunny: number, fair: number, rainy: number) => {
  const tens = [sunny, fair, rainy].map((v) => Math.round(v * 10));
  must([sunny, fair, rainy].every((v, i) => near(v * 10, tens[i])), '0.1 きざみの確率でない');
  let count = 0;
  for (let today = 0; today < 10; today++) for (let town = 0; town < 10; town++) if (town < (today < tens[0] ? tens[1] : tens[2])) count++;
  return count / 100;
};

/** ずっと先の、1 つ目の状態の確率。1 つ目から始めても、2 つ目から始めても、同じ所に着くかを見る */
const settled = (leave: number, back: number) => {
  const [a, b] = [1, 0].map((first) => { let p = first; for (let day = 0; day < 500; day++) p = p * (1 - leave) + (1 - p) * back; return p; });
  must(near(a, b), `始まりで変わる: ${leave}, ${back}`);
  return a;
};

/** 折れ線の図の、青と赤の高さを、0 日後から順に読む。点と、点をつなぐ線と、読み上げの説明が合わなければ落とす */
const lines = ({ label, points, segs }: Shown) => {
  const said = /^横が何日後か、たてが晴れの確率 \(小数第 2 位まで\)。今日から順に、青い点は (.+)、赤い点は (.+)$/.exec(label)!.slice(1).map((s) => s.split('、').map(Number));
  must(points.length === 14 && segs.length === 12, label);
  return ['blue', 'red'].map((color, i) => {
    const at: number[][] = points.filter((p: { c: string }) => p.c === color).map((p: { at: number[] }) => p.at);
    const way: { a: number[]; b: number[] }[] = segs.filter((s: { c: string }) => s.c === color);
    must(at.length === 7 && said[i].length === 7 && at.every(([day, high], n) => day === n && Math.abs(high - said[i][n]) < 0.005 + 1e-9), `点と説明: ${label}`);
    must(way.length === 6 && way.every(({ a, b }, n) => [a, b].every(([day, high], k) => day === at[n + k][0] && high === at[n + k][1])), `点と線: ${label}`);
    return at.map(([, high]) => high);
  });
};
const alike = (a: number[][], b: number[][]) => a.every((line, i) => line.every((v, n) => near(v, b[i][n])));

export default [
  ({ ask, fig }) => {
    const [, sunny] = /^図の矢印の数は、次の日にそちらへ移る確率です。明日の確率は、今日の天気だけで決まるとします。今日の晴れの確率が ([\d.]+) のとき、明日の晴れの確率は？$/.exec(ask)!;
    const { label } = fig; // 読むたびに図を描くので、1 度だけ読む
    const [ss, sr, rs, rr] = /^天気と、次の日にそちらへ移る確率。矢印は、晴れから晴れへ ([\d.]+)、晴れから雨へ ([\d.]+)、雨から晴れへ ([\d.]+)、雨から雨へ ([\d.]+)$/.exec(label)!.slice(1).map(Number);
    must(near(ss + sr, 1) && near(rs + rr, 1) && fig.a === ss && fig.b === rs, label);
    return towns(Number(sunny), ss, rs);
  },
  // 列が今日、行が明日。2 日分の道を全部たどる
  ({ ask, raw }) => {
    const [, today] = /^明日の確率が、今日の天気だけで決まる町があります。天気は毎日、A = \([\d.; ]+\) の確率で移ります。列が今日、行が明日で、どちらも晴れ、雨の順です。今日が(晴れ|雨)なら、あさっての晴れと雨の確率は？ 上から順に。$/.exec(ask)!;
    const [grid] = grids(raw);
    const m: Moves = [0, 1].map((from) => [0, 1].map((to) => grid[to][from]));
    must(grid.length === 2 && grid.every((row) => row.length === 2) && m.every(([sun, rain]) => near(sun + rain, 1)), raw);
    return ahead(m, today === '晴れ' ? 0 : 1, 2);
  },
  // どの場面も、1 つ目の状態から始めて 500 回、2 つ目からも 500 回進める。聞かれているのは 1 つ目
  ({ ask }) => {
    const scenes = [
      /^ある町の天気は、晴れか雨です。晴れの次の日は ([\d.]+) の確率で雨になり、雨の次の日は ([\d.]+) の確率で晴れになります。何日もたつと、晴れる確率は、どんな分数に近づく？$/,
      /^A さんは毎朝、電車かバスに乗ります。電車の次の日は ([\d.]+) の確率でバスに変え、バスの次の日は ([\d.]+) の確率で電車に変えます。何日もたつと、電車に乗る確率は、どんな分数に近づく？$/,
      /^ある機械は毎日、動くか止まるかです。動いた次の日は ([\d.]+) の確率で止まり、止まった次の日は ([\d.]+) の確率で動きます。何日もたつと、動く確率は、どんな分数に近づく？$/,
      /^A さんは毎週、東の店か西の店に行きます。東の次の週は ([\d.]+) の確率で西に変え、西の次の週は ([\d.]+) の確率で東に変えます。何週もたつと、東に行く確率は、どんな分数に近づく？$/,
    ];
    const [, leave, back] = scenes.map((s) => s.exec(ask)).find(Boolean)!;
    return settled(Number(leave), Number(back));
  },
  ({ ask, figs }) => {
    const [, town] = /^(.+)。今日が晴れのとき \(青\) と、雨のとき \(赤\) の、晴れの確率のグラフは？ 横は、今日から何日後かです。$/.exec(ask)!;
    const some = /^明日の確率が、今日の天気だけで決まる町です。晴れの次の日は ([\d.]+)、雨の次の日は ([\d.]+) の確率で晴れます$/.exec(town);
    must(!!some || town === '晴れの次の日は必ず雨、雨の次の日は必ず晴れる町です', ask);
    const right = both(some ? moves(Number(some[1]), Number(some[2])) : moves(0, 1));
    return only(figs.map((f) => alike(lines(f), right)));
  },
  // 道を全部たどった値の差を、1 日ごとにくらべる。何倍かは、どの日も同じになるはず
  ({ ask, fig }) => {
    const [fair, rainy] = /^明日の確率が、今日の天気だけで決まる町です。晴れの次の日は ([\d.]+)、雨の次の日は ([\d.]+) の確率で晴れます。図の青は今日が晴れのとき、赤は雨のときの、晴れの確率です。2 本の差は、1 日ごとに何倍になる？ 2 日後の差は？$/.exec(ask)!.slice(1).map(Number);
    const [blue, red] = both(moves(fair, rainy));
    must(alike(lines(fig), [blue, red]), fig.label);
    const gap = blue.map((v, n) => v - red[n]);
    const times = gap.slice(1).map((v, n) => v / gap[n]);
    must(times.every((v) => near(v, times[0])), ask);
    return [times[0], gap[2]];
  },
] satisfies Solve[];
