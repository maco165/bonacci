import { Plane, Scatter, type Curve, type P2 } from '../lib/charts';
import { look, n, num, pick, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

const sum = (vs: number[]) => vs.reduce((s, v) => s + v, 0);
const dot = (a: number[], b: number[]) => sum(a.map((v, i) => v * b[i]));
/** 式の途中の負の数は、かっこに入れる */
const mid = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
/** 平均との差。どれも和が 0。x のほうは、左から順に並べられるように、同じ数を使わない */
const DX = [[-2, -1, 1, 2], [-3, -1, 1, 3], [-3, -2, 1, 4], [-4, -1, 2, 3], [-2, -1, 0, 3], [-3, 0, 1, 2]];
const DY = [[-2, -1, 1, 2], [-3, -1, 1, 3], [-2, 0, 0, 2], [-1, -1, 1, 1], [-3, 0, 1, 2], [-2, -1, 0, 3], [-2, -2, 2, 2]];
/** 分散の和が、きれいな平方になる標準偏差の組 */
const TRIOS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [15, 20, 25], [30, 40, 50], [1.5, 2, 2.5], [0.6, 0.8, 1], [0.3, 0.4, 0.5]];
/** 折れ線を、媒介変数の曲線にする。横は 1 から始める (0 からだと、原点の O が付く) */
const zigzag = (vs: number[], c: 'blue' | 'red'): Curve => ({ c, t: [0, vs.length - 1], p: (t) => { const i = Math.min(Math.floor(t), vs.length - 2); return [t + 1, vs[i] + (vs[i + 1] - vs[i]) * (t - i)]; } });

export default [
  // 散布図から共分散
  (r) => {
    for (;;) {
      const [dx, dy] = [r.pick(DX), r.shuffle(r.pick(DY))];
      const all = dot(dx, dy);
      const [mx, my] = [r.int(1 - dx[0], 7 - dx[3]), r.int(1 - Math.min(...dy), 7 - Math.max(...dy))];
      if (!all || all % 2) continue;
      const parts = dx.map((v, i) => v * dy[i] + 0); // −0 を 0 にする
      return num(`散布図の 4 点で、$x$ の平均は ${mx}、$y$ の平均は ${my} です。$x$ と $y$ の共分散は？`, all / 4, `平均との差を、$x$ と $y$ で掛けると、左の点から ${parts.map(n).join(', ')} です。その平均が共分散で、$(${parts.map((v, i) => (i ? mid(v) : n(v))).join(' + ')}) ÷ 4 = ${n(all / 4)}$ です。`, {
        neg: true,
        fig: <Scatter points={dx.map((v, i): P2 => [mx + v, my + dy[i]])} x={[0, 8]} y={[0, 8]} xstep={1} ystep={1} xname="$x$" yname="$y$" />,
      });
    }
  },
  // 相関係数から共分散、和の分散
  (r) => {
    for (;;) {
      const [a, b] = r.shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, 2);
      const q = r.signed(9) / 10;
      const cov = tidy(q * a * b);
      if (!Number.isInteger(cov)) continue;
      const all = a * a + b * b + 2 * cov;
      return num(`$x$ の標準偏差は ${a}、$y$ の標準偏差は ${b}、相関係数は ${n(q)} です。共分散と、$x + y$ の分散は？`, [cov, all], `共分散は、相関係数に 2 つの標準偏差を掛けて、$${n(q)} × ${a} × ${b} = ${n(cov)}$ です。和の分散は、2 つの分散に共分散の 2 倍を足して、$${a * a} + ${b * b} + 2 × ${mid(cov)} = ${all}$ です。`, { neg: true, parts: [['共分散は'], ['$x + y$ の分散は']] });
    }
  },
  // 相関が 1・0・−1 のときの、和の標準偏差
  (r) => {
    const [low, high, both] = r.pick(TRIOS);
    const [a, b] = r.shuffle([low, high]);
    return num(`標準偏差が ${a} の $x$ と、${b} の $y$ を足します。相関係数が 1, 0, −1 のとき、$x + y$ の標準偏差は、それぞれいくつ？`, [tidy(low + high), both, tidy(high - low)], `1 なら、そのまま足して $${a} + ${b} = ${tidy(a + b)}$ です。0 なら、分散を足して $√{${a}^2 + ${b}^2} = ${both}$ です。−1 なら、打ち消し合って $${high} − ${low} = ${tidy(high - low)}$ です。`, { parts: [['1 なら'], ['0 なら'], ['−1 なら']] });
  },
  // 和が揺れない組を選ぶ / 相関が 0 でも関係はある
  (r) => {
    if (r.pick([true, false])) {
      for (;;) {
        const [d, e] = [r.shuffle([-2, -1, 0, 1, 2]), r.shuffle([-2, -1, 0, 1, 2])];
        if (dot(d, e)) continue; // 関係の無い組は、相関をちょうど 0 にする
        const up = d.map((v) => 7 + v);
        const draw = (down: number[]) => <Plane small x={[1, 5]} y={[0, 10]} h={110} num={0} grid={[1, 2]} names={['', '']} curves={[zigzag(up, 'blue'), zigzag(down, 'red')]} label={`青の折れ線の高さは ${up.join(', ')}、赤の折れ線の高さは ${down.join(', ')}`} />;
        return look('2 つの値の動きを、青と赤の折れ線にしました。2 つを足したときの揺れが、いちばん小さい組は？', [draw(d.map((v) => 3 - v)), draw(d.map((v) => 3 + v)), draw(e.map((v) => 3 + v)), draw(d.map(() => 3))], '青が上がると赤が同じだけ下がる組では、和がどこでも 10 で、揺れません。相関係数は −1 です。赤が動かない組では、青の揺れがそのまま残ります。同じ向きに動く組では、揺れが大きくなります。');
      }
    }
    const [c, w, way] = [r.int(4, 6), r.pick([3, 4]), r.pick([1, -1])];
    const bend = r.pick([(d: number) => 2 * Math.abs(d), (d: number) => (d * d) / 2]);
    const points = range(-w, w).filter((d) => c + d >= 0 && c + d <= 10).map((d): P2 => [c + d, way > 0 ? 1 + bend(d) : 9 - bend(d)]);
    return pick('散布図の $x$ と $y$ の相関係数は、0 です。この図から言えることは？', ['相関係数は 0 でも、$x$ と $y$ には関係がある', '相関係数が 0 なので、$x$ と $y$ には関係が無い', '$x$ が増えると、$y$ も増える傾向がある', '$x$ が増えると、$y$ は減る傾向がある'], `$x$ が ${c} から離れるほど、$y$ は${way > 0 ? '大きく' : '小さく'}なっています。左半分と右半分で、増え方が逆です。差の積が打ち消し合って、共分散が 0 になりました。相関係数に出るのは、直線に近い関係だけです。`, {
      fig: <Scatter points={points} x={[0, 10]} y={[0, 10]} xstep={2} ystep={2} xname="$x$" yname="$y$" />,
    });
  },
  // 差の分散、定数倍、和の分散から逆に戻る
  (r) => {
    const [a, b] = r.shuffle([2, 3, 4, 5, 6, 7]).slice(0, 2);
    const cov = r.signed(a * b - 1);
    const [va, vb] = [a * a, b * b];
    const kind = r.int(1, 3);
    if (kind === 1) {
      const ans = va + vb - 2 * cov;
      return num(`$x$ の分散は ${va}、$y$ の分散は ${vb}、共分散は ${n(cov)} です。$x − y$ の分散は？`, ans, `平均との差を $p$, $q$ とすると、$(p − q)^2 = p^2 + q^2 − 2pq$ です。平均すると、2 つの分散の和から、共分散の 2 倍を引く形になります。$${va} + ${vb} − 2 × ${mid(cov)} = ${ans}$ です。`);
    }
    if (kind === 2) {
      const k = r.int(2, 5);
      return num(`$x$ の分散は ${va}、$x$ と $y$ の共分散は ${n(cov)} です。$${k}x$ の分散と、$${k}x$ と $y$ の共分散は？`, [k * k * va, k * cov], `$x$ の平均との差が、どれも ${k} 倍になります。分散は差の 2 乗なので、$${k}^2 × ${va} = ${k * k * va}$ です。共分散は差の積の片方だけなので、$${k} × ${mid(cov)} = ${n(k * cov)}$ です。`, { neg: true, parts: [[`$${k}x$ の分散は`], ['共分散は']] });
    }
    const all = va + vb + 2 * cov;
    return num(`$x$ の分散は ${va}、$y$ の分散は ${vb} で、$x + y$ の分散は ${all} でした。$x$ と $y$ の共分散は？`, cov, `和の分散から、2 つの分散を引いた $${all} − ${va} − ${vb} = ${n(2 * cov)}$ が、共分散の 2 倍です。だから、共分散は $${n(2 * cov)} ÷ 2 = ${n(cov)}$ です。`, { neg: true });
  },
] satisfies Drill;
