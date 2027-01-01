import { Plane, type P2 } from '../lib/charts';
import { co, look, n, num, pick, rat, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';

const at = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
/** 原点を中心とする円 */
const ring = (r: number) => ({ p: (t: number): P2 => [r * Math.cos(t), r * Math.sin(t)], t: [0, Math.PI * 2] as P2, c: 'blue' as const });

export default [
  // 2 点から同じ距離の点の集まり
  (r) => {
    const [u, v, x] = [r.int(1, 3), r.pick([-1, 1]), r.int(-1, 2)];
    const m = -u / v;
    const y = r.int(-2, 2, [m * x]);
    const [A, B]: P2[] = [[x - u, y - v], [x + u, y + v]];
    const b = y - m * x;
    // 名前と、点からのずれ。y 軸の上の点では右へずらして、軸に重ねない。原点の左下の O と並びそうなときは、左へずらす
    const named = (name: string, at: P2, down: number) => ({ at, name, d: [at[0] === 0 ? 8 : at[0] === -1 && (at[1] === 0 || (at[1] === -1 && down < 0)) ? -5 : 0, down] as P2 });
    return num(`2 点 $A${at(A)}$, $B${at(B)}$ から同じ距離にある点の集まりは、直線になります。その式は？`, [m, b], `$AB$ の真ん中 $${at([x, y])}$ を通り、$AB$ に垂直な直線です。$AB$ の傾きは $${rat(v, u)}$ なので、垂直な直線の傾きは ${n(m)}。真ん中の座標を $y = ${co(m)}x + b$ に入れて、$b = ${n(b)}$`, {
      neg: true, parts: [['$y =$', '$x +$'], ['']],
      fig: <Plane x={[-7, 7]} y={[-4.500, 4.500]} num={0} segs={[{ a: A, b: B, c: 'soft' }]} points={[named('$A$', A, v > 0 ? 8 : -8), named('$B$', B, v > 0 ? -8 : 8)]} label={`点 $A${at(A)}$ と点 $B${at(B)}$`} />,
    });
  },
  // 不等式の表す領域を選ぶ
  (r) => {
    const [a, b, up, line] = [r.pick([-2, -1, 1, 2]), r.signed(2), r.pick([true, false]), r.pick([true, false])];
    const [f, right] = [(x: number) => a * x + b, `${co(a)}x${term(b)}`];
    const draw = (high: boolean, solid: boolean) => <Plane small x={[-4, 4]} y={[-4, 4]} num={0} region={(x, y) => (high ? y > f(x) : y < f(x))} curves={[{ f, c: 'blue', dash: !solid }]} label={`直線の${high ? '上' : '下'}がわに色があり、線は${solid ? '実線' : '点線'}`} />;
    return look(`$y ${up ? (line ? '≥' : '>') : line ? '≤' : '<'} ${right}$ の表す領域は？ 点線は、線の上を含まないことを表します。`, [draw(up, line), draw(!up, line), draw(up, !line), draw(!up, !line)], `$y$ が $${right}$ より${up ? '大きい' : '小さい'}ので、直線 $y = ${right}$ の${up ? '上' : '下'}がわです。${line ? '等号があるので、線の上も含みます。' : '等号が無いので、線の上は含みません。'}`);
  },
  // 領域を、連立不等式で表す
  (r) => {
    const [R, a, inside, up] = [r.int(2, 3), r.pick([-1, 1]), r.pick([true, false]), r.pick([true, false])];
    const b = r.int(-1, 1, a > 0 ? [0] : []); // y = x は、原点の字に重なるので出さない
    const line = `${co(a)}x${term(b)}`;
    const [disk, half] = [(i: boolean) => `$x^2 + y^2 ${i ? '<' : '>'} ${R * R}$`, (h: boolean) => `$y ${h ? '>' : '<'} ${line}$`];
    const say = (i: boolean, h: boolean) => `${disk(i)}, ${half(h)}`;
    return pick('色の付いた所を表す連立不等式は？ 境目の線は含みません。', [say(inside, up), say(!inside, up), say(inside, !up), say(!inside, !up)], `円の${inside ? '中がわは、中心からの距離が半径より小さい' : '外がわは、中心からの距離が半径より大きい'}ので ${disk(inside)} です。直線 $y = ${line}$ の${up ? '上' : '下'}がわなので ${half(up)} です。両方に合う所に、色が付いています。`, {
      fig: <Plane x={[-5, 5]} y={[-3.700, 3.700]} num={0} region={(x, y) => x * x + y * y < R * R === inside && y > a * x + b === up} curves={[{ ...ring(R), dash: true }, { f: (x) => a * x + b, c: 'red', dash: true }]} label={`円 $x^2 + y^2 = ${R * R}$ と直線 $y = ${line}$ で分けた平面。円の${inside ? '中' : '外'}で、直線の${up ? '上' : '下'}に色がある`} />,
    });
  },
  // 動く点についていく、中点の軌跡
  (r) => {
    const [a, R] = [r.signed(3), r.int(1, 3)];
    const [turn, big] = [a > 0 ? 2.200 : 0.950, 2 * R];
    const [A, P]: P2[] = [[2 * a, 0], [big * Math.cos(turn), big * Math.sin(turn)]];
    return num(`点 $P$ が円 $x^2 + y^2 = ${big * big}$ の上を動きます。$A${at(A)}$ と $P$ の中点 $M$ がえがく円の、中心の $x$ 座標と半径は？`, [a, R], `$P(s, t)$, $M(x, y)$ とすると、$x = ${fr(`s${term(2 * a)}`, 2)}$, $y = ${fr('t', 2)}$ です。$s = 2x${term(-2 * a)}$, $t = 2y$ を $s^2 + t^2 = ${big * big}$ に入れて、$(x${term(-a)})^2 + y^2 = ${R * R}$ です。中心の $x$ 座標は ${n(a)}、半径は ${R}`, {
      neg: true, parts: [['中心の $x$ 座標は'], ['半径は']],
      fig: <Plane x={[-9, 9]} y={[-6.500, 6.500]} num={0} grid={0} curves={[ring(big)]} segs={[{ a: A, b: P, c: 'soft' }]} points={[{ at: A, name: '$A$', c: 'ink', d: [0, 6] }, { at: P, name: '$P$', c: 'blue', d: [a > 0 ? -8 : 8, -6] }, { at: [(A[0] + P[0]) / 2, P[1] / 2], name: '$M$', d: [a > 0 ? 8 : -8, -6] }]} label="原点を中心とする円の上の点 $P$ と、$x$ 軸の上の点 $A$ を結び、その中点に $M$ がある図" />,
    });
  },
  // 領域での最大
  (r) => {
    const [i, j] = r.pick([[1, 1], [3, 2], [2, 3], [3, 1], [1, 3]]);
    // 軸の上の角が答えになるときは、その角が整数になるようにする
    const [p, q] = [r.pick(j === 3 && i === 1 ? [2, 4] : [1, 2, 3, 4]), r.pick(i === 3 && j === 1 ? [2, 4] : [1, 2, 3, 4])];
    const [c, d] = [p + 2 * q, 2 * p + q];
    const corners: P2[] = [[0, 0], [d / 2, 0], [p, q], [0, c / 2]];
    const v = Math.max(...corners.map(([x, y]) => i * x + j * y));
    const best = corners.find(([x, y]) => i * x + j * y === v)!;
    const [goal, mul] = [`${co(i)}x + ${co(j)}y`, (k: number, x: number) => (k === 1 ? n(x) : `${k} × ${n(x)}`)];
    return num(`$x ≥ 0$, $y ≥ 0$, $x + 2y ≤ ${c}$, $2x + y ≤ ${d}$ の表す領域が、図の青い所です。この中で、$${goal}$ の最大値は？`, v, `$${goal} = k$ は、傾きが $${rat(-i, j)}$ の直線です。領域と交わるように上へずらしていくと、最後に角 $${at(best)}$ を通ります。そのとき $k = ${mul(i, best[0])} + ${mul(j, best[1])} = ${v}$`, {
      fig: <Plane x={[0, 9]} y={[0, 6.500]} num={1} polys={[{ at: corners }]} label={`4 つの角が $${corners.map(at).join('$, $')}$ の四角形`} />,
    });
  },
] satisfies Drill;
