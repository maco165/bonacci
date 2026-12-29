import type { ComponentChildren, ComponentType } from 'preact';
import { A, Words } from '../../lib/link';
import { Title } from '../parts';
import { Clock60, TenHours } from './Clock60';
import { Fibonacci } from './Fibonacci';
import { Reading } from './Reading';
import { WhyFour } from './WhyFour';

type Item = { path: string; name: string; title: string; lead: string; cover: ComponentChildren; color: string; Body: ComponentType; next: [string, string][] };

/** 読み物。上から順に並ぶ */
export const READINGS: Item[] = [
  {
    path: 'readings/why-four/',
    name: 'なぜ 4 つまでなら、|ひと目で分かるのか',
    title: 'なぜ 4 つまでなら、ひと目で数が分かるのか: スービタイジングと脳の細胞',
    lead: '数えずに分かるのは、4 つくらいまで。昔の漢字と、2023 年の脳の研究が、同じ境目にぶつかりました。',
    cover: <svg width="116" height="84" viewBox="0 0 116 84" aria-hidden="true"><path d="M10 8v68M42 8v68M74 8v68M106 8v68" stroke="currentColor" stroke-width="13" stroke-linecap="round" /></svg>,
    color: 'blue',
    Body: WhyFour,
    next: [['practice/glance/', '16 回で、自分の境目を調べる'], ['themes/tally/#why', '刻み目が、数字に変わるまで']],
  },
  {
    path: 'readings/clock-60/',
    name: '時計は、|なぜ 60 で区切るのか',
    title: '時計はなぜ 60 で区切るのか: 60 秒・60 分・24 時間の始まり',
    lead: '60 秒、60 分、24 時間。10 ずつ数えるわたしたちの時計に、4000 年以上前の数え方が残っています。',
    cover: <TenHours />,
    color: 'red',
    Body: Clock60,
    next: [['practice/rewrite/', 'バビロニアの数字を読んでみる'], ['numbers/#n60', '60 を図鑑で引く']],
  },
  {
    path: 'readings/fibonacci/',
    name: 'フィボナッチは、|何をした人か',
    title: 'フィボナッチは何をした人か: 0〜9 をヨーロッパに広め、ゼロの言葉を伝えた人',
    lead: 'ウサギの数の列で知られる人の、いちばん大きな仕事は、わたしたちが使う数字を広めたことでした。',
    cover: <span class="num">1 2 3 5 8</span>,
    color: 'bone',
    Body: Fibonacci,
    next: [['themes/tally/#era-zero', '0 と、いまの数字'], ['numbers/', '数の図鑑でフィボナッチの数を見る']],
  },
];

export const Readings = () => (
  <>
    <Title name="読み物"><p>数の歴史と研究の話です。どれも図つきで、最後に出典を載せています。</p></Title>
    <section class="band">
      <ul class="in cards">
        {READINGS.map((r) => (
          <li key={r.path}>
            <div class={`cover ${r.color}`} aria-hidden="true">{r.cover}</div>
            <h2><A to={r.path}><Words text={r.name} /></A></h2>
            <p>{r.lead}</p>
          </li>
        ))}
      </ul>
    </section>
  </>
);

export const readingPage = ({ name, lead, Body, next }: Item) => () => <Reading name={name} lead={lead} next={next}><Body /></Reading>;
