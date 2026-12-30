import { num, pick, type Drill } from '../lib/drill';
import { LongDiv } from '../lib/shapes';
import { range } from '../lib/svg';

/** 十の位で余りが出て、一の位まで割り切れる [割る数, 商] */
const EXACT = range(2, 8).flatMap((b) => range(12, 49).filter((q) => b * q < 100 && q % 10 && Math.floor((b * q) / 10) % b).map((q) => [b, q]));

export default [
  // 2 けた ÷ 1 けた
  (r) => {
    const [b, q] = r.pick(EXACT);
    const a = b * q;
    const [t, o] = [Math.floor(a / 10), a % 10];
    const rest = t % b;
    return num(`${a} ÷ ${b} は？`, q, `十の位は、${t} を ${b} で割って ${Math.floor(t / b)}、余りは ${rest} です。余った ${rest}0 と ${o} で ${rest * 10 + o} なので、一の位は $${rest * 10 + o} ÷ ${b} = ${q % 10}$。答えは ${q} です。`, { fig: <LongDiv a={a} b={b} steps={0} label={`${a} ÷ ${b} の筆算。まだ何も計算していない`} /> });
  },
  // 途中の筆算。余りと次の位を合わせる
  (r) => {
    const b = r.int(3, 8);
    const [h, t, o] = [r.int(b + 1, 9, [b * 2, b * 3]), r.int(1, 9), r.int(1, 9)];
    const [q, rest] = [Math.floor(h / b), h % b];
    const [a, next] = [h * 100 + t * 10 + o, rest * 10 + t];
    return num(`${a} ÷ ${b} を、百の位まで計算しました。次に ${b} で割る数は？`, next, `百の位の余りは $${h} − ${b * q} = ${rest}$ です。100 が ${rest} つは、10 が ${rest}0 個。十の位の ${t} と合わせて、10 が ${next} 個なので、次は ${next} を割ります。`, { fig: <LongDiv a={a} b={b} steps={1} label={`${a} ÷ ${b} の筆算。商の百の位に ${q} を書き、${b} × ${q} の ${b * q} を、百の位の ${h} の下に書いた`} /> });
  },
  // 2 けたの数で割る
  (r) => {
    const [b, q] = [r.int(2, 7) * 10 + r.pick([1, 2, 3, 8, 9]), r.int(4, 9)];
    const rest = r.int(1, b - 1);
    const a = b * q + rest;
    return num(`${a} ÷ ${b} の商と余りは？`, [q, rest], `${b} に何を掛けると、${a} をこえずに、いちばん近くなるかをさがします。$${b} × ${q} = ${b * q}$ なので商は ${q}、余りは $${a} − ${b * q} = ${rest}$。余りは、割る数の ${b} より小さくなります。`, { parts: [['商'], ['余り']] });
  },
  // 割られる数と割る数を、同じ数で割る・同じ数を掛ける
  (r) => {
    const [q, k, m] = [r.int(3, 9), r.int(2, 9), r.pick([10, 100])];
    const p = q * k;
    const twice = r.pick([true, false]);
    return pick(`${p * m} ÷ ${q * m} と、商が同じになる式は？`, [twice ? `${p * m * 2} ÷ ${q * m * 2}` : `${p} ÷ ${q}`, `${p * m} ÷ ${q}`, `${p * m * 2} ÷ ${q * m}`, `${p * m} ÷ ${q * m * 2}`], `割られる数と割る数${twice ? 'に同じ数を掛けても' : 'を同じ数で割っても'}、商は変わりません。どちらも ${twice ? '2 倍' : `${m} で割った数`}なので、$${p * m} ÷ ${q * m} = ${twice ? `${p * m * 2} ÷ ${q * m * 2}` : `${p} ÷ ${q}`} = ${k}$`);
  },
  // 商と余りから、もとの数へ
  (r) => {
    const [thing, unit, box] = r.pick([['あめ', '個', '袋'], ['えんぴつ', '本', '箱'], ['みかん', '個', 'かご'], ['花', '本', '束']]);
    const [b, q] = [r.int(4, 9), r.int(11, 25)];
    const rest = r.int(1, b - 1);
    return num(`${thing}を ${b} ${unit}ずつ分けると、${q} ${box}できて、${rest} ${unit}余りました。${thing}は、はじめに何${unit}あった？`, b * q + rest, `割る数 × 商 + 余り で、割られる数にもどります。$${b} × ${q} + ${rest} = ${b * q + rest}$`, { unit });
  },
] satisfies Drill;
