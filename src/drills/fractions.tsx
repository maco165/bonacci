import { NumLine } from '../lib/charts';
import { frac, gcd, num, pick, type Drill, type Rand } from '../lib/drill';
import { fr } from '../lib/math';
import { Fracs } from '../lib/shapes';

/** 1 より小さく、これ以上簡単にならない [分子, 分母]。約分は 5 年なので、できる組は出さない */
const proper = (r: Rand, bs: number[], from = 1): [number, number] => {
  const b = r.pick(bs);
  return [r.pick(Array.from({ length: b - from }, (_, i) => i + from).filter((a) => gcd(a, b) === 1)), b];
};

/** 分ける数。「つ」で数えるのは 9 までなので、10 からは数だけを書く */
const into = (n: number) => (n < 10 ? `${n} つに` : `${n} に`);

export default [
  // 図から、はしたの大きさを分数で表す
  (r) => {
    const [a, b] = proper(r, [3, 4, 5, 6, 7, 8]);
    return frac('図は、1 m のテープを等しく分けたものです。色を付けた長さは何 m？', [a, b], `1 m を ${b} つに等しく分けた 1 つ分は $${fr(1, b)}$ m です。その ${a} つ分なので、$${fr(a, b)}$ m です。`, { fig: <Fracs rows={[[a, b, '1 m']]} /> });
  },
  // 数直線を読む
  (r) => {
    const [a, b] = proper(r, [4, 5, 8, 10]);
    return frac('数直線のアが表す分数は？', [a, b], `0 から 1 までを ${into(b)}分けているので、1 目もりは $${fr(1, b)}$ です。アは ${a} 目もり目なので、$${fr(a, b)}$ です。`, { fig: <NumLine from={0} to={1} step={1 / b} label={1} points={[[a / b, 'ア']]} fmt={() => `0 から右へ ${a} 目もり。0 から 1 までは ${b} 目もり`} /> });
  },
  // 1 つ分が、いくつ集まっているか
  (r) => {
    if (r.int(1, 3) === 1) {
      const b = r.int(3, 10);
      return num(`1 は、$${fr(1, b)}$ を何個集めた数？`, b, `1 を ${into(b)}等しく分けた 1 つ分が $${fr(1, b)}$ です。${b} 個集めると、もとの 1 に戻ります。`, { unit: '個' });
    }
    const [a, b] = proper(r, [5, 6, 7, 8, 9, 10], 2);
    return r.pick([true, false])
      ? frac(`$${fr(1, b)}$ を ${a} 個集めた数は？`, [a, b], `下の数は、1 をいくつに等しく分けたかなので、${b} のままです。上の数は集めた個数なので、$${fr(a, b)}$ です。`)
      : num(`$${fr(a, b)}$ は、$${fr(1, b)}$ を何個集めた数？`, a, `上の数が、集めた個数を表します。$${fr(1, b)}$ が ${a} 個です。`, { unit: '個' });
  },
  // 分母が同じ分数の、簡単なたし算とひき算
  (r) => {
    const kind = r.pick(['足す', '引く', '1 から引く']);
    const [k, b] = proper(r, [5, 6, 7, 8, 9], kind === '足す' ? 2 : 1); // k は答えの分子
    if (kind === '足す') {
      const a = r.int(1, k - 1);
      return frac(`$${fr(a, b)} + ${fr(k - a, b)}$ は？`, [k, b], `$${fr(1, b)}$ が ${a} 個と ${k - a} 個で、合わせて ${k} 個です。答えは $${fr(k, b)}$ です。`);
    }
    const a = kind === '引く' && k < b - 1 ? r.int(k + 1, b - 1) : b;
    return a === b
      ? frac(`$1 − ${fr(b - k, b)}$ は？`, [k, b], `1 は $${fr(1, b)}$ が ${b} 個です。${b - k} 個を引くと ${k} 個残るので、$${fr(k, b)}$ です。`)
      : frac(`$${fr(a, b)} − ${fr(a - k, b)}$ は？`, [k, b], `$${fr(a, b)}$ は $${fr(1, b)}$ が ${a} 個です。${a - k} 個を引くと ${k} 個残るので、$${fr(k, b)}$ です。`);
  },
  // 大きさを比べる
  (r) => {
    const big = r.pick([true, false]);
    const ask = `いちばん${big ? '大きい' : '小さい'}数は？`;
    if (r.pick([true, false])) {
      const bs = r.some(3, 2, 9).sort((p, q) => (big ? p - q : q - p));
      return pick(ask, bs.map((b) => `$${fr(1, b)}$`), `同じ 1 を等しく分けるとき、分ける数が${big ? '少ないほど、1 つ分は大きく' : '多いほど、1 つ分は小さく'}なります。答えは、${bs[0]} つに分けた 1 つ分の $${fr(1, bs[0])}$ です。`);
    }
    const b = r.int(5, 9);
    const [low, high] = r.some(2, 2, b - 1).sort((p, q) => p - q);
    const show = (a: number) => (a === b ? '1' : `$${fr(a, b)}$`);
    return pick(ask, (big ? [b, high, low] : [low, high, b]).map(show), `1 は $${fr(b, b)}$ と同じ大きさです。$${fr(1, b)}$ が何個かで比べると、いちばん${big ? `多いのは ${b} 個の 1` : `少ないのは ${low} 個の $${fr(low, b)}$`} です。`);
  },
] satisfies Drill;
