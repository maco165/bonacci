import { num, type Drill } from '../lib/drill';
import { Sum } from '../lib/shapes';

const TENS = [20, 30, 40, 50, 60, 70, 80, 90];

export default [
  // 2 けた × 1 けた
  (r) => {
    const [a, b] = [r.int(13, 89, TENS), r.int(3, 9)];
    const [ten, one] = [Math.floor(a / 10) * 10, a % 10];
    return num('筆算の答えは？', a * b, `${a} を ${ten} と ${one} に分けて掛けます。$${ten} × ${b} = ${ten * b}$ と $${one} × ${b} = ${one * b}$ を合わせて、${a * b} です。`, { fig: <Sum rows={[String(a), `× ${b}`, '―']} /> });
  },
  // 3 けた × 1 けたと、何十のかけ算
  (r) => {
    if (r.pick([true, false])) {
      const [h, t, o, b] = [r.int(1, 4), r.int(1, 4), r.int(2, 8), r.int(3, 6)];
      const a = h * 100 + t * 10 + o;
      const thing = r.pick([['パン', '個'], ['ノート', '冊'], ['ジュース', '本']]);
      return num(`1 ${thing[1]} ${a} 円の${thing[0]}を、${b} ${thing[1]}買います。代金は何円？`, a * b, `位ごとに掛けます。$${h * 100} × ${b} = ${h * 100 * b}$、$${t * 10} × ${b} = ${t * 10 * b}$、$${o} × ${b} = ${o * b}$ を合わせて、${a * b} 円です。`, { unit: '円' });
    }
    const [a, b] = [r.pick([r.int(2, 9) * 10, r.int(12, 34, TENS)]), r.int(2, 4)];
    return num(`$${a} × ${b * 10}$ は？`, a * b * 10, `${b * 10} は 10 の ${b} 倍です。$${a} × ${b} = ${a * b}$ を 10 倍して、${a * b * 10} です。`);
  },
  // 2 段目の数が表す大きさ
  (r) => {
    const [a, t, o] = [r.int(12, 24, TENS), r.int(1, 4), r.int(2, 4)];
    const b = t * 10 + o;
    return num(`筆算の 2 段目の ${a * t} は、いくつを表す？`, a * t * 10, `${b} の ${t} は十の位にあるので、${t * 10} のことです。$${a} × ${t * 10} = ${a * t * 10}$ の一の位の 0 を省いて、1 つ左にずらして書いています。`, { fig: <Sum rows={[String(a), `× ${b}`, '―', String(a * o), `${a * t} `]} /> });
  },
  // 2 けた × 2 けたの文章題
  (r) => {
    const [a, t, o] = [r.int(12, 38, TENS), r.int(1, 3), r.int(2, 6)];
    const b = t * 10 + o;
    const [ask, unit] = r.pick([[`1 箱に ${a} 個入ったみかんが、${b} 箱あります。全部で何個？`, '個'], [`1 列に ${a} 人ずつ、${b} 列に並びます。全部で何人？`, '人'], [`1 本 ${a} cm のリボンを、${b} 本作ります。リボンは全部で何 cm 要る？`, 'cm']]);
    return num(ask, a * b, `$${a} × ${t * 10} = ${a * t * 10}$ と $${a} × ${o} = ${a * o}$ を足します。$${a * t * 10} + ${a * o} = ${a * b}$`, { unit });
  },
  // 計算のきまりを使う
  (r) => {
    if (r.pick([true, false])) {
      const [a, [b, c]] = [r.int(3, 19, [10]), r.pick([[25, 4], [5, 20], [50, 2], [20, 5]])];
      return num(`$${a} × ${b} × ${c}$ は？ 後ろの 2 つを先に掛けると、暗算でできます。`, a * 100, `掛ける順番を変えても、答えは同じです。$${b} × ${c} = ${b * c}$ を先に計算して、$${a} × 100 = ${a * 100}$`);
    }
    const a = r.int(12, 48, TENS);
    const [b, d] = r.pick([[r.int(2, 6) * 10, 1], [r.int(2, 6) * 10, -1], [1, -1]]); // 1 から 1 減らすと、0 を掛ける式になる
    return num(`$${a} × ${b} = ${a * b}$ です。これを使うと、$${a} × ${b + d}$ は？`, a * (b + d), `掛ける数が 1 ${d > 0 ? '増える' : '減る'}と、答えは ${a} だけ${d > 0 ? '増えます' : '減ります'}。$${a * b} ${d > 0 ? '+' : '−'} ${a} = ${a * (b + d)}$`);
  },
] satisfies Drill;
