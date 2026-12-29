import type { ComponentType } from 'preact';
import { Home } from './views/Home';
import { NotFound } from './views/NotFound';
import { Numbers } from './views/Numbers';
import { PracticeGlance, PracticeQuiz, PracticeRewrite } from './views/Practice';
import { readingPage, Readings, READINGS } from './views/readings';
import { TallyTheme } from './views/Tally';
import { Themes } from './views/Themes';

/** path はサイトの先頭からの道。menu は、メニューのどれを選ばれた形にするか */
export type Page = { path: string; menu?: string; title: string; description: string; Body: ComponentType; article?: boolean };

export const PAGES: Page[] = [
  {
    path: '',
    menu: '',
    title: 'Bonacci | 数の歴史から学ぶ数学',
    description: '数の始まりから現在の研究まで。動く図を触り、数字が生まれたわけを歴史の図で読み、問題を解いて学ぶ、算数と数学のサイトです。',
    Body: Home,
  },
  {
    path: 'practice/',
    menu: 'practice/',
    title: '数の始まりの問題 | Bonacci',
    description: '羊と刻み目の合わせ方、束の読み方、エジプトの数字の読み書き、0 が要る理由を確かめる 6 問。答えるとすぐに、そうなるわけが出ます。',
    Body: PracticeQuiz,
  },
  {
    path: 'practice/rewrite/',
    menu: 'practice/',
    title: '昔の数字の読み書き: 刻み目・エジプト・バビロニア | Bonacci',
    description: '刻み目、エジプトの数字、バビロニアの数字を読み書きする練習。毎回ちがう数が 10 問出て、間違えた数を最後に見直せます。',
    Body: PracticeRewrite,
  },
  {
    path: 'practice/glance/',
    menu: 'practice/',
    title: 'ひと目でいくつまで分かるか: 0.4 秒のテスト | Bonacci',
    description: '刻み目を 0.4 秒だけ見て、何本あったかを答えます。1〜8 本を 2 回ずつ試して、数えずに分かる境目を自分の目で確かめられます。',
    Body: PracticeGlance,
  },
  {
    path: 'numbers/',
    menu: 'numbers/',
    title: '数の図鑑: 1〜100 の素数・約数・昔の書き方 | Bonacci',
    description: '1 から 100 までの数を押すと、並べ方、約数、素数の積、エジプトやバビロニアの書き方が開きます。素数や平方数を表の上で光らせられます。',
    Body: Numbers,
  },
  {
    path: 'themes/',
    menu: 'themes/',
    title: '数学のテーマ一覧: 数の始まりから現在の研究まで | Bonacci',
    description: '数の始まり、算数、数の意味、現在の研究。数学を学ぶ順番に並べた地図です。それぞれのテーマが答える問いを、1 行ずつ添えています。',
    Body: Themes,
  },
  {
    path: 'themes/tally/',
    menu: 'themes/',
    title: '数字の始まり: 刻み目から 0〜9 が生まれるまで | Bonacci',
    description: '数字が無かったころ、どうやって数えたのか。羊と刻み目を動かし、粘土の駒、エジプトの数字、バビロニアの位取り、0 までを図で読みます。',
    Body: TallyTheme,
  },
  {
    path: 'readings/',
    menu: 'readings/',
    title: '数の読み物: 歴史と研究の話 | Bonacci',
    description: 'なぜ 4 つまでならひと目で分かるのか、時計はなぜ 60 で区切るのか、フィボナッチは何をした人か。図と出典つきの、数の話です。',
    Body: Readings,
  },
  ...READINGS.map((r) => ({ path: r.path, menu: 'readings/', title: `${r.title} | Bonacci`, description: r.lead, Body: readingPage(r), article: true })),
];

export const NOT_FOUND: Page = { path: '404.html', title: 'ページが見つかりません | Bonacci', description: '', Body: NotFound };
