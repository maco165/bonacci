import { Bars } from '../lib/charts';
import { n, num, type Drill, type Rand } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range } from '../lib/svg';

const sum = (vs: number[]) => vs.reduce((s, v) => s + v, 0);
/** 平均が m になる k 個の数。同じ高さから、少しずつ移して作る */
const bumpy = (r: Rand, k: number, m: number) => {
  const out = Array.from({ length: k }, () => m);
  for (let i = 0; i < k + 1; i++) {
    const [[a, b], d] = [r.some(2, 0, k - 1), r.int(1, 4)];
    if (out[a] - d >= 1 && out[b] + d <= 15) { out[a] -= d; out[b] += d; }
  }
  if (out.every((v) => v === m)) { out[0] -= 2; out[1] += 2; }
  return out;
};
const DAYS = ['月', '火', '水', '木', '金'];
/** 1 日ごとの数。[場面, 単位] */
const DAILY = [['図書室に来た人数', '人'], ['とれたたまごの数', '個'], ['拾ったどんぐりの数', '個'], ['見かけたつばめの数', '羽']];
/** 0 もふくむ数。[問い, 0 の数え方, 単位] */
const ZEROS: [(k: number, list: string) => string, string, string][] = [
  [(k, list) => `サッカーの ${k} 試合の得点は、${list} 点でした。1 試合の平均は何点？`, '0 点の試合も、1 試合と数えます。', '点'],
  [(k, list) => `${k} 日間に学校を休んだ人は、${list} 人でした。1 日の平均は何人？`, '0 人の日も、1 日と数えます。', '人'],
  [(k, list) => `輪投げを ${k} 回して、入った輪は ${list} 個でした。1 回の平均は何個？`, '0 個の回も、1 回と数えます。', '個'],
];
/** 平均から、合計や個数へ。[問い, 答え, 式, 単位] */
const TOTALS: ((r: Rand) => [string, number, string, string])[] = [
  (r) => { const [a, m] = [r.int(52, 68), r.int(3, 9) * 10]; return [`たまご 1 個の重さの平均は ${a} g です。このたまご ${m} 個の重さは、何 g と考えられる？`, a * m, `$${a} × ${m} = ${a * m}$`, 'g']; },
  (r) => { const [a, m] = [r.int(12, 28), r.pick([10, 20, 30])]; return [`本を、1 日に平均 ${a} ページ読みます。${m} 日間では、何ページ読むと考えられる？`, a * m, `$${a} × ${m} = ${a * m}$`, 'ページ']; },
  (r) => { const [a, m] = [r.int(8, 12) * 10, r.int(12, 40)]; return [`みかん 1 個の重さの平均は ${a} g です。箱の中のみかんは、全部で ${a * m} g あります。みかんは何個と考えられる？`, m, `$${a * m} ÷ ${a} = ${m}$`, '個']; },
];
/** 人数のちがう 2 つの班。合わせた平均が整数になる組 [人数, 平均, 人数, 平均] */
const GROUPS = range(2, 6).flatMap((p) => range(2, 6).filter((q) => q !== p).flatMap((q) => range(6, 18).flatMap((a) => range(6, 18).filter((b) => b !== a && (a * p + b * q) % (p + q) === 0).map((b) => [p, a, q, b]))));

export default [
  // 合計 ÷ 個数。棒グラフから読む
  (r) => {
    const [[what, unit], k] = [r.pick(DAILY), r.int(4, 5)];
    const m = r.int(5, 10);
    const vs = bumpy(r, k, m);
    return num(`月曜から${DAYS[k - 1]}曜までに、${what}です。1 日の平均は何${unit}？`, m, `合計は $${vs.join(' + ')} = ${sum(vs)}$ です。${k} 日で等しく分けると、$${sum(vs)} ÷ ${k} = ${m}$`, {
      unit,
      fig: <Bars data={vs.map((v, i): [string, number] => [DAYS[i], v])} max={15} step={5} minor={1} unit={unit} />,
    });
  },
  // 0 も数に入れる。平均は小数にもなる
  (r) => {
    const [[ask, zero, unit], k] = [r.pick(ZEROS), r.int(4, 5)];
    const vs = r.shuffle([0, ...Array.from({ length: k - 1 }, () => r.int(1, 6))]);
    return num(ask(k, vs.join('、')), sum(vs) / k, `${zero}合計は $${vs.join(' + ')} = ${sum(vs)}$ なので、$${sum(vs)} ÷ ${k} = ${n(sum(vs) / k)}$`, { unit });
  },
  // どれも平均の大きさだと考えて、合計や個数へ戻る
  (r) => {
    const [ask, ans, eq, unit] = r.pick(TOTALS)(r);
    return num(ask, ans, `どれも平均と同じ大きさだと考えます。${eq}`, { unit });
  },
  // 何回かはかって、平均で 1 歩の長さを出す
  (r) => {
    const [step, d, e] = [r.int(55, 68), r.int(1, 2), r.int(0, 2)];
    const tries = r.shuffle([step + d, step - e, step - d + e]).map((v) => v / 10);
    return num('10 歩の長さを、3 回はかりました。1 歩の長さの平均は何 m？', step / 100, `3 回の平均は、$(${tries.join(' + ')}) ÷ 3 = ${n(step / 10)}$ m です。これが 10 歩分なので、$${n(step / 10)} ÷ 10 = ${n(step / 100)}$`, {
      unit: 'm',
      fig: <Tab head={['', '1 回目', '2 回目', '3 回目']} rows={[['10 歩の長さ (m)', ...tries]]} label={`10 歩の長さ。1 回目 ${tries[0]} m、2 回目 ${tries[1]} m、3 回目 ${tries[2]} m`} />,
    });
  },
  // 平均どうしは、そのまま足せない。合計に戻して考える
  (r) => {
    if (r.int(0, 1)) {
      const [k, a] = [r.int(3, 5), r.int(70, 85)];
      const goal = a + r.int(1, Math.floor((100 - a) / (k + 1)));
      const last = goal * (k + 1) - a * k;
      return num(`漢字テストの ${k} 回の平均は ${a} 点でした。${k + 1} 回の平均を ${goal} 点にするには、${k + 1} 回目に何点とればよい？`, last, `${k + 1} 回の合計は $${goal} × ${k + 1} = ${goal * (k + 1)}$ 点、${k} 回の合計は $${a} × ${k} = ${a * k}$ 点です。$${goal * (k + 1)} − ${a * k} = ${last}$`, { unit: '点' });
    }
    const [p, a, q, b] = r.pick(GROUPS);
    return num(`ゲームの得点の平均は、1 班の ${p} 人が ${a} 点、2 班の ${q} 人が ${b} 点です。合わせた ${p + q} 人の平均は何点？`, (a * p + b * q) / (p + q), `人数がちがうので、合計に戻します。$${a} × ${p} + ${b} × ${q} = ${a * p + b * q}$ 点を ${p + q} 人で分けて、$${a * p + b * q} ÷ ${p + q} = ${(a * p + b * q) / (p + q)}$`, { unit: '点' });
  },
] satisfies Drill;
