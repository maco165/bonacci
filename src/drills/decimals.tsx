import { NumLine } from '../lib/charts';
import { n, num, pick, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Cups } from '../lib/shapes';

// 誤差が出ないように、数は「0.1 が何個か」の整数で作り、出すときに 10 で割る
export default [
  // はしたの大きさを、小数で表す
  (r) => {
    const [ones, tenths] = [r.int(1, 3), r.int(1, 9)];
    const v = (ones * 10 + tenths) / 10;
    return num('1 L のますに、水が入っています。水は全部で何 L？', v, `1 L を 10 に等しく分けた 1 目もりは、0.1 L です。1 L が ${ones} つと、0.1 L が ${tenths} つ分で、${n(v)} L です。`, { unit: 'L', fig: <Cups cups={[...Array<number>(ones).fill(1), tenths / 10]} max={1} step={0.1} unit="L" /> });
  },
  // 数直線を読む
  (r) => {
    const [from, k] = [r.int(0, 5), r.int(1, 19, [5, 10, 15])];
    const v = (from * 10 + k) / 10;
    const near = from + Math.floor(k / 10);
    return num('数直線のアが表す数は？', v, `1 を 10 に分けているので、1 目もりは 0.1 です。アは、${near} から右へ ${k % 10} 目もりなので、${n(v)} です。`, { fig: <NumLine from={from} to={from + 2} step={0.1} label={1} points={[[v, 'ア']]} fmt={(x) => `${from} から右へ ${Math.round((x - from) * 10)} 目もり`} /> });
  },
  // 0.1 がいくつ分か
  (r) => {
    const [ones, rest] = [r.int(1, 5), r.int(1, 9)];
    const all = ones * 10 + rest;
    const v = all / 10;
    return r.pick([true, false])
      ? num(`0.1 を ${all} 個集めた数は？`, v, `0.1 が 10 個で 1 です。${ones * 10} 個で ${ones}、残りの ${rest} 個で ${n(rest / 10)} なので、${n(v)} です。`)
      : num(`${n(v)} は、0.1 を何個集めた数？`, all, `1 は、0.1 が 10 個です。${ones} で ${ones * 10} 個、${n(rest / 10)} で ${rest} 個なので、合わせて ${all} 個です。`, { unit: '個' });
  },
  // 文章から、たし算とひき算
  (r) => {
    if (r.pick([true, false])) {
      const d = r.int(3, 9);
      const [a, b] = [r.int(1, 2) * 10 + d, r.int(Math.max(10 - d, 2), 9)]; // 0.1 の位が、必ずくり上がる
      const [ask, unit] = r.pick([[`やかんに ${n(a / 10)} L、水とうに ${n(b / 10)} L のお茶があります。合わせて何 L？`, 'L'], [`${n(a / 10)} m のひもと、${n(b / 10)} m のひもがあります。合わせて何 m？`, 'm']]);
      return num(ask, (a + b) / 10, `0.1 が何個かで考えると、整数のたし算です。$${a} + ${b} = ${a + b}$ で、0.1 が ${a + b} 個なので ${n((a + b) / 10)} ${unit} です。`, { unit });
    }
    const [a, b] = [r.int(2, 4) * 10, r.int(3, 18, [10])];
    const [ask, unit] = r.pick([[`${n(a / 10)} L の牛乳から、${n(b / 10)} L を飲みました。残りは何 L？`, 'L'], [`${n(a / 10)} m のリボンから、${n(b / 10)} m を切り取りました。残りは何 m？`, 'm']]);
    return num(ask, (a - b) / 10, `0.1 が何個かで考えると、整数のひき算です。$${a} − ${b} = ${a - b}$ で、0.1 が ${a - b} 個なので ${n((a - b) / 10)} ${unit} です。`, { unit });
  },
  // 小数と、10 に分けた分数を比べる
  (r) => {
    const [big, mid, low] = r.some(3, 1, 9).sort((p, q) => q - p);
    const asFrac = r.pick([big, mid, low]);
    const show = (k: number) => (k === asFrac ? `$${fr(k, 10)}$` : `$${n(k / 10)}$`);
    return pick('いちばん大きい数は？', [show(big), show(mid), show(low)], `$${fr(1, 10)}$ と 0.1 は同じ大きさなので、$${fr(asFrac, 10)}$ は ${n(asFrac / 10)} です。0.1 がいちばん多いのは、${big} 個分の ${show(big)} です。`);
  },
] satisfies Drill;
