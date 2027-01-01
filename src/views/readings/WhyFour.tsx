import { Glance } from '../../islands';
import { Cite } from '../../lib/cite';
import { Fig, H } from './Reading';

/** 漢字の 1〜4。昔の 4 は、横の線が 4 本だった */
export const Strokes = () => (
  <svg viewBox="0 0 300 80" aria-hidden="true">
    <g stroke="currentColor" stroke-width="5" stroke-linecap="round">
      {[1, 2, 3, 4].map((n, i) => Array.from({ length: n }, (_, k) => <path key={`${n}-${k}`} d={`M${8 + i * 58} ${40 + (k - (n - 1) / 2) * 14}h40`} />))}
    </g>
    <path d="M232 40h22m-8-7 8 7-8 7" fill="none" stroke="currentColor" stroke-width="3" />
    <text x="280" y="54" text-anchor="middle" font-size="38" font-weight="900" fill="currentColor">四</text>
  </svg>
);

const Times = () => {
  const x = (sec: number) => 6 + sec * 700;
  return (
    <svg viewBox="0 0 300 130" aria-hidden="true">
      <g fill="currentColor" font-size="13" font-weight="700">
        <text x="6" y="16">4 つくらいまで</text>
        <text x="6" y="68">それより多いとき</text>
        {[0, 0.1, 0.2, 0.3, 0.4].map((s) => <text key={s} x={s === 0.4 ? 299 : x(s)} y="124" text-anchor={s === 0.4 ? 'end' : s ? 'middle' : 'start'} font-weight="500">{s}{s === 0.4 && ' 秒'}</text>)}
      </g>
      <path d={`M6 108h${0.4 * 700}`} stroke="currentColor" stroke-width="1.5" />
      <rect x={x(0.04)} y="24" width={0.06 * 700} height="20" fill="currentColor" />
      <rect x={x(0.25)} y="76" width={0.1 * 700} height="20" fill="var(--red2)" />
    </svg>
  );
};

/** 3 を見たときと 7 を見たときに、となりの数の細胞がどうなるか */
const Cells = () => (
  <svg viewBox="0 0 300 150" aria-hidden="true">
    {[[2, 3, 4], [6, 7, 8]].map((row, r) => (
      <g key={r} class="num" font-size="26" text-anchor="middle">
        {row.map((n, i) => {
          const [x, y] = [134 + i * 70, 38 + r * 76];
          return (
            <g key={n}>
              <circle cx={x} cy={y} r="24" fill="currentColor" fill-opacity={i === 1 ? 1 : r * 0.28} stroke="currentColor" stroke-width="3" stroke-dasharray={i === 1 || r ? undefined : '5 5'} />
              <text x={x} y={y + 9} fill={i === 1 ? 'var(--bg)' : 'currentColor'}>{n}</text>
            </g>
          );
        })}
        <text x="6" y={44 + r * 76} text-anchor="start" font-size="15" font-weight="700" fill="currentColor" style="font-family:inherit">{r ? '7 つを見た' : '3 つを見た'}</text>
      </g>
    ))}
  </svg>
);

export const WhyFour = () => (
  <>
    <p>刻み目が 3 本なら、数えなくても 3 本だと分かります。7 本だと、つい数えてしまいます。境目は 4 つくらい。まず、自分の目で試してください。</p>
    <Glance />

    <H name="「急に」分かる、|という名前" />
    <p>数えずにいくつか分かることを、<b>スービタイジング</b>と呼びます。1949 年にカウフマンたちが名付けました。もとになったのは、「急な」という意味のラテン語 subitus です。<Cite id="subitizing" /></p>
    <p>答えるまでの時間を測ると、ちがいがはっきり出ます。4 つくらいまでは、1 つ増えても 0.04〜0.1 秒しか延びません。それより多くなると、1 つ増えるごとに 0.25〜0.35 秒かかります。数え始めているからです。<Cite id="subitizing" /></p>
    <Fig label="1 つ増えるごとに延びる時間の図。4 つくらいまでは 0.04〜0.1 秒、それより多いと 0.25〜0.35 秒" caption="1 つ増えるごとに、答えるまでの時間がどれだけ延びるか。"><Times /></Fig>

    <H name="昔の「四」は、|横線が 4 本だった" />
    <p>漢字の一、二、三は、横線の数がそのまま数です。4 にも、横線を 4 本引いた「亖」という字がありました。殷と西周の時代の字です。ところが「三」とまぎらわしく、春秋時代から、いまの「四」が使われるようになりました。<Cite id="kanji" /></p>
    <Fig label="横線 1 本、2 本、3 本、4 本の字と、そこから四へ替わる矢印" caption="線を増やす書き方は、4 本で行き詰まりました。"><Strokes /></Fig>
    <p>刻み目を 5 本ずつ束ねるのも、読みまちがいを減らす工夫です。<Cite id="tallyMarks" /> 4 本までなら、ひと目で分かります。5 本目で形を変えれば、束の中を数えなくて済みます。</p>

    <H name="脳の細胞を、|1 つずつ調べる" />
    <p>境目があるのは、脳に 2 通りの数え方があるからでしょうか。それとも、いつも同じように見積もっていて、小さい数ではまちがいが目立たないだけでしょうか。この問いは、長く決着がついていませんでした。<Cite id="bonn" /></p>
    <p>2023 年に、ドイツのボン大学やテュービンゲン大学の研究者が、手がかりを発表しました。脳の手術を控えた患者 17 人の協力で、側頭葉に入れた髪の毛ほどの細い電極から、神経細胞を 1 つずつ記録した研究です。<Cite id="bonn" /><Cite id="kutter" /></p>
    <p>脳には、決まった数に強く反応する細胞があります。7 に反応する細胞は、6 や 8 にも弱く反応します。だから、7 と 8 はまちがえやすくなります。ところが、3 の細胞が働くときは、2 と 4 の細胞が抑えられていました。となりの数とまざらないので、正確に分かります。この仕組みは、5 以上の数の細胞には見つかりませんでした。<Cite id="bonn" /></p>
    <Fig label="3 つを見たときは 3 の細胞だけが働き、2 と 4 は抑えられる。7 つを見たときは、7 のほかに 6 と 8 の細胞も弱く働く図" caption="濃い丸が強く働く細胞、薄い丸が弱く働く細胞、点線の丸が抑えられた細胞です。"><Cells /></Fig>
    <p>この研究からは、小さい数と大きい数とで、脳での扱い方がちがうと考えられます。それでも、なぜ 4 のあたりなのかは、まだ分かっていません。2 万年前の人も、同じ目で骨の刻み目を見ていたのかもしれません。</p>
  </>
);
