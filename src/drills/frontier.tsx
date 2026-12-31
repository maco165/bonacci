import { Plane, type P2 } from '../lib/charts';
import { look, n, num, pick, type Drill } from '../lib/drill';
import { range, tidy } from '../lib/svg';

/** A を w% 混ぜたときの [揺れ, 収益率の平均] (%)。a と b は A と B の [揺れ, 平均]、rho は相関 */
const mix = (w: number, a: P2, b: P2, rho = 0): P2 => {
  const [p, q] = [(w / 100) * a[0], (1 - w / 100) * b[0]];
  return [Math.sqrt(Math.max(0, p * p + q * q + 2 * rho * p * q)), tidy((w * a[1] + (100 - w) * b[1]) / 100)];
};
const one = (v: number) => tidy(Math.round(v * 10) / 10);
/** 点の座標。揺れは小数第 1 位まで */
const swing = (x: number) => `${Math.abs(one(x) - x) < 1e-9 ? '' : '約 '}${one(x)}`;
const at = ([x, y]: P2) => `(${swing(x)}, ${n(y)})`;
const marks = (vs: number[]) => vs.map((v): [number, string] => [v, `${v}`]);
/** 割合を掛けた揺れの、2 乗の和が、きれいな平方になる組。[A の割合, A の揺れ, B の揺れ] (%) */
const CLEAN = [20, 30, 40, 60, 70, 80].flatMap((w) => range(5, 40, 5).flatMap((a) => range(5, 50, 5).map((b) => [w, a, b]))).filter(([w, a, b]) => a !== b && [(w * a) / 100, ((100 - w) * b) / 100, mix(w, [a, 0], [b, 0])[0]].every((v) => Number.isInteger(tidy(v))));
/** 横が揺れ、縦が収益率の平均の平面。広さは、右と上の端の点に合わせる */
const frame = (right: number, top: number) => ({ zero: true, x: [0, right * 1.12] as P2, y: [0, top + 1.5] as P2, h: 190, grid: [right / 4, 1] as P2, yt: marks(range(2, top + 1, 2)), names: ['揺れ (%)', '平均 (%)'] as [string, string] });

export default [
  // 混ぜたものの、揺れと平均
  (r) => {
    const [w, sa, sb] = r.pick(CLEAN);
    const [low, up] = [r.int(1, 6), r.int(2, 6)];
    const [ma, mb] = sa < sb ? [low, low + up] : [low + up, low];
    const [p, q] = [tidy((w * sa) / 100), tidy(((100 - w) * sb) / 100)];
    const [risk, mean] = mix(w, [sa, ma], [sb, mb]);
    return num(`例として、1 年の収益率は、A の揺れ (標準偏差) が ${sa}%、平均が ${ma}%、B の揺れが ${sb}%、平均が ${mb}% で、相関は 0 とします。年の始めに A を ${w}%、B を ${100 - w}% 混ぜると、揺れと平均は何 %？`, [tidy(risk), mean],
      `揺れは、割合を掛けると ${p}% と ${q}% です。相関が 0 なので、$√{${p}^2 + ${q}^2} = ${tidy(risk)}$ で、${tidy(risk)}% です。平均は割合どおりで、$${w / 100} × ${ma} + ${tidy(1 - w / 100)} × ${mb} = ${mean}$ なので、${mean}% です。`,
      { parts: [['揺れは', '%'], ['平均は', '%']] });
  },
  // 揺れが同じ 2 つの混ぜ方のうち、平均の高いほうを読む
  (r) => {
    const [s, k] = [r.pick([5, 8, 10, 15, 20]), r.pick([2, 2, 3])];
    const [low, up] = k === 2 ? r.pick([[1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [1, 10], [2, 10]]) : r.pick([[1, 10], [2, 10]]);
    const [a, b]: P2[] = [[s, low], [k * s, low + up]];
    const w = k === 2 ? 60 : 80; // 揺れが A だけのときと同じになる、もう 1 つの A の割合
    const high = mix(w, a, b);
    return num(`図は、A と B を混ぜるときの、揺れ (横) と収益率の平均 (縦) の例です。揺れが ${s}% になる混ぜ方は、2 つあります。平均が高いほうの、平均は何 %？`, high[1],
      `揺れが ${s}% の縦の線は、曲線と 2 か所で交わります。下は A だけの点で ${low}%、上は A を ${w}% 混ぜた点で ${high[1]}% です。揺れが同じなら、上にあるほうが、平均は高くなります。`, {
        unit: '%', fig: <Plane {...frame(k * s, low + up)} grid={[s, 1]} xt={marks(range(s, k * s, s))} curves={[{ p: (t) => mix(t, a, b), t: [0, 100], c: 'blue' }]} points={[{ at: a, name: 'A', c: 'ink', d: [8, 6] }, { at: b, name: 'B', c: 'ink', d: [-8, -4] }]} label={`A だけの点は ${at(a)}、B だけの点は ${at(b)}。曲線は A から左へふくらみ、右上へ曲がって ${at(high)} を通り、B へ続く`} />,
      });
  },
  // いちばん左の点を読む
  (r) => {
    const s = r.pick([5, 8, 10, 15, 20]);
    const [sa, sb, best, step] = r.pick([[s, 2 * s, 80, 20], [2 * s, s, 20, 20], [2 * s, 2 * s, 50, 25]]);
    const [low, up] = [r.int(sa === sb ? 3 : 1, 5), r.pick([4, 5, 6])]; // 揺れが同じ組は、下の端が右に来る。軸の名前に重ならない高さから
    const [ma, mb] = sa < sb || (sa === sb && r.pick([true, false])) ? [low, low + up] : [low + up, low];
    const [a, b]: P2[] = [[sa, ma], [sb, mb]];
    const shares = range(0, 100, step);
    const mean = mix(best, a, b)[1];
    // 割合の字は、曲線の外側に置く。いちばん左の点は左、それより上は左上、下は左下。下の端だけは右下
    const side = (w: number): P2 => { const y = mix(w, a, b)[1]; return w === best ? [-9, 0] : y > mean ? [-7, -5] : y === low ? [8, 4] : [-7, 5]; };
    return num(`図は、A と B を混ぜるときの、揺れ (横) と収益率の平均 (縦) の例です。点の横の字は、A の割合です。平均は A だけなら ${ma}%、B だけなら ${mb}% です。揺れがいちばん小さい点の、A の割合と平均は？`, [best, mean],
      `いちばん左の点が、揺れのいちばん小さい混ぜ方で、A の割合は ${best}% です。平均は割合どおりなので、$${best / 100} × ${ma} + ${tidy(1 - best / 100)} × ${mb} = ${mean}$ で、${mean}% です。`, {
        parts: [['A の割合', '%'], ['平均', '%']],
        fig: <Plane {...frame(2 * s, low + up)} xt={marks([s, 2 * s])} curves={[{ p: (t) => mix(t, a, b), t: [0, 100], c: 'blue' }]} points={shares.map((w) => ({ at: mix(w, a, b), name: `${w}%`, c: 'ink' as const, d: side(w) }))} label={`A の割合ごとの揺れは、${shares.map((w) => `${w}% で${swing(mix(w, a, b)[0]).replace(/^(?!約)/, ' ')}`).join('、')}。${ma < mb ? '下' : '上'}の端が A だけ、${ma < mb ? '上' : '下'}の端が B だけの点`} />,
      });
  },
  // 下の側は選ばれない
  (r) => {
    const even = r.pick([true, false]); // A と B の揺れが同じか
    const [sa, sb] = r.pick(even ? [[10, 10], [15, 15], [20, 20]] : [[15, 20], [30, 40]]);
    // いちばん左の A の割合、P の割合 (下の側、上の側)、平均の差。P は、いちばん左の点と見分けが付くだけはなす
    const [best, lows, highs, gaps] = even ? [50, [70, 75, 80], [10, 20, 25, 30], [5, 6, 8]] : [64, [84, 90], [20, 30, 40], [5, 10]];
    const [low, up] = [r.int(even ? 3 : 2, 5), r.pick(gaps)];
    const [a, b]: P2[] = [[sa, low], [sb, low + up]];
    const under = r.pick([true, false]);
    const w = r.pick(under ? lows : highs);
    const [spot, tip] = [mix(w, a, b), mix(best, a, b)];
    const twin = mix(2 * best - w, a, b);
    const opts = ['できる。真上に、揺れが同じで平均の高い点がある', 'できない。平均を上げると、揺れも大きくなる', 'できる。A の割合を増やすと、平均が上がる', 'できない。P は、揺れがいちばん小さい点である'];
    return pick('図は、A と B を混ぜるときの、揺れ (横) と収益率の平均 (縦) の例です。点 P から割合を変えて、揺れを大きくせずに、平均を上げられる？', under ? opts : [opts[1], opts[0], ...opts.slice(2)],
      under ? `P は、いちばん左の点より下にあります。真上に、揺れが同じで、平均が ${twin[1]}% の点があります。P の平均は ${spot[1]}% です。下の側の点は、どれもこうなので、平均の高いほうを選ぶなら、選ばれません。`
        : 'P は、いちばん左の点より上にあります。真上に、曲線の点はありません。平均を上げるには、曲線を右上へ進み、揺れを大きくすることになります。このような上の側を、効率的フロンティアといいます。', {
        fig: <Plane {...frame(sb, low + up)} xt={marks([...new Set([sa, sb])])} curves={[{ p: (t) => mix(t, a, b), t: [0, 100], c: 'blue' }]} points={[{ at: a, name: 'A', c: 'ink', d: [8, 6] }, { at: b, name: 'B', c: 'ink', d: [8, -4] }, { at: spot, name: 'P', d: under ? [-8, 5] : [-7, -5] }]} label={`A だけの点は ${at(a)}、B だけの点は ${at(b)}。曲線は左へふくらみ、いちばん左は ${at(tip)}。点 P は ${at(spot)}`} />,
      });
  },
  // 相関を変えると、曲線は左右に動く
  (r) => {
    const rho = r.pick([-0.7, -0.6, -0.5, 0.5, 0.6, 1]);
    const [sa, sb] = r.pick([[10, 20], [20, 30], [10, 15], [20, 40], [15, 30]]);
    const [ma, up] = [r.int(2, 4), r.pick([4, 5, 6])];
    const [a, b]: P2[] = [[sa, ma], [sb, ma + up]];
    const base = (w: number) => mix(w, a, b);
    const curves: ((w: number) => P2)[] = [
      (w) => mix(w, a, b, rho),
      (w) => mix(w, a, b, rho < 0 ? 0.5 : -0.6),
      (w) => { const [x, y] = base(w); return [x, y + up * 0.00016 * w * (100 - w)]; }, // 上へ動かした、まちがいの曲線
      (w) => [2 * mix(w, a, b, 1)[0] - base(w)[0], base(w)[1]], // 右へふくらませた、まちがいの曲線
    ];
    const draw = (p: (w: number) => P2) => <Plane small zero x={[0, sb * 1.15]} y={[0, (ma + up) * 1.25]} h={130} grid={[sb / 4, 2]} xt={marks([sa, sb])} yt={marks([ma, ma + up])} names={['', '']} curves={[{ p: base, t: [0, 100], c: 'soft', dash: true }, { p, t: [0, 100], c: 'blue' }]} points={[{ at: a, c: 'ink' }, { at: b, c: 'ink' }]} label={`${at(a)} と ${at(b)} を結ぶ線。A が 50% の所は、点線では ${at([base(50)[0], one(base(50)[1])])}、青い線では ${at([p(50)[0], one(p(50)[1])])}`} />;
    return look(`点線は、相関 0 の A と B を混ぜるときの、揺れ (横) と収益率の平均 (縦) です。A と B の揺れと平均は変えずに、相関を ${n(rho)} にしたときの曲線 (青) は？`, curves.map(draw),
      rho < 0 ? '相関が小さいほど、揺れが打ち消し合うので、曲線は点線より左へふくらみます。平均は割合だけで決まるので、同じ割合の点は、同じ高さのまま左へ動きます。両端の、A だけと B だけの点は動きません。'
        : rho < 1 ? '相関が大きいほど、打ち消し合いが弱くなるので、曲線は点線より右へ寄ります。それでも、相関が 1 より小さいので、A と B を結ぶまっすぐな線よりは左です。同じ割合の点の高さは、変わりません。'
          : '相関が 1 だと、打ち消し合いがありません。揺れも平均も割合どおりになるので、A と B を結ぶまっすぐな線です。相関が 1 より小さければ、曲線はこの線より左へふくらみます。');
  },
] satisfies Drill;
