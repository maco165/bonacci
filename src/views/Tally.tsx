import { FourWays, Sheep } from '../islands';
import { Cite } from '../lib/cite';
import { Match } from '../lib/figures';
import { A, Words } from '../lib/link';
import { Devices, Eras, Links, SHEEP_NOTE, Span } from './parts';

export function TallyTheme() {
  return (
    <>
      <Sheep title="刻み目から|数字へ" lead="数字は、どうやって生まれたのでしょう。まず、数字を使わずに数えてみます。羊を出して、骨に刻んでください。" />

      <section class="band" id="match">
        <div class="in two">
          <div class="text">
            <h2><Words text="数えなくても、|同じかどうかは|分かる" /></h2>
            <p>羊が 1 匹出るたびに 1 本刻み、帰るたびに 1 本と合わせる。使ったのは、1 匹に 1 本を当てることだけです。「全部で何匹か」は、一度も数えていません。</p>
            <p>1 つずつ組にして余りが出なければ、2 つの集まりは同じ多さです。羊や刻み目のように終わりのある集まりなら、余ったほうが多いと分かります。これを <b>1 対 1 の対応</b>と呼びます。数の名前や数字が無くても使える、数の土台です。</p>
          </div>
          <figure class="fig">
            <div class="signs" role="img" aria-label="刻み目 9 本のうち 7 本に羊がつながり、2 本が余っている図"><Match all={9} left={2} /></div>
            <figcaption>刻み目 9 本と羊 7 匹。余った 2 本が、帰っていない羊です。</figcaption>
          </figure>
          <div class="text">
            <h3>無限も、同じやり方で比べる</h3>
            <p>19 世紀の数学者カントールは、1 つずつ組にできる 2 つの集まりは同じ大きさだと考え、終わりの無い集まりどうしを比べました。終わりが無いと、組み方によって余ることがあります。そこで、余らない組み方が 1 つでもあるかを見ます。1, 2, 3, … と続く数は、分数で書ける数の全部と組にできます。ところが、数直線の上の数の全部とは、どう工夫しても組にできません。無限にも、大きさのちがいがあるのです。<Cite id="sets" /></p>
          </div>
          <figure class="fig">
            <div role="img" aria-label="1、2、3、4、5 が、2、4、6、8、10 と 1 本ずつの線でつながる図">
              <svg viewBox="0 0 300 130" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n, i) => (
                  <g key={n} class="num" fill="currentColor" font-size="30" text-anchor="middle">
                    <text x={28 + i * 54} y="34">{n}</text>
                    <path d={`M${28 + i * 54} 48v30`} stroke="currentColor" stroke-width="3" />
                    <text x={28 + i * 54} y="112">{n * 2}</text>
                  </g>
                ))}
                <g fill="currentColor" font-size="26" text-anchor="middle"><text x="287" y="32">…</text><text x="287" y="110">…</text></g>
              </svg>
            </div>
            <figcaption>偶数は、全体の半分しか無いように見えます。それでも 1 つずつ組にでき、どちらも余りません。</figcaption>
          </figure>
        </div>
      </section>

      <section class="band flush" id="why">
        <div class="in">
          <h2><Words text="数が増えると、|刻み目は|読めなくなる" /></h2>
          <p class="sub">同じ数を 4 つの書き方で並べました。数を動かして、読むときに目で追う数を比べてください。</p>
          <FourWays />
          <p class="sub"><b>数</b>は「いくつあるか」、<b>数字</b>はそれを書く記号です。数は同じまま、書き方だけが変わってきました。目で追う数は、束なら端数の 1〜4 本も 1 つと数えています。</p>
          <Devices full />
          <Links to={[['readings/why-four/', 'なぜ 4 つまでなら、ひと目で分かるのか']]} />
        </div>
      </section>

      <section class="band flush" id="history">
        <div class="in">
          <h2><Words text="数字があるのは、|ここ 5000 年ほど" /></h2>
          <p class="sub">約 2 万年前のイシャンゴの骨から今までを 1 本の線にすると、数字が使われたのは右の 4 分の 1 だけです。刻み目のある骨には、約 4 万 2 千年前とされる、もっと古いものもあります。<Cite id="lebombo" /></p>
          <Span />
          <p class="sub">下の「困ったこと」は、工夫のわけを考えるために、このサイトが推測でまとめたものです。</p>
          <Eras full />
          <Links to={[['readings/clock-60/', '時計は、なぜ 60 で区切るのか'], ['readings/fibonacci/', 'フィボナッチが、ヨーロッパに数字を広めた話']]} />
        </div>
      </section>

      <section class="band quiz" id="solve">
        <div class="in">
          <h2>解いて確かめる</h2>
          <p class="sub">1 つずつの合わせ方、刻み目の読み方、エジプトの数字の読み書き、0 が要る理由を、6 問で確かめます。</p>
          <p class="acts"><A class="button main" to="practice/tally/">6 問を解く</A><A class="button" to="practice/rewrite/">昔の数字の読み書きを練習する</A></p>
        </div>
      </section>

      <section class="band">
        <div class="in text">
          <h2>次のテーマ</h2>
          <p>置く場所で意味を決めると、今度は、空いた場所をどう書くかに困ります。その答えが 0 です。</p>
          <Links to={[['themes/zero/', '0 と位取り']]} />
        </div>
      </section>

      <p class="band note">{SHEEP_NOTE}</p>
    </>
  );
}
