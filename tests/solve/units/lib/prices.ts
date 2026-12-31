// 値段の解き直しで使う道具。値段の公式 (級数の和、デュレーション、ブラック–ショールズの式) は使わず、1 年ずつ戻すか、細かく分けて足して求める
import { area } from './m3c';
import { crossing, zTail } from './trials';

/** 1 年後、2 年後、… に受け取る額の、いまの額。いちばん先の受け取りから、1 年ずつ戻しながら足していく。rate は % */
export const worth = (flows: number[], rate: number) => flows.reduceRight((later, got) => (later + got) / (1 + rate / 100), 0);
/** いま price を払って flows を受け取るときの利回り (%)。いまの額がちょうど price になる率を、はさんで探す。受け取りに負の数があるときは、1 つに決まらないことがあるので zeros を使う */
export const yieldOf = (flows: number[], price: number, low = -50, high = 200) => {
  if (flows.some((v) => v < 0)) throw new Error(`負の受け取りがある: ${flows}`);
  return crossing((r) => worth(flows, r), price, low, high);
};
/** f が 0 を横切る所を、low から high のあいだで全部。細かく分けて、符号の変わる区間をはさむ。low と high は、答えになりそうな所から離しておく */
export const zeros = (f: (x: number) => number, low: number, high: number, parts = 2000) => {
  const at = (k: number) => low + ((high - low) * k) / parts;
  const all: number[] = [];
  for (let k = 0; k < parts; k++) {
    let [a, b] = [at(k), at(k + 1)];
    const plus = f(a) > 0;
    if (plus === f(b) > 0) continue;
    for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (f(m) > 0 === plus) a = m; else b = m; }
    all.push((a + b) / 2);
  }
  return all;
};
/** 1 年後に first、そのあと毎年 growth % ずつ増える受け取りを、いつまでも続けたときの、いまの額。足す分がとても小さくなるまで、1 年ずつ足す。小さくならなければ、限りなく大きくなる */
export const forever = (first: number, rate: number, growth = 0) => {
  let [sum, now] = [0, first / (1 + rate / 100)];
  for (let n = 0; n < 20000; n++) {
    sum += now;
    now *= (1 + growth / 100) / (1 + rate / 100);
    if (now < sum * 1e-13) return sum;
  }
  return Infinity;
};
/** 1 回ごとに up 倍か down 倍になる株の、steps 回あとの値打ち pay(株価) から、うしろへ 1 回ずつ戻した、いまの値段。利息は無い。平均がいまの株価と同じになる重みで、2 つの値打ちを混ぜる */
export const treeWorth = (s: number, up: number, down: number, steps: number, pay: (s: number) => number) => {
  const q = (1 - down) / (up - down);
  let v = Array.from({ length: steps + 1 }, (_, k) => pay(s * up ** k * down ** (steps - k)));
  for (let n = steps; n > 0; n--) v = Array.from({ length: n }, (_, k) => q * v[k + 1] + (1 - q) * v[k]);
  return v[0];
};
/** 釣り鐘の曲線 (標準正規分布) で、d より左の面積 */
export const leftOf = (d: number) => 1 - zTail(d);
/**
 * 満期の株価の対数が釣り鐘の形に広がるときの、権利の値打ちの平均。株価 s、行使価格 k、1 年の揺れ sigma %、満期まで years 年。利息は無い。
 * 株価の平均がいまの株価と同じになるように、釣り鐘の真ん中を揺れの 2 乗の半分だけ左へずらす。株価が行使価格と同じになる所で値打ちのグラフが折れるので、そこから先だけを足す
 */
export const optionWorth = (s: number, k: number, sigma: number, years: number, kind: 'call' | 'put' = 'call') => {
  const w = (sigma / 100) * Math.sqrt(years);
  const share = (z: number) => s * Math.exp(w * z - (w * w) / 2);
  const bend = (Math.log(k / s) + (w * w) / 2) / w;
  const part = (z: number) => (Math.abs(share(z) - k) * Math.exp((-z * z) / 2)) / Math.sqrt(2 * Math.PI);
  return kind === 'call' ? area(part, bend, Math.max(bend, 0) + 12) : area(part, Math.min(bend, 0) - 12, bend);
};
