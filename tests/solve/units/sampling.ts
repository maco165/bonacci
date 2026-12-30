import { type Solve } from '../check';
import { must, near, theOne, total } from '../j1-calc';

/** 全数調査をするもの。1 人ずつ (1 つずつ) の結果が要るか、法律で全員を調べる */
const ALL = ['クラスの出席の確認', '学校の健康診断', '飛行機に乗る人の、手荷物の検査', '国勢調査', '高校の入学試験'];
/** 標本調査をするもの。調べると使えなくなるか、全部を調べるのに手間がかかりすぎるか、全部を取れない */
const PART = ['テレビ番組の視聴率の調査', '新聞社の世論調査', '川の水質の検査', '打ち上げ花火が、きれいに開くかの検査', '電池が切れるまでの時間の検査', 'かん詰の、中身の品質の検査'];

export default [
  ({ ask, opts }) => {
    must(opts.every((o) => ALL.includes(o) !== PART.includes(o)), 'どちらか分かる調査か');
    must(ask.includes('全数調査') !== ask.includes('標本調査'), 'どちらを聞いているか');
    return theOne(opts, (o) => (ask.includes('全数調査') ? ALL : PART).includes(o));
  },
  // だれもが同じように選ばれるもの
  ({ opts }) => theOne(opts, (o) => /^全員(に番号を付け、乱数で番号を選ぶ|の名前を入れた箱から、くじを引いて選ぶ)$/.test(o)),
  // 標本での割合が、全体でもおよそ同じと考える
  ({ ask, nums: [whole, picked], fig }) => {
    const [, name] = /「(.+)」と答える人/.exec(ask)!;
    const all = [...fig.label.matchAll(/([^、。 ]+) (\d+)(?=、|$)/g)].map((m) => [m[1], Number(m[2])] as const);
    must(total(all.map((v) => v[1])) === picked, '棒の合計が、選んだ人数と同じか');
    const [, count] = all[theOne(all, (v) => v[0] === name)];
    return (whole * count) / picked;
  },
  // 印のある割合 = 印を付けた数 ÷ 全体
  ({ nums: [marked, caught, found] }) => {
    must(found > 0 && found < caught && found <= marked, 'つかまえた数の順か');
    const all = (marked * caught) / found;
    must(near(all, Math.round(all)), '匹の数が整数か');
    return all;
  },
  // 人数が多いほど、平均の散らばりは小さい。箱も、ひげの端から端までも、同じ順か
  ({ ask, fig }) => {
    const count = Number(/(\d+) 人ずつ選んだのは？/.exec(ask)![1]);
    const order = [5, 20, 80];
    must(ask.startsWith(`全校から ${order.map((n) => `${n} 人`).join('、')}を`) && order.includes(count), '人数が、問いと同じか');
    // 図に渡した 5 つの数を使う (読み上げの説明にも、同じ数が出る)
    const fives = (fig.rows as { five: number[] }[]).map((r) => r.five);
    const rank = (wide: (v: number[]) => number) => fives.map((v) => fives.filter((w) => wide(w) > wide(v)).length);
    const [box, whole] = [rank((v) => v[3] - v[1]), rank((v) => v[4] - v[0])];
    must(box.join() === whole.join() && new Set(box).size === 3, '箱とひげの長さの順が、そろっているか');
    return box.indexOf(order.indexOf(count));
  },
] satisfies Solve[];
