import { Plane } from '../lib/charts';
import { frac, look, num, pick, rat, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range, tidy } from '../lib/svg';

/** n 回のうち k 回が表のときの尤度。いちばん高い所が 1 になるようにそろえる */
const like = (n: number, k: number) => (p: number) => (p <= 0 || p >= 1 ? 0 : ((p * n) / k) ** k * (((1 - p) * n) / (n - k)) ** (n - k));
/** 選択肢の小さいグラフ */
const hill = (n: number, k: number) => (
  <Plane small x={[0, 1]} y={[0, 1.15]} h={120} num={0} grid={[0.1, 0]} xt={[[0.5, '0.5'], [1, '1']]} yt={[]} names={['', '']} curves={[{ f: like(n, k), c: 'blue' }]} label={`p ごとの尤度のグラフ。山の頂上は p が ${tidy(k / n)} の所。高さが頂上の半分より高いのは、およそ p が ${half(n, k, 0)} から ${half(n, k, 1)} の間`} />
);
/** 頂上から end (0 か 1) へ下りて、高さがちょうど半分になる p。山の広さの読み上げに使う */
const half = (n: number, k: number, end: number) => { let [high, low] = [k / n, end]; for (let i = 0; i < 40; i++) { const m = (high + low) / 2; if (like(n, k)(m) > 0.5) high = m; else low = m; } return tidy(Math.round(high * 100) / 100); };

/** 投げた結果の並び。1 が表、0 が裏 */
const RUNS = [[1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1, 0], [1, 1, 0, 1], [1, 0, 0, 0], [0, 0, 1, 0]];
const GUESSES = [0.2, 0.4, 0.5, 0.6, 0.8];
/** 回数を付けた文字。1 回なら、そのまま */
const times = (s: string, k: number) => (k > 1 ? `${s}^${k}` : s);
/** 表 a 回、裏 b 回の並びが出る確率 */
const run = (p: number, a: number, b: number) => tidy(p ** a * (1 - p) ** b);

/** 山の頂上が、0.1 ごとの線の上に来る組。[投げた回数, 表の回数] */
const TOPS = [5, 10, 20, 50].flatMap((n) => range(2, 8).map((i) => [n, (n * i) / 10])).filter(([, k]) => Number.isInteger(k));

/** 成功の回数を数えること。[n 回のうち a 回という文, 割合の名前] */
const TRIES: [(n: number, a: number) => string, string][] = [
  [(n, a) => `くじを ${n} 回引いて、当たりは ${a} 回でした。`, '当たりの割合'],
  [(n, a) => `コインを ${n} 回投げて、表は ${a} 回でした。`, '表の割合'],
  [(n, a) => `紙コップを ${n} 回投げて、立ったのは ${a} 回でした。`, '立った割合'],
];

export default [
  // 決まった p で、並びの出る確率を計算して比べる
  (r) => {
    const list = r.pick(RUNS);
    const a = list.filter(Boolean).length;
    const b = list.length - a;
    const [p, q] = r.shuffle(GUESSES).slice(0, 2).sort();
    const [u, v] = [run(p, a, b), run(q, a, b)];
    const line = (x: number, y: number) => `$${times(String(x), a)} × ${times(String(tidy(1 - x)), b)} = ${y}$`;
    return num(`コインを ${list.length} 回投げると、${list.map((x) => (x ? '表' : '裏')).join('、')}の順に出ました。どの回も表の確率は $p$ で、1 回ごとに関係は無いとします。この並びが出る確率は、$p = ${p}$ と $p = ${q}$ で、それぞれいくつ？`, [u, v], `表が ${a} 回、裏が ${b} 回なので、$${times('p', a)}${a > 1 ? ' ' : ''}${times('(1 − p)', b)}$ です。${line(p, u)}、${line(q, v)} です。2 つのうちでは、$p = ${u > v ? p : q}$ のほうが、このデータによく合います。`, {
      parts: [[`$p = ${p}$ で`], [`$p = ${q}$ で`]],
    });
  },
  // 尤度のグラフの、いちばん高い所を読む
  (r) => {
    const [n, k] = r.pick(TOPS);
    const p = tidy(k / n);
    return num(`コインを ${n} 回投げた結果から、$p$ ごとの尤度 (ゆうど) をグラフにしました。最尤 (さいゆう) 推定の $p$ と、表の回数は？`, [p, k], `いちばん高いのは、$p = ${p}$ の所です。最尤推定の $p$ は、表の回数 ÷ 投げた回数なので、表は $${n} × ${p} = ${k}$ 回です。`, {
      parts: [['$p$ は'], ['表は', '回']],
      fig: <Plane x={[0, 1]} y={[0, 1.15]} h={170} grid={[0.1, 0]} xt={range(1, 10).map((i) => [i / 10, String(i / 10)])} yt={[]} names={['', '尤度']} curves={[{ f: like(n, k), c: 'blue' }]} label={`表の出る確率 p と、尤度のグラフ。山が 1 つあり、いちばん高いのは、p が ${p} の所`} />,
    });
  },
  // データに合う、尤度のグラフを選ぶ。頂上の場所と、山の広さを見る
  (r) => {
    const i = r.pick([2, 3, 4, 6, 7, 8]);
    const [few, many] = r.pick([[10, 100], [20, 200]]);
    const [n, other] = r.pick([[few, many], [many, few]]);
    const k = (n * i) / 10;
    return look(`コインを ${n} 回投げて、表が ${k} 回出ました。表の確率 $p$ ごとの尤度のグラフは？ ${few} 回のときと ${many} 回のときの山が混ざっていて、高さはそろえてあります。`, [hill(n, k), hill(other, (other * i) / 10), hill(n, n - k), hill(other, other - (other * i) / 10)], `表の割合は $${k} ÷ ${n} = ${i / 10}$ なので、山の頂上は $p = ${i / 10}$ です。${n > other ? '回数が多いと、頂上から離れた $p$ では、このデータがとても出にくくなります。せまいほうの山です。' : '回数が少ないと、頂上から離れた $p$ でも、このデータはわりと出ます。広いほうの山です。'}`);
  },
  // 対数を微分して、いちばん大きくなる p を求める
  (r) => {
    const [tell, share] = r.pick(TRIES);
    const [a, b] = r.some(2, 2, 9);
    const n = a + b;
    return frac(`${tell(n, a)}$log_e L(p) = ${a} log_e p + ${b} log_e (1 − p)$ が、いちばん大きくなる $p$ は？`, reduce(a, n), `微分した $${fr(a, 'p')} − ${fr(b, '1 − p')}$ が 0 になる所です。$${a}(1 − p) = ${b}p$ から $${n}p = ${a}$ で、$p = ${rat(a, n)}$ です。${share}と同じになります。`);
  },
  // 尤度の読み方
  (r) => {
    const kind = r.int(0, 3);
    if (kind === 0) {
      const [n, k, p] = r.pick([[10, 7, 0.7], [10, 7, 0.5], [10, 3, 0.4], [20, 12, 0.6]]);
      return pick(`コインを ${n} 回投げて、表が ${k} 回出ました。このデータの尤度 $L(${p})$ が表すのは？`, [`$p = ${p}$ のときに、このデータが出る確率`, `$p$ が ${p} である確率`, '次に投げたとき、表が出る確率', 'このコインが公平である確率'], `尤度は、$p$ を ${p} と決めたときに、いまのデータが出る確率です。$p$ のほうの確率ではないので、$p$ の全部の値で合わせても、1 になるとは限りません。`);
    }
    if (kind === 1) {
      const n = r.int(2, 5);
      return pick(`コインを ${n} 回投げると、全部表でした。最尤推定は $p = 1$ です。この値の読み方は？`, ['このデータにいちばん合う値が 1、というだけ', 'このコインは、裏が出ないと分かった', '$p$ が 1 である確率は、100% だ'], `回数が少ないと、極端な値になることがあります。$p = 0.5$ のコインでも、${n} 回とも表になる確率は $0.5^${n} = ${0.5 ** n}$ あります。裏が出ないとは決められません。`);
    }
    if (kind === 2) {
      const [a, b] = r.pick([[2, 1], [1, 2], [3, 1], [1, 3]]);
      const [p, q] = r.shuffle(GUESSES).slice(0, 2).sort((x, y) => run(x, a, b) - run(y, a, b));
      return pick(`同じデータの尤度を計算すると、$p = ${p}$ で ${run(p, a, b)}、$p = ${q}$ で ${run(q, a, b)} でした。言えることは？`, [`このデータは、$p = ${q}$ のときのほうが出やすい`, `$p = ${q}$ である確率が、$p = ${p}$ である確率より高い`, `$p = ${p}$ は、もうありえない`], `尤度が比べるのは、データの出やすさです。$p$ がその値である確率を言うには、データを見る前の確率も要ります。尤度が 0 でないので、$p = ${p}$ もありえます。`);
    }
    const i = r.pick([3, 4, 6, 7, 8]);
    return pick(`10 回中 ${i} 回が表でも、100 回中 ${i * 10} 回が表でも、最尤推定は $p = ${i / 10}$ です。ちがうのは？`, [`100 回のほうが、${i / 10} から離れた $p$ の尤度が、早く小さくなる`, `10 回のほうが、${i / 10} から離れた $p$ の尤度が、早く小さくなる`, 'ちがいは無く、どちらも同じくらい確かだ'], '頂上の高さを 1 とすると、100 回の尤度は、10 回の尤度の 10 乗です。1 より小さい数は、10 乗すると、ずっと小さくなります。だから、山がせまくなり、残る $p$ の幅もせまくなります。');
  },
] satisfies Drill;
