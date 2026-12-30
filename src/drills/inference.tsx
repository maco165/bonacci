import { Plane } from '../lib/charts';
import { look, num, pick, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { num as show, tidy } from '../lib/svg';

const dens = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
const RANGE: [string, string][] = [['', '以上'], ['', '以下']];

export default [
  // 標本平均の、平均と標準偏差
  (r) => {
    const [what, unit, m, sds] = r.pick<[string, string, number, number[]]>([['りんごの重さ', 'g ', 300, [10, 20, 30, 40]], ['電池のもつ時間', '時間', 40, [2, 3, 4, 5, 6]], ['ねじの長さ', 'mm ', 50, [0.5, 1]], ['卵の重さ', 'g ', 60, [3, 4, 5, 6]], ['みかんの重さ', 'g ', 100, [10, 12, 15, 20]]]);
    const [s, root] = [r.pick(sds), r.pick([2, 4, 5, 10])]; // どの組も割り切れる
    const [size, se] = [root ** 2, tidy(s / root)];
    return num(`${what}の平均は ${m} ${unit.trim()}、標準偏差は ${s} ${unit}です。無作為に ${size} 個を取り出すとき、標本平均の平均と標準偏差は？`, [m, se], `標本平均の平均は、母集団の平均 (母平均) と同じ ${m} です。標準偏差は、もとの標準偏差を、個数の平方根で割ります。$${fr(s, `√{${size}}`)} = ${fr(s, root)} = ${se}$`, { parts: [['平均は'], ['標準偏差は']] });
  },
  // 標本平均の分布の形
  (r) => {
    const what = r.pick(['りんごの重さ', '電池のもつ時間', 'ねじの長さ', '卵の重さ', 'みかんの重さ']);
    const [root, way] = [r.pick([2, 3]), r.pick([1, -1])];
    const draw = (mid: number, sd: number, label: string) => <Plane small x={[6.4, 13.6]} y={[0, 0.44 * root]} h={110} num={0} grid={0} names={['', '']} xt={[[10, 'もとの平均']]} yt={[]} curves={[{ f: (x) => dens(x - 10), c: 'soft', dash: true }, { f: (x) => dens((x - 10 - mid) / sd) / sd, c: 'blue' }]} label={`点線の山と比べて、${label}`} />;
    return look(`点線は、${what}の分布です。ここから無作為に ${root ** 2} 個ずつ取り出して、その平均をとると、平均の分布はどれ？`, [
      draw(0, 1 / root, '真ん中が同じで、幅が狭い山'),
      draw(0, 1.7, '真ん中が同じで、幅が広い山'),
      draw(1.6 * way, 1 / root, `真ん中が${way > 0 ? '右' : '左'}にずれて、幅が狭い山`),
      draw(1.6 * way, 1, `真ん中が${way > 0 ? '右' : '左'}にずれて、幅は同じ山`),
    ], `平均をとっても、分布の真ん中は変わりません。標準偏差は $${fr(1, `√{${root ** 2}}`)} = ${fr(1, root)}$ 倍になるので、幅の狭い山になります。大きい値と小さい値が、打ち消し合うからです。`);
  },
  // 95% の信頼区間
  (r) => {
    if (r.pick([true, false])) {
      const [what, unit, m, s, roots] = r.pick<[string, string, number, number, number[]]>([['りんごの重さ', 'g ', 300, 40, [10, 20]], ['りんごの重さ', 'g ', 300, 20, [10, 20]], ['ねじの長さ', 'mm ', 50, 1, [5, 10]], ['卵の重さ', 'g ', 60, 5, [5, 10]], ['ジュースの量', 'mL ', 500, 10, [5, 10, 20]]]);
      const [root, off] = [r.pick(roots), s < 2 ? 0 : r.int(-3, 3)];
      const [size, se, mean] = [root ** 2, tidy(s / root), m + off];
      const e = tidy(1.96 * se);
      return num(`${what}の標準偏差は ${s} ${unit}です。無作為に選んだ ${size} 個の平均は ${mean} ${unit}でした。全体の平均 (母平均) の、95% の信頼区間は？ 1.96 を使います。`, [tidy(mean - e), tidy(mean + e)], `標本平均の標準偏差は $${fr(s, `√{${size}}`)} = ${se}$ です。95% が入るのは、その 1.96 倍の $1.96 × ${se} = ${e}$ までの所です。${mean} から引いて ${tidy(mean - e)}、足して ${tidy(mean + e)} です。`, { parts: RANGE });
    }
    const [size, yes, se] = r.pick([[100, 50, 0.05], [100, 20, 0.04], [100, 80, 0.04], [400, 200, 0.025], [400, 80, 0.02], [400, 320, 0.02], [400, 40, 0.015], [900, 90, 0.01], [900, 810, 0.01], [1600, 320, 0.01], [2500, 1250, 0.01]]);
    const [p, e] = [yes / size, tidy(1.96 * se)];
    return num(`無作為に選んだ ${size} 人に聞くと、${yes} 人が「はい」でした。全体の「はい」の割合の、95% の信頼区間は？ 1.96 を使います。`, [tidy(p - e), tidy(p + e)], `標本の割合は ${p}、その標準偏差は $√{{${p} × ${tidy(1 - p)}|${size}}} = ${se}$ です。95% が入るのは、その 1.96 倍の $1.96 × ${se} = ${e}$ までの所です。${p} から引いて ${tidy(p - e)}、足して ${tidy(p + e)} です。`, { parts: RANGE });
  },
  // 仮説検定
  (r) => {
    const [m, s] = r.pick([[100, 5], [400, 10], [900, 15]]);
    const far = r.pick([true, false]);
    const gap = far ? r.int(Math.ceil(2.4 * s), Math.floor(3.3 * s)) : r.int(Math.ceil(0.4 * s), Math.floor(1.4 * s));
    const [mid, x] = [m / 2, m / 2 + gap * r.pick([1, -1])];
    const [from, lo, hi, to] = [mid - 4 * s, tidy(mid - 1.96 * s), tidy(mid + 1.96 * s), mid + 4 * s];
    const f = (v: number) => dens((v - mid) / s);
    const [yes, no] = ['仮説を棄却する。かたよっていると判断する', '仮説は棄却できない。かたよっているとは言えない'];
    return pick(`コインを ${m} 回投げて、表が ${x} 回出ました。「表の確率は $${fr(1, 2)}$」という仮説を、有意水準 5% で検定すると？ 図は仮説が正しいときの分布で、赤い所は合わせて 5% です。`, [far ? yes : no, far ? no : yes, '仮説は棄却できない。かたよりが無いと証明された', '仮説を棄却する。かたよっている確率は 95% だ'],
      far ? `${x} 回は、赤い所に入っています。仮説が正しければめったに起こらないことなので、仮説を棄却します。95% は、かたよっている確率ではありません。` : `${x} 回は、赤い所に入っていません。このくらいのずれは、仮説が正しくてもよく起こるので、棄却できません。仮説が正しいと証明されたわけでもありません。`, {
        fig: <Plane x={[from, to]} y={[0, 0.45]} h={140} num={0} grid={0} names={['', '']} xt={[lo, mid, hi].map((v) => [v, show(v)])} yt={[]} curves={[{ f, c: 'blue' }]} fill={[{ f, from, to: lo, c: 'red' }, { f, from: hi, to, c: 'red' }]} points={[{ at: [x, 0], name: `${x} 回`, d: [0, -20], c: 'ink' }]} label={`表の回数の分布。真ん中は ${mid} 回で、${lo} 回より左と、${hi} 回より右が赤い。${x} 回の所に点がある`} />,
      });
  },
  // 幅を縮める人数と、95% の意味
  (r) => {
    if (r.pick([true, false])) {
      const [size, k] = [r.pick([50, 100, 200, 300, 400, 500]), r.pick([2, 3, 4, 5])];
      return num(`${size} 人を無作為に選んで、信頼区間を作りました。幅を $${fr(1, k)}$ にするには、何人を選べばよい？ 標準偏差は変わらないとします。`, size * k * k, `幅は、人数の平方根に反比例します。幅を $${fr(1, k)}$ にするには、人数を $${k}^2 = ${k * k}$ 倍にします。$${size} × ${k * k} = ${size * k * k}$`, { unit: '人' });
    }
    const [what, m, wide] = r.pick([['りんごの重さの平均 (g)', 300, 6], ['みかんの重さの平均 (g)', 100, 4], ['卵の重さの平均 (g)', 60, 2]] as const);
    const [mid, e] = [m + r.int(-wide, wide), r.int(1, wide)];
    return pick(`${what} について、95% の信頼区間を作ると、${mid - e} 以上 ${mid + e} 以下でした。「95%」の意味は？`, ['同じ方法で区間を何度も作ると、約 95% が本当の平均を含む', 'この区間に、本当の平均が入っている確率が 95%', '取り出した値のうちの 95% が、この区間に入っている', '全体のうちの 95% を調べて、この区間を作った'], '本当の平均は動かない 1 つの数なので、できた区間に入っているか、いないかのどちらかです。標本を取り直すたびに変わるのは、区間のほうです。95% は、その作り方が当たる割合です。');
  },
] satisfies Drill;
