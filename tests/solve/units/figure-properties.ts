import type { Shown } from '../asked';
import { numbers, type Solve } from '../check';
import { must, pair } from './lib/m3c';

type P = [number, number];
const rad = (deg: number) => (deg * Math.PI) / 180;
const far = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** 角 PQR (Q が角の頂点) を度で */
const angle = (p: P, q: P, r: P) => {
  const d = Math.abs(Math.atan2(p[1] - q[1], p[0] - q[0]) - Math.atan2(r[1] - q[1], r[0] - q[0]));
  return (Math.min(d, 2 * Math.PI - d) * 180) / Math.PI;
};
const round = (v: number) => { if (Math.abs(v - Math.round(v)) > 1e-6) throw new Error(`きれいな数にならない: ${v}`); return Math.round(v); };
/** B を原点、C を (1, 0) に置き、両端の角から残りの点を出す */
const apex = (atB: number, atC: number): P => { const [b, c] = [Math.tan(rad(atB)), Math.tan(rad(atC))]; const x = c / (b + c); return [x, x * b]; };
const [B, C]: P[] = [[0, 0], [1, 0]];
/** 円の上で、いちばん下の点から左まわりに deg だけ進んだ点 */
const on = (deg: number): P => [Math.sin(rad(deg)), -Math.cos(rad(deg))];

/** 見取り図の線・点・字。1000 倍の紙に描くと、点から字へのずれ (十数) は 0.02 くらいになり、どの点の名前かが決まる */
const drawn = (fig: Shown) => {
  const big = 1000;
  const out = { lines: [] as P[][], dots: [] as P[], words: [] as { s: string; at: P }[] };
  const walk = (v: any): void => {
    if (Array.isArray(v)) { v.forEach(walk); return; }
    if (!v?.props) return;
    const { d, cx, cy, s, x, y, children } = v.props;
    const line = /^M([^ ,L]+),([^ ,L]+)L([^ ,L]+),([^ ,L]+)$/.exec(d ?? '')?.slice(1).map((n) => Number(n) / big);
    if (line) out.lines.push([[line[0], line[1]], [line[2], line[3]]]);
    if (cx !== undefined) out.dots.push([cx / big, cy / big]);
    if (s !== undefined) out.words.push({ s, at: [x / big, y / big] });
    walk(children);
  };
  const paper = { X: (v: number) => v * big, Y: (v: number) => v * big, k: big };
  walk(fig.items.map((item: ((g: object) => unknown) | false | undefined) => item && item(paper)));
  return out;
};
/** 見取り図で、x、y、z が 1 ふえると進む向き。x 軸は、手前 (左下) へ来る */
const WAYS: P[] = [[-0.5, -0.42], [1, 0], [0, 1]];
/** 座標が v の点をかく場所 */
const place = (v: number[]): P => [0, 1].map((i) => v.reduce((s, n, k) => s + n * WAYS[k][i], 0)) as P;
/** 図の頂点 P の座標。size は OA、OB、OC の長さ。文のとおりの直方体がかいてあるかを確かめてから、P の点と重なる頂点をさがす */
const corner = (fig: Shown, size: number[]) => {
  const { lines, dots, words } = drawn(fig);
  const same = (p: P, q: P) => far(p, q) < 1e-6;
  /** 点 r から、線 pq のいちばん近い所までの長さ */
  const gap = (r: P, [p, q]: P[]) => {
    const [u, w] = [[q[0] - p[0], q[1] - p[1]], [r[0] - p[0], r[1] - p[1]]];
    const t = Math.min(Math.max((u[0] * w[0] + u[1] * w[1]) / (u[0] ** 2 + u[1] ** 2), 0), 1);
    return far(r, [p[0] + t * u[0], p[1] + t * u[1]]);
  };
  const within = (r: P, l: P[]) => gap(r, l) < 1e-6;
  /** 字 s のそばにある、線の端か点 */
  const named = (s: string) => {
    const at = words.filter((w) => w.s === s);
    must(at.length === 1, `字 ${s} が ${at.length} つある`);
    const [hit, ...rest] = [...lines.flat(), ...dots].filter((p) => far(p, at[0].at) < 0.05);
    must(!!hit && rest.every((p) => same(p, hit)), `字 ${s} が、どの点の名前か決まらない`);
    return hit;
  };
  const O = named('O');
  must(same(O, place([0, 0, 0])), 'O が、原点の場所に無い');
  size.forEach((long, k) => {
    const [end, tip] = [named('ABC'[k]), named(`$${'xyz'[k]}$`)];
    must(same(end, place(size.map((_, j) => (j === k ? long : 0)))), `${'ABC'[k]} が、${'xyz'[k]} 軸の ${long} の所に無い`);
    must(lines.some((l) => same(l[0], O) && same(l[1], tip) && within(end, l)), `${'xyz'[k]} 軸が、O から ${'ABC'[k]} を通っていない`);
  });
  const tops = Array.from({ length: 8 }, (_, bits) => size.map((long, k) => (bits & (1 << k) ? long : 0)));
  // 辺は、座標が 1 つだけちがう頂点どうしを結ぶ
  const edges = tops.flatMap((v, i) => tops.slice(i + 1).filter((w) => w.filter((n, k) => n !== v[k]).length === 1).map((w) => [place(v), place(w)]));
  must(edges.length === 12 && lines.length === 12 && edges.every(([p, q]) => lines.some((l) => within(p, l) && within(q, l))), '直方体の 12 本の辺が、そろっていない');
  must(dots.length === 1 && same(named('P'), dots[0]), '点 P が 1 つに決まらない');
  const hits = tops.filter((v) => same(place(v), dots[0]));
  must(hits.length === 1, `P と重なる頂点が ${hits.length} つある`);
  // P を通らない線の、すぐそばに P があると、その線の上の点に見える (0.4 は、画面で 10 px くらい)
  must(lines.every((l) => within(dots[0], l) || gap(dots[0], l) > 0.4), `P が、P を通らない線に重なって見える: ${size}`);
  const names = [...'ABC'].filter((_, k) => hits[0][k] > 0);
  const said = `O を頂点とする直方体。A は x 軸、B は y 軸、C は z 軸の上の頂点。P は、${names.length === 3 ? '直方体' : `O、${names.join('、')} を含む面`}の中で、O と向かい合う頂点`;
  must(fig.label === said, `図と説明が合わない。説明: ${fig.label}、図: ${said}`);
  return hits[0];
};

export default [
  // 中線 2 本の交点を座標で出して、長さの割合を測る
  ({ ask, nums: [v] }) => {
    const [A, S, T]: P[] = [[1, 7], [-2, 0], [5, 1]];
    const [M, N]: P[] = [[(S[0] + T[0]) / 2, (S[1] + T[1]) / 2], [(A[0] + T[0]) / 2, (A[1] + T[1]) / 2]];
    // A + t(M − A) が、直線 SN の上に来る t
    const cross = (p: P, q: P) => p[0] * q[1] - p[1] * q[0];
    const [u, w]: P[] = [[M[0] - A[0], M[1] - A[1]], [N[0] - S[0], N[1] - S[1]]];
    const t = cross([S[0] - A[0], S[1] - A[1]], w) / cross(u, w);
    const part: Record<string, number> = { AM: 1, AG: t, GM: 1 - t };
    const [, given, want] = /(AM|AG|GM) = \d+ cm のとき、(AM|AG|GM) は/.exec(ask)!;
    return round((v / part[given]) * part[want]);
  },
  // 外心は 3 つの頂点から同じ距離。内心は角の二等分線の交点
  ({ ask, fig }) => {
    const given = numbers(fig.label);
    if (ask.includes('外心')) {
      // O から B と C までは同じ長さなので、OBC と OCB も同じ角。A は、大きい弧の側に取る
      const half = ask.includes('∠BOC') ? 90 - given[0] : given[0];
      const O = apex(half, half);
      const r = far(O, B);
      const A: P = [O[0], O[1] + r];
      if (ask.includes('∠BOC')) { if (Math.abs(angle(B, A, C) - given[0]) > 1e-6) throw new Error('角 A が合わない'); return round(angle(B, O, C)); }
      return round(angle(B, A, C));
    }
    if (ask.includes('∠BIC')) { const rest = 180 - given[0]; const I = apex(rest * 0.3, rest * 0.2); return round(angle(B, I, C)); } // B と C を 3 対 2 に分けても、答えは同じ
    const A = apex(given[0] * 2, given[1] * 2);
    return round(angle(B, A, C));
  },
  ({ ask, fig }) => {
    const [first, second] = numbers(fig.label);
    if (ask.startsWith('直線 AT')) {
      // 接点 A を円のいちばん下に置く。T は右、B は接線から測った角の所、C は直線 AB をはさんで T の反対側
      const [A, T] = [on(0), [1, -1] as P];
      const [Q, R] = [on(first * 2), on(360 - second * 2)];
      if (Math.abs(angle(Q, A, T) - first) > 1e-6 || Math.abs(angle(A, Q, R) - second) > 1e-6 || second * 2 + first * 2 >= 360) throw new Error('図にならない');
      return round(angle(Q, A, R));
    }
    // 角 A の内側の弧 BCD は 2A。残りの弧の半分が角 C
    const [Q, R, D] = [on(first * 0.9), on(0), on(-first * 1.1)];
    const A = on(180);
    if (Math.abs(angle(Q, A, D) - first) > 1e-6) throw new Error('角 A が合わない');
    if (ask.includes('∠BCE')) { const E: P = [2 * R[0] - D[0], 2 * R[1] - D[1]]; return round(angle(Q, R, E)); }
    return round(angle(Q, R, D));
  },
  // P を原点、A と B を x 軸の上に置いて円をかく。どんな高さの円でも、P からの (距離² − 半径²) は同じ
  ({ ask, fig }) => {
    const inside = ask.includes('弦');
    const [PA, PB, PC] = numbers((inside ? fig.label : ask).split(inside ? '図。' : '。')[1]);
    const [a, b] = inside ? [-PA, PB] : [PA, PB];
    const O: P = [(a + b) / 2, 2.5];
    const power = Math.abs(far(O, [0, 0]) ** 2 - far(O, [a, 0]) ** 2);
    if (ask.includes('PT')) return round(Math.sqrt(power));
    return round(inside ? power / PC : Math.abs(power / PC - PC));
  },
  // 1 枚ずつに分けると、頂点も辺も何回も数えたことになる。空間の座標の問いは、図の点の場所から読む
  ({ ask, raw, nums, fig }) => {
    if (fig.name === 'Geo') {
      const size = /^図の直方体で、O は原点です。\$OA = (\d+)\$, \$OB = (\d+)\$, \$OC = (\d+)\$ のとき、頂点 P の座標は？$/.exec(raw);
      if (size) return corner(fig, size.slice(1).map(Number));
      must(/^図の点 P の座標は \$\(\d+, \d+, \d+\)\$ です。\$xy\$ 平面について、P と対称な点の座標は？$/.test(raw), `読めない問い: ${raw}`);
      const [x, y, z] = pair(raw);
      must(corner(fig, [x, y, z]).join() === [x, y, z].join(), `図の P が、文の座標の所に無い: ${raw}`);
      return [x, y, -z]; // xy 平面 (z = 0) に垂直な向きの、反対側に同じだけはなれた点
    }
    const sides = { 正三角形: 3, 正方形: 4, 正五角形: 5 }[/正三角形|正方形|正五角形/.exec(ask)?.[0] ?? ''];
    if (sides) return ask.includes('頂点は何個') ? (nums[0] * sides) / nums[2] : (nums[0] * sides) / 2;
    const n = '三四五六七八'.indexOf(/([三四五六七八])角[錐柱]/.exec(ask)?.[1] ?? 'x') + 3;
    if (n < 3) return nums[0] + nums[1] - 2; // オイラーの多面体定理
    const [points, faces, edges] = ask.includes('錐') ? [n + 1, n + 1, 2 * n] : [2 * n, n + 2, 3 * n];
    if (points !== nums[0] || faces !== nums[1]) throw new Error(`頂点か面の数がちがう: ${ask}`);
    return edges;
  },
] satisfies Solve[];
