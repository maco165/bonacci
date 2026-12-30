import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { binomial, moments } from './lib/chance';

const AT = Array.from({ length: 6001 }, (_, i) => -20 + i * 0.01);
/** 山の曲線を、平均と標準偏差で表す */
const shape = (f: (x: number) => number) => {
  const chance = AT.map((x) => f(x) * 0.01);
  const [mean, variance] = moments(AT, chance);
  must(Math.abs(chance.reduce((a, b) => a + b, 0) - 1) < 1e-6, '曲線の下の面積が 1 ではない');
  return [mean, Math.sqrt(variance)];
};

export default [
  // 平均は変わらず、散らばりは √n 分の 1
  ({ ask }) => {
    const [, mean, sd, n] = /の平均は (\d+) .+?、標準偏差は ([\d.]+) .+?です。無作為に (\d+) 個を取り出すとき、標本平均の平均と標準偏差は？$/.exec(ask)!.map(Number);
    return [mean, sd / Math.sqrt(n)];
  },
  // もとの山と、平均が同じで、標準偏差が √n 分の 1 の山
  ({ ask, figs }) => {
    const n = Number(/無作為に (\d+) 個ずつ取り出して/.exec(ask)![1]);
    const fit = figs.map((f) => {
      const [[m0, s0], [m, s]] = f.curves.map((c: { f: (x: number) => number }) => shape(c.f));
      const [, side, width] = /^点線の山と比べて、真ん中が(同じで|右にずれて|左にずれて)、幅(が狭い|が広い|は同じ)山$/.exec(f.label)!;
      const near6 = (a: number, b: number) => Math.abs(a - b) < 1e-6;
      must(side === (near6(m, m0) ? '同じで' : m > m0 ? '右にずれて' : '左にずれて') && width === (near6(s, s0) ? 'は同じ' : s < s0 ? 'が狭い' : 'が広い'), f.label);
      return near6(m, m0) && near6(s, s0 / Math.sqrt(n));
    });
    return only(fit);
  },
  // 真ん中から、標準偏差の 1.96 倍だけ左右に広げる
  ({ ask }) => {
    const rate = /^無作為に選んだ (\d+) 人に聞くと、(\d+) 人が「はい」でした。/.exec(ask);
    const [mid, sd] = rate
      ? ((n, p) => [p, Math.sqrt((p * (1 - p)) / n)])(Number(rate[1]), Number(rate[2]) / Number(rate[1]))
      : ((g) => [Number(g[3]), Number(g[1]) / Math.sqrt(Number(g[2]))])(/の標準偏差は (\d+) .+?です。無作為に選んだ (\d+) 個の平均は (\d+) .+?でした。/.exec(ask)!);
    return [mid - 1.96 * sd, mid + 1.96 * sd];
  },
  // 赤い所に点が入れば棄却。図を使わずに、確率を全部足しても同じ判断になるか見る
  ({ ask, fig }) => {
    const [n, heads] = /^コインを (\d+) 回投げて、表が (\d+) 回出ました。/.exec(ask)!.slice(1).map(Number);
    const [, mid, left, right, at] = /^表の回数の分布。真ん中は (\d+) 回で、([\d.]+) 回より左と、([\d.]+) 回より右が赤い。(\d+) 回の所に点がある$/.exec(fig.label)!.map(Number);
    const wide = 1.96 * Math.sqrt(n / 4);
    must(mid === n / 2 && near(left, mid - wide) && near(right, mid + wide) && at === heads && fig.points[0].at[0] === heads && fig.fill[0].to === left && fig.fill[1].from === right, fig.label);
    const out = heads < left || heads > right;
    const chance = binomial(n, 1 / 2);
    const tail = chance.reduce((s, p, k) => s + (Math.abs(k - mid) >= Math.abs(heads - mid) ? p : 0), 0);
    must(tail < 0.05 === out, `${ask} これより極端になる確率は ${tail}`);
    return out ? '仮説を棄却する。かたよっていると判断する' : '仮説は棄却できない。かたよっているとは言えない';
  },
  // 95% は、区間の作り方についての割合。幅は √n に反比例するので、幅を 1/k にするには n を k² 倍
  ({ ask }) => {
    const plan = /^(\d+) 人を無作為に選んで、信頼区間を作りました。幅を 1\/(\d+) にするには、何人を選べばよい？/.exec(ask);
    return plan ? Number(plan[1]) * Number(plan[2]) ** 2 : '同じ方法で区間を何度も作ると、約 95% が本当の平均を含む';
  },
] satisfies Solve[];
