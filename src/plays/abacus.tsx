import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

const [BEAM, GAP] = [82, 15]; // はりの高さ、玉の間隔

/** 1 けた。five 個の五玉と one 個の一玉のうち、up と down をはりに寄せる */
function Rod({ x, five, one, up, down }: { x: number; five: number; one: number; up: number; down: number }) {
  const bead = (y: number, on: boolean) => <path key={y} d={`M${x - 17} ${y}l9-7h16l9 7l-9 7h-16z`} fill={on ? C.red : C.bone} stroke={C.ink} stroke-width="1.200" />;
  return (
    <>
      <path d={`M${x} 28V192`} stroke={C.soft} stroke-width="2" />
      {range(0, five - 1).map((i) => bead(i < up ? BEAM - 11 - i * GAP : 36 + (five - 1 - i) * GAP, i < up))}
      {range(0, one - 1).map((i) => bead(i < down ? BEAM + 11 + i * GAP : 184 - (one - 1 - i) * GAP, i < down))}
    </>
  );
}

/** 同じ数を、昔の形 (五玉 2・一玉 5) といまの形 (五玉 1・一玉 4) で並べる */
function Two({ n }: { n: number }) {
  const [ten, one] = [Math.floor(n / 10), n % 10];
  const old = Math.min(2, Math.floor(n / 5)); // 昔の形は、15 まで 1 けたに入る
  return (
    <Svg h={216} label={`${n} を表すそろばんが 2 つ。昔の形は、一の位だけに五玉 ${old} 個と一玉 ${n - old * 5} 個。いまの形は、十の位に一玉 ${ten} 個、一の位に五玉 ${one >= 5 ? 1 : 0} 個と一玉 ${one % 5} 個`}>
      {[88, 252].map((cx, k) => (
        <g key={k}>
          <Tx x={cx} y={16} s={k ? 'いまの形' : '昔の形'} size={14} bold />
          <rect x={cx - 50} y="26" width="100" height="168" fill="none" stroke={C.soft} stroke-width="3.500" />
          {k ? <Rod x={cx - 23} five={1} one={4} up={0} down={ten} /> : <Rod x={cx - 23} five={2} one={5} up={0} down={0} />}
          {k ? <Rod x={cx + 23} five={1} one={4} up={one >= 5 ? 1 : 0} down={one % 5} /> : <Rod x={cx + 23} five={2} one={5} up={old} down={n - old * 5} />}
          <path d={`M${cx - 50} ${BEAM}h100`} stroke={C.soft} stroke-width="6" />
          <Tx x={cx - 23} y={211} s="十の位" size={12} />
          <Tx x={cx + 23} y={211} s="一の位" size={12} />
        </g>
      ))}
    </Svg>
  );
}

export default play({
  sliders: [{ key: 'n', name: '表す数', min: 0, max: 15, start: 7 }],
  draw: ({ n }) => <Two n={n} />,
  say: ({ n }) => {
    if (!n) return '**0** は、玉を 1 つもはりに寄せない形で表します。';
    if (n < 10) return n < 5 ? `**${n}** は、どちらの形でも、一玉 ${n} つです。` : `**${n}** は、どちらの形でも、五玉 1 つ${n > 5 ? `と一玉 ${n - 5} つ` : ''}です。`;
    return `**${n}** は、いまの形だと十の位へ上がるので、五玉は 1 つで足ります。昔の形は、15 まで一の位だけに入ります。`;
  },
});
