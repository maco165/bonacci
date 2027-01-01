// テーマ「刻み目から数字へ」の中身。ホームは short を、テーマのページは全文を使う
import type { ComponentChildren } from 'preact';
import { Cite } from '../lib/cite';
import { Egypt } from '../lib/figures';
import { sayEgypt } from '../lib/notation';

const total = (a: number[]) => a.reduce((x, y) => x + y, 0);

/** イシャンゴの骨の 3 列の刻み目 */
export const BONE = [[3, 6, 4, 8, 10, 5, 5, 7], [11, 13, 17, 19], [11, 21, 19, 9]];
export const BONE_TOTAL = total(BONE.flat());

function BoneColumn({ marks, y }: { marks: number[]; y: number }) {
  let x = 6;
  return (
    <>
      {marks.map((k) => {
        const left = x;
        x += k * 4 + 12;
        return [
          <path d={Array.from({ length: k }, (_, i) => `M${left + i * 4} ${y}v22`).join('')} stroke="currentColor" stroke-width="2" />,
          <text x={left + (k - 1) * 2} y={y + 40} text-anchor="middle" font-size="13" font-weight="700" fill="currentColor">{k}</text>,
        ];
      })}
    </>
  );
}

/** 60 ごとに位を上げる例。1 時間 30 分 15 秒 */
export const CLOCK = [1, 30, 15];
export const CLOCK_SECONDS = CLOCK.reduce((a, b) => a * 60 + b);

export type Era = {
  id: string;
  when: string;
  name: string;
  short?: string;
  trouble: ComponentChildren;
  idea: ComponentChildren;
  caption: string;
  label: string;
  Fig: () => ComponentChildren;
};

export const ERAS: Era[] = [
  {
    id: 'era-bone',
    when: '約 2 万年前',
    name: 'イシャンゴの骨',
    short: `骨に、${BONE_TOTAL} 本の刻み目が 3 列に並びます。何のための刻み目かは分かっていません。`,
    trouble: '数を覚えておきたいとき、記憶だけでは頼りない。',
    idea: <>骨に刻んで残す。1950 年に、いまのコンゴ民主共和国で見つかりました。{BONE_TOTAL} 本の刻み目が 3 列に並びます。<Cite id="ishango" /></>,
    caption: '3 列の刻み目の本数。何のための刻み目かは分かっていません。月の満ち欠けの記録という説も、すべり止めの傷という説もあります。',
    label: `骨の 3 列の刻み目。${BONE.map((c, i) => `${i + 1} 列目 ${c.join('、')} 本`).join('。')}`,
    Fig: () => <svg viewBox="0 0 300 160" aria-hidden="true">{BONE.map((c, i) => <BoneColumn key={i} marks={c} y={6 + i * 52} />)}</svg>,
  },
  {
    id: 'era-token',
    when: '紀元前 8000 年ごろ',
    name: '粘土の駒と、印を押した粘土',
    short: '物ごとに形のちがう駒を作り、1 個を 1 つに合わせました。やがて、粘土に押した印だけで足りるようになります。',
    trouble: '羊・油・穀物など、数えたい物の種類が増えた。',
    idea: (
      <>
        物ごとに形のちがう駒を作り、1 個を 1 つに合わせた。紀元前 3500 年ごろには、駒の印を粘土の玉の外に押してから中に入れ、中身が分かるようにしました。紀元前 3100 年ごろには、物の絵と、数の印を分けて書きます。油のつぼ 33 個なら、33 個の印の代わりに、10 の印 3 つ、1 の印 3 つ、つぼの絵 1 つの 7 つで済みました。<Cite id="tokens" />
      </>
    ),
    caption: '駒 → 駒を入れた玉 → 印だけの粘土板 (紀元前 3200 年ごろ)。外の印で足りると分かり、駒が要らなくなったと考える説です。',
    label: '丸い駒 1 つと三角の駒 2 つが粘土の玉に入り、最後は同じ印だけが粘土板に残る図',
    Fig: () => (
      <svg viewBox="0 0 300 130" aria-hidden="true">
        <g fill="currentColor"><path d="M14 84l12-28 12 28zM48 84l12-28 12 28z" /><circle cx="32" cy="42" r="10" /></g>
        <path d="M88 66h26m-8-7 8 7-8 7M196 66h26m-8-7 8 7-8 7" fill="none" stroke="currentColor" stroke-width="3" />
        <circle cx="154" cy="66" r="34" fill="none" stroke="currentColor" stroke-width="4" />
        <g fill="currentColor" opacity=".55"><path d="M136 80l8-18 8 18zM156 80l8-18 8 18z" /><circle cx="154" cy="50" r="6" /></g>
        <rect x="232" y="32" width="58" height="68" rx="8" fill="none" stroke="currentColor" stroke-width="4" />
        <g fill="currentColor"><path d="M242 88l8-18 8 18zM264 88l8-18 8 18z" /><circle cx="261" cy="52" r="6" /></g>
      </svg>
    ),
  },
  {
    id: 'era-egypt',
    when: '紀元前 3000 年ごろ',
    name: 'エジプトの数字',
    short: '10 倍になるごとに新しい記号を作り、足し合わせて読みました。',
    trouble: '1 本ずつの刻みでは、何百、何千を書ききれない。',
    idea: <>10 倍になるごとに新しい記号を作り、足し合わせて読む。紀元前 1500 年ごろのカルナックの彫刻に、276 と 4622 が残っています。<Cite id="egypt" /></>,
    caption: '276。うずまきが 100、門の形が 10、棒が 1 です。',
    label: `エジプトの数字の 276。${sayEgypt(276)}`,
    Fig: () => <div class="signs"><Egypt n={276} h={44} /></div>,
  },
  {
    id: 'era-place',
    when: '紀元前 1700 年ごろには',
    name: 'バビロニアの位取り',
    short: '置く場所で意味を変え、2 種類の記号だけで書きました。60 ごとに位が上がります。',
    trouble: '数が大きくなるたびに、新しい記号が要る。',
    idea: <>置く場所で意味を変える。60 ごとに位を上げ、2 種類の記号だけで書きました。<Cite id="babylon" /> 空いた場所の印は長いあいだ無く、使われ始めたのは紀元前 700〜400 年ごろです。<Cite id="zero" /></>,
    caption: `${CLOCK.map((v, i) => v + [' 時間 ', ' 分 ', ' 秒'][i]).join('')}を秒で数えると ${CLOCK_SECONDS} 秒。時計には、いまも 60 ごとの位取りが残っています。`,
    label: '3 つの枠に左から 1、30、15 が入り、3600 が 1、60 が 30、1 が 15 を表す図',
    Fig: () => (
      <svg viewBox="0 0 300 120" aria-hidden="true">
        <g fill="none" stroke="currentColor" stroke-width="3"><rect x="20" y="14" width="80" height="70" /><rect x="110" y="14" width="80" height="70" /><rect x="200" y="14" width="80" height="70" /></g>
        <g class="num" fill="currentColor" font-size="46" text-anchor="middle">{CLOCK.map((v, i) => <text key={i} x={60 + i * 90} y="66">{v}</text>)}</g>
        <g fill="currentColor" font-size="14" font-weight="700" text-anchor="middle">{CLOCK.map((v, i) => <text key={i} x={60 + i * 90} y="106">{60 ** (2 - i)} が {v}</text>)}</g>
      </svg>
    ),
  },
  {
    id: 'era-zero',
    when: '650 年ごろには',
    name: '0 と、いまの数字',
    short: '空いた場所の印だった 0 が、インドで計算に使う数になりました。',
    trouble: '空いた場所をどう書くか。',
    idea: <>はじめは空いた場所を示す印でした。インドでは 650 年ごろには、計算に使う数としても扱われます。この書き方はイスラム世界を経て伝わり、<Cite id="zero" /> 1202 年にはフィボナッチが『計算の書』を書いてヨーロッパに広めます。<Cite id="leonardo" /></>,
    caption: '0 があるので、26 と 206 をひと目で区別できます。',
    label: '26 と 206 を並べた図',
    Fig: () => <svg viewBox="0 0 300 120" aria-hidden="true"><g class="num" fill="currentColor" font-size="78"><text x="4" y="84">26</text><text x="134" y="84">206</text></g></svg>,
  },
];

/** 3 つの工夫 */
export const DEVICES = [
  {
    name: 'まとめる',
    short: '5 本目を斜めに引いて束にすると、読みやすくなります。',
    text: <>人がぱっと見て分かるのは 4 つくらいまでです。<Cite id="subitizing" /> 5 本目を斜めに引いて束にすると、読みやすくなります。日本で使う「正」の字も、5 画で 1 束です。<Cite id="tallyMarks" /></>,
    Fig: () => (
      <svg viewBox="0 0 260 110" aria-hidden="true">
        <g stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M14 30v50M30 30v50M46 30v50M62 30v50M78 30v50M94 30v50M110 30v50" opacity=".4" /><path d="M160 30v50M176 30v50M192 30v50M208 30v50M150 72l70-34M240 30v50M254 30v50" /></g>
      </svg>
    ),
  },
  {
    name: '記号を変える',
    short: '束が増えたら、10 をまとめて別の記号 1 つにします。',
    text: <>束が増えると、束を数えるのが大変になります。エジプトでは 10 をまとめて別の記号 1 つにし、100 にも新しい記号を作りました。<Cite id="egypt" /></>,
    Fig: () => (
      <svg viewBox="0 0 260 110" aria-hidden="true">
        <g stroke="currentColor" stroke-width="4" stroke-linecap="round" opacity=".4"><path d="M12 34v40M23 34v40M34 34v40M45 34v40M56 34v40M67 34v40M78 34v40M89 34v40M100 34v40M111 34v40" /></g>
        <path d="M130 54h34m-10-9 10 9-10 9" fill="none" stroke="currentColor" stroke-width="4" /><use href="#eg10" x="180" y="14" width="64" height="80" />
      </svg>
    ),
  },
  {
    name: '置く場所で決める',
    short: '同じ記号でも、置く場所で意味を変えます。0〜9 だけで、どんなに大きな数も書けます。',
    text: <>大きな数ほど新しい記号が要るのも困ります。同じ記号でも、置く場所で意味を変えれば、記号を増やさずに済みます。0〜9 の 10 個だけで、どんなに大きな数も書けます。</>,
    Fig: () => (
      <svg viewBox="0 0 260 110" aria-hidden="true">
        <g fill="none" stroke="currentColor" stroke-width="3"><rect x="14" y="12" width="70" height="66" /><rect x="94" y="12" width="70" height="66" /><rect x="174" y="12" width="70" height="66" /></g>
        <g class="num" fill="currentColor" font-size="52" text-anchor="middle"><text x="49" y="63">2</text><text x="129" y="63">7</text><text x="209" y="63">6</text></g>
        <g fill="currentColor" font-size="15" font-weight="700" text-anchor="middle"><text x="49" y="100">100 が 2</text><text x="129" y="100">10 が 7</text><text x="209" y="100">1 が 6</text></g>
      </svg>
    ),
  },
];

/** 年表の線。2 万年前を左の端にして、何 % の所から始まるか */
export const SPANS: [string, number][] = [['イシャンゴの骨', -17974], ['粘土の駒', -8000], ['エジプトの数字', -3000], ['位取り', -1700], ['数としての 0', 650]];
export const since = (year: number) => Math.max(0, (20000 - (2026 - year)) / 200);
