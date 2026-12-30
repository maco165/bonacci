import { fr } from '../lib/math';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const [LEFT, WIDE] = [46, 280];

/** 分ける数。「つ」で数えるのは 9 までなので、10 からは数だけを書く */
const into = (n: number) => (n < 10 ? `${n} つに` : `${n} に`);

/** 同じ長さの棒を 1 本のまま、2 つ、n つに分けて並べる。色の付いた所が 1 つ分 */
function Bars({ n }: { n: number }) {
  return (
    <Svg h={166} label={`同じ長さの棒が 3 本。上から、分けない 1、2 つに等しく分けた 1 つ分、${into(n)}等しく分けた 1 つ分に色が付いている`}>
      {[1, 2, n].map((b, i) => (
        <g key={i}>
          <Tx x={LEFT - 10} y={33 + i * 54} s={b === 1 ? 1 : `$${fr(1, b)}$`} at="end" size={16} />
          {range(0, b - 1).map((k) => <rect key={k} x={r1(LEFT + (WIDE * k) / b)} y={10 + i * 54} width={r1(WIDE / b)} height="36" fill={k ? 'none' : i === 2 ? C.red : C.blue} fill-opacity=".45" stroke={C.ink} stroke-width="1.300" />)}
        </g>
      ))}
      <path d={`M${r1(LEFT + WIDE / 2)} 10V154`} stroke={C.blue} stroke-width="1.500" stroke-dasharray="4 4" />
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'n', name: '分ける数', min: 2, max: 12, start: 3 }],
  draw: ({ n }) => <Bars n={n} />,
  say: ({ n }) => (n === 2 ? `どちらも 2 つに等しく分けた 1 つ分なので、同じ $${fr(1, 2)}$ です。` : `1 を ${into(n)}等しく分けた 1 つ分が、$${fr(1, n)}$ です。${into(n)}分けるほうが、2 つに分けるより 1 つ分は小さくなります。`),
});
