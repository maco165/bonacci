import { ERAS } from '../content/zero';
import { Board, Play } from '../islands';
import { Cite } from '../lib/cite';
import { A, Words } from '../lib/link';
import { bare, egypt } from '../lib/notation';
import { Tab } from '../lib/shapes';
import { C, range, Svg, Tx } from '../lib/svg';
import { Eras, Links } from './parts';

/** 石の数だけを紙に写すと、同じに見える 3 つの数 */
export const SAME = [103, 130, 13];

const Same = () => (
  <Svg h={190} label={`${SAME.join('、')} を表す 3 つの板。石の数だけを紙に写すと、どれも ${bare(egypt(SAME[0]))} になる`}>
    {['100', '10', '1'].map((s, i) => <Tx key={s} x={96 + i * 62} y={14} s={s} size={13} c="soft" />)}
    <Tx x={308} y={14} s="紙に写すと" size={12.5} c="soft" />
    {SAME.map((n, r) => {
      const y = 22 + r * 56;
      return (
        <g key={n}>
          <Tx x={32} y={y + 32} s={n} size={24} bold />
          {egypt(n).map((k, i) => (
            <g key={i}>
              <rect x={68 + i * 62} y={y} width="56" height="46" rx="8" fill="none" stroke={C.soft} stroke-width="2" />
              {range(1, k).map((j) => <circle key={j} cx={96 + i * 62 + (j - (k + 1) / 2) * 16} cy={y + 23} r="6.5" fill={C.blue} />)}
            </g>
          ))}
          <path d={`M258 ${y + 23}h20m-6-6l6 6-6 6`} fill="none" stroke={C.soft} stroke-width="2" />
          <Tx x={308} y={y + 33} s={bare(egypt(n))} size={28} bold c="red" />
        </g>
      );
    })}
  </Svg>
);

/** 1000 個の数から、数字 3 つで 1 つを選ぶ。けたごとに、10 個の中の 1 つへしぼる */
const PICK = 103;
const Choose = () => {
  const [left, wide, tall] = [9, 32.2, 30];
  const top = (i: number) => 20 + i * 76;
  return (
    <Svg h={204} label={`0〜999 の中から、${PICK} を選ぶ図。百の位の 1 で 100〜199 に、十の位の 0 で 100〜109 に、一の位の 3 で ${PICK} にしぼる`}>
      {egypt(PICK).map((d, i, all) => {
        const step = 10 ** (2 - i); // 1 つのますに入る数の個数
        const from = Math.floor(PICK / (step * 10)) * step * 10;
        const y = top(i);
        const up = left + all[i - 1] * wide; // 上の段で選んだますの、左の端
        return (
          <g key={i}>
            {i > 0 && <path d={`M${up} ${y - 46}L${left} ${y}M${up + wide} ${y - 46}L${left + 10 * wide} ${y}`} stroke={C.red} stroke-width="1.2" stroke-dasharray="3 4" />}
            <Tx x={i ? 28 : left} y={y - 7} s={`${from}〜${from + step * 10 - 1} を、${step} 個ずつに分ける`} at="start" size={12.5} c="soft" />
            {range(0, 9).map((k) => (
              <g key={k}>
                <rect x={left + k * wide} y={y} width={wide} height={tall} fill={k === d ? C.red : C.face} stroke={C.soft} stroke-width="1.5" />
                <Tx x={left + (k + 0.5) * wide} y={y + 21} s={k} size={17} bold={k === d} c={k === d ? 'on' : 'soft'} />
              </g>
            ))}
          </g>
        );
      })}
    </Svg>
  );
};

/** 反応する細胞が、点の無い絵と、数字の 0 とで別だったこと */
const Neurons = () => (
  <Svg h={132} label="点が 1 つも無い絵に反応する細胞と、数字の 0 に反応する細胞が、別々にある図">
    {[88, 252].map((x, i) => (
      <g key={x}>
        <rect x={x - 32} y="4" width="64" height="52" rx="4" fill="none" stroke={C.soft} stroke-width="2" />
        {i === 1 && <Tx x={x} y={43} s={0} size={36} bold />}
        <path d={`M${x} 60v14m-5-5l5 5 5-5`} fill="none" stroke={C.soft} stroke-width="2" />
        <path d={`M${x} 94l-24-12M${x} 94l24-12M${x} 94l-26 9M${x} 94l26 9M${x} 94v22`} stroke={i ? C.red : C.blue} stroke-width="3" stroke-linecap="round" />
        <circle cx={x} cy="94" r="10" fill={i ? C.red : C.blue} />
      </g>
    ))}
    <Tx x={88} y={130} s="点が 0 個の絵" size={13} />
    <Tx x={252} y={130} s="数字の 0" size={13} />
  </Svg>
);

/** ミツバチが「少ない方」として選んだ絵の並び */
const Bees = () => (
  <Svg h={100} label="図形が 0 個、1 個、2 個、3 個の絵を、少ない順に左から並べた図。いちばん左の、何も無い絵が赤い枠">
    {range(0, 3).map((n) => (
      <g key={n}>
        <rect x={10 + n * 82} y="6" width="72" height="60" rx="4" fill="none" stroke={n ? C.soft : C.red} stroke-width={n ? 2 : 4} />
        {range(1, n).map((k) => <circle key={k} cx={46 + n * 82 + (k - (n + 1) / 2) * 20} cy="36" r="7" fill={C.blue} />)}
        <Tx x={46 + n * 82} y={86} s={`${n} 個`} size={13} c={n ? 'soft' : 'red'} bold={!n} />
      </g>
    ))}
  </Svg>
);

export function ZeroTheme() {
  return (
    <>
      <Board title="空いた場所に、|0 を書く" lead="0 は、何のためにあるのでしょう。石を置く板で、羊を数えます。羊を 1 匹ずつ通して、石の動きを見てください。" />

      <section class="band" id="place">
        <div class="in two">
          <div class="text">
            <h2><Words text="板の上なら、|0 は要らない" /></h2>
            <p>板の石は、どれも同じ形です。それでも、100 の溝に置けば 100 を、1 の溝に置けば 1 を表します。このように、場所で大きさを表すしくみを<b>位取り</b>と呼びます。</p>
            <p>溝が見えていれば、空いた所も見えます。板で数えるだけなら、0 の記号は要りません。困るのは、石の数だけを紙に写すときです。空いた溝が消えるので、103 も 130 も 13 も、同じ「13」になります。</p>
          </div>
          <figure class="fig">
            <Same />
            <figcaption>どの板も、石の数だけを左から書くと 1 と 3 です。</figcaption>
          </figure>
          <div class="text">
            <h3>位の名前を書けば、0 は要らない</h3>
            <p>漢数字の「百三」に、0 はありません。「百」という位の名前を書くので、十の位が空いていても読めます。ローマ数字の CIII も、C が 100、I が 1 と、文字そのものが大きさを表します。</p>
            <p>その代わり、数が大きくなるたびに、新しい名前や文字が要ります。0 を書くのは、位の名前を書かずに済ませるためです。</p>
          </div>
          <figure class="fig">
            <Tab label="3 つの書き方で書いた 103、130、13 の表" head={['書き方', ...SAME.map((n) => `${n} 匹`)]} rows={[['漢数字', '百三', '百三十', '十三'], ['ローマ数字', 'CIII', 'CXXX', 'XIII'], ['0〜9', '103', '130', '13']]} hi={[[2, 1], [2, 2]]} />
            <figcaption>0 が出てくるのは、場所で大きさを表す、いちばん下の書き方だけです。</figcaption>
          </figure>
        </div>
      </section>

      <section class="band flush" id="ten">
        <div class="in two">
          <div class="text">
            <h2><Words text="10 個の記号で、|いくらでも書ける" /></h2>
            <p>1 けたで書けるのは、0 から 9 までの 10 通りです。その左に、また 10 通りの数字を置けます。そのため、2 けたまでなら 100 通り、3 けたまでなら 1000 通りの数を書けます。けたを 1 つ増やすたびに 10 倍になり、記号は 10 個のまま増えません。</p>
            <p>大きさごとに記号を作る書き方では、こうはいきません。エジプトの数字は、100 万までに 7 種類の記号を使います。<Cite id="egypt" /> ローマ数字は 7 種類の文字を使い、いまの書き方では 3999 が最後です。<Cite id="roman" /></p>
          </div>
          <figure class="fig">
            <Choose />
            <figcaption>1000 個の数から {PICK} を選ぶ図。けたごとに、10 個の中から 1 つを選びます。</figcaption>
          </figure>
        </div>
      </section>

      <section class="band flush" id="bases">
        <div class="in">
          <h2><Words text="10 ずつでなくても、|0 は要る" /></h2>
          <p class="sub">「10 個たまったら左へ」の 10 は、ほかの数に変えられます。同じ数を、2 ずつや 60 ずつでも書いてみます。まとめ方を切り替えて、けたの数を比べてください。</p>
          <Play file="bases" />
          <p class="sub">まとめる数が小さいと、記号の種類は減り、けたは増えます。大きいと、その逆です。どの書き方でも、空いた位には 0 が要ります。</p>
          <Links to={[['practice/euclid-base/', '2 進法を練習する (高校の数学 A)'], ['readings/clock-60/', '時計は、なぜ 60 で区切るのか']]} />
        </div>
      </section>

      <section class="band flush" id="history">
        <div class="in">
          <h2><Words text="印だった 0 が、|数になるまで" /></h2>
          <p class="sub">0 には、2 つの役目があります。空いた場所を示す印と、計算に使う数です。残っている記録では、印のほうが先に現れます。<Cite id="zero" /></p>
          <p class="sub">下の「困ったこと」は、工夫のわけを考えるために、このサイトが推測でまとめたものです。</p>
          <Eras list={ERAS} full />
          <Links to={[['readings/by-zero/', '0 で割れないのは、なぜか'], ['readings/fibonacci/', 'フィボナッチが、ヨーロッパに数字を広めた話']]} />
        </div>
      </section>

      <section class="band flush" id="now">
        <div class="in two">
          <div class="text">
            <h2><Words text="脳の中の 0 は、|いまも研究の途中" /></h2>
            <p>2024 年に、脳の手術を受ける患者の協力で、神経細胞を 1 つずつ調べた研究が出ました。点が 1 つも無い絵に反応する細胞と、数字の「0」に反応する細胞が見つかりました。両方に反応する細胞は、ありませんでした。<Cite id="zeroNeurons" /></p>
            <p>点が無い絵と、点の数が少ない絵の間には、細胞の反応に境目がありました。数字の「0」とほかの数字の間には、その境目が見つかっていません。記号で書くと、0 もほかの数と同じ列に並べやすくなるのかもしれません。<Cite id="zeroNeurons" /></p>
          </div>
          <figure class="fig">
            <Neurons />
            <figcaption>反応した細胞は、別々でした。細胞の形は、見分けるための絵です。</figcaption>
          </figure>
          <div class="text">
            <h3>ミツバチは、「無い」を少ない側に置いた</h3>
            <p>2018 年の研究では、1〜6 個の図形の絵を使って、少ない方を選ぶことをミツバチに教えました。そのあと、何も無い絵を見せると、ミツバチはそれを、いちばん少ない側のものとして選びました。<Cite id="zeroBees" /> ただし、数ではなく、絵の細かさなどの見た目で選んだとも考えられる、とする論文もあります。<Cite id="beesCues" /></p>
          </div>
          <figure class="fig">
            <Bees />
            <figcaption>少ない順に並べると、何も無い絵が左の端に来ます。</figcaption>
          </figure>
        </div>
      </section>

      <section class="band quiz" id="solve">
        <div class="in">
          <h2>解いて確かめる</h2>
          <p class="sub">板の読み書き、0 が消えたときの読みちがい、5 ずつまとめる板、0 のわり算、昔の 0 を、6 問で確かめます。</p>
          <p class="acts"><A class="button main" to="practice/zero/">6 問を解く</A><A class="button" to="themes/tally/">1 つ前のテーマ「刻み目から数字へ」</A></p>
        </div>
      </section>

      <p class="band note">羊と板の場面は、考え方を見せるための例で、特定の時代の記録ではありません。</p>
    </>
  );
}
