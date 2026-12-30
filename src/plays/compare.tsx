import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

const U = 20; // 長さ 1 の幅
const DOOR = 8;
// 棚とドアの、左の端
const [SHELF_X, DOOR_X] = [16, 116];

export default play({
  sliders: [
    { key: 't', name: 'テープを運ぶ', min: 0, max: 10, start: 10, fmt: () => '' },
    { key: 'a', name: '棚の幅', min: 5, max: 10, start: 6, fmt: () => '' },
  ],
  draw: ({ t, a }) => {
    const [x, y] = [r1(SHELF_X + ((DOOR_X - SHELF_X) * t) / 10), r1(54 + (74 * t) / 10)];
    return (
      <Svg h={196} label={`左上に棚、右下にドア。どちらも動かせない。棚の幅を写した赤いテープが、${t === 0 ? '棚のすぐ下にある' : t === 10 ? `ドアの左の端にそろえて置いてある。テープは、ドア${a === DOOR ? 'と同じ長さ' : a > DOOR ? 'より長い' : 'より短い'}` : '棚からドアへ運ばれている'}`}>
        <rect x={SHELF_X} y="8" width={a * U} height="38" rx="3" fill={C.blue} fill-opacity=".2" stroke={C.blue} stroke-width="2.200" />
        <Tx x={SHELF_X + (a * U) / 2} y={32} s="棚" size={15} bold />
        <rect x={DOOR_X} y="152" width={DOOR * U} height="38" rx="3" fill={C.green} fill-opacity=".2" stroke={C.green} stroke-width="2.200" />
        <Tx x={DOOR_X + (DOOR * U) / 2} y={176} s="ドア" size={15} bold />
        {t === 10 && <path d={`M${DOOR_X} 120V192`} stroke={C.ink} stroke-width="1.500" stroke-dasharray="4 4" />}
        <rect x={x} y={y} width={a * U} height="16" fill={C.red} />
      </Svg>
    );
  },
  say: ({ t, a }) => {
    if (t === 0) return '棚の幅を、テープに写しました。テープと棚は、同じ長さです。';
    if (t < 10) return '棚もドアも動かせませんが、テープなら運べます。どこへ運んでも、テープの長さは変わりません。';
    return `テープの左の端を、ドアにそろえました。${a === DOOR ? 'ぴったりなので、棚とドアは **同じ長さ** です。' : a < DOOR ? 'テープが足りないので、**ドアのほうが長い** と分かります。' : 'テープが余るので、**棚のほうが長い** と分かります。'}`;
  },
});
