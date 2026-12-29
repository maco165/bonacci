import { Cite } from '../../lib/cite';
import { A } from '../../lib/link';
import { Fig, H } from './Reading';

const PARTS = [2, 3, 4, 5, 6];
const share = (whole: number, k: number) => (whole % k === 0 ? `${whole / k}` : `${(Math.floor((whole / k) * 10) / 10).toFixed(1)}…`);

/** 60 と 100 を 2〜6 等分する。割り切れないところは赤 */
const Shares = () => (
  <table class="shares">
    <thead><tr><th scope="col">分ける数</th>{PARTS.map((k) => <th scope="col" class="num" key={k}>{k}</th>)}</tr></thead>
    <tbody>
      {[60, 100].map((whole) => (
        <tr key={whole}><th scope="row" class="num">{whole}</th>{PARTS.map((k) => <td key={k} class={`num${whole % k ? ' no' : ''}`}>{share(whole, k)}</td>)}</tr>
      ))}
    </tbody>
  </table>
);

const Minutes = () => (
  <svg viewBox="0 0 300 150" aria-hidden="true">
    <g fill="none" stroke="currentColor" stroke-width="3"><rect x="6" y="8" width="288" height="28" /><rect x="6" y="58" width="288" height="28" /><rect x="6" y="108" width="288" height="28" /></g>
    <path d={Array.from({ length: 59 }, (_, i) => `M${6 + (i + 1) * 4.8} 58v28M${6 + (i + 1) * 4.8} 108v28`).join('')} stroke="currentColor" stroke-width="1" opacity=".55" />
    <g fill="var(--red2)"><rect x="6" y="8" width="288" height="28" opacity=".25" /><rect x="6" y="58" width="4.8" height="28" /><rect x="6" y="108" width="4.8" height="28" /></g>
    <path d="M6 36v22M294 36L10.800 58M6 86v22M294 108L10.800 86" stroke="var(--red2)" stroke-width="1.5" />
  </svg>
);

/** 1 日を 10 時間にした文字盤。真夜中が 10 時、正午が 5 時 */
export const TenHours = () => (
  <svg viewBox="0 0 200 200" aria-hidden="true" class="dial">
    <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" stroke-width="5" />
    {Array.from({ length: 10 }, (_, i) => {
      const a = ((i + 1) / 10) * 2 * Math.PI;
      return <text key={i} class="num" x={Math.round(100 + 72 * Math.sin(a))} y={Math.round(109 - 72 * Math.cos(a))} text-anchor="middle" font-size="26" fill={i === 4 ? 'var(--red2)' : 'currentColor'}>{i + 1}</text>;
    })}
    <path d="M100 100v44" stroke="var(--red2)" stroke-width="6" stroke-linecap="round" />
    <circle cx="100" cy="100" r="6" fill="currentColor" />
  </svg>
);

export const Clock60 = () => (
  <>
    <p>ほとんどの数を 10 ずつまとめて数えるのに、時計は 60 で次へ進みます。60 秒で 1 分、60 分で 1 時間。この 60 は、4000 年以上前の人から受け継いだものです。</p>

    <H name="始まりは、|シュメール人の 60" />
    <p>60 ごとにまとめる数え方は、4000 年以上前にシュメール人が使い始め、バビロニア人が受け継ぎました。<Cite id="sexagesimal" /> どちらも、いまのイラクにあたる、メソポタミアの人たちです。バビロニア人は、この数え方で星の動きを計算しました。<Cite id="clock" /></p>
    <p>60 には、分けやすいという長所があります。1 から 6 までのどれで割っても余りが出ない、いちばん小さい数です。<Cite id="clock" /> 100 は、3 つにも 6 つにも、ぴったり分けられません。</p>
    <Fig label="60 と 100 を 2〜6 に分けた表" caption="60 は、2 から 6 までのどれでもぴったり分けられます。"><Shares /></Fig>
    <p>ただし、それが理由で 60 を選んだのかは分かっていません。4 世紀の数学者テオンは、割り切れる数の多さが理由だと考えました。20 世紀の研究者ノイゲバウアーは、重さや長さを 3 つに分けやすくするためだと考えました。どの説にも、決め手はありません。<Cite id="babylon" /></p>

    <H name="「分」は、|小さく分けたもの" />
    <p>バビロニアの 60 を、ギリシャの天文学者が角度に使いました。150 年ごろ、プトレマイオスは『アルマゲスト』という本で、1 度を 60 に分け、その 1 つをさらに 60 に分けています。1 回目に分けたものはラテン語で partes minutae primae (第一の小さな部分)、2 回目に分けたものは partes minutae secundae (第二の小さな部分) と呼ばれました。英語の minute (分) と second (秒) は、ここから来ています。<Cite id="clock" /></p>
    <Fig label="1 本の帯を 60 に分け、その 1 つをさらに 60 に分ける図" caption="60 に分けた 1 つを、もう一度 60 に分ける。1 時間は 60 分、3600 秒です。"><Minutes /></Fig>
    <p>ふだんの時刻に使われるのは、ずっと後です。分まで示す機械の時計が現れたのは、16 世紀の終わりごろでした。それまでは、1 時間を半分、3 つ、4 つ、細かくても 12 に分けるくらいでした。<Cite id="clock" /></p>

    <H name="1 日が 24 時間なのは、|エジプトから" />
    <p>24 のほうは、別の所から来ました。エジプトの人は、日の出から日の入りまでを 12 に分け、夜も星や水時計で 12 に分けました。合わせて 24 です。12 を使った理由は、1 年に月が 12 回満ち欠けするから、または、親指でほかの 4 本の指の関節を数えると 12 になるから、と言われます。<Cite id="clock" /></p>

    <H name="時計を 10 に|そろえた国があった" />
    <p>革命のさなかのフランスは、時計も 10 ずつにしようとしました。1793 年 10 月 5 日の法令で、1 日を 10 に分け、その 1 つをまた 10 に分けていくと決めました。11 月 24 日には、1 時間を 100 分、1 分を 100 秒とする言葉が足されます。真夜中が 10 時、正午は 5 時になります。けれども広まらず、1795 年 4 月 7 日に、使う義務は止められました。<Cite id="decimal" /></p>
    <Fig label="1 から 10 までの数が並ぶ文字盤。針は、いちばん下の 5 を指す" caption="1 日を 10 時間にした時計。針が 1 日に 1 周し、正午に 5 を指します。"><TenHours /></Fig>
    <p>長さも重さも 10 ずつに変わったのに、時計の 60 は残りました。腕時計の秒針は、いまも<A to="themes/tally/#era-place">バビロニアの位取り</A>で動いています。</p>
  </>
);
