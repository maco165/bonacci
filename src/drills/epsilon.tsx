import { Plane } from '../lib/charts';
import { expr, n, num, pick, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { tidy } from '../lib/svg';

/** 曲線が、帯の下の端と上の端に着くまでの幅。片方が左、もう片方が右 */
const SIDES = [[0.8, 0.5], [1, 0.8], [1, 0.6], [0.6, 0.4], [0.5, 0.4], [0.9, 0.6], [0.8, 0.6]];
/** |x − a| の中身 */
const from = (a: number) => expr([1, -a]);

export default [
  // 一次関数で、ε から δ を決める
  (r) => {
    const [m, a, delta] = [r.signed(5, [1, -1]), r.signed(3), r.pick([0.01, 0.02, 0.03, 0.05, 0.1, 0.2])];
    const c = r.signed(5, [-m * a]); // 近づく値が 0 にならないように
    const [to, k, eps] = [m * a + c, Math.abs(m), tidy(Math.abs(m) * delta)];
    return num(`$f(x) = ${expr([m, c])}$ は、$x → ${n(a)}$ のとき ${n(to)} に近づきます。$0 < |${from(a)}| < δ$ なら、いつも $|f(x)${term(-to)}| < ${eps}$ となる、いちばん大きい $δ$ は？`, delta, `$|f(x)${term(-to)}| = |${expr([m, -m * a])}| = ${k}|${from(a)}|$ です。これが ${eps} より小さいのは、$|${from(a)}|$ が $${eps} ÷ ${k} = ${delta}$ より小さいときです。だから、$δ = ${delta}$ です。`);
  },
  // 曲線の図で、左右の幅の小さいほうを取る
  (r) => {
    const [left, right] = r.shuffle(r.pick(SIDES));
    const [a, to, eps, way] = [r.int(2, 3), r.int(2, 4), r.pick([0.5, 1]), r.pick([1, -1])];
    const w = left * right * (left + right);
    // (a − left, 帯の端)・(a, to)・(a + right, 帯の端) の 3 点を通る二次関数
    const f = (x: number) => to + (way * eps * ((left ** 2 + right ** 2) * (x - a) + (left - right) * (x - a) ** 2)) / w;
    const [p, q, low, high] = [tidy(a - left), tidy(a + right), to - eps, to + eps];
    const [atP, atQ] = way > 0 ? [low, high] : [high, low];
    const ans = Math.min(left, right);
    return num(`図の曲線 $y = f(x)$ で、$0 < |${from(a)}| < δ$ なら、いつも $|f(x)${term(-to)}| < ${eps}$ となるようにします。いちばん大きい $δ$ は？`, ans, `高さが ${low} と ${high} の間に入るのは、$x$ が ${p} と ${q} の間のときです。${a} からの幅は、左が ${left}、右が ${right} です。両側とも帯の中に入れるには、小さいほうを取って、$δ = ${ans}$ とします。`, {
      fig: <Plane x={[0, 5]} y={[0, 6]} h={200} grid={0} xt={[p, a, q].map((v) => [v, n(v)])} yt={[low, to, high].map((v) => [v, n(v)])} fill={[{ f: () => high, g: () => low, from: 0, to: 5, c: 'green' }]} curves={[{ f, from: a - 1.5 * left, to: a + 1.5 * right, c: 'blue' }]}
        segs={[[p, atP], [a, to], [q, atQ]].map(([x, y]) => ({ a: [x, 0], b: [x, y], dash: true, c: 'soft' }))} points={[[p, atP], [a, to], [q, atQ]].map(([x, y]) => ({ at: [x, y], c: 'blue' }))}
        label={`曲線 $y = f(x)$ は${way > 0 ? '右上がり' : '右下がり'}で、高さは $x = ${p}$ で ${atP}、$x = ${a}$ で ${to}、$x = ${q}$ で ${atQ}。高さ ${low} から ${high} までに、横の帯が付いている`} />,
    });
  },
  // 「どんな ε にも、ある δ が」の順と、その否定
  (r) => {
    const [a, to] = [r.int(1, 5), r.int(1, 9)];
    const lim = `$lim_{x→${a}} f(x) = ${to}$`;
    const fit = `正の数 $δ$ が、正の数 $ε$ に「合う」とは、$0 < |${from(a)}| < δ$ なら、いつも $|f(x)${term(-to)}| < ε$ となることです。`;
    if (r.pick([true, true, false])) return pick(`${fit}${lim} と、同じ意味なのは？`, ['どんな $ε$ にも、合う $δ$ がある', 'ある 1 つの $δ$ が、どんな $ε$ にも合う', '合う $δ$ のある $ε$ が、1 つはある', 'どんな $δ$ も、どんな $ε$ にも合う'], `先に $ε$ が出され、$δ$ は、そのあとで選びます。$ε$ が小さくなったら、$δ$ も小さく選び直してかまいません。どんなに小さい $ε$ にも答えられることが、限りなく近づくことの意味です。`);
    return pick(`${fit}${lim} が成り立たないことと、同じ意味なのは？`, ['合う $δ$ が 1 つも無い $ε$ がある', 'どんな $ε$ にも、合う $δ$ が無い', 'ある 1 つの $δ$ が、合わない $ε$ がある', `$f(${a})$ が ${to} ではない`], `「どんな $ε$ にも、合う $δ$ がある」の否定は、「合う $δ$ が 1 つも無い $ε$ がある」です。$x = ${a}$ そのものは見ないので、$f(${a})$ が何でも、極限には関係しません。`);
  },
  // 数列では、何番目から先かを答える
  (r) => {
    const [k, p, small] = [r.int(1, 9), r.int(2, 6), r.pick([0.1, 0.01, 0.001])];
    const type = r.pick([0, 1, 1, 2, 3]);
    if (type === 3) {
      const [eps, ans] = r.pick([[0.01, 10], [0.0001, 100]]);
      return num(`数列 $a_n = {1|n^2}$ は、0 に近づきます。$n > N$ なら、いつも $|a_n| < ${eps}$ となる、いちばん小さい自然数 $N$ は？`, ans, `${'${1|n^2}$'} が ${eps} より小さいのは、$n^2$ が $1 ÷ ${eps} = ${ans ** 2}$ より大きいときです。$${ans}^2 = ${ans ** 2}$ なので、$n > ${ans}$ のときで、$N = ${ans}$ です。`);
    }
    const [seq, to] = type === 0 ? [fr(k, 'n'), 0] : [fr(expr([p, type === 1 ? k : -k], 'n'), 'n'), p];
    const ans = tidy(k / small);
    return num(`数列 $a_n = ${seq}$ は、${to} に近づきます。$n > N$ なら、いつも $|a_n${term(-to)}| < ${small}$ となる、いちばん小さい自然数 $N$ は？`, ans, `$|a_n${term(-to)}| = ${fr(k, 'n')}$ です。これが ${small} より小さいのは、$n$ が $${k} ÷ ${small} = ${ans}$ より大きいときなので、$N = ${ans}$ です。$N$ が、$δ$ の役をしています。`);
  },
  // 段差があると、合う δ の無い ε がある
  (r) => {
    const [a, low, gap] = [r.int(1, 3), r.int(1, 2), r.int(1, 3)];
    const [left, right] = r.shuffle([low, low + gap]);
    const mid = (left + right) / 2;
    const to = r.pick([left, right, mid]);
    const [onLeft, ans] = [r.pick([true, false]), to === mid ? gap / 2 : gap];
    const [side, near] = to === mid ? [`高さは、${a} の左で ${left}、右で ${right} です。${to} とのずれは、どちらも ${ans} です。`, '近く']
      : to === left ? [`${a} の右では、高さが ${right} で、${to} とのずれは ${ans} です。`, '右'] : [`${a} の左では、高さが ${left} で、${to} とのずれは ${ans} です。`, '左'];
    return num(`図の関数で、$0 < |${from(a)}| < δ$ なら、いつも $|f(x)${term(-to)}| < ε$ となる正の数 $δ$ をさがします。$ε$ がいくつ以下だと、見つからない？`, ans, `${side}$δ$ をどれだけ小さくしても、${a} のすぐ${near}の $x$ が残ります。だから、$ε$ が ${ans} 以下だと見つかりません。${to} は、極限ではありません。`, {
      fig: <Plane x={[0, a + 2.5]} y={[0, low + gap + 1]} h={170} grid={0} xt={[[a, n(a)]]} yt={[left, right, ...(to === mid ? [mid] : [])].map((v) => [v, n(v)])} curves={[{ f: () => left, to: a, c: 'blue' }, { f: () => right, from: a, c: 'blue' }]}
        segs={[{ a: [to === left ? a : 0, to], b: [to === right ? a : a + 2.5, to], dash: true, c: 'soft' }, { a: [a, 0], b: [a, Math.max(left, right)], dash: true, c: 'soft' }]} points={[{ at: [a, left], open: !onLeft, c: 'blue' }, { at: [a, right], open: onLeft, c: 'blue' }]}
        label={`段差のあるグラフ。高さは、$x$ が ${a} より小さい所で ${left}、${a} より大きい所で ${right}、$x = ${a}$ では ${onLeft ? left : right}。高さ ${n(to)} に、横の点線がある`} />,
    });
  },
] satisfies Drill;
