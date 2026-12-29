import type { ComponentChildren } from 'preact';
import { Cite } from '../../lib/cite';
import { A } from '../../lib/link';
import { roman } from '../../lib/notation';
import { fibonacci, rhythms } from '../../lib/numbers';
import { Fig, H } from './Reading';

/** 写本の余白の表にある 13 個。はじめの 1 と、1〜12 か月目 */
export const RABBITS = fibonacci(377).slice(1);
const SAMPLES = [8, 206, 888, 1202];

const Lengths = () => (
  <table class="shares">
    <thead><tr><th scope="col">0〜9</th><th scope="col">ローマ数字</th></tr></thead>
    <tbody>{SAMPLES.map((n) => <tr key={n}><td class="num">{n}</td><td class="num">{roman(n)}</td></tr>)}</tbody>
  </table>
);

const Pairs = () => {
  const top = RABBITS.at(-1)!;
  return (
    <svg viewBox="0 0 300 190" aria-hidden="true">
      {RABBITS.map((n, i) => {
        const h = (n / top) * 140;
        return (
          <g key={i} text-anchor="middle" fill="currentColor">
            <rect x={6 + i * 22.4} y={164 - h} width="17" height={Math.max(1, h)} fill={i === RABBITS.length - 1 ? 'var(--red2)' : 'currentColor'} />
            <text class="num" x={14.5 + i * 22.4} y={158 - h} font-size="12">{n}</text>
            <text x={14.5 + i * 22.4} y="182" font-size="11" font-weight="700">{i || '初'}</text>
          </g>
        );
      })}
    </svg>
  );
};

/** 4 拍を、長い音 (2 拍) と短い音 (1 拍) で埋める。最後が短い音なら残りは 3 拍、長い音なら残りは 2 拍 */
export const BEATS = 4;
const byLast = (last: number) => rhythms(BEATS).filter((r) => r.at(-1) === last);
const Rhythms = ({ list }: { list: number[][] }) => (
  <ul class="beats">
    {list.map((r) => <li key={r.join('')}>{r.map((v, i) => <i key={i} class={i === r.length - 1 ? 'last' : ''} style={`flex:${v}`}>{v === 2 ? '長' : '短'}</i>)}</li>)}
  </ul>
);

const ZeroWords = () => {
  const steps: [string, ComponentChildren][] = [['śūnya', 'サンスクリット語で「空」'], ['ṣifr', 'アラビア語で「空」'], ['zephirum', 'フィボナッチのラテン語'], ['zefiro', 'イタリア語'], ['zevero', 'ヴェネツィアの言葉'], ['zero', 'いまの「ゼロ」']];
  return <ol class="steps">{steps.map(([word, note]) => <li key={word}><b>{word}</b><span>{note}</span></li>)}</ol>;
};

export const Fibonacci = () => (
  <>
    <p>フィボナッチの名で知られるのは、1, 2, 3, 5, 8 と続く数の列です。けれども、いちばん大きな仕事は別にありました。わたしたちが毎日使う 0〜9 を、ヨーロッパに広めたことです。</p>

    <H name="「ボナッチの息子」" />
    <p>本名はレオナルド。1170 年ごろにイタリアのピサで生まれ、ピサのレオナルドとも呼ばれます。フィボナッチは filius Bonacci (ボナッチの息子) を縮めた呼び名です。近代の本では 1838 年に初めて出てきますが、1506 年の文書にも、もうこの名が見えます。<Cite id="fibonacci" /> どちらも、本人が亡くなってずっと後のことです。このサイトの名前も、この家の名から取りました。</p>

    <H name="北アフリカの港で、|数字に出会う" />
    <p>父は、いまのアルジェリアの港町ベジャイアで、ピサの商人のために税関の仕事をしていました。父に呼ばれた少年レオナルドは、そこで計算を習い、「インド人の 9 つの記号」に夢中になったと書き残しています。<Cite id="leonardo" /></p>
    <p>ピサに戻り、1202 年に『計算の書』を書きました。9 8 7 6 5 4 3 2 1 の 9 つの数字と、アラビア語で zephirum と呼ぶ 0 の記号があれば、どんな数でも書ける、と説明しています。<Cite id="liber" /><Cite id="capitulum" /> そのころのヨーロッパで、おもに使われていたのは、ローマ数字でした。<Cite id="roman" /></p>
    <Fig label="8、206、888、1202 を、0〜9 とローマ数字で書き比べた表" caption="0〜9 なら、書く文字の数を見るだけで大きさの見当がつきます。ローマ数字は、888 が 1202 より長くなります。"><Lengths /></Fig>
    <p>本は写されて広まりましたが、すぐに入れ替わったわけではありません。ヨーロッパの全体に行き渡ったのは、16 世紀の後半とされます。印刷が始まって、急に進みました。<Cite id="liber" /></p>

    <H name="「ゼロ」という|言葉も運んだ" />
    <p>インドで 0 を表す言葉は、「空 (から)」という意味の śūnya でした。アラビア語の ṣifr に訳され、フィボナッチがラテン語で zephirum と書き、イタリア語を通って zero になりました。<Cite id="zeroWord" /><Cite id="capitulum" /></p>
    <Fig label="śūnya から zero までの、言葉の移り変わり" caption="0 を表す言葉の旅。"><ZeroWords /></Fig>

    <H name="ウサギは、|1 年で何組になるか" />
    <p>『計算の書』に、こんな問題があります。1 組のウサギが、毎月 1 組の子を産む。子は、2 か月目から産み始める。1 年で、ウサギは何組になるか。<Cite id="leonardo" /></p>
    <p>ある月の数は、先月からいるウサギに、2 か月前にいたウサギの産んだ子を足したものです。だから、前の 2 つを足せば次が分かります。1, 2, 3, 5, 8 と増え、答えは 377 組です。フィレンツェに残る写本では、この 13 個の数が表にまとめられています。いまは、はじめにもう 1 つ 1 を置いて、1, 1, 2, 3, 5 と書くこともよくあります。<Cite id="sequence" /></p>
    <Fig label={`ウサギの組の数。${RABBITS.join('、')}`} caption="はじめの 1 組から、12 か月目の 377 組まで。"><Pairs /></Fig>

    <H name="インドでは、|詩のリズムから|見つかっていた" />
    <p>この数の列を見つけたのは、フィボナッチが初めてではありません。インドの詩では、長い音は短い音の 2 倍の長さです。では、決まった長さの行を、長い音と短い音で埋める並べ方は何通りあるでしょう。4 拍なら 5 通りです。</p>
    <Fig label="4 拍を埋める 5 通りの並べ方。短い音で終わるものが 3 通り、長い音で終わるものが 2 通り" caption="上の 3 つは、3 拍の並べ方に短い音を足したもの。下の 2 つは、2 拍の並べ方に長い音を足したもの。3 + 2 = 5 です。">
      <Rhythms list={byLast(1)} />
      <Rhythms list={byLast(2)} />
    </Fig>
    <p>最後の音が短いか長いかで分けると、並べ方の数は、1 拍少ないときと 2 拍少ないときの数の合計になります。ウサギと同じ、前の 2 つを足す決まりです。紀元前 200 年ごろまでに書かれたとされるピンガラの書物に手がかりがあり、700 年ごろのヴィラハーンカが、はっきりと説明しました。その説明は、1135 年ごろのゴーパーラの引用で伝わっています。<Cite id="sequence" /></p>
    <p>100 までのフィボナッチの数は、<A to="numbers/">数の図鑑</A>で光らせることができます。</p>
  </>
);
