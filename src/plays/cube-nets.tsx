import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { C, r1, Svg, Tx } from '../lib/svg';

/** 立方体を切り開いた図、11 種類。左上が [0, 0]。6 番までは横に 4 つ、10 番までは横に 3 つ並ぶ */
export const NETS: P2[][] = [
  ...[[0, 0], [0, 1], [0, 2], [0, 3], [1, 1], [1, 2]].map(([up, down]): P2[] => [[0, 1], [1, 1], [2, 1], [3, 1], [up, 0], [down, 2]]),
  ...[1, 2, 3].map((down): P2[] => [[1, 1], [2, 1], [3, 1], [0, 0], [1, 0], [down, 2]]),
  [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
  [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]],
];
const kind = (no: number) => (no <= 6 ? '横に 4 つ並ぶ形' : no <= 10 ? '横に 3 つ並ぶ形' : '2 つずつ、階段のように並ぶ形');

type V = [number, number, number];
/** a の p 倍と、b の q 倍を足す */
const mix = (a: V, p: number, b: V, q: number): V => [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
/** 正方形 1 枚。o が左上のかど、r が右、d が下、n が手前の向き */
type Face = { o: V; r: V; d: V; n: V };
/** どの折り目も turn だけ起こした、6 枚の場所 */
const fold = (net: P2[], turn: number) => {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const has = new Set(net.map(String));
  const out = new Map<string, Face>([[String(net[1]), { o: [0, 0, 0], r: [1, 0, 0], d: [0, 1, 0], n: [0, 0, 1] }]]);
  const todo = [net[1]];
  while (todo.length) {
    const [x, y] = todo.pop()!;
    const { o, r, d, n } = out.get(String([x, y]))!;
    const left: Face = { o, r: mix(r, c, n, -s), d, n: mix(n, c, r, s) };
    const above: Face = { o, r, d: mix(d, c, n, -s), n: mix(n, c, d, s) };
    const next: [P2, Face][] = [
      [[x + 1, y], { o: mix(o, 1, r, 1), r: mix(r, c, n, s), d, n: mix(n, c, r, -s) }],
      [[x, y + 1], { o: mix(o, 1, d, 1), r, d: mix(d, c, n, s), n: mix(n, c, d, -s) }],
      [[x - 1, y], { ...left, o: mix(o, 1, left.r, -1) }],
      [[x, y - 1], { ...above, o: mix(o, 1, above.d, -1) }],
    ];
    for (const [q, face] of next) if (has.has(String(q)) && !out.has(String(q))) { out.set(String(q), face); todo.push(q); }
  }
  return net.map((p) => out.get(String(p))!);
};
/** 組み立てたときに向かい合う 2 枚を、同じ番号 (0〜2) にする */
const pairs = (net: P2[]) => fold(net, Math.PI / 2).map(({ n }) => n.findIndex((v) => Math.abs(v) > 0.5));
const LOOKS = [{ c: 'blue', name: 'ア' }, { c: 'green', name: 'イ' }, { c: 'gold', name: 'ウ' }] as const;

export default play({
  sliders: [{ key: 'no', name: '図の番号', min: 1, max: 11, start: 1, unit: '番' }, { key: 'up', name: '折り具合', min: 0, max: 10, start: 4, fmt: (v) => (v ? (v === 10 ? '箱の形' : `${v}`) : '開いた形') }],
  draw: ({ no, up }) => {
    const net = NETS[no - 1];
    const t = up / 10;
    // 開いているときは真上から、折るほど、ななめ前から見る
    const [yaw, tilt, size] = [0.5 * t, 1.050 * t, 54 + 36 * t];
    const [cy, sy, ct, st] = [Math.cos(yaw), Math.sin(yaw), Math.cos(tilt), Math.sin(tilt)];
    const look = ([x, y, z]: V): V => { const deep = x * sy + y * cy; return [(x * cy - y * sy) * size, (deep * ct - z * st) * size, deep * st + z * ct]; };
    const color = pairs(net);
    const faces = fold(net, t * (Math.PI / 2)).map(({ o, r, d }, i) => {
      const pts = [o, mix(o, 1, r, 1), mix(mix(o, 1, r, 1), 1, d, 1), mix(o, 1, d, 1)].map(look);
      return { pts, i, near: pts.reduce((sum, p) => sum + p[2], 0) };
    });
    const all = faces.flatMap((f) => f.pts);
    const mid = (k: 0 | 1) => (Math.min(...all.map((p) => p[k])) + Math.max(...all.map((p) => p[k]))) / 2;
    const [dx, dy] = [170 - mid(0), 102 - mid(1)];
    const hidden = (k: number) => up === 10 && k < 3;
    return (
      <Svg h={204} label={`${no} 番の図。6 枚の正方形が、${kind(no)}につながっている。${up ? (up === 10 ? '折って、箱の形になった' : '途中まで折った') : '開いた形'}`}>
        {/* 遠い面から順に描く。箱になったら、向こう側の 3 枚は点線にして、字も小さくする */}
        {faces.sort((a, b) => a.near - b.near).map(({ pts, i }, k) => <path key={i} d={`M${pts.map((p) => `${r1(p[0] + dx)} ${r1(p[1] + dy)}`).join('L')}z`} fill={C[LOOKS[color[i]].c]} fill-opacity=".45" stroke={C.ink} stroke-width={hidden(k) ? 1 : 1.800} stroke-dasharray={hidden(k) ? '3 4' : undefined} stroke-linejoin="round" />)}
        {faces.map(({ pts, i }, k) => <Tx key={i} x={r1((pts[0][0] + pts[2][0]) / 2 + dx)} y={r1((pts[0][1] + pts[2][1]) / 2 + dy + 6)} s={LOOKS[color[i]].name} size={hidden(k) ? 12 : 18} bold halo={!hidden(k)} />)}
      </Svg>
    );
  },
  say: ({ no, up }) => {
    if (!up) return `${no} 番は、${kind(no)}です。同じ字の 2 枚が、組み立てると向かい合います。`;
    if (up < 10) return `${no} 番を折っている所です。同じ字の 2 枚が、だんだん向かい合っていきます。`;
    return `${no} 番が、すき間も重なりもなく、箱の形になりました。同じ字の 2 枚が、向かい合っています。`;
  },
});
