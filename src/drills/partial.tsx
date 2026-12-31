import { Plane, type P2 } from '../lib/charts';
import { co, look, n, num, term, type Drill } from '../lib/drill';
import { tidy } from '../lib/svg';

const [FX, FY] = ['${∂f|∂x}$', '${∂f|∂y}$'];
const at = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
/** かけ算の相手。負の数は、かっこに入れる */
const by = (v: number) => (v < 0 ? `(${n(v)})` : n(v));

/** 楕円の等高線の、点 P。[x^2 と y^2 の係数, P, 勾配の向き, 中心から離れる向き]。2 つの向きが、はっきりちがう組だけにする */
const SPOTS: [k: P2, spot: P2, up: P2, out: P2][] = [[[1, 3], [2, 2], [0.6, 1.8], [1.3, 1.3]], [[1, 3], [3, 2], [0.9, 1.8], [1.35, 0.9]]];
const EDGE = 4.5;

/** 図から読む、切り口の接線。[傾き, 接する点 P, 接線が通る、もう 1 つの点 Q]。切り口の線が図の上へ出てから、反対の角へまた入ってくる 2 組は除く */
const LINES = [-3, -2, -1, 1, 2, 3].flatMap((m) => [1, 2, 3, 4, 5].flatMap((p) => [1, 2, 3, 4, 5].flatMap((h) => [-2, -1, 1, 2].map((d): [number, P2, P2] => [m, [p, h], [p + d, h + m * d]]))))
  .filter(([m, p, q]) => q.every((v) => v >= 0 && v <= 6) && !['2,1,4', '-2,5,4'].includes(`${[m, ...p]}`));

export default [
  // 1 つの文字だけで微分する
  (r) => {
    const [a, b, c] = [r.signed(4), r.signed(6, [1, -1]), r.signed(4)];
    const ask = (still: string, move: string) => `$f = ${co(a)}x^2${term(b, 'xy')}${term(c, 'y^2')}$ です。$${still}$ を止めて、$${move}$ だけで微分した ${move === 'x' ? FX : FY} は？`;
    const parts: [string, string?][] = [['', '$x +$'], ['', '$y$']];
    if (r.pick([true, false])) return num(ask('y', 'x'), [2 * a, b], `$y$ を、数と同じに扱います。$${co(c)}y^2$ には $x$ が無いので、微分すると 0 です。$${co(a)}x^2$ は $${n(2 * a)}x$、$${n(b)}xy$ は $${n(b)}y$ になるので、合わせて $${n(2 * a)}x${term(b, 'y')}$ です。`, { neg: true, parts });
    return num(ask('x', 'y'), [b, 2 * c], `$x$ を、数と同じに扱います。$${co(a)}x^2$ には $y$ が無いので、微分すると 0 です。$${n(b)}xy$ は $${n(b)}x$、$${co(c)}y^2$ は $${n(2 * c)}y$ になるので、合わせて $${n(b)}x${term(2 * c, 'y')}$ です。`, { neg: true, parts });
  },
  // 切り口の接線の傾きが、偏微分の値
  (r) => {
    const m = r.pick([-3, -2, -1, 1, 2, 3]);
    const [, p, q] = r.pick(LINES.filter(([v]) => v === m));
    const [still, move, d] = r.pick([['y', 'x', FX], ['x', 'y', FY]]);
    const c = r.int(1, 4);
    const [run, rise] = [Math.abs(q[0] - p[0]), m * Math.abs(q[0] - p[0])];
    return num(`高さが $f$ の山を、$${still} = ${c}$ の所で切りました。図は切り口の線で、赤い線は点 P での接線です。P での ${d} の値は？`, m, `$${still}$ を ${c} に止めて、$${move}$ だけを動かすので、この接線の傾きが ${d} です。右へ ${run} 進むと ${Math.abs(rise)} ${m > 0 ? '上がる' : '下がる'}ので、$${n(rise)} ÷ ${run} = ${n(m)}$`, {
      neg: true,
      fig: <Plane x={[0, 6]} y={[0, 6]} h={200} num={1} names={[`$${move}$`, '高さ']}
        curves={[{ f: (x) => p[1] + m * (x - p[0]) - 0.35 * (x - p[0]) ** 2, c: 'blue' }, { f: (x) => p[1] + m * (x - p[0]), c: 'red' }]}
        points={[{ at: p, name: 'P', d: [m > 0 ? -9 : 9, -6] }]}
        label={`横の軸が $${move}$、たての軸が高さのグラフ。上に凸の切り口の線と、点 $P${at(p)}$ での接線。接線は、点 $${at(q)}$ も通る`} />,
    });
  },
  // 点での勾配
  (r) => {
    const [a, b, x, y] = [r.int(1, 2), r.signed(4, [1, -1]), r.signed(3), r.signed(3)];
    const [f, dx, dy, u, v] = r.pick<[string, string, string, number, number]>([
      [`${co(a)}x^2${term(b, 'xy')}`, `${2 * a}x${term(b, 'y')}`, `${n(b)}x`, 2 * a * x + b * y, b * x],
      [`${co(a)}x^2${term(b, 'y^2')}`, `${2 * a}x`, `${n(2 * b)}y`, 2 * a * x, 2 * b * y],
      [`${co(a)}x^2y${term(b, 'y')}`, `${2 * a}xy`, `${co(a)}x^2${term(b)}`, 2 * a * x * y, a * x * x + b],
      [`${co(a)}xy^2${term(b, 'x')}`, `${co(a)}y^2${term(b)}`, `${2 * a}xy`, a * y * y + b, 2 * a * x * y],
    ]);
    return num(`$f = ${f}$ の、点 $${at([x, y])}$ での勾配は？ 勾配は、${FX} と ${FY} を並べた矢印です。`, [u, v], `${FX} は $${dx}$、${FY} は $${dy}$ です。$x = ${n(x)}$, $y = ${n(y)}$ を入れて並べると、勾配は $${at([u, v])}$ です。`, { neg: true, parts: [['$x$ の成分'], ['$y$ の成分']] });
  },
  // 等高線の図で、いちばん急に上がる向き
  (r) => {
    const [k0, p0, up0, out0] = r.pick(SPOTS);
    const [swap, sx, sy, hill] = [r.pick([true, false]), r.pick([1, -1]), r.pick([1, -1]), r.pick([true, false])];
    const turn = ([a, b]: P2): P2 => (swap ? [b, a] : [a, b]);
    const place = (v: P2): P2 => { const [a, b] = turn(v); return [sx * a, sy * b]; };
    const [k, p, up, out] = [turn(k0), place(p0), place(up0), place(out0)];
    const q = (x: number, y: number) => k[0] * x * x + k[1] * y * y;
    const own = q(...p);
    const f = hill ? `40 − ${co(k[0])}x^2 − ${co(k[1])}y^2` : `${co(k[0])}x^2 + ${co(k[1])}y^2`;
    const high = (v: number) => (hill ? 40 - v : v);
    const rings = [own === 16 ? 4 : 6, own, 30];
    // 高さの字は、中心をはさんで P の反対がわに置く。いちばん外の線の字だけ向きを変えて、となりの字から離す
    const name = (z: number): P2 => {
      const v = high(z);
      const wide = (k[0] < k[1]) === (v < 30);
      return [-sx * Math.sqrt(v / k[0]) * (wide ? 0.8 : 0.6), -sy * Math.sqrt(v / k[1]) * (wide ? 0.6 : 0.8)];
    };
    const along: P2 = [[up[1], -up[0]], [-up[1], up[0]]].map(([a, b]): P2 => [a, b]).find(([a, b]) => Math.abs(p[0] + a) <= EDGE && Math.abs(p[1] + b) <= EDGE)!;
    const draw = ([a, b]: P2) => {
      const tip: P2 = [tidy(p[0] + a), tidy(p[1] + b)];
      const far = Math.hypot(a, b);
      return (
        <Plane small x={[-EDGE, EDGE]} y={[-EDGE, EDGE]} num={0} levels={{ f: (x, y) => high(q(x, y)), at: rings.map(high), name, c: 'blue' }}
          segs={[{ a: p, b: tip, c: 'red', arrow: true }]} points={[{ at: p, name: 'P', d: [(-13 * a) / far, (13 * b) / far] }]}
          label={`楕円の等高線。高さは、内がわから順に ${rings.map((v) => n(high(v))).join(', ')}。点 $P${at(p)}$ から出る矢印の先は $${at(tip)}$`} />
      );
    };
    const back = ([a, b]: P2): P2 => [-a, -b];
    const [go, mid] = hill ? [back(up), back(out)] : [up, out];
    const g: P2 = [(hill ? -2 : 2) * k[0], (hill ? -2 : 2) * k[1]];
    return look(`図の線は、高さ $f = ${f}$ の等高線です。点 P から、いちばん急に上がる向きを表す矢印は？`, [go, back(go), along, mid].map(draw), `勾配は $(${n(g[0])}x, ${n(g[1])}y)$ で、点 P では $${at([g[0] * p[0], g[1] * p[1]])}$ です。等高線と直角で、高くなるほうを向きます。${hill ? '頂上へまっすぐ向かう' : '底からまっすぐ離れる'}向きとは、ちがいます。`);
  },
  // 決めた向きの傾き。勾配との内積
  (r) => {
    const kind = r.pick(['turn', 'most', 'step']);
    if (kind === 'turn') {
      const [a, b] = [5 * r.signed(2), 5 * r.signed(2)];
      const [u, v] = r.pick<P2>([[0.6, 0.8], [0.8, 0.6], [-0.6, 0.8], [0.8, -0.6], [-0.8, 0.6], [0.6, -0.8]]);
      const ans = tidy(a * u + b * v);
      return num(`なめらかな斜面の、ある点での勾配は $${at([a, b])}$ です。長さ 1 の矢印 $${at([u, v])}$ の向きへ進むときの、傾きは？`, ans, `傾きは、勾配と、進む向きの長さ 1 の矢印の内積です。$${n(a)} × ${by(u)} + ${by(b)} × ${by(v)} = ${n(ans)}$`, { neg: true });
    }
    if (kind === 'most') {
      const [a, b, len] = r.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [8, 15, 17]]);
      const [s, t] = [r.pick([1, -1]), r.pick([1, -1])];
      return num(`なめらかな斜面の、ある点での勾配は $${at([s * a, t * b])}$ です。いちばん急に上がる向きの傾きと、等高線に沿った向きの傾きは？`, [len, 0], `内積は、勾配と同じ向きのとき、いちばん大きくなります。その傾きは、勾配の長さで、$√{${by(s * a)}^2 + ${by(t * b)}^2} = ${len}$ です。等高線は勾配と直角なので、内積は 0 です。`, { parts: [['いちばん急な向き'], ['等高線の向き']] });
    }
    const [a, h, k] = [r.signed(5), r.int(1, 3) / 10, r.int(1, 3) / 10];
    const b = r.signed(5, [Math.round((-a * h) / k)]); // 上がる分と下がる分が、ちょうど同じにならないようにする
    const up = tidy(a * h + b * k);
    return num(`なめらかな斜面の、ある点での勾配は $${at([a, b])}$ です。横に ${h}、たてに ${k} だけ動くとき、高さの変化 (動いたあと − もと) は、勾配から見積もるといくつ？`, up, `横に進む分と、たてに進む分の変化を足します。$${n(a)} × ${h} + ${by(b)} × ${k} = ${n(up)}$ なので、およそ ${Math.abs(up)} ${up > 0 ? '上がり' : '下がり'}ます。`, { neg: true });
  },
] satisfies Drill;
