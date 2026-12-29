// サイト全体の決まりごと。メニューはここだけに書き、どのページもここから作る
export const SITE = {
  name: 'Bonacci',
  origin: 'https://maco165.github.io',
  base: '/bonacci/',
  repo: 'https://github.com/maco165/bonacci',
};

/** [道, 名前]。道はサイトの先頭からの相対で、末尾に / を付ける */
export const MENU = [
  ['', 'ホーム'],
  ['practice/', '練習'],
  ['numbers/', '数の図鑑'],
  ['themes/', 'テーマ'],
  ['readings/', '読み物'],
] as const;

/** 「練習」の中の切り替え。最初の 1 つが、メニューの「練習」で開くページ */
export const PRACTICES = [
  ['practice/', '学年から'],
  ['practice/graphs/', 'グラフ'],
  ['practice/rewrite/', '昔の数字'],
  ['practice/glance/', 'ひと目で'],
] as const;
