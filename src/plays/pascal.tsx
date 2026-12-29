import { play } from '../lib/play';
import { C, range, Svg } from '../lib/svg';

const [SLOT, FOOT, LINE] = [66, 176, 21];
const choose = (m: number, k: number): number => (k === 0 ? 1 : (choose(m, k - 1) * (m - k + 1)) / k);
/** n 個のかっこから a か b を選ぶ、全部の選び方 */
const ways = (n: number): string[] => (n ? ways(n - 1).flatMap((w) => [`${w}a`, `${w}b`]) : ['']);
const count = (w: string) => [...w].filter((c) => c === 'b').length;
/** 係数を付けた項。3a^2b など */
const name = (n: number, k: number) => {
  const up = (s: string, v: number) => (v === 0 ? '' : v === 1 ? s : `${s}^${v}`);
  return `${choose(n, k) === 1 ? '' : choose(n, k)}${up('a', n - k)}${up('b', k)}`;
};
/** 斜体の字。添え字つきの項も、ここで描く */
const Term = ({ x, y, s }: { x: number; y: number; s: string }) => {
  const parts = [...s.matchAll(/(\d+)?([ab])(?:\^(\d))?/g)];
  return (
    <text class="tx mt" x={x} y={y} text-anchor="middle" font-size="17" fill={C.ink}>
      {parts.flatMap(([, k, letter, up], i) => [k && <tspan key={`k${i}`}>{k}</tspan>, <tspan key={i} class="mi">{letter}</tspan>, up && <><tspan key={`u${i}`} dy="-6" font-size="11">{up}</tspan><tspan dy="6" font-size="11">{'\u200a'}</tspan></>])}
    </text>
  );
};

export default play({
  sliders: [{ key: 'n', name: 'かっこの数', min: 1, max: 4, start: 3, unit: '個' }],
  draw: ({ n }) => {
    const left = 170 - (SLOT * (n + 1)) / 2;
    return (
      <Svg h={222} label={`${n} 個のかっこから a か b を 1 つずつ選ぶ選び方を、b の個数で分けた図。b が 0 個から ${n} 個まで順に、${range(0, n).map((k) => `${choose(n, k)} 通り`).join('、')}`}>
        <text class="tx mt" x="170" y="22" text-anchor="middle" font-size="17" fill={C.ink}>
          {range(1, n).map((i) => <tspan key={i}>(<tspan class="mi">a</tspan> + <tspan class="mi">b</tspan>)</tspan>)}
        </text>
        {range(0, n).map((k) => {
          const x = left + SLOT * (k + 0.5);
          return (
            <g key={k}>
              {ways(n).filter((w) => count(w) === k).map((w, i) => (
                <g key={w}>
                  <rect x={x - 29} y={FOOT - LINE * (i + 1) + 1} width="58" height={LINE - 3} rx="3" fill={C.blue} fill-opacity="0.12" />
                  <text class="tx mt" x={x} y={FOOT - LINE * i - 6} text-anchor="middle" font-size="16" letter-spacing="2">
                    {[...w].map((c, j) => <tspan key={j} class="mi" fill={c === 'b' ? C.red : C.ink} font-weight={c === 'b' ? 900 : undefined}>{c}</tspan>)}
                  </text>
                </g>
              ))}
              <path d={`M${x - 30} ${FOOT + 3}h60`} stroke={C.ink} stroke-width="1.500" />
              <Term x={x} y={FOOT + 27} s={name(n, k)} />
            </g>
          );
        })}
      </Svg>
    );
  },
  say: ({ n }) => `選び方は、全部で ${2 ** n} 通りです。$b$ の個数で分けると ${range(0, n).map((k) => choose(n, k)).join(', ')} 通りで、これがそのまま係数になります。`,
});
