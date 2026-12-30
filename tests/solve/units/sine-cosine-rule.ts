import { numbers, type Solve } from '../check';

type P = [number, number];
const rad = (deg: number) => (deg * Math.PI) / 180;
const far = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
/** 答えの欄は「□」「□√2」「□√3」のどれか。0.5 きざみの数になる形の、□ の中の数 */
const front = (v: number) => {
  const root = [1, Math.SQRT2, Math.sqrt(3)].find((k) => Math.abs((v / k) * 2 - Math.round((v / k) * 2)) < 1e-9);
  if (!root) throw new Error(`√2、√3 を付けても、きれいな数にならない: ${v}`);
  return Math.round((v / root) * 2) / 2;
};
/** 角 A をはさむ 2 辺から、頂点を置く */
const place = (AB: number, AC: number, A: number): [P, P, P] => [[0, 0], [AB, 0], [AC * Math.cos(rad(A)), AC * Math.sin(rad(A))]];
/** BC と、その両端の角から、頂点 A を置く (B は原点、C は x 軸の上) */
const apex = (BC: number, B: number, C: number): P => { const k = Math.tan(rad(C)) / (Math.tan(rad(B)) + Math.tan(rad(C))); return [BC * k, BC * k * Math.tan(rad(B))]; };

export default [
  // 角 A をはさむ 2 辺。片方を底辺にすると、高さは C の y 座標
  ({ fig }) => {
    const [, b, c, A] = numbers(fig.label);
    const [, B, C] = place(b, c, A);
    return front((B[0] * C[1]) / 2);
  },
  // 三角形を座標に置いて、長さを測る。外接円の半径は、3 辺の積 ÷ (4 × 面積)
  ({ ask }) => {
    const m = /BC = (\d+)(?:√(\d+))?, A = (\d+)°(?:, B = (\d+)°)?/.exec(ask)!;
    const BC = Number(m[1]) * Math.sqrt(Number(m[2] ?? 1));
    const A = Number(m[3]);
    const B = m[4] ? Number(m[4]) : 20; // 半径は、B がどこにあっても同じ
    const top = apex(BC, B, 180 - A - B);
    const [AB, AC] = [far(top, [0, 0]), far(top, [BC, 0])];
    return front(ask.includes('半径') ? (AB * AC * BC) / (2 * BC * top[1]) : AC);
  },
  ({ fig }) => { const [AC, AB, A] = numbers(fig.label); const [, B, C] = place(AB, AC, A); return far(B, C); },
  // A を原点、B を x 軸の上に置く。C の x 座標 ÷ AC が cos A
  ({ nums: [BC, CA, AB] }) => {
    if (BC >= CA + AB || CA >= BC + AB || AB >= BC + CA) throw new Error('三角形にならない');
    const x = (CA ** 2 - BC ** 2 + AB ** 2) / (2 * AB);
    return x / CA;
  },
  // いちばん長い棒を、直角のときの長さ √(a² + b²) と比べる
  ({ nums }) => {
    const [a, b, c] = nums.slice(0, 3).sort((x, y) => x - y);
    if (c >= a + b) return '三角形にならない';
    const gap = c * c - (a * a + b * b);
    return gap === 0 ? '直角三角形' : gap > 0 ? '鈍角三角形' : '鋭角三角形';
  },
] satisfies Solve[];
