import { Plane, type P2 } from '../lib/charts';
import { n, surd } from '../lib/drill';
import { play } from '../lib/play';

const A: P2 = [3, 1];
/** 図の中の字だけ (長さ 0 の線に、名前を付ける) */
const word = (at: P2, name: string) => ({ a: at, b: at, name });
/** 動きを言葉にする。(3, −1) は「右へ 3、下へ 1」 */
const move = ([x, y]: P2) => [x && `${x > 0 ? '右' : '左'}へ ${Math.abs(x)}`, y && `${y > 0 ? '上' : '下'}へ ${Math.abs(y)}`].filter(Boolean).join('、') || 'そのまま';

export default play({
  sliders: [
    { key: 'x', name: '$~b$ の x 成分', min: -2, max: 3, start: 1 },
    { key: 'y', name: '$~b$ の y 成分', min: -2, max: 3, start: 2 },
  ],
  draw: ({ x, y }) => {
    const [b, sum]: P2[] = [[x, y], [A[0] + x, A[1] + y]];
    const some = x !== 0 || y !== 0;
    // 名前は、緑の矢印と反対の側に置く
    const side = A[0] * y - A[1] * x >= 0 ? 1 : -1;
    const far = (0.5 * side) / (Math.hypot(x, y) || 1);
    const along = y < 0 ? 0.2 : 0.5; // 下へ進む矢印では、x 軸の数字に重ならないように、根もとの近くに置く
    return (
      <Plane x={[-3, 7]} y={[-2.4, 4.4]} num={1}
        segs={[
          ...(some ? [{ a: [0, 0] as P2, b, c: 'red' as const, dash: true }, { a: b, b: sum, c: 'blue' as const, dash: true }] : []),
          { a: [0, 0], b: A, c: 'blue', arrow: true }, word(side > 0 ? [2.4, 0.3] : [1.3, 1], '$~a$'),
          ...(some ? [{ a: A, b: sum, c: 'red' as const, arrow: true }, word([A[0] + x * along + y * far, A[1] + y * along - x * far], '$~b$')] : []),
          { a: [0, 0], b: sum, c: 'green', arrow: true },
        ]}
        label={`原点から $~a = (3, 1)$ の矢印、その先から $~b = (${n(x)}, ${n(y)})$ の矢印、原点から $(${n(sum[0])}, ${n(sum[1])})$ への緑の矢印。先に $~b$、あとに $~a$ と動く道も、点線で同じ点に着く`} />
    );
  },
  say: ({ x, y }) => `${move(A)} と動いてから、${move([x, y])}。合わせると **${move([A[0] + x, A[1] + y])}** です。$~a + ~b = (${n(A[0] + x)}, ${n(A[1] + y)})$ で、長さは $${surd((A[0] + x) ** 2 + (A[1] + y) ** 2)}$ です。`,
});
