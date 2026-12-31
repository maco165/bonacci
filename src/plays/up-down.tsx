import { play } from '../lib/play';
import { C, num, r1, Svg, tidy, Tx } from '../lib/svg';

const [FLOOR, WIDE] = [178, 42];
const XS = [26, 140, 254];
const Y = (v: number) => r1(FLOOR - v * 0.75);
/** 100 から始めて、p% ずつ上下したときの額。down が 1 なら、先に下がる */
const path = (p: number, down: number) => {
  const mid = down ? 100 - p : 100 + p;
  return [100, mid, tidy(mid * (1 + ((down ? 1 : -1) * p) / 100))];
};

/** 前の額 from から、額 to になった棒。増えた分は緑、減った分は赤い点線の枠 */
const Step = ({ x, from, to }: { x: number; from: number; to: number }) => {
  const [low, high, up] = [Math.min(from, to), Math.max(from, to), to > from];
  const c = up ? 'green' : 'red';
  const long = r1(Y(low) - Y(high));
  const tip = (up ? 1 : -1) * Math.min(6, long / 2);
  return (
    <>
      <path d={`M${x - 72} ${Y(from)}H${x}`} stroke={C.soft} stroke-dasharray="4 4" />
      <rect x={x} y={Y(low)} width={WIDE} height={r1(FLOOR - Y(low))} fill={C.blue} />
      <rect x={x + 0.8} y={Y(high)} width={WIDE - 1.6} height={long} fill={C[c]} fill-opacity={up ? 0.85 : 0.15} stroke={C[c]} stroke-width="1.6" stroke-dasharray={up ? undefined : '4 3'} />
      <path d={`M${x - 10} ${Y(from)}V${Y(to)}m-4 ${tip}l4 ${-tip}l4 ${tip}`} fill="none" stroke={C[c]} stroke-width="2" />
      {/* 矢印が短いときは、線に重ならないように、字を上に出す */}
      <Tx x={x - 18} y={long < 30 ? Y(high) - 8 : r1((Y(low) + Y(high)) / 2 + 5)} s={`${up ? '+' : '−'}${num(high - low)}`} at="end" size={16} c={c} bold halo />
    </>
  );
};

export default play({
  sliders: [{ key: 'p', name: '上がる率と、下がる率', min: 10, max: 90, step: 10, start: 50, unit: '%' }],
  switches: [{ key: 'down', name: '順番', opts: ['上がって、下がる', '下がって、上がる'] }],
  draw: ({ p, down }) => {
    const vs = path(p, down);
    const names = ['始め', ...(down ? ['下がったあと', '上がったあと'] : ['上がったあと', '下がったあと'])];
    return (
      <Svg h={222} label={`棒が 3 本。始めは 100、${p}% ${down ? '下がって' : '上がって'} ${vs[1]}、そのあと ${p}% ${down ? '上がって' : '下がって'} ${num(vs[2])}。1 回目に動いたのは ${p}、2 回目に動いたのは ${num(Math.abs(vs[2] - vs[1]))} で、始めより ${num(100 - vs[2])} 少ない`}>
        <rect x={XS[0]} y={Y(100)} width={WIDE} height={r1(FLOOR - Y(100))} fill={C.blue} />
        <Step x={XS[1]} from={vs[0]} to={vs[1]} />
        <Step x={XS[2]} from={vs[1]} to={vs[2]} />
        <path d={`M${XS[2]} ${Y(100)}H299`} stroke={C.ink} stroke-dasharray="2 3" />
        <path d={`M302 ${Y(100)}V${Y(vs[2])}m-3 0h6M299 ${Y(100)}h6`} stroke={C.ink} stroke-width="1.5" fill="none" />
        {/* 差が小さくて印がつぶれるときは、字の − とくっつかないように、上に出す */}
        <Tx x={100 - vs[2] < 5 ? 298 : 308} y={100 - vs[2] < 5 ? Y(100) - 8 : r1((Y(100) + Y(vs[2])) / 2 + 5)} s={`−${num(100 - vs[2])}`} at="start" size={14} bold halo />
        <path d={`M14 ${FLOOR}H326`} stroke={C.ink} stroke-width="1.5" />
        {names.map((s, i) => <g key={s}><Tx x={XS[i] + WIDE / 2} y={FLOOR + 18} s={s} size={13} /><Tx x={XS[i] + WIDE / 2} y={FLOOR + 38} s={num(vs[i])} size={17} bold /></g>)}
      </Svg>
    );
  },
  say: ({ p, down }) => {
    const [, mid, end] = path(p, down);
    const move = num(Math.abs(end - mid));
    return down
      ? `100 の ${p}% は ${p}、${mid} の ${p}% は ${move} です。上がる額が、下がった額より小さいので、100 が **${num(end)}** になります。`
      : `100 の ${p}% は ${p}、${mid} の ${p}% は ${move} です。下がる額が、上がった額より大きいので、100 が **${num(end)}** になります。`;
  },
});
