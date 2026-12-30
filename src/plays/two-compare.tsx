import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** 伸びた長さは、いつも同じ */
const MORE = 60;
/** 1 cm の幅と、テープの左の端 */
const [K, X] = [2.1, 80];

/** もとの長さと、伸びたあとの長さ。倍で見るときは、もとの長さで区切る */
function Rubber({ from, times }: { from: number; times: boolean }) {
  const to = from + MORE;
  const box = (x: number, y: number, w: number, c: string) => <rect x={r1(X + x * K)} y={y} width={r1(w * K)} height={34} fill={c} fill-opacity=".25" stroke={c} stroke-width="1.5" />;
  return (
    <Svg h={176} label={`${from} cm のゴムひもが、${to} cm に伸びた図。${times ? `もとの長さで区切ると、${to / from} 個分` : `増えたのは ${MORE} cm`}`}>
      <Tx x={4} y={32} s="もと" at="start" bold />
      {box(0, 10, from, C.red)}
      <Tx x={X + (from * K) / 2} y={62} s={`${from} cm`} />
      <Tx x={4} y={118} s="伸びたあと" at="start" bold />
      {times ? range(0, Math.ceil(to / from) - 1).map((i) => {
        const wide = Math.min(from, to - from * i);
        return <g key={i}>{box(from * i, 96, wide, i ? C.blue : C.red)}{wide === from && <Tx x={r1(X + (from * i + wide / 2) * K)} y={118} s={i + 1} bold />}</g>;
      }) : (
        <>
          {box(0, 96, from, C.red)}{box(from, 96, MORE, C.blue)}
          <Tx x={r1(X + (from + MORE / 2) * K)} y={118} s={`${MORE} cm 増えた`} bold />
        </>
      )}
      <Tx x={X + (to * K) / 2} y={148} s={`${to} cm`} />
      <Tx x={X + (to * K) / 2} y={168} s={times ? `もとの ${to / from} 倍` : `差は ${MORE} cm`} c="blue" bold />
    </Svg>
  );
}

export default play({
  switches: [{ key: 'times', name: '比べ方', opts: ['差で見る', '倍で見る'], start: 1 }],
  sliders: [{ key: 'from', name: 'もとの長さ', min: 10, max: 60, step: 10, start: 20, unit: 'cm' }],
  draw: ({ from, times }) => <Rubber from={from} times={times === 1} />,
  say: ({ from, times }) => {
    const to = from + MORE;
    return times
      ? `もとの ${from} cm を 1 と見ると、$${to} ÷ ${from} = ${to / from}$ なので ${to / from} 倍です。差は同じ ${MORE} cm でも、もとが長いほど、倍は小さくなります。`
      : `$${to} − ${from} = ${MORE}$ なので、差は ${MORE} cm です。もとの長さを変えても、差は ${MORE} cm のままです。`;
  },
});
