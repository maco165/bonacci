import { co, n, term } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, range, Svg, tidy, Tx } from '../lib/svg';

/** 平均の点は (2, 4)。いちばん合う傾きは 2.5 で、そのときの 2 乗の和が 1.5 */
const DATA = [[1, 2], [2, 3], [3, 7]] as const;
const [LEFT, STEP, UNIT, FLOOR, BASE] = [28, 84, 18, 190, 224];
const X = (x: number) => LEFT + STEP * (x - 0.35);
const Y = (y: number) => r1(FLOOR - UNIT * (y + 1));
/** 2 乗の和を、帯の長さにする。帯は字の右から始めて、1 が 23 (和はいちばん大きくて 9) */
const [BAND, LONG] = [122, 23];
/** 高さ c は、x = 2 での直線の高さ */
const at = (a: number, c: number) => {
  const f = (x: number) => tidy(c + a * (x - 2));
  const areas = DATA.map(([x, y]) => tidy((y - f(x)) ** 2));
  return { f, areas, all: tidy(areas.reduce((s, v) => s + v, 0)) };
};

export default play({
  sliders: [
    { key: 'a', name: '傾き', min: 1, max: 4, step: 0.5, start: 1 },
    { key: 'c', name: '$x = 2$ での高さ', min: 3, max: 5, step: 0.5, start: 3 },
  ],
  draw: ({ a, c }) => {
    const { f, areas, all } = at(a, c);
    // 直線は、わくの中 (高さ −1〜9) だけに引く
    const [start, end] = [Math.max(0.5, 2 - (c + 1) / a), Math.min(3.6, 2 + (9 - c) / a)];
    let next = BAND;
    return (
      <Svg h={240} label={`3 点 (1, 2), (2, 3), (3, 7) と、傾き ${n(a)} で、x = 2 での高さが ${n(c)} の直線。たてのずれを 1 辺にした正方形の面積は、左の点から ${areas.map(n).join('、')} で、和は ${n(all)}`}>
        {range(0, 8, 2).map((v) => <g key={v}><path d={`M${LEFT} ${Y(v)}H336`} stroke={C.line} /><Tx x={LEFT - 6} y={Y(v) + 4.5} s={v} at="end" size={12.5} c="soft" /></g>)}
        {[1, 2, 3].map((v) => <Tx key={v} x={X(v)} y={FLOOR + 15} s={v} size={12.5} c="soft" />)}
        <path d={`M${LEFT} 8V${FLOOR}H336`} fill="none" stroke={C.ink} stroke-width="1.5" />
        {DATA.map(([x, y], i) => {
          const side = r1(UNIT * Math.abs(y - f(x)));
          // 直線は右上がりなので、点が上なら左、下なら右に置くと、直線と重ならない
          const left = y > f(x) ? r1(X(x) - side) : X(x);
          const top = Math.min(Y(y), Y(f(x)));
          return side > 0 && (
            <g key={x}>
              <rect x={left} y={top} width={side} height={side} fill={C.red} fill-opacity=".25" stroke={C.red} stroke-width="1.8" />
              {side > 17 && <Tx x={r1(left + side / 2)} y={r1(top + side / 2 + 4.5)} s={n(areas[i])} size={side > 26 ? 13 : 11.5} bold />}
            </g>
          );
        })}
        <path d={`M${r1(X(start))} ${Y(f(start))}L${r1(X(end))} ${Y(f(end))}`} stroke={C.blue} stroke-width="2.6" />
        {DATA.map(([x, y]) => <circle key={x} cx={X(x)} cy={Y(y)} r="5" fill={C.ink} stroke={C.face} stroke-width="1.5" />)}
        {areas.map((v, i) => {
          const x = r1(next);
          next += v * LONG;
          return v > 0 && <rect key={i} x={x} y={BASE - 10} width={r1(Math.max(v * LONG - 1.5, 1))} height="20" fill={C.red} fill-opacity=".25" stroke={C.red} stroke-width="1.5" />;
        })}
        <Tx x={BAND - 8} y={BASE + 5} s={`面積の和 ${n(all)}`} at="end" size={14} bold />
      </Svg>
    );
  },
  say: ({ a, c }) => {
    const { areas, all } = at(a, c);
    const line = `$y = ${co(a)}x${term(tidy(c - 2 * a))}$ では、$${areas.map(n).join(' + ')} = ${n(all)}$ です。`;
    if (a === 2.5 && c === 4) return `${line}これが、いちばん小さい値です。直線は、平均の点 $(2, 4)$ を通っています。`;
    if (a === 1 && c === 3) return `${line}2 点をぴったり通っても、残りの 1 点で大きく外れます。`;
    return `${line}${c === 4 ? '高さは、このままがいちばんよい所です。傾きを変えると、もっと小さくなります。' : '高さを平均の 4 に近づけると、もっと小さくなります。'}`;
  },
});
