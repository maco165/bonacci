import { GRADES, START } from '../content/curriculum';
import { isOpen, OPEN } from '../content/open';
import { UNITS, type Unit } from '../content/units';
import { Glance, NextUnit, Quiz, Rewrite } from '../islands';
import { A } from '../lib/link';
import { T } from '../lib/math';
import { phrase } from '../lib/phrase';
import { PRACTICES } from '../site';
import { Links, Title } from './parts';
import { hasGraph, UnitLink } from './Unit';

const Tabs = ({ at }: { at: string }) => (
  <nav class="tabs" aria-label="練習の種類">
    {PRACTICES.map(([to, name]) => <A key={to} to={to} aria-current={to === at ? 'page' : undefined}>{name}</A>)}
  </nav>
);

/** 学年ごとの一覧。設定で学年を選んでいれば、src/client.ts がその学年だけを開く */
const ByGrade = ({ units, hash }: { units: Unit[]; hash?: string }) => (
  <>
    {GRADES.map((g) => ({ ...g, list: units.filter((u) => u.grade === g.id) })).filter((g) => g.list.length).map((g) => (
      <details key={g.id} class="grade" data-grade={g.id} open={g.id === START}>
        <summary><h2>{g.name}</h2><small>{g.list.length} 単元</small></summary>
        <ul>{g.list.map((u) => <li key={u.id}><UnitLink unit={u} to={u.quiz} hash={hash}><small><T s={phrase(u.ask)} /></small></UnitLink></li>)}</ul>
      </details>
    ))}
  </>
);

export const Practice = () => (
  <>
    <Title name="練習" color=" quiz">
      <Tabs at="practice/" />
      <NextUnit open={OPEN.map((u) => u.id)} />
    </Title>
    <section class="band near"><div class="in"><ByGrade units={UNITS.filter((u) => u.quiz || isOpen(u.id))} /></div></section>
  </>
);

export const PracticeGraphs = () => (
  <>
    <Title name="グラフの問題" color=" quiz">
      <Tabs at="practice/graphs/" />
      <p>読む、選ぶ、自分でかく。選んだ単元の、グラフの問題だけが出ます。</p>
    </Title>
    <section class="band near"><div class="in"><ByGrade units={OPEN.filter(hasGraph)} hash="#graph" /></div></section>
  </>
);

export const PracticeTally = () => (
  <>
    <Title name="数の始まりの問題" color=" quiz">
      <Tabs at="practice/rewrite/" />
      <h2 class="vh">問題</h2>
      <Quiz set="tally" />
    </Title>
    <section class="band">
      <div class="in text">
        <h2>解く前に読むなら</h2>
        <p>問題は、テーマ「刻み目から数字へ」から出しています。1 対 1 の対応、刻み目の束の読み方、エジプトの数字、0 が要る理由の 4 つが分かれば、全部解けます。</p>
        <Links to={[['themes/tally/', '刻み目から数字へ'], ['practice/rewrite/', '昔の数字の読み書きを、もっと練習する']]} />
      </div>
    </section>
  </>
);

export const PracticeZero = () => (
  <>
    <Title name="0 と位取りの問題" color=" quiz">
      <Tabs at="practice/rewrite/" />
      <h2 class="vh">問題</h2>
      <Quiz set="zero" />
    </Title>
    <section class="band">
      <div class="in text">
        <h2>解く前に読むなら</h2>
        <p>問題は、テーマ「0 と位取り」から出しています。溝の場所が大きさを表すことと、空いた溝の所に 0 を書くことが分かれば、板の問題は全部解けます。</p>
        <Links to={[['themes/zero/', '0 と位取り'], ['readings/by-zero/', '0 で割れないのは、なぜか']]} />
      </div>
    </section>
  </>
);

export const PracticeRewrite = () => (
  <>
    <Title name="昔の数字の|読み書き" color=" quiz">
      <Tabs at="practice/rewrite/" />
      <Rewrite />
    </Title>
    <section class="band">
      <div class="in text">
        <h2>それぞれの読み方</h2>
        <p>刻み目は、斜めの線で閉じた束が 5 本です。束の数に 5 を掛け、残りを足します。</p>
        <p>エジプトの数字は、同じ記号の数を数えて、全部足します。並べる順は、読み方に関係しません。</p>
        <p>バビロニアの数字は、置く場所で意味が変わります。右の枠はそのまま、左の枠は 60 倍です。本物の粘土板に枠はありません。ここでは、位の切れ目が分かるように付けています。</p>
        <Links to={[['practice/tally/', '数の始まりの問題を解く'], ['practice/zero/', '0 と位取りの問題を解く'], ['themes/tally/#history', 'それぞれの数字が生まれたいきさつ'], ['readings/clock-60/', '時計は、なぜ 60 で区切るのか']]} />
      </div>
    </section>
  </>
);

export const PracticeGlance = () => (
  <>
    <Title name="ひと目で、|いくつまで分かるか" color=" quiz">
      <Tabs at="practice/glance/" />
      <p>刻み目を 0.4 秒だけ見せます。何本あったかを答えてください。1〜8 本がばらばらの順で 2 回ずつ、全部で 16 回出ます。</p>
      <Glance long />
    </Title>
    <section class="band">
      <div class="in text">
        <h2>結果の見方</h2>
        <p>多くの人は、4 本くらいまでは迷わず当たり、そこから先でまちがいが増えます。画面の大きさや距離、慣れでも変わるので、能力の検査ではありません。</p>
        <Links to={[['readings/why-four/', 'なぜ 4 つまでなら、ひと目で分かるのか']]} />
      </div>
    </section>
  </>
);
