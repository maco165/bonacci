// 学ぶ順番の地図。path があるテーマだけが開ける
export type Theme = { name: string; ask: string; path?: string };
export type Stage = { name: string; about: string; themes: Theme[] };

export const STAGES: Stage[] = [
  {
    name: '数の始まり',
    about: '数字が生まれるまで',
    themes: [
      { name: '刻み目から数字へ', ask: '数字が無かったころ、どうやって数えた？', path: 'themes/tally/' },
      { name: '0 と位取り', ask: '何も無いことを、なぜ書く必要があった？' },
      { name: '数の言葉', ask: 'いち、に、さん。数の名前は、どう付いた？' },
    ],
  },
  {
    name: '算数',
    about: '数を使って計算する',
    themes: [
      { name: 'たし算とひき算', ask: 'くり上がりでは、何が起きている？' },
      { name: 'かけ算とわり算', ask: '3 × 4 と 4 × 3 は、なぜ同じ？' },
      { name: '分数と小数', ask: '半分の半分を、どう書く？' },
      { name: '割合', ask: '3 割引と 30% 引きは、なぜ同じ？' },
    ],
  },
  {
    name: '数の意味',
    about: '数そのものを調べる',
    themes: [
      { name: '素数', ask: '1 とその数でしか割り切れない数は、いくつある？' },
      { name: '負の数', ask: '「無い」より少ないとは？' },
      { name: '無理数', ask: '分数で書けない数は、どう見つかった？' },
      { name: '確率と統計', ask: 'まだ起きていないことを、どう数える？' },
      { name: '無限', ask: '無限どうしは、比べられる？' },
      { name: '虚数', ask: '2 回掛けるとマイナスになる数とは？' },
    ],
  },
  {
    name: '現在の研究',
    about: 'いまも研究が続く問い',
    themes: [
      { name: '素数の並び', ask: '素数の出方に、決まりはある？' },
      { name: '暗号', ask: '掛けるのは簡単で、戻すのは難しい。何に使える？' },
      { name: '脳と数', ask: '数は、脳のどこで分かる？' },
      { name: '証明とコンピューター', ask: '証明の正しさを、機械は確かめられる？' },
    ],
  },
];
