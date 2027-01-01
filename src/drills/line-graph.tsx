import { Bars, Lines } from '../lib/charts';
import { look, num, pick, rods, type Drill, type Rand } from '../lib/drill';
import { Tab } from '../lib/shapes';

const HOURS = ['8 時', '10 時', '12 時', '14 時', '16 時', '18 時'];
/** 昼に高くなる気温。上がり方と下がり方は、どれもちがう */
const day = (r: Rand) => {
  const up = r.shuffle([2, 4, 6]);
  const down = r.shuffle([2, 4]);
  const values = [r.int(2, 5) * 2];
  for (const d of [...up, ...down.map((v) => -v)]) values.push(values.at(-1)! + d);
  return values;
};
const TEMP = { x: HOURS, max: 30, step: 10, minor: 2, unit: '度' };

/** 水そうの深さの変わり方。[話, 5 つの時刻の深さ, わけ] */
const TANKS: [string, number[], string][] = [
  ['水を、はじめは少しずつ、途中から勢いよく入れました', [0, 1, 2, 6, 10], '途中から、同じ時間に増える深さが大きくなります。だから、線の傾きが途中から急になります。'],
  ['水を、はじめは勢いよく、途中から少しずつ入れました', [0, 4, 8, 9, 10], '途中から、同じ時間に増える深さが小さくなります。だから、線の傾きが途中からゆるやかになります。'],
  ['水を入れ、しばらく止めてから、また入れました', [0, 5, 5, 5, 10], '止めているあいだは、深さが変わりません。だから、線の途中に平らな所があります。'],
  ['水を、いつも同じ勢いで入れました', [0, 2.5, 5, 7.5, 10], '同じ時間に増える深さが、いつも同じです。だから、1 本のまっすぐな線になります。'],
  ['いっぱいの水を、同じ勢いで全部ぬきました', [10, 7.5, 5, 2.5, 0], '深さが減っていくので、線は右下がりです。同じ勢いなので、まっすぐな線になります。'],
  ['水を半分まで入れて、そのままにしました', [0, 2.5, 5, 5, 5], '半分まで増えたあとは、深さが変わりません。だから、線は途中から平らになります。'],
];

export default [
  // 点の高さ、変わり方の大きい所、2 本の線の差を読む
  (r) => {
    const way = r.int(1, 3);
    const values = day(r);
    if (way === 1) {
      const i = r.int(0, 5);
      const v = values[i];
      const base = Math.floor(v / 10) * 10;
      return num(`1 日の気温を調べました。${HOURS[i]}の気温は何度？`, v, `10 度を 5 つに分けているので、1 目もりは 2 度です。${HOURS[i]}の点は、${base} 度${v === base ? 'の線の上' : `から ${(v - base) / 2} 目もり上`}なので ${v} 度です。`, { unit: '度', fig: <Lines {...TEMP} series={[{ values }]} /> });
    }
    if (way === 2) {
      const steps = values.slice(1).map((v, i) => ({ name: `${HOURS[i]}から ${HOURS[i + 1]}`, d: v - values[i] }));
      const [best, ...rest] = [...steps].sort((p, q) => q.d - p.d);
      return pick('気温の上がり方が、いちばん大きいのは？', [best.name, ...r.shuffle(rest).slice(0, 3).map((s) => s.name)], `上がり方が大きい所ほど、線の右上がりの傾きが急です。${best.name}までに ${best.d} 度上がり、ほかの所より大きく変わっています。`, { fig: <Lines {...TEMP} series={[{ values }]} /> });
    }
    const months = ['4 月', '5 月', '6 月', '7 月', '8 月', '9 月'];
    const south = [14, 18, 22, 26, 28, 24].map((v) => v + r.pick([0, 2]));
    const gaps = r.shuffle([12, 8, 8, 6, 6, 4]);
    const north = south.map((v, i) => v - gaps[i]);
    const k = gaps.indexOf(12);
    const others = r.shuffle(months.filter((_, i) => i !== k)).slice(0, 3);
    return pick('A 市と B 市の、月ごとの気温です。気温の差が、いちばん大きい月は？', [months[k], ...others], `2 本の線が、たてにいちばんはなれている月です。${months[k]}は ${south[k]} 度と ${north[k]} 度なので、差は $${south[k]} − ${north[k]} = 12$ 度です。`, { fig: <Lines x={months} series={[{ name: 'A 市', values: south }, { name: 'B 市', values: north }]} max={30} step={10} minor={2} unit="度" /> });
  },
  // 表を見て、折れ線グラフをかく
  (r) => {
    const [names, ans] = [HOURS.slice(0, 5), day(r).slice(0, 5)];
    return rods('1 日の気温の表です。折れ線グラフに表してください。', { names, ans, max: 24, step: 2, unit: '度', line: true }, `10 度を 5 つに分けているので、1 目もりは 2 度です。${names[0]}の ${ans[0]} 度は、0 から ${ans[0] / 2} 目もり上に点を打ちます。点を順に線でつなぐと、変わり方が傾きで見えます。`, { fig: <Tab head={['時刻 (時)', ...names.map((name) => parseInt(name, 10))]} rows={[['気温 (度)', ...ans]]} /> });
  },
  // 話に合うグラフを選ぶ
  (r) => {
    const [right, ...others] = r.shuffle(TANKS).slice(0, 4);
    return look(`直方体の水そうがあります。${right[0]}。横を時間、たてを深さにしたグラフは？`, [right, ...others].map(([, values], i) => <Lines key={i} x={['', '', '', '', '']} series={[{ values }]} max={10} step={10} minor={2.5} h={150} />), right[2]);
  },
  // ともなって変わる 2 つの量
  (r) => {
    const kind = r.int(1, 4);
    const at = r.int(6, 9);
    if (kind === 1) {
      const all = r.int(10, 14);
      return num(`まわりの長さが ${all * 2} cm の長方形の、たてと横の長さを調べました。たてが ${at} cm のとき、横は？`, all - at, `たてが 1 cm 増えると、横は 1 cm 減ります。たてと横の和はいつも ${all} なので、$${all} − ${at} = ${all - at}$`, { unit: 'cm', fig: <Tab head={['たて (cm)', 1, 2, 3, 4]} rows={[['横 (cm)', all - 1, all - 2, all - 3, all - 4]]} /> });
    }
    if (kind === 2) {
      const gap = r.int(3, 7);
      return num(`弟と姉の年れいの表です。弟が ${at} 才のとき、姉は何才？`, at + gap, `2 人の年れいの差は、いつも ${gap} です。弟の年れいに ${gap} を足して、$${at} + ${gap} = ${at + gap}$`, { unit: '才', fig: <Tab head={['弟 (才)', 1, 2, 3, 4]} rows={[['姉 (才)', gap + 1, gap + 2, gap + 3, gap + 4]]} /> });
    }
    if (kind === 3) {
      const k = r.int(3, 9);
      return num(`水そうに、同じ勢いで水を入れます。${at} 分後の深さは？`, k * at, `深さは、いつも時間の ${k} 倍になっています。$${at} × ${k} = ${k * at}$`, { unit: 'cm', fig: <Tab head={['時間 (分)', 1, 2, 3, 4]} rows={[['深さ (cm)', k, k * 2, k * 3, k * 4]]} /> });
    }
    const all = r.int(12, 18);
    return num(`${all} cm のろうそくを燃やしました。燃えた長さが ${at} cm のとき、残りは？`, all - at, `燃えた長さと、残りの長さの和は、いつも ${all} です。$${all} − ${at} = ${all - at}$`, { unit: 'cm', fig: <Tab head={['燃えた長さ (cm)', 1, 2, 3, 4]} rows={[['残り (cm)', all - 1, all - 2, all - 3, all - 4]]} /> });
  },
  // 折れ線と棒の、どちらが合うか
  (r) => {
    if (r.pick([true, false])) {
      const [what, names] = r.pick([['好きな果物', ['りんご', 'みかん', 'ぶどう', 'もも']], ['好きな教科', ['国語', '算数', '理科', '体育']], ['飼っている生き物', ['犬', '猫', '金魚', '鳥']]] as const);
      const tall = r.some(4, 2, 9).map((v) => v * 2);
      return pick(`${what}を、折れ線グラフに表しました。どう直すとよい？`, ['棒グラフにする。種類と種類の間は、つながっていないから', '直さなくてよい。線の傾きで、変わり方が分かるから', '直さなくてよい。折れ線のほうが、いつも正確だから'], `折れ線グラフは、時間とともに変わる様子を見るものです。${names[0]}と${names[1]}の間に、途中の種類はありません。種類ごとの多さは、棒の高さで比べます。`, { fig: <Lines x={[...names]} series={[{ values: tall }]} max={20} step={10} minor={2} unit="人" /> });
    }
    const values = day(r);
    return pick('1 日の気温を、棒グラフに表しました。変わり方を見やすくするには？', ['折れ線グラフにする。時間とともに、続けて変わるから', '気温の高い順に、棒を並べかえる', '直さなくてよい。棒の高さで、変わり方の大きさが分かるから'], '気温は、測っていない時刻にも、とぎれずに変わっています。点を線で結ぶと、傾きで、上がり方や下がり方の大きさがひと目で分かります。', { fig: <Bars data={HOURS.map((name, i): [string, number] => [name, values[i]])} max={30} step={10} minor={2} unit="度" /> });
  },
] satisfies Drill;
