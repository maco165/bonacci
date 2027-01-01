import { GRADES } from '../content/curriculum';
import { OPEN, pathOf } from '../content/open';
import { UNITS, type Unit } from '../content/units';
import { FourWays, Glance, Quiz, Sheep } from '../islands';
import { A, Words } from '../lib/link';
import { Devices, Eras, Links, SHEEP_NOTE, Span } from './parts';

/** 一番下の地図の列。[見出し, [名前, 道]]。道の無いものは、これから作る */
const units = (grade: Unit['grade']) => UNITS.filter((u) => u.grade === grade).map((u): [string, string | null] => [u.name, pathOf(u)]);
const grades = (pick: (id: string) => boolean) => GRADES.filter((g) => pick(g.id)).map((g): [string, string | null] => [g.name, OPEN.some((u) => u.grade === g.id) ? `themes/#${g.id}` : null]);
const COLUMNS: [string, [string, string | null][]][] = [
  ['数の始まり', units('o')],
  ['小学校の算数', grades((id) => id.startsWith('e'))],
  ['中学・高校の数学', grades((id) => /^[jm]/.test(id))],
  ['大学とお金の数学', grades((id) => /^[uf]/.test(id))],
  ['現在の研究', units('r')],
];

export function Home() {
  return (
    <>
      <Sheep title="数の始まり" lead="数字が無かったころ、羊が全部帰ったかをどう確かめたのでしょう。羊を出して、骨に刻んでみてください。" more={{ to: 'themes/tally/#match', label: '数えなくても、なぜ分かるのか' }} />

      <section class="band" id="why">
        <div class="in">
          <h2><Words text="数が増えると、|刻み目は|読めなくなる" /></h2>
          <p class="sub">羊が 5 匹なら刻み目で足ります。276 匹ではどうでしょう。同じ数を 4 つの書き方で並べました。数を動かすと、読むときに目で追う数が変わります。</p>
          <FourWays />
          <Devices />
          <Links to={[['themes/tally/#why', '3 つの工夫をくわしく'], ['numbers/', '1〜100 の数を図鑑で引く']]} />
        </div>
      </section>

      <section class="band flush" id="history">
        <div class="in">
          <h2><Words text="数字があるのは、|ここ 5000 年ほど" /></h2>
          <p class="sub">約 2 万年前のイシャンゴの骨から今までを 1 本の線にすると、数字が使われたのは右の 4 分の 1 だけです。</p>
          <Span />
          <Eras />
          <Links to={[['themes/tally/#history', '困ったことと、考えたことを読む']]} />
        </div>
      </section>

      <section class="band quiz" id="solve">
        <div class="in">
          <h2>解いて確かめる</h2>
          <Quiz set="tally" />
        </div>
      </section>

      <section class="band" id="now">
        <div class="in">
          <h2><Words text="なぜ 4 つまでなのかは、|いまも研究の途中" /></h2>
          <p class="sub">刻み目を 0.4 秒だけ見せます。何本あったかを答えてください。4 回あります。目で見て試す課題です。</p>
          <Glance />
          <p class="sub">4 つくらいまでは、数えなくても分かります。刻み目が増えると読みにくいのは、脳の働きにつながっているのかもしれません。</p>
          <Links to={[['readings/why-four/', '脳の細胞を 1 つずつ調べた研究を読む']]} />
        </div>
      </section>

      <section class="band map" id="map">
        <div class="in">
          <h2><Words text="数の始まりから、|現在の研究まで" /></h2>
          <p class="sub">小学 1 年から大学までの単元に、数の始まり、お金の数学、現在の研究を合わせて、線で結んだ地図があります。どれとどれがつながっているのかを、たどれます。</p>
          <ol>
            {COLUMNS.map(([title, list]) => (
              <li key={title}>
                <h3>{title}</h3>
                <ul>{list.map(([name, to]) => <li key={name}>{to ? <A to={to}>{name}</A> : <>{name}<small>これから</small></>}</li>)}</ul>
              </li>
            ))}
          </ol>
          <Links to={[['themes/', 'つながりの地図を開く'], ['practice/', '学年から練習を選ぶ']]} />
        </div>
      </section>

      <p class="band note">{SHEEP_NOTE}</p>
    </>
  );
}
