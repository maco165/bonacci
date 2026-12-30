import { numbers, type Solve } from '../check';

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
  // 1 枚ずつに分けると、頂点も辺も何回も数えたことになる
  ({ ask, nums }) => {
    const sides = { 正三角形: 3, 正方形: 4, 正五角形: 5 }[/正三角形|正方形|正五角形/.exec(ask)?.[0] ?? ''];
    if (sides) return ask.includes('頂点は何個') ? (nums[0] * sides) / nums[2] : (nums[0] * sides) / 2;
    const n = '三四五六七八'.indexOf(/([三四五六七八])角[錐柱]/.exec(ask)?.[1] ?? 'x') + 3;
    if (n < 3) return nums[0] + nums[1] - 2; // オイラーの多面体定理
    const [points, faces, edges] = ask.includes('錐') ? [n + 1, n + 1, 2 * n] : [2 * n, n + 2, 3 * n];
    if (points !== nums[0] || faces !== nums[1]) throw new Error(`頂点か面の数がちがう: ${ask}`);
    return edges;
  },
] satisfies Solve[];
