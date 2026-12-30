import { look, n, num, pick, type Drill } from '../lib/drill';
import { Abacus } from '../lib/shapes';

/** 1 けたの数を、五玉と一玉で言う */
const beads = (d: number) => (d >= 5 ? `五玉 1 つ${d > 5 ? `と一玉 ${d - 5} つ` : ''}` : `一玉 ${d} つ`);

export default [
  // 3 けたの数を読む
  (r) => {
    const ds = [r.int(1, 9), r.int(1, 9), r.int(1, 9)];
    const v = Number(ds.join(''));
    return num('いちばん右のけたが一の位です。そろばんが表す数は？', v, `五玉は 5、一玉は 1 を表します。左のけたから、${ds.map((d) => `${beads(d)}で ${d}`).join('、')} なので、${v} です。`, { fig: <Abacus n={v} digits={3} /> });
  },
  // 大きな数と、小数を読む
  (r) => {
    if (r.pick([true, false])) {
      const [a, b, c] = [r.int(1, 9), r.int(1, 9), r.int(1, 9)];
      const v = r.pick([a * 10000 + b * 1000 + c * 100, a * 10000 + b * 100 + c * 10, a * 10000 + b * 1000 + c]);
      return num('いちばん右のけたが一の位です。そろばんが表す数は？', v, `右から、一、十、百、千、万の位です。いちばん左の ${a} は ${a * 10000} を表します。玉が 1 つも入っていないけたは 0 なので、${v} です。`, { fig: <Abacus n={v} digits={5} /> });
    }
    const [k, t] = [r.int(1, 49), r.int(1, 9)];
    const v = (k * 10 + t) / 10;
    return num('点の付いた、右から 2 番目のけたが一の位です。そろばんが表す数は？', v, `点の右のけたは、0.1 の位です。点のけたまでで ${k}、その右の ${t} は ${n(t / 10)} なので、${n(v)} です。`, { fig: <Abacus n={v} digits={4} decimals={1} /> });
  },
  // 数に合うそろばんを選ぶ
  (r) => {
    const [a, b] = r.some(2, 1, 9);
    const five = (d: number) => (d >= 5 ? d - 5 : d + 5); // 五玉だけがちがう数
    const wrong = [b * 10 + a, a * 10 + five(b), five(a) * 10 + b].filter((v, i, all) => v !== a * 10 + b && all.indexOf(v) === i);
    return look(`${a * 10 + b} を表しているそろばんは？`, [a * 10 + b, ...wrong].map((v) => <Abacus key={v} n={v} digits={2} />), `十の位の ${a} は${beads(a)}、一の位の ${b} は${beads(b)}で表します。`);
  },
  // 五玉を使う、たし算とひき算の玉の動き
  (r) => {
    const b = r.int(1, 4);
    if (r.pick([true, false])) {
      const a = r.int(5 - b, 4);
      return pick(`${a} に ${b} を足すときの、玉の動かし方は？`, [`五玉を入れて、一玉を ${5 - b} つ取る`, `五玉を入れて、一玉を ${b} つ入れる`, `五玉だけを入れる`], `${a === 4 ? '一玉は、もう残っていません' : `残りの一玉は ${4 - a} つで、${b} つは入れられません`}。五玉で 5 を足し、多すぎる ${5 - b} を一玉で取ります。$${a} + 5 − ${5 - b} = ${a + b}$`, { fig: <Abacus n={a} digits={3} /> });
    }
    const a = r.int(5, 4 + b);
    return pick(`${a} から ${b} を引くときの、玉の動かし方は？`, [`一玉を ${5 - b} つ入れて、五玉を取る`, `一玉を ${b} つ入れて、五玉を取る`, `五玉だけを取る`], `${a === 5 ? '一玉は、1 つも入っていません' : `入っている一玉は ${a - 5} つで、${b} つは取れません`}。五玉で 5 を引き、引きすぎた ${5 - b} を一玉で戻します。$${a} − 5 + ${5 - b} = ${a - b}$`, { fig: <Abacus n={a} digits={3} /> });
  },
  // 十の位を使う、くり上がりとくり下がり
  (r) => {
    const b = r.int(2, 9);
    if (r.pick([true, false])) {
      const a = r.int(10 - b, 9);
      return num(`${a} に ${b} を足します。一の位からいくつ取って、十の位に 1 を入れる？`, 10 - b, `十の位の 1 は 10 で、${b} より ${10 - b} だけ多くなります。多すぎる ${10 - b} を先に取ってから、10 を入れます。$${a} − ${10 - b} + 10 = ${a + b}$`, { fig: <Abacus n={a} digits={3} /> });
    }
    const a = 10 + r.int(0, b - 1);
    return num(`${a} から ${b} を引きます。十の位の 1 を取ったら、一の位にいくつ入れる？`, 10 - b, `10 を引くと、${b} より ${10 - b} だけ多く引いているので、${10 - b} を戻します。$${a} − 10 + ${10 - b} = ${a - b}$`, { fig: <Abacus n={a} digits={3} /> });
  },
] satisfies Drill;
