import { NumLine } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';

/** 四捨五入して、place の位までのがい数にする */
const near = (v: number, place: number) => Math.floor((v + place / 2) / place) * place;

export default [
  // 位を決めて四捨五入する
  (r) => {
    const [place, name, below] = r.pick([[100, '百の位', '十の位'], [1000, '千の位', '百の位'], [10000, '一万の位', '千の位']] as const);
    const d = r.int(1, 9);
    const v = r.int(1, 9) * place * 10 + r.int(0, 8) * place + d * (place / 10) + r.int(1, place / 10 - 1);
    return num(`${v} を四捨五入して、${name}までのがい数にすると？`, near(v, place), `1 つ下の${below}を見ます。${d} なので${d < 5 ? '切り捨てて' : '切り上げて'}、${near(v, place)} です。`);
  },
  // がい数にする前の数の範囲
  (r) => {
    const place = r.pick([10, 100]);
    const mid = r.int(2, 9) * place;
    const [lo, hi] = [mid - place / 2, mid + place / 2];
    const [from, step] = [mid - place, place / 10];
    const name = place === 10 ? '十の位' : '百の位';
    return num(`四捨五入して${name}までのがい数にすると ${mid} になる数を、青い線で表しました。● の数は入り、○ の数は入りません。どんな範囲？`, [lo, hi], `1 目もりは ${step} です。${lo} は切り上げで ${mid} になり、${hi} は切り上げで ${mid + place} になるので、${lo} 以上 ${hi} 未満です。`, {
      parts: [['', '以上'], ['', '未満']],
      fig: <NumLine from={from} to={mid + place} step={step} label={place} spans={[[lo, hi, false, true]]} fmt={(v) => `${from} から ${(v - from) / step} 目もりの所`} />,
    });
  },
  // がい数を使ってよい場面
  (r) => {
    const right = r.pick(['花火大会に来た人の数を、ニュースで伝える', '地球から月までのきょりを、本で説明する', '2 つの県の人口の大きさを、比べる', '1 年にふった雨の量を、棒グラフにする', '森に生えている木の数を、看板に書く']);
    const wrong = r.shuffle(['レジで、お金をはらう', '友だちに、電話番号を伝える', '人数分の給食を、用意する', '電車が出る時刻を、調べる', '50 m 走の記録で、順位を決める', '薬を飲む量を、はかる']).slice(0, 3);
    return pick('がい数を使うのに合っているのは？', [right, ...wrong], 'がい数は、およその大きさが分かれば足りるときや、正確に数えにくいときに使います。ほかの 3 つは、少しでもちがうと困るので、正確な数を使います。');
  },
  // かけ算の答えの見積もり
  (r) => {
    const [thing, unit] = r.pick([['ノート', 'さつ'], ['花', '本'], ['おかし', '個'], ['入場券', '枚']]);
    const [a, b] = [r.int(1, 8) * 100 + r.int(11, 89), r.int(2, 8) * 10 + r.pick([1, 2, 3, 4, 6, 7, 8, 9])];
    const [p, q] = [near(a, 100), near(b, 10)];
    return num(`1 ${unit} ${a} 円の${thing}を ${b} ${unit}買います。どちらも上から 1 けたのがい数にして見積もると、代金は約何円？`, p * q, `${a} は約 ${p}、${b} は約 ${q} です。$${p} × ${q} = ${p * q}$`, { unit: '円' });
  },
  // 目的に合わせて、切り上げる
  (r) => {
    const names = r.shuffle(['パン', '牛乳', 'たまご', 'りんご', 'チーズ', 'おにぎり']).slice(0, 3);
    const [h1, h2] = [r.int(1, 3), r.int(1, 3)];
    const heads = [h1, h2, 7 - h1 - h2];
    const tails = r.shuffle([r.int(12, 44), r.int(56, 97), r.int(12, 97, [50])]);
    const costs = heads.map((h, i) => h * 100 + tails[i]);
    const sum = (f: (v: number) => number) => `$${costs.map(f).join(' + ')}$`;
    return pick('1000 円で、この 3 つを買えるかを、がい数で確かめます。答えが 1000 以下なら、必ず買えるといえる計算は？', [
      `切り上げて、${sum((v) => Math.ceil(v / 100) * 100)}`,
      `切り捨てて、${sum((v) => Math.floor(v / 100) * 100)}`,
      `四捨五入して、${sum((v) => near(v, 100))}`,
    ], '切り上げた代金は、本当の代金より大きくなります。それが 1000 円以下なら、本当の代金も 1000 円以下です。切り捨てや四捨五入では、本当の代金より小さくなることがあります。', { fig: <Tab head={['品物', '値段']} rows={names.map((name, i) => [name, `${costs[i]} 円`])} /> });
  },
] satisfies Drill;
