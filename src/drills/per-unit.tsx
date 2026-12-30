import type { P2 } from '../lib/charts';
import { n, num, pick, type Drill, type Rand } from '../lib/drill';
import { Geo, grid, poly, pt, seg, txt } from '../lib/shapes';
import { range } from '../lib/svg';

/** 速さの場面。word・far・long は、時速・km・時間 のような単位の組。run は「〜電車」までの言い方 */
const MOVES = [
  { word: '時速', far: 'km', long: '時間', run: '走る電車', speeds: range(40, 95, 5), times: range(2, 5) },
  { word: '分速', far: 'm', long: '分', run: '歩く人', speeds: range(55, 90, 5), times: range(3, 8) },
  { word: '秒速', far: 'm', long: '秒', run: '走る人', speeds: [4, 4.5, 5, 5.5, 6, 6.5, 7.5, 8], times: [6, 8, 10, 12, 16, 20] },
];
/** 2 本の数直線。上が道のり、下が時間。1 の所が v、t の所が □ */
const twin = (v: number, t: number, far: string, long: string) => (
  <Geo box={[0, 0, 20, 4]} max={120} label={`2 本の数直線。1 ${long}の所は ${v} ${far}、${t} ${long}の所は □ ${far}`} items={[
    poly([[0, 1.2], [18 / t, 1.2], [18 / t, 2.8], [0, 2.8]], { c: 'red', fill: 'red' }),
    seg([0, 2.8], [20, 2.8], { c: 'blue' }), seg([0, 1.2], [20, 1.2], { c: 'blue' }),
    ...[[0, '0', '0'], [18 / t, `${v} ${far}`, `1 ${long}`], [18, `□ ${far}`, `${t} ${long}`]].flatMap(([x, up, low]) => [seg([+x, 1.2], [+x, 2.8], { w: 1.5 }), txt([+x, 3.7], String(up)), txt([+x, 0.3], String(low))]),
  ]} />
);
/** 1 つ分にそろえる場面。[問い, 答え, わけ, 単位] */
const SHARES: ((r: Rand) => [string, number, string, string])[] = [
  (r) => {
    const [area, d] = [r.pick([20, 25, 40, 50, 80]), r.int(12, 95) * 10];
    return [`面積 ${area} km² の市に、${area * d} 人が住んでいます。この市の人口密度は、1 km² あたり何人？`, d, `人口密度は、人口 ÷ 面積 です。$${area * d} ÷ ${area} = ${d}$`, '人'];
  },
  (r) => {
    const [fuel, d] = [r.int(3, 9) * 5, r.int(12, 26)];
    return [`ガソリン ${fuel} L で ${fuel * d} km 走る車があります。1 L あたり何 km 走る？`, d, `道のりを、ガソリンの量で割ります。$${fuel * d} ÷ ${fuel} = ${d}$`, 'km'];
  },
  (r) => {
    const [area, d] = [r.pick([20, 30, 40, 50, 60]), r.int(12, 48, [20, 30, 40])];
    return [`${area} m² の畑から、じゃがいもが ${(area * d) / 10} kg とれました。1 m² あたり何 kg とれた？`, d / 10, `とれた重さを、面積で割ります。$${(area * d) / 10} ÷ ${area} = ${n(d / 10)}$`, 'kg'];
  },
];
/** 部屋の横とたて (m) */
const ROOMS: P2[] = [[2, 4], [2, 5], [3, 4], [3, 5], [4, 4], [4, 5]];
/** 1 m² に 1 人まで入れて、1 m² あたりが小数第 3 位までになる人数 */
const heads = ([w, h]: P2) => range(4, w * h).filter((p) => Number.isInteger((p * 1000) / (w * h)) && p / (w * h) >= 0.3);
/** 広い部屋のほうが、人数の多い組。sign は、こんでいるほう (1 はせまい部屋、−1 は広い部屋、0 は同じ) */
const CROWDS = ROOMS.flatMap((a) => ROOMS.filter((b) => b[0] * b[1] > a[0] * a[1]).flatMap((b) => heads(a).flatMap((p) => heads(b).filter((q) => q > p).map((q) => {
  const gap = p / (a[0] * a[1]) - q / (b[0] * b[1]);
  return { a, b, p, q, sign: Math.abs(gap) < 1e-9 ? 0 : Math.abs(gap) < 0.05 ? null : Math.sign(gap) };
}))));

export default [
  // 道のり ÷ 時間
  (r) => {
    const { word, far, long, run, speeds, times } = r.pick(MOVES);
    const [v, t] = [r.pick(speeds), r.pick(times)];
    return num(`${n(v * t)} ${far} を ${t} ${long}で${run}の速さは、${word}何 ${far}？`, v, `速さは、道のり ÷ 時間 です。$${n(v * t)} ÷ ${t} = ${n(v)}$ なので、${word} ${n(v)} ${far} です。`, { parts: [[word, far]] });
  },
  // 1 つ分の何倍か
  (r) => {
    const { word, far, long, run, speeds } = r.pick(MOVES);
    const [v, t] = [r.pick(speeds.filter(Number.isInteger)), r.int(3, 8)];
    return num(`${word} ${v} ${far} で${run}が、${t} ${long}で進む道のりは何 ${far}？`, v * t, `1 ${long}で ${v} ${far} 進むので、${t} ${long}では ${t} 倍です。$${v} × ${t} = ${v * t}$`, { unit: far, fig: twin(v, t, far, long) });
  },
  // 速さのほかの、1 つ分の大きさ
  (r) => {
    const [ask, ans, why, unit] = r.pick(SHARES)(r);
    return num(ask, ans, why, { unit });
  },
  // 人数だけでは、こみぐあいは決まらない
  (r) => {
    const sign = r.pick([1, 1, 1, -1, -1, 0]);
    const { a, b, p, q } = r.pick(CROWDS.filter((c) => c.sign === sign));
    const flip = r.int(0, 1) === 1;
    const rooms = (flip ? [[b, q], [a, p]] : [[a, p], [b, q]]) as [P2, number][];
    const [one, two] = rooms.map(([[w, h], m]) => ({ area: w * h, m, d: n(m / (w * h)) }));
    const left = (i: number) => (i ? rooms[0][0][0] + 2 : 0); // 部屋の左の端
    const people = rooms.flatMap(([[w, h], m], i) => r.shuffle(range(0, w * h - 1)).slice(0, m).map((k): P2 => [left(i) + (k % w) + 0.5, Math.floor(k / w) + 0.5]));
    const best = sign === 0 ? 2 : (sign > 0) === flip ? 1 : 0;
    return pick('A と B の部屋で、こんでいるのはどちら？ 1 m² あたりの人数で比べます。', ['A の部屋', 'B の部屋', 'どちらも同じ'], `A は $${one.m} ÷ ${one.area} = ${one.d}$ 人、B は $${two.m} ÷ ${two.area} = ${two.d}$ 人です。${best === 2 ? '1 m² あたりの人数は、同じです。' : `1 m² あたりの人数が多い、${'AB'[best]} の部屋です。`}`, {
      keep: best,
      fig: <Geo box={[0, -1, left(1) + rooms[1][0][0], 5]} max={220} label={`2 つの部屋の、人を点でかいた図。A の部屋は ${one.area} m² に ${one.m} 人、B の部屋は ${two.area} m² に ${two.m} 人`} items={[
        ...rooms.flatMap(([[w, h], m], i) => [
          grid([left(i), 0, left(i) + w, h]),
          poly([[left(i), 0], [left(i) + w, 0], [left(i) + w, h], [left(i), h]], { c: 'blue' }),
          txt([left(i) + w / 2, -0.7], `${'AB'[i]}　${w * h} m²、${m} 人`),
        ]),
        ...people.map((c) => pt(c, undefined, { c: 'red' })),
      ]} />,
    });
  },
  // 単位をそろえてから計算する
  (r) => {
    if (r.int(0, 1)) {
      const v = r.pick([50, 60, 70, 75, 80]);
      const t = r.pick(range(12, 40).filter((m) => (v * m) % 100 === 0));
      return num(`家から駅まで ${n((v * t) / 1000)} km あります。分速 ${v} m で歩くと、何分かかる？`, t, `${n((v * t) / 1000)} km は ${v * t} m です。それが 1 分に進む ${v} m の何倍かを求めます。$${v * t} ÷ ${v} = ${t}$`, { unit: '分' });
    }
    const [v, m] = [r.pick([30, 36, 42, 48, 54, 66, 72, 84, 90]), r.pick([10, 15, 20, 30, 40, 50])];
    return num(`時速 ${v} km で走るバスは、${m} 分間に何 km 進む？`, (v * m) / 60, `1 時間は 60 分なので、1 分に進む道のりは $${v} ÷ 60 = ${n(v / 60)}$ km です。$${n(v / 60)} × ${m} = ${n((v * m) / 60)}$`, { unit: 'km' });
  },
] satisfies Drill;
