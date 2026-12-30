import { n } from '../lib/drill';
import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

/** 1000 人を、たて 20 人ずつの列に並べる。1 人が 1 マス */
const [TALL, SIZE, LEFT, TOP] = [20, 6.4, 10, 46];
/** from 番目から to 番目の手前までのマス。列ごとに、切れ切れの線を 1 本引く */
const cells = (from: number, to: number) => {
  const cols = range(Math.floor(from / TALL), Math.ceil(to / TALL) - 1);
  return cols.map((c) => {
    const [a, b] = [Math.max(from - c * TALL, 0), Math.min(to - c * TALL, TALL)];
    return `M${n(+(LEFT + c * SIZE + 2.7).toFixed(1))} ${+(TOP + a * SIZE).toFixed(1)}V${+(TOP + b * SIZE - 1).toFixed(1)}`;
  }).join('');
};

/** 病気の人の 90% と、病気でない人の 10% が陽性になる検査 */
export default play({
  sliders: [{ key: 's', name: '1000 人のうち、病気の人', min: 10, max: 500, step: 10, start: 10, unit: '人' }],
  draw: ({ s }) => {
    const [sick, fine] = [s * 0.9, (1000 - s) * 0.1];
    const parts = [
      { from: 0, to: sick, c: C.red, name: '病気で、陽性' }, { from: sick, to: s, c: C.purple, name: '病気で、陰性' },
      { from: s, to: s + fine, c: C.gold, name: '病気でない、陽性' }, { from: s + fine, to: 1000, c: C.line, name: '病気でない、陰性' },
    ];
    const cut = +((320 * sick) / (sick + fine)).toFixed(1);
    return (
      <Svg h={230} label={`1000 人のうち病気の人が ${s} 人の図。${parts.map((p) => `${p.name}が ${p.to - p.from} 人`).join('、')}。陽性の ${sick + fine} 人だけを並べた帯では、病気の人は ${sick} 人`}>
        {parts.map((p, i) => {
          const [x, y] = [i < 2 ? 10 : 166, i % 2 ? 36 : 16];
          return (
            <g key={p.name}>
              <rect x={x} y={y - 10} width="11" height="11" rx="2" fill={p.c} />
              <Tx x={x + 16} y={y} s={`${p.name} ${p.to - p.from} 人`} at="start" size={13} />
              <path d={cells(p.from, p.to)} fill="none" stroke={p.c} stroke-width="5.4" stroke-dasharray="5.4 1" />
            </g>
          );
        })}
        <Tx x={10} y={196} s={`陽性の ${sick + fine} 人だけを見る`} at="start" size={13} bold />
        <rect x="10" y="203" width={cut} height="22" fill={C.red} /><rect x={10 + cut} y="203" width={320 - cut} height="22" fill={C.gold} />
        {cut > 60 && <Tx x={10 + cut / 2} y={219} s="病気" size={13} c="on" bold />}
        {cut < 230 && <Tx x={(330 + 10 + cut) / 2} y={219} s="病気でない" size={13} c="on" bold />}
      </Svg>
    );
  },
  say: ({ s }) => {
    const [sick, fine] = [s * 0.9, (1000 - s) * 0.1];
    const p = (100 * sick) / (sick + fine);
    return `陽性は $${sick} + ${fine} = ${sick + fine}$ 人です。そのうち本当に病気なのは ${sick} 人で、**${Number.isInteger(p) ? '' : '約 '}${Math.round(p)}%** です。`;
  },
});
