// テーマ「0 と位取り」の、歴史の部分
import { Cite } from '../lib/cite';
import { digits } from '../lib/notation';
import type { Era } from './tally';

/** バビロニアの例。60 ずつまとめて、位の間が 1 つ空く数 */
export const WEDGE = 3601;
/** マヤの例。20 ずつまとめて、下の位が空く数 */
export const SHELL = 100;
/** カンボジアの石碑の年 (シャカ暦) */
export const SAKA = 605;
/** ジェルベールの板の例 */
export const HORN = 103;

const Frame = ({ x, w = 80, name }: { x: number; w?: number; name: string }) => (
  <>
    <rect x={x} y="8" width={w} height="76" fill="none" stroke="currentColor" stroke-width="3" />
    <text x={x + w / 2} y="106" font-size="14" font-weight="700" text-anchor="middle" fill="currentColor">{name}</text>
  </>
);

export const ERAS: Era[] = [
  {
    id: 'era-wedge',
    when: '紀元前 700〜400 年ごろ',
    name: 'バビロニアの、|空いた位の印',
    trouble: '途中の位が空いていると、何通りにも読めてしまう。',
    idea: (
      <>
        空いた位に、印を書く。印は、紀元前 700 年ごろとされる粘土板ではかぎの形、紀元前 400 年ごろからはくさび 2 つの形です。書くのは数字と数字の間で、終わりの空いた位には、ふつう書きません。<Cite id="zero" /> そのため 1 と 60 は同じ形のままで、どちらかは話の流れで読み分けました。<Cite id="babylon" />
      </>
    ),
    caption: `60 ずつまとめる書き方の ${WEDGE}。3600 が 1、60 の位は空き、1 が 1 です。枠は、位の切れ目が分かるように付けています。`,
    label: `3 つの枠に、左から 1 のくさび、ななめのくさび 2 つの印、1 のくさびが入り、${WEDGE} を表す図`,
    Fig: () => (
      <svg viewBox="0 0 300 120" aria-hidden="true">
        {digits(WEDGE, 60).map((d, i) => (
          <g key={i}>
            <Frame x={20 + i * 90} name={`${60 ** (2 - i)} が ${d}`} />
            {d ? <use href="#b1" x={50 + i * 90} y="22" width="20" height="48" /> : (
              // 実物と同じ向き。太い頭が左上、細い尾が右下
              <g fill="var(--red2)">{[0, 18].map((k) => <path key={k} d={`M${122 + k} ${45 - (k * 2) / 3}l12-12 7 15 15 15-4 4-15-15z`} />)}</g>
            )}
          </g>
        ))}
      </svg>
    ),
  },
  {
    id: 'era-shell',
    when: '357 年',
    name: 'マヤの 0',
    trouble: '何日たったかを、位ごとに全部書きたい。',
    idea: (
      <>
        何も無い位にも、記号を置く。0 をはっきり書いた暦の石碑は、357 年にあたるものが最初とされています。のちの絵文書では、貝の形が 0 を表します。<Cite id="mayaZero" /> マヤの人たちの 0 は、ほかの土地には伝わらなかったと考えられています。<Cite id="zero" />
      </>
    ),
    caption: `絵文書の書き方で ${SHELL}。大きい位を上に書きます。横の棒が 5 なので、20 が 5 つ。下の貝は、1 が 0 個という印です。`,
    label: `上の段に 5 を表す横の棒、下の段に 0 を表す貝の形があり、${SHELL} を表す図`,
    Fig: () => (
      <svg viewBox="0 0 300 130" aria-hidden="true">
        <g fill="none" stroke="currentColor" stroke-width="3"><rect x="30" y="6" width="110" height="54" /><rect x="30" y="68" width="110" height="54" /></g>
        <rect x="48" y="28" width="74" height="11" rx="5" fill="currentColor" />
        <g fill="none" stroke="var(--red2)" stroke-width="3.5" stroke-linecap="round"><path d="M50 95c10-20 60-20 70 0-10 20-60 20-70 0z" /><path d="M66 86c4 6 4 12 0 18M85 82c4 9 4 17 0 26M104 86c4 6 4 12 0 18" /></g>
        <g fill="currentColor" font-size="16" font-weight="700">{digits(SHELL, 20).map((d, i) => <text key={i} x="156" y={39 + i * 62}>{20 ** (1 - i)} が {d}</text>)}</g>
      </svg>
    ),
  },
  {
    id: 'era-rules',
    when: '628 年',
    name: 'ブラーマグプタの、|数としての 0',
    trouble: '同じ数どうしを引いたとき、残りを何と呼べばよいのか。',
    idea: (
      <>
        残りを 0 と呼び、計算に入れる。インドの数学者ブラーマグプタは、同じ数を引いた残りを 0 と決めました。0 のたし算・ひき算・かけ算の決まりも、本に書いています。<Cite id="brahmagupta" /> 0 は、空いた場所の印から、計算に使う数になりました。<Cite id="zero" />
      </>
    ),
    caption: 'ブラーマグプタの決まりを、いまの式で書いたもの。どんな数でも成り立ちます。ここでは 7 を例にしています。',
    label: '7 ひく 7 は 0、7 たす 0 は 7、7 ひく 0 は 7、7 かける 0 は 0、という 4 つの式',
    Fig: () => (
      <svg viewBox="0 0 300 120" aria-hidden="true">
        <g class="num" fill="currentColor" font-size="26">
          {['7 − 7 = 0', '7 + 0 = 7', '7 − 0 = 7', '7 × 0 = 0'].map((s, i) => <text key={s} x={10 + (i % 2) * 150} y={42 + Math.floor(i / 2) * 54}>{s}</text>)}
        </g>
      </svg>
    ),
  },
  {
    id: 'era-dot',
    when: '683 年ごろ',
    name: '石に刻まれた、|点の 0',
    trouble: '長く残す年を、だれが読んでも同じ数になるように書きたい。',
    idea: (
      <>
        空いた位に、点を打つ。年の分かる点の 0 では、カンボジアの石碑がいちばん古い例の 1 つで、{SAKA} 年の 6 と 5 の間に点があります。<Cite id="k127" /> インドのバクシャーリー写本にも、点の 0 が並びます。一部は 3〜4 世紀のものと 2017 年に発表されましたが、<Cite id="bakhshali" /> 測り直しで、9〜11 世紀ごろに改められました。<Cite id="bakhshaliDate" />
      </>
    ),
    caption: `石碑の ${SAKA} の書き方。6 と 5 は、いまの数字に直しています。シャカ暦という暦の年で、西暦では 683 年ごろです。`,
    label: '6、赤い点、5 が横に並ぶ図',
    Fig: () => (
      <svg viewBox="0 0 300 120" aria-hidden="true">
        {digits(SAKA, 10).map((d, i) => (d ? <text key={i} class="num" x={60 + i * 80} y="92" font-size="92" text-anchor="middle" fill="currentColor">{d}</text> : <circle key={i} cx={60 + i * 80} cy="64" r="11" fill="var(--red2)" />))}
      </svg>
    ),
  },
  {
    id: 'era-board',
    when: '970〜980 年代',
    name: '0 のこまが無い、|ヨーロッパの板',
    trouble: 'ローマ数字のままでは、かけ算やわり算の手間が大きい。',
    idea: (
      <>
        1〜9 の数字のこまを、列に分けた板に置く。のちに教皇になったジェルベールは、動物の角で作ったこまを動かして計算する方法を教えました。0 の所は、列を空けておくだけでした。<Cite id="gerbert" /> 板の上なら、0 の記号が無くても計算できたのです。
      </>
    ),
    caption: `${HORN} を、数字のこまで置いた図。10 の列には、何も置きません。`,
    label: '100、10、1 の 3 つの列に区切った板。100 の列に 1 のこま、1 の列に 3 のこまがあり、10 の列は空いている図',
    Fig: () => (
      <svg viewBox="0 0 300 120" aria-hidden="true">
        {digits(HORN, 10).map((d, i) => (
          <g key={i}>
            <Frame x={20 + i * 90} w={90} name={`${10 ** (2 - i)}`} />
            {d > 0 && <><circle cx={65 + i * 90} cy="46" r="27" fill="currentColor" /><text class="num" x={65 + i * 90} y="59" font-size="36" text-anchor="middle" fill="var(--bg)">{d}</text></>}
          </g>
        ))}
      </svg>
    ),
  },
  {
    id: 'era-paper',
    when: '1202 年',
    name: '9 つの数字と 0 の、|『計算の書』',
    trouble: 'こまを置かずに、数字を書くだけで計算したい。',
    idea: (
      <>
        インドの 9 つの数字と、0 の記号を書いて計算する。9 世紀に、アル・フワーリズミーがこの計算を本に書き、12 世紀のラテン語の本が中身を伝えています。彼の名前は、「アルゴリズム」という言葉のもとです。<Cite id="j1Algebra" /> フィボナッチの『計算の書』の第 1 章は、9 つの数字と 0 で、どんな数も書けるという文から始まります。<Cite id="liberReview" /><Cite id="capitulum" />
      </>
    ),
    caption: '本に出てくる順に並べた、9 つの数字と 0 の記号。数字の形は、いまのものです。',
    label: '9、8、7、6、5、4、3、2、1 と、赤い 0 が横に並ぶ図',
    Fig: () => (
      <svg viewBox="0 0 300 80" aria-hidden="true">
        <g class="num" font-size="40" text-anchor="middle">{[9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((d, i) => <text key={d} x={18 + i * 28 + (d ? 0 : 12)} y="54" fill={d ? 'currentColor' : 'var(--red2)'}>{d}</text>)}</g>
      </svg>
    ),
  },
];
