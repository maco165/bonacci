import type { ComponentType } from 'preact';
import { DOCS, OPEN, READS, titleOf } from './content/open';
import { plain } from './lib/math';
import { Home } from './views/Home';
import { NotFound } from './views/NotFound';
import { Numbers } from './views/Numbers';
import { Practice, PracticeGlance, PracticeGraphs, PracticeRewrite, PracticeTally, PracticeZero } from './views/Practice';
import { docPage, Readings } from './views/readings';
import { readingPage, READINGS } from './views/readings/older';
import { Settings } from './views/Settings';
import { TallyTheme } from './views/Tally';
import { Themes } from './views/Themes';
import { gradeOf, hasGraph, unitPage } from './views/Unit';
import { ZeroTheme } from './views/Zero';

/** path はサイトの先頭からの道。menu は、メニューのどれを選ばれた形にするか。hidden は、検索に出さないページ */
export type Page = { path: string; menu?: string; title: string; description: string; Body: ComponentType; article?: boolean; hidden?: boolean };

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
    title: '算数・数学の練習問題: 学年と単元から選ぶ | Bonacci',
    description: '学習指導要領に沿った算数・数学の練習問題です。学年と単元を選ぶと、毎回ちがう数で 5 問から出ます。答えるとすぐに解き方が出て、わけは図つきの読み物で読めます。',
    Body: Practice,
  },
  {
    path: 'practice/graphs/',
    menu: 'practice/',
    title: 'グラフの練習問題: 読む・選ぶ・かく (算数・数学) | Bonacci',
    description: '棒グラフや円グラフから、比例、二次関数、三角関数のグラフまで、グラフの問題だけを集めました。目もりを読む問題も、点や棒を自分で置いてかく問題もあります。',
    Body: PracticeGraphs,
  },
  {
    path: 'practice/tally/',
    menu: 'practice/',
    title: '数の始まりの問題 | Bonacci',
    description: '羊と刻み目の合わせ方、束の読み方、エジプトの数字の読み書き、0 が要る理由を確かめる 6 問。答えるとすぐに、そうなるわけが出ます。',
    Body: PracticeTally,
  },
  {
    path: 'practice/zero/',
    menu: 'practice/',
    title: '0 と位取りの問題 | Bonacci',
    description: '石を置いた板の読み書き、0 を書かないときの読みちがい、5 ずつまとめる板、0 で割れないわけを確かめる 6 問。答えるとすぐに、そうなるわけが出ます。',
    Body: PracticeZero,
  },
  {
    path: 'practice/rewrite/',
    menu: 'practice/',
    title: '昔の数字の読み書き: 刻み目・エジプト・バビロニア | Bonacci',
    description: '刻み目、エジプトの数字、バビロニアの数字を読み書きする練習。毎回ちがう数が 10 問出て、まちがえた数を最後に見直せます。',
    Body: PracticeRewrite,
  },
  {
    path: 'practice/glance/',
    menu: 'practice/',
    title: 'ひと目でいくつまで分かるか: 0.4 秒のテスト | Bonacci',
    description: '刻み目を 0.4 秒だけ見て、何本あったかを答えます。1〜8 本を 2 回ずつ試して、数えずに分かる境目を自分の目で確かめられます。',
    Body: PracticeGlance,
  },
  ...OPEN.map((u) => ({
    path: `practice/${u.id}/`,
    menu: 'practice/',
    title: `${plain(u.name).replace(/[\w)²]$/, '$& ')}の練習問題 (${gradeOf(u).name}) | Bonacci`, // 数字や記号の後ろは空ける
    description: `${gradeOf(u).name}「${plain(u.name)}」の練習問題です。毎回ちがう数で 5 問${hasGraph(u) ? '、グラフの問題も' : ''}出て、答えるとすぐに解き方が出ます。「${plain(u.ask)}」に、図で答える読み物つき。`,
    Body: unitPage(u),
  })),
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
    title: '算数と数学のつながりの地図: 小学 1 年から大学まで | Bonacci',
    description: '小学 1 年から大学までの単元に、数の始まり、お金の数学、現在の研究を合わせて、線で結んだ地図です。単元を押すと、前に習ったどの単元でできていて、この先のどこで使うのかが、例の式と一緒に見えます。',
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
    path: 'themes/zero/',
    menu: 'themes/',
    title: '0 と位取り: 0〜9 だけで、どんな数も書けるわけ | Bonacci',
    description: '石を置く板では、0 が要りません。紙に写すと、103 が 13 に見えてしまいます。空いた場所に 0 を書くわけと、0 が計算に使う数になるまでを、動く図でたどります。',
    Body: ZeroTheme,
  },
  {
    path: 'readings/',
    menu: 'readings/',
    title: '数と数学の読み物: なぜそうなるかに、図で答える | Bonacci',
    description: 'かけ算はなぜ順番を替えても同じ？ 時計はなぜ 60 で区切る？ 算数と数学の「なぜ」に、動く図と短い文で答える読み物です。どれも練習問題とつながっています。',
    Body: Readings,
  },
  ...READINGS.map((r) => ({ path: r.path, menu: 'readings/', title: `${r.title} | Bonacci`, description: r.lead, Body: readingPage(r), article: true })),
  ...READS.map((id) => ({ path: `readings/${id}/`, menu: 'readings/', title: `${plain(titleOf(id))} | Bonacci`, description: plain(DOCS.get(id)!.lead), Body: docPage(id), article: true })),
  {
    path: 'settings/',
    title: '設定 | Bonacci',
    description: '学年、1 回の問題数、画面の色を決めます。解いた記録の書き出しと読み込みも、ここでできます。',
    Body: Settings,
    hidden: true,
  },
];

export const NOT_FOUND: Page = { path: '404.html', title: 'ページが見つかりません | Bonacci', description: '', Body: NotFound, hidden: true };
