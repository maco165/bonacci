import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

const [LEFT, WIDE, TOP, TALL, BAND] = [10, 320, 46, 104, 178];
/** 袋 A は赤 3 個と白 1 個、袋 B は赤 1 個と白 3 個。k 回続けて同じ色が出たあとの、袋 A の確率 (%) */
const after = (p: number, k: number, white: number) => {
  const [a, b] = white ? [1 / 4, 3 / 4] : [3 / 4, 1 / 4];
  const [ha, hb] = [a ** k, b ** k];
  return { ha, hb, post: (100 * p * ha) / (p * ha + (100 - p) * hb) };
};
const show = (v: number) => `${Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v < 0.1 || v > 99.9 ? v.toFixed(2) : v.toFixed(1)}%`;

export default play({
  sliders: [{ key: 'p', name: 'はじめの、袋 A の確率', min: 0, max: 100, step: 10, start: 50, unit: '%' }, { key: 'k', name: '続けて出た回数', min: 0, max: 5, start: 1, unit: '回' }],
  switches: [{ key: 'white', name: '出た玉', opts: ['赤', '白'] }],
  draw: ({ p, k, white }) => {
    const { ha, hb, post } = after(p, k, white);
    const color = white ? '白' : '赤';
    const [cut, mid] = [(WIDE * p) / 100, (WIDE * post) / 100];
    const parts = [{ name: 'A', x: LEFT, w: cut, h: ha, now: mid, at: LEFT, v: post, c: C.blue }, { name: 'B', x: LEFT + cut, w: WIDE - cut, h: hb, now: WIDE - mid, at: LEFT + mid, v: 100 - post, c: C.gold }];
    return (
      <Svg h={206} label={`横の幅が、はじめの確率で、袋 A が ${p}%、袋 B が ${100 - p}%。${k ? `塗った高さが、${color}が ${k} 回続けて出る確率` : 'まだ玉を出していないので、全部を塗ってある'}。塗った所だけを幅いっぱいに広げた帯では、袋 A が ${show(post)}`}>
        <rect x={LEFT} y={5} width="12" height="12" rx="2" fill={C.blue} /><Tx x={LEFT + 17} y={16} s="袋 A (赤 3、白 1)" at="start" size={12.5} />
        <rect x={LEFT + 164} y={5} width="12" height="12" rx="2" fill={C.gold} /><Tx x={LEFT + 181} y={16} s="袋 B (赤 1、白 3)" at="start" size={12.5} />
        <Tx x={LEFT} y={38} s={k ? `塗った所が、${color} ${k} 回の出る確率` : 'まだ出していないので、全部を塗ってあります'} at="start" size={12.5} c="soft" />
        {parts.map((s) => s.w > 0 && (
          <g key={s.name}>
            {/* うすくて見えない高さは、線 1 本分にする */}
            <rect x={r1(s.x)} y={r1(TOP + TALL - Math.max(TALL * s.h, 2))} width={r1(s.w)} height={r1(Math.max(TALL * s.h, 2))} fill={s.c} />
            <rect x={r1(s.x)} y={TOP} width={r1(s.w)} height={TALL} fill="none" stroke={C.ink} stroke-width="1.5" />
          </g>
        ))}
        <Tx x={LEFT} y={BAND - 7} s="塗った所だけを、100% に広げる" at="start" size={12.5} c="soft" />
        {parts.map((s) => s.now > 0 && (
          <g key={s.name}>
            <rect x={r1(s.at)} y={BAND} width={r1(s.now)} height="24" fill={s.c} />
            {s.now > 66 && <Tx x={r1(s.at + s.now / 2)} y={BAND + 17} s={`${s.name} ${show(s.v)}`} size={14} c="on" bold />}
          </g>
        ))}
      </Svg>
    );
  },
  say: ({ p, k, white }) => {
    const { post } = after(p, k, white);
    if (p === 0) return 'はじめの確率が 0% だと、何が何回出ても 0% のままです。0 に何を掛けても 0 だからです。';
    if (p === 100) return 'はじめから 100% と決めると、何が何回出ても 100% のままです。';
    if (k === 0) return `まだ玉を出していません。袋 A の確率は、はじめの ${p}% のままです。`;
    const each = white ? '${1|3}$ 倍' : '3 倍';
    return `${white ? '白' : '赤'}が ${k === 1 ? '1 回' : `${k} 回続けて`}出ると、袋 A の確率は ${p}% から ${show(post)} に変わります。A と B の比は、1 回ごとに ${each}です。`;
  },
});
