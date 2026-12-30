// 値動きの単元の解き直しで使う道具。公式を使わず、額を順に動かすか、起こる場合を全部並べて計算する
import type { Asked } from '../../asked';
import { must, near } from './calc';
import { moments } from './chance';

export const num = (s: string) => Number(s.replace('−', '-').replace('+', ''));
/** 率 (%) のとおりに、額を順に動かす。率は、その回の始めの額に掛ける */
export const run = (start: number, rates: number[]) => rates.reduce((v, r) => v + (v * r) / 100, start);
/** 「上がり」「下がり」の付いた率 */
export const signed = (rate: string, way: string) => (way.startsWith('上がり') ? 1 : -1) * Number(rate);

/** 読み上げ「1 年目 40、2 年目 −50」を、[名前, 値] の並びにする。図に渡した値と同じで、目もりの線の上にあることも確かめる */
export const told = ({ label, name, minor, x, series, data }: Asked['fig']) => {
  const list = label.split('。').at(-1)!.split('、').map((s) => { const [, at, v] = /^(.+?) (−?\d+(?:\.\d+)?)$/.exec(s)!; return [at, num(v)] as const; });
  const drawn: [string, number][] = name === 'Lines' ? x.map((at: string, i: number) => [at, series[0].values[i]]) : data;
  must(list.length === drawn.length && list.every(([at, v], i) => at === drawn[i][0] && v === drawn[i][1] && near(v / minor, Math.round(v / minor))), label);
  return list;
};
/** 前にある山と、後にある谷の、全部の組をくらべた、いちばん大きい下げの率 (%) */
export const deepest = (v: number[]) => Math.max(0, ...v.flatMap((top, i) => v.slice(i + 1).map((low) => ((top - low) / top) * 100)));

/** 同じ確率で起こる値の標準偏差。2 つずつの差から出すので、平均を使わない */
export const spread = (all: number[]) => Math.sqrt(all.reduce((s, a) => s + all.reduce((t, b) => t + (a - b) ** 2, 0), 0) / 2) / all.length;
/** 毎日 +1 か −1 だけ動き、前の日と同じ向きになる確率が stay のとき、days 日分を合わせた動きの標準偏差。上がった日の数ごとに、確率を足していく */
export const walk = (days: number, stay = 1 / 2) => {
  let [up, down] = [[0, 1 / 2], [1 / 2, 0]];
  for (let d = 2; d <= days; d++) {
    const next = (same: number[], other: number[], step: number) => Array.from({ length: d + 1 }, (_, k) => (same[k - step] ?? 0) * stay + (other[k - step] ?? 0) * (1 - stay));
    [up, down] = [next(up, down, 1), next(down, up, 0)];
  }
  const chance = up.map((p, k) => p + down[k]);
  must(near(chance.reduce((a, b) => a + b, 0), 1), '確率の和が 1 ではない');
  return Math.sqrt(moments(chance.map((_, k) => 2 * k - days), chance)[1]);
};
/** A が weight%、残りが B の、全体の揺れ。A と B は、確率 1/2 で標準偏差の分だけ上がるか下がる。相関が 0 なら 4 通り、1 なら同じ向き、−1 なら逆の向きの 2 通り */
export const mixed = (a: number, b: number, weight: number, relation: number) => {
  must([0, 1, -1].includes(relation), `相関 ${relation}`);
  const ways = [[1, 1], [1, -1], [-1, 1], [-1, -1]].filter(([p, q]) => relation === 0 || p * q === relation);
  return spread(ways.map(([p, q]) => (weight * p * a + (100 - weight) * q * b) / 100));
};

/** 自然対数。1/t のグラフの下の、1 から x までの面積 */
export const ln = (x: number) => {
  const [n, w] = [1000, (x - 1) / 1000];
  let sum = 1 + 1 / x;
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) / (1 + w * i);
  return (sum * w) / 3;
};
/** e の x 乗。1 + x + x²/2 + x³/6 + … を足す */
export const exp = (x: number) => { let [sum, term] = [1, 1]; for (let k = 1; k < 40; k++) { term *= x / k; sum += term; } return sum; };
/** 四捨五入。ちょうど境目の数は、どちらになるか計算の誤差で変わるので、出てきたら止める */
export const round = (v: number, places: number) => {
  const k = v * 10 ** places;
  must(Math.abs(Math.abs(k - Math.trunc(k)) - 0.5) > 1e-6, `${v} は、四捨五入の境目にある`);
  return Math.round(k) / 10 ** places;
};
/** 四捨五入しなくても、小数第 places 位までで書ける数か */
export const exact = (v: number, places: number, what: string) => { must(near(v, Math.round(v * 10 ** places) / 10 ** places), `割り切れない: ${v} ${what}`); return v; };
