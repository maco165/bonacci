import { Plane, type P2 } from '../lib/charts';
import { play } from '../lib/play';
import { num, tidy } from '../lib/svg';

/** 粉 x + 2y ≤ 14、作業 3x + 2y ≤ 18、x ≥ 0、y ≥ 0 の範囲の角 */
const CORNERS: P2[] = [[0, 0], [6, 0], [2, 6], [0, 7]];
/** もうけの式 ix + jy の、i と j */
const GOALS: P2[] = [[3, 4], [3, 2]];
const value = ([i, j]: P2, [x, y]: P2) => i * x + j * y;
/** もうけ k の直線と、範囲のへりが出会う点。1 点なら角に触れるだけ、無ければ範囲の外 */
const meets = (goal: P2, k: number) => CORNERS.flatMap((a, n): P2[] => {
  const b = CORNERS[(n + 1) % CORNERS.length];
  const [u, v] = [value(goal, a) - k, value(goal, b) - k];
  if (u === 0) return [a];
  return u * v < 0 ? [[tidy(a[0] + ((b[0] - a[0]) * u) / (u - v)), tidy(a[1] + ((b[1] - a[1]) * u) / (u - v))]] : [];
});
const at = ([x, y]: P2) => `$(${num(x)}, ${num(y)})$`;

export default play({
  sliders: [{ key: 'k', name: 'もうけ', min: 6, max: 36, start: 30, unit: '千円' }],
  switches: [{ key: 'goal', name: 'もうけの式', opts: ['3x + 4y', '3x + 2y'] }],
  draw: ({ k, goal }) => {
    const [i, j] = GOALS[goal];
    const hit = meets(GOALS[goal], k);
    const same = (x: number) => (k - i * x) / j; // もうけが k 千円の直線
    const [from, to] = hit.map(([x]) => x).sort((u, v) => u - v);
    return (
      <Plane x={[0, 12.5]} y={[0, 9.5]} h={204} num={2} grid={2} names={['パン $x$ (箱)', 'ケーキ $y$ (箱)']} polys={[{ at: CORNERS }]}
        curves={[
          { f: same, c: 'red', dash: true },
          { f: (x) => (14 - x) / 2, from: 0, to: 2, c: 'blue', name: '粉', at: 0.4 },
          { f: (x) => (18 - 3 * x) / 2, from: 2, to: 6, c: 'blue', name: '作業', at: 0.24 },
          ...(hit.length > 1 ? [{ f: same, from, to, c: 'red' as const }] : []),
        ]}
        points={hit.map((p) => ({ at: p, c: 'red' as const }))}
        label={`青い範囲は、粉と作業の条件に合う作り方で、角は ${CORNERS.map(at).join('、')}。赤い点線は、もうけ $${i}x + ${j}y$ が ${k} 千円の直線。${hit.length > 1 ? `${at(hit[0])} から ${at(hit[1])} までが、範囲と重なる` : hit.length ? `角 ${at(hit[0])} だけに触れる` : '範囲からはなれている'}`} />
    );
  },
  say: ({ k, goal }) => {
    const [hit, best] = [meets(GOALS[goal], k), Math.max(...CORNERS.map((c) => value(GOALS[goal], c)))];
    const line = k > best ? `もうけ ${k} 千円の直線は、範囲からはなれています。どの作り方でも届きません。`
      : hit.length === 1 ? `もうけ ${k} 千円の直線は、角 ${at(hit[0])} だけに触れます。これより大きいもうけは、どの作り方でも届きません。`
      : k === best ? `もうけ ${k} 千円の直線は、辺に重なります。${at(hit[0])} から ${at(hit[1])} までのどこでも、いちばん大きい ${k} 千円です。`
      : `もうけが ${k} 千円になるのは、赤い実線の上の作り方です。直線はまだ範囲の中を通るので、右上へずらせます。`;
    return `青い範囲は、粉も作業も足りる作り方です。${line}`;
  },
});
