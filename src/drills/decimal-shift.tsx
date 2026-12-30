import { n, num, pick, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { Tab } from '../lib/shapes';

const TENTH = `$${fr(1, 10)}$`;
const HUNDREDTH = `$${fr(1, 100)}$`;

export default [
  // 位の表を見て、左へ動かす
  (r) => {
    const [d, k] = [[r.int(1, 9), r.int(1, 9), r.int(1, 9)], r.int(1, 3)];
    const v = d[0] * 100 + d[1] * 10 + d[2];
    const [times, ans] = [10 ** k, (v * 10 ** k) / 100];
    return num(`${n(v / 100)} を ${times} 倍した数は？`, ans, `${times} 倍すると、どの数字も左へ ${k} けた動きます。小数点は、右へ ${k} けた移ったように見えます。${k === 3 ? '空いた一の位には 0 を書きます。' : ''}$${n(v / 100)} × ${times} = ${n(ans)}$`, {
      fig: <Tab head={['', '千', '百', '十', '一', TENTH, HUNDREDTH]} rows={[['もとの数', '', '', '', ...d]]} label={`位の表。もとの数は、一の位が ${d[0]}、10 分の 1 の位が ${d[1]}、100 分の 1 の位が ${d[2]}`} />,
    });
  },
  // 割ると、右へ動く
  (r) => {
    const [v, k] = [r.int(12, 987, Array.from({ length: 98 }, (_, i) => (i + 1) * 10)), r.int(1, 2)];
    const times = 10 ** k;
    return num(`${n(v / 10)} を ${k === 1 ? TENTH : HUNDREDTH} にした数は？`, v / 10 / times, `${times} で割るのと同じです。どの数字も右へ ${k} けた動きます。小数点は、左へ ${k} けた移ったように見えます。$${n(v / 10)} ÷ ${times} = ${n(v / 10 / times)}$`);
  },
  // 2 つの数を見て、何倍したかを当てる
  (r) => {
    const v = r.int(1, 9) * 100 + r.int(0, 9) * 10 + r.int(1, 9);
    const k = r.pick([2, 1, -1, -2]);
    const from = v / 10 ** r.int(k > 0 ? 2 : 0, k > 0 ? 3 : 1);
    const [turn, far] = [k > 0 ? '左' : '右', Math.abs(k)];
    const rule = k > 0 ? `左へ 1 けた動くと 10 倍${far === 2 ? '、2 けた動くと 100 倍' : ''}です。` : `右へ 1 けた動くと ${TENTH}${far === 2 ? `、2 けた動くと ${HUNDREDTH}` : ''} です。`;
    return pick(`${n(from * 10 ** k)} は、${n(from)} をどうした数？`, ['100 倍した数', '10 倍した数', `${TENTH} にした数`, `${HUNDREDTH} にした数`], `どの数字も${turn}へ ${far} けた動いています。${rule}`, { keep: [2, 1, -1, -2].indexOf(k) });
  },
  // 0.01 が何個集まった数か
  (r) => {
    const k = r.int(1, 3);
    const count = r.int(12, 98, [20, 30, 40, 50, 60, 70, 80, 90]) * r.pick([1, 10]);
    const [unit, v] = [1 / 10 ** k, count / 10 ** k];
    return num(`${n(v)} は、${n(unit)} を何個集めた数？`, count, `${n(unit)} が ${10 ** k} 個で 1 になります。だから ${10 ** k} 倍すると、個数が分かります。$${n(v)} × ${10 ** k} = ${count}$`, { unit: '個' });
  },
  // まちがえた計算から、正しい答えへ戻す
  (r) => {
    const [want, did, more] = r.pick([[100, 10, 10], [1000, 100, 10], [1000, 10, 100]]);
    const v = r.int(12, 98, [20, 30, 40, 50, 60, 70, 80, 90]) * 10 + r.int(1, 9);
    const got = v / r.pick([10, 100]);
    return num(`ある数を ${want} 倍するところを、まちがえて ${did} 倍したので、答えが ${n(got)} になりました。正しい答えは？`, got * more, `${did} 倍した数を、あと ${more} 倍すれば、${want} 倍になります。$${n(got)} × ${more} = ${n(got * more)}$`);
  },
] satisfies Drill;
