import { Plane, type P2 } from '../lib/charts';
import { co, look, n, num, plot, term, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { range } from '../lib/svg';

const RAD = Math.PI / 180;
/** 複素数 a + bi の書き方 */
const z = (a: number, b: number) => (b === 0 ? n(a) : a === 0 ? `${co(b)}i` : `${n(a)}${term(b, 'i')}`);
/** 答え合わせで見せる、点を囲む丸 */
const spot = ([a, b]: P2) => ({ p: (t: number): P2 => [a + 0.25 * Math.cos(t), b + 0.25 * Math.sin(t)], t: [0, 2 * Math.PI] as P2 });
const PARTS: [string, string?][] = [['実部'], ['虚部']];
/** 極形式がきれいになる数。[書き方, 2 乗の和の式, cos, sin, 角] を、倍率 k から作る。sa と sb は符号 */
const NICE: ((k: number, sa: number, sb: number) => [string, string, string, string, number])[] = [
  (k, sa, sb) => [`${co(sa * k)}√3${term(sb * k, 'i')}`, `(${co(sa * k)}√3)^2 + ${sb < 0 ? `(−${k})` : k}^2`, '{√3|2}', '{1|2}', 30],
  (k, sa, sb) => [`${co(sa * k)}√2${term(sb * k, '√2i')}`, `(${co(sa * k)}√2)^2 + (${co(sb * k)}√2)^2`, '{1|√2}', '{1|√2}', 45],
  (k, sa, sb) => [`${n(sa * k)}${term(sb * k, '√3i')}`, `${sa < 0 ? `(−${k})` : k}^2 + (${co(sb * k)}√3)^2`, '{1|2}', '{√3|2}', 60],
];

export default [
  // 複素数を、平面の点として打つ
  (r) => {
    const put = (what: string, [a, b]: P2, why: string) => plot(`x 軸を実軸、y 軸を虚軸とします。${what}を表す点を打ってください。`, { x: [-6, 6], y: [-6, 6], need: 1, on: (x, y) => x === a && y === b, show: [spot([a, b])] }, why);
    const [a, b] = [r.int(-5, 5), r.signed(5)];
    const kind = r.pick(['one', 'bar', 'sum', 'gap']);
    if (kind === 'one') return put(`複素数 $${z(a, b)}$ `, [a, b], `実部の ${n(a)} が横、虚部の ${n(b)} が縦の位置です。点 $(${n(a)}, ${n(b)})$ に打ちます。`);
    if (kind === 'bar') return put(`$z = ${z(a, b)}$ と共役な複素数 $¯z$ `, [a, -b], `$¯z = ${z(a, -b)}$ です。虚部の符号だけが変わるので、$z$ と実軸について対称な点になります。`);
    if (kind === 'gap') {
      const [c, d] = [r.signed(4, [-a]), r.signed(4, [-b])];
      return put(`$(${z(a + c, b + d)}) − (${z(c, d)})$ `, [a, b], `実部どうし、虚部どうしを引いて、$${z(a, b)}$ です。ベクトルの差と同じ動きになります。`);
    }
    const [c, d] = [r.signed(4, [a]), r.signed(4, [b])];
    return put(`$(${z(c, d)}) + (${z(a - c, b - d)})$ `, [a, b], `実部どうし、虚部どうしを足して、$${z(a, b)}$ です。ベクトルの和と同じ動きになります。`);
  },
  // 図の点に i などを掛ける・i で割る
  (r) => {
    const [a, b] = [r.signed(5), r.signed(3)];
    const [ask, ans, why] = r.pick<[string, P2, string]>([
      ['$iz$ ', [-b, a], `$i(${z(a, b)}) = ${z(-b, a)}$ です。$z$ を、原点を中心に左まわりに 90° 回した点になります。`],
      ['$−iz$ ', [b, -a], `$−i(${z(a, b)}) = ${z(b, -a)}$ です。$z$ を、原点を中心に右まわりに 90° 回した点になります。`],
      ['$(1 + i)z$ ', [a - b, a + b], `$z + iz = (${z(a, b)}) + (${z(-b, a)}) = ${z(a - b, a + b)}$ です。$z$ を左まわりに 45° 回し、原点からの長さを $√2$ 倍した点になります。`],
      ['$−2z$ ', [-2 * a, -2 * b], `$−2(${z(a, b)}) = ${z(-2 * a, -2 * b)}$ です。原点から見て $z$ と反対の向きで、長さが 2 倍の点になります。`],
      [`$${fr('z', 'i')}$ `, [b, -a], `分母と分子に $−i$ を掛けると、$−i(${z(a, b)}) = ${z(b, -a)}$ です。$i$ で割ると、右まわりに 90° 回ります。`],
      ['$z$ を、原点を中心に左まわりに 90° 回した点', [-b, a], `$i$ を掛けて左まわりに 90° 回すと、$i(${z(a, b)}) = ${z(-b, a)}$ です。`],
    ]);
    return num(`図の点 $z$ を読み取ります。${ask}を表す複素数の、実部と虚部は？`, ans, `$z = ${z(a, b)}$ なので、${why}実部は ${n(ans[0])}、虚部は ${n(ans[1])} です。`, { neg: true, parts: PARTS, fig: <Plane x={[-6, 6]} y={[-3.8, 3.8]} num={1} names={['実軸', '虚軸']} points={[{ at: [a, b], name: '$z$', c: 'blue', d: [a > 0 ? 8 : -8, b > 0 ? -8 : 6] }]} label={`複素数平面の点 z。実軸の ${n(a)}、虚軸の ${n(b)} の所にある`} /> });
  },
  // 極形式に直す
  (r) => {
    const [k, sa, sb] = [r.int(1, 4), r.pick([1, -1]), r.pick([1, -1])];
    const [s, sum, c, d, t] = r.pick(NICE)(k, sa, sb);
    const deg = sb > 0 ? (sa > 0 ? t : 180 - t) : sa > 0 ? 360 - t : 180 + t;
    const sign = (v: number) => (v < 0 ? '−' : '');
    return num(`$${s}$ を、極形式 $r(cos θ + i sin θ)$ で表します。$r$ と $θ$ は？ $θ$ は 0° 以上 360° 未満です。`, [2 * k, deg], `長さ (絶対値) は $r = √{${sum}} = ${2 * k}$ です。$cos θ = ${sign(sa)}${c}$, $sin θ = ${sign(sb)}${d}$ なので、角 (偏角) は $θ = ${deg}°$ です。`, { parts: [['$r =$'], ['$θ =$', '$°$']] });
  },
  // 複素数を掛けた点を、図から選ぶ
  (r) => {
    // [z の角, 掛ける数の角, まちがいに使う角]。線が、O の字や軸に重ならない組だけ
    const [from, deg, other] = r.pick([[20, 45, 135], [35, 45, 135], [20, 60, 120], [40, 60, 120], [50, 60, 120], [20, 90, 45], [35, 90, 45], [55, 90, 45], [65, 90, 45], [35, 120, 60], [40, 120, 60], [50, 120, 60], [35, 135, 45]]);
    const k = r.pick([1, 2, 0.5]);
    const long = k === 2 ? 2.5 : k === 1 ? 4 : 4.8;
    const at = (d: number, l: number): P2 => [l * Math.cos(d * RAD), l * Math.sin(d * RAD)];
    const tag = (d: number): P2 => [Math.cos(d * RAD) > 0 ? 7 : -7, Math.sin(d * RAD) > 0 ? -7 : 5];
    const draw = (turn: number, times: number) => {
      const [p, q] = [at(from, long), at(from + turn, long * times)];
      return <Plane small x={[-6, 6]} y={[-6, 6]} num={0} segs={[{ a: [0, 0], b: p, c: 'blue' }, { a: [0, 0], b: q, c: 'red' }]} points={[{ at: p, name: '$z$', c: 'blue', d: tag(from) }, { at: q, name: '$w$', c: 'red', d: tag(from + turn) }]} label={`w は、z から${turn > 0 ? '左' : '右'}まわりに ${Math.abs(turn)}° 回った向きにあり、原点からの長さは z の ${n(times)} 倍`} />;
    };
    const angle = `cos ${deg}° + i sin ${deg}°`;
    return look(`$${k === 1 ? angle : `${k === 2 ? '2' : '{1|2}'}(${angle})`}$ を、点 $z$ に掛けた点 $w$ の図は？`, [draw(deg, k), draw(-deg, k), draw(other, k), draw(deg, k === 1 ? 0.5 : 1)], `$cos θ + i sin θ$ を掛けると、左まわりに $θ$ だけ回ります。$w$ は、$z$ を ${deg}° 回し、原点からの長さを${k === 1 ? '変えない' : k === 2 ? ' 2 倍にした' : '半分にした'}点です。`);
  },
  // ド・モアブルの定理と、1 の n 乗根
  (r) => {
    if (r.pick([true, false, false])) {
      const m = r.int(3, 6);
      const draw = (count: number, start: number) => <Plane small x={[-1.7, 1.7]} y={[-1.7, 1.7]} num={0} grid={0} curves={[{ p: (t) => [Math.cos(t), Math.sin(t)], t: [0, 2 * Math.PI], c: 'soft' }]} points={range(0, count - 1).map((i) => ({ at: [Math.cos((start + (360 * i) / count) * RAD), Math.sin((start + (360 * i) / count) * RAD)] as P2, c: 'blue' }))} segs={[{ a: [1.3, -0.28], b: [1.3, -0.28], name: '1' }]} label={`半径 1 の円の上に、同じ間隔で並ぶ ${count} 個の点。1 つは、x 軸の正の向きから ${start}° の所にある`} />;
      return look(`x 軸を実軸、y 軸を虚軸とします。$z^${m} = 1$ となる複素数 $z$ を、全部かいた図は？`, [draw(m, 0), draw(m, 180 / m), draw(m + 1, 0), draw(m - 1, 0)], `長さは 1 のままで、${m} 乗すると角が ${m} 倍になります。${m} 倍して 360° の倍数になる角は、0° から ${360 / m}° ごとの ${m} 個です。`);
    }
    if (r.pick([true, false, false])) {
      const [deg, half] = r.pick([[10, 18], [12, 15], [15, 12], [18, 10], [20, 9], [30, 6], [36, 5], [45, 4], [60, 3]]);
      const m = r.pick([half, half * 2]);
      return num(`$(cos ${deg}° + i sin ${deg}°)^{${m}}$ は？`, m === half ? -1 : 1, `$${m}$ 乗すると、角が ${m} 倍になります。$cos ${deg * m}° + i sin ${deg * m}° = ${m === half ? '−1' : '1'}$`, { neg: true });
    }
    const [s, long, deg, m, big] = r.pick<[string, string, number, number, number]>([
      ['1 + i', '√2', 45, 4, 4], ['1 + i', '√2', 45, 8, 16], ['1 + i', '√2', 45, 12, 64], ['1 − i', '√2', 315, 4, 4], ['1 − i', '√2', 315, 8, 16], ['−1 + i', '√2', 135, 4, 4], ['−1 + i', '√2', 135, 8, 16],
      ['√3 + i', '2', 30, 6, 64], ['−√3 + i', '2', 150, 6, 64], ['1 + √3i', '2', 60, 3, 8], ['1 + √3i', '2', 60, 6, 64], ['−1 + √3i', '2', 120, 3, 8], ['−1 + √3i', '2', 120, 6, 64], ['1 − √3i', '2', 300, 3, 8],
    ]);
    const [turn, rest] = [deg * m, (deg * m) % 360];
    return num(`$(${s})^{${m}}$ は？`, rest === 180 ? -big : big, `$${s} = ${long}(cos ${deg}° + i sin ${deg}°)$ です。${m} 乗すると、長さは $${long === '2' ? '2' : '(√2)'}^{${m}} = ${big}$、角は $${deg}° × ${m} = ${turn}°$ ${turn > 360 ? `で、${rest || 360}° と同じ向き` : ''}になります。だから $${big} × ${rest === 180 ? '(−1)' : 1} = ${n(rest === 180 ? -big : big)}$`, { neg: true });
  },
] satisfies Drill;
