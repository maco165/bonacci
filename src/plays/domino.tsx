import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

const [ALL, CUT, FLOOR, TALL, THICK, STEP, GAP] = [10, 5, 92, 64, 8, 27, 60];
/** いちばん新しく倒れたものから数えて、何枚前かで決まる傾き */
const LEAN = [17, 42, 57, 66, 71, 73];
/** how: 0 は 2 つともそろう、1 は最初を倒さない、2 は途中にすき間がある */
const down = (t: number, how: number) => (how === 1 ? 0 : Math.min(t, how ? CUT : ALL));

export default play({
  sliders: [{ key: 't', name: '時間', min: 0, max: ALL, start: 4 }],
  switches: [{ key: 'how', name: '並べ方', opts: ['2 つともそろう', '最初を倒さない', '途中が切れる'] }],
  draw: ({ t, how }) => {
    const n = down(t, how);
    const end = n === (how ? CUT : ALL); // 倒れる列の終わりまで進んだか
    const x = (i: number) => 12 + STEP * (i - 1) + (how === 2 && i > CUT ? GAP : 0);
    return (
      <Svg h={124} label={`10 枚のドミノ。${n > 1 ? `1 枚目から ${n} 枚目までが倒れている` : n ? '1 枚目だけが倒れている' : '1 枚も倒れていない'}${how === 2 ? '。5 枚目と 6 枚目のあいだに、広いすき間がある' : ''}`}>
        <path d={`M2 ${FLOOR}H338`} stroke={C.ink} stroke-width="1.500" />
        {range(1, ALL).map((i) => {
          const lean = i > n ? 0 : end ? (i === n ? 90 : LEAN[5]) : LEAN[Math.min(n - i, 5)];
          return (
            <g key={i}>
              <rect x={x(i)} y={FLOOR - TALL} width={THICK} height={TALL} rx="1.500" fill={i > n ? C.blue : C.red} transform={`rotate(${lean} ${x(i) + THICK} ${FLOOR})`} />
              <Tx x={x(i) + THICK / 2} y={FLOOR + 20} s={i} size={13} />
            </g>
          );
        })}
      </Svg>
    );
  },
  say: ({ t, how }) =>
    how === 1 ? '1 枚倒れれば次も倒れるように並んでいます。それでも、最初の 1 枚を倒さなければ、何も始まりません。'
    : t === 0 ? 'まだ 1 枚も倒れていません。つまみを右へ動かすと、最初の 1 枚が倒れます。'
    : how === 2 ? (t < CUT ? `${t} 枚目まで倒れました。この先に、広いすき間があります。` : '5 枚目は倒れても、6 枚目に届きません。1 か所でも切れると、その先は倒れません。')
    : t < ALL ? `${t} 枚目まで倒れました。1 枚倒れると、必ず次の 1 枚が倒れます。` : '最初の 1 枚が倒れ、どの 1 枚も次を倒したので、**全部**が倒れました。',
});
