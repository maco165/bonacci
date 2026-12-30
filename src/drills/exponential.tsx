import { Plane } from '../lib/charts';
import { look, n, num, pick, plot, type Drill } from '../lib/drill';
import { fr } from '../lib/math';

/** 分数の指数。負なら − を前に出す */
const pow = (a: number, b: number) => `${a < 0 ? '−' : ''}${fr(Math.abs(a), b)}`;
/** 底の書き方。1 より小さいものは、かっこの中に分数で */
const base = (a: number) => (a < 1 ? `(${fr(1, Math.round(1 / a))})` : `${a}`);
const [HALF, THIRD] = [1 / 2, 1 / 3];

export default [
  // 累乗根・分数の指数・指数のたし算
  (r) => {
    const kind = r.int(0, 2);
    if (kind === 0) {
      const [a, k] = r.pick([[2, 3], [3, 3], [4, 3], [5, 3], [10, 3], [2, 4], [3, 4], [2, 5], [3, 5]]);
      return num(`$^${k}√${a ** k}$ の値は？ ${k} 乗して ${a ** k} になる、正の数です。`, a, `$^${k}√${a ** k}$ は、${a ** k} の ${k} 乗根です。2 乗根や 3 乗根を、まとめて累乗根といいます。$${a}^${k} = ${a ** k}$ なので、${a}`);
    }
    if (kind === 1) {
      const [a, q, p] = r.pick([[2, 3, 2], [3, 3, 2], [2, 4, 3], [2, 2, 3], [3, 2, 3], [2, 5, 2], [2, 5, 3], [4, 3, 2], [5, 2, 3], [2, 3, 4], [5, 3, 2]]);
      return num(`$${a ** q}^{${fr(p, q)}}$ の値は？`, a ** p, `${a ** q} は $${a}^${q}$ です。指数を掛けて、$(${a}^${q})^{${fr(p, q)}} = ${a}^${p} = ${a ** p}$`);
    }
    const [a, s, q] = [r.pick([2, 3, 5]), r.int(1, 3), r.pick([2, 3])];
    const p = r.pick(q === 2 ? [-3, -1, 1] : [-2, -1, 1, 2]);
    const both = `${a}^{${pow(s * q - p, q)}} × ${a}^{${pow(p, q)}}`;
    return num(`$${both}$ の値は？`, a ** s, `指数法則から、かけ算では指数を足します。$${both} = ${a}^${s} = ${a ** s}$`);
  },
  // グラフを選ぶ
  (r) => {
    const [text, a] = r.pick<[string, number]>([['2^x', 2], ['3^x', 3], [`${base(HALF)}^x`, HALF], [`${base(THIRD)}^x`, THIRD], ['2^{−x}', HALF], ['3^{−x}', THIRD]]);
    const m = a > 1 ? a - 1 : 1 - 1 / a;
    const draw = (f: (x: number) => number, label: string) => <Plane small x={[-4, 4]} y={[-3, 6]} num={0} yt={[[1, '1']]} curves={[{ f, c: 'blue' }]} label={label} />;
    const way = (up: boolean) => (up ? '右へ行くほど急に上がる' : '右へ行くほど 0 に近づく');
    return look(`$y = ${text}$ のグラフは？`, [
      draw((x) => a ** x, `$(0, 1)$ を通り、いつも $x$ 軸より上で、${way(a > 1)}曲線`),
      draw((x) => a ** -x, `$(0, 1)$ を通り、いつも $x$ 軸より上で、${way(a < 1)}曲線`),
      draw((x) => a ** x - 1, `原点を通り、${a > 1 ? '右へ行くほど急に上がる' : '右へ行くほど −1 に近づく'}曲線`),
      draw((x) => m * x + 1, `$(0, 1)$ を通る、右${m > 0 ? '上' : '下'}がりの直線`),
    ], `${text.includes('−') ? `$${text} = ${base(a)}^x$ です。` : ''}$x = 0$ のとき 1 で、$x$ が 1 増えるごとに ${a > 1 ? a : `$${fr(1, Math.round(1 / a))}$`} 倍になります。何倍しても、0 や負の数にはなりません。`);
  },
  // グラフの点を打つ
  (r) => {
    const [a, s] = [r.pick([2, 3, HALF, THIRD]), r.int(-1, 1)];
    const f = (x: number) => a ** (x + s);
    const times = a > 1 ? a : Math.round(1 / a);
    return plot(`$y = ${base(a)}^${s ? `{x ${s > 0 ? '+' : '−'} 1}` : 'x'}$ のグラフの上の点を、3 つ打ってください。`, {
      x: [-5, 5], y: [0, 9], need: 3, on: (x, y) => Math.abs(f(x) - y) < 1e-9, show: [{ f }],
    }, `指数が 0 になる $x = ${n(-s)}$ で、$y = 1$ です。そこから $x$ が 1 ${a > 1 ? '増える' : '減る'}ごとに ${times} 倍になるので、$(${n(-s)}, 1)$, $(${n(-s + (a > 1 ? 1 : -1))}, ${times})$, $(${n(-s + (a > 1 ? 2 : -2))}, ${times ** 2})$ を通ります。`);
  },
  // グラフで不等式を解く
  (r) => {
    const [a, k] = r.pick([[2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [HALF, -1], [HALF, -2], [HALF, -3], [THIRD, -1], [THIRD, -2]]);
    const [high, M] = [r.pick([true, false]), Math.round(a ** k)];
    const right = a > 1 === high;
    const say = (more: boolean, v: number) => `$x ${more ? '>' : '<'} ${n(v)}$`;
    return pick(`図を見て、$${base(a)}^x ${high ? '>' : '<'} ${M}$ となる $x$ の範囲を選んでください。`, [say(right, k), say(!right, k), say(right, -k), say(!right, -k)], `$${base(a)}^{${n(k)}} = ${M}$ なので、交わる所は $x = ${n(k)}$ です。底が 1 より${a > 1 ? '大きく、グラフは右上がり' : '小さく、グラフは右下がり'}なので、答えは ${say(right, k)}`, {
      fig: <Plane x={[-4, 4]} y={[0, 10]} h={230} num={1} yt={[]} curves={[{ f: (x) => a ** x, c: 'blue' }, { f: () => M, c: 'red', name: `$y = ${M}$`, at: a > 1 ? 0.06 : 0.92 }]} label={`$y = ${base(a)}^x$ のグラフと、直線 $y = ${M}$`} />,
    });
  },
  // 方程式を立てる
  (r) => {
    const [k, m, grow] = [r.int(2, 6), r.int(3, 6), r.pick([true, false])];
    const t = `{${fr('t', k)}}`;
    return grow
      ? num(`ある細きんは、${k} 時間ごとに 2 倍に増えます。はじめの ${2 ** m} 倍になるのは、何時間後？`, k * m, `$t$ 時間後には $2^${t}$ 倍です。${2 ** m} は $2^${m}$ なので、$${fr('t', k)} = ${m}$ より、$t = ${k} × ${m} = ${k * m}$`, { unit: '時間後' })
      : num(`体の中の薬の量が、${k} 時間ごとに半分になります。はじめの $${fr(1, 2 ** m)}$ になるのは、何時間後？`, k * m, `$t$ 時間後には $(${fr(1, 2)})^${t}$ 倍です。$${fr(1, 2 ** m)} = (${fr(1, 2)})^${m}$ なので、$${fr('t', k)} = ${m}$ より、$t = ${k} × ${m} = ${k * m}$`, { unit: '時間後' });
  },
] satisfies Drill;
