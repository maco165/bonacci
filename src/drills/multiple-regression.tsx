import { Plane, type P2 } from '../lib/charts';
import { co, look, n, num, pick, term, type Drill } from '../lib/drill';
import { Tab } from '../lib/shapes';
import { range, tidy } from '../lib/svg';

/** 1 日目から 3 日目。[気温, 休日なら 1, 売れた数] */
const Days = ({ rows }: { rows: number[][] }) => <Tab head={['', '気温', '曜日', '売れた数']} rows={rows.map(([t, rest, y], i) => [`${i + 1} 日目`, `${t} 度`, rest ? '休日' : '平日', `${y} 個`])} label="3 日分の、気温と曜日と売れた数" />;
/** 3 つの部屋。[広さ, 駅まで歩く時間, 家賃] */
const Rooms = ({ rows }: { rows: number[][] }) => <Tab head={['', '広さ', '駅まで', '家賃']} rows={rows.map(([w, m, y], i) => [`部屋 ${i + 1}`, `${w} m²`, `${m} 分`, `${y} 千円`])} label="3 つの部屋の、広さと駅まで歩く時間と家賃" />;
const at = ([x, y]: P2) => `(${n(x)}, ${n(y)})`;
/** 点を全部まとめた回帰直線の傾き */
const slope = (ps: P2[]) => {
  const [mx, my] = [0, 1].map((k) => ps.reduce((s, p) => s + p[k], 0) / ps.length);
  return ps.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / ps.reduce((s, [x]) => s + (x - mx) ** 2, 0);
};

export default [
  // 式に数を入れて、見込みを出す
  (r) => {
    const [a, b, rest] = [r.pick([2, 3, 4, -2, -3]), r.pick([10, 15, 20, 30, -10, -15, -20]), r.pick([1, 1, 0])];
    const [t, c] = a > 0 ? [r.int(20, 34), r.pick([0, 10, 20])] : [r.int(3, 18), r.pick([80, 90, 100])];
    const y = a * t + b * rest + c;
    const [day, other] = rest ? ['休日', '平日'] : ['平日', '休日'];
    return num(`${b > 0 ? '公園' : '駅'}の売店で 1 日に売れる、${a > 0 ? '冷たい' : '温かい'}飲み物の数を、$y = ${co(a)}x_1${term(b, 'x_2')}${term(c)}$ で見積もります。$x_1$ は気温 (度)、$x_2$ は休日なら 1、平日なら 0 です。${t} 度の${day}は、何個の見込み？`, y,
      `${day}なので、$x_2 = ${rest}$ です。$${n(a)} × ${t} ${b < 0 ? '−' : '+'} ${Math.abs(b)} × ${rest}${term(c)} = ${y}$ なので、${y} 個の見込みです。同じ気温の${other}より、${Math.abs(b)} 個${b > 0 === !!rest ? '多く' : '少なく'}なります。`, { unit: '個' });
  },
  // ほかが同じ 2 行の差から、係数を出す
  (r) => {
    const shop = r.pick([true, false]);
    const [a, b, c] = shop ? [r.pick([2, 3, 4, 5, -2, -3]), r.pick([10, 15, 20, 30, -10, -15, -20]), 0] : [r.pick([2, 3, 4]), r.pick([-1, -2, -3]), r.pick([10, 20, 30])];
    const low = shop ? r.pick([16, 18, 20]) : r.pick([20, 25, 30]);
    const xs = [low, low + (shop ? r.pick([2, 4, 5, 10]) : r.pick([5, 10, 20]))];
    const zs = shop ? r.shuffle([0, 1]) : r.shuffle([r.pick([2, 3, 5]), r.pick([8, 10, 12, 15])]);
    // はじめの 2 行は z が同じ。3 行目は、どちらかの行と x が同じ
    const k = r.int(0, 1);
    const up = shop ? 100 * +(a < 0) + 30 * +(b < 0) : c;
    const f = (x: number, z: number) => a * x + b * z + up;
    const [one, two, three] = [[xs[0], zs[0]], [xs[1], zs[0]], [xs[k], zs[1]]].map(([x, z]) => [x, z, f(x, z)]);
    const [big, small] = [three, [one, two][k]].sort((p, q) => q[1] - p[1]);
    const rows = r.shuffle([one, two, three]);
    const first = `$(${two[2]} − ${one[2]}) ÷ (${two[0]} − ${one[0]}) = ${n(a)}$ で、$a = ${n(a)}$`;
    return num(`表は、$y = ax_1 + bx_2 + c$ がぴったり成り立つように作った、3 ${shop ? '日分' : 'つの部屋'}の例です。${shop ? '$x_1$ は気温、$x_2$ は休日なら 1、平日なら 0、$y$ は売れた数です。' : '$x_1$ は広さ (m²)、$x_2$ は駅まで歩く時間 (分)、$y$ は家賃 (千円) です。'}$a$ と $b$ は？`, [a, b],
      shop ? `${zs[0] ? '休日' : '平日'}どうしの 2 日は、気温だけがちがいます。${first} です。どちらも ${xs[k]} 度の 2 日は、曜日だけがちがいます。休日から平日を引いて、$${big[2]} − ${small[2]} = ${n(b)}$ なので、$b = ${n(b)}$ です。`
        : `駅まで ${zs[0]} 分の 2 つは、広さだけがちがいます。${first} です。広さが ${xs[k]} m² の 2 つは、時間だけがちがいます。$(${big[2]} − ${small[2]}) ÷ (${big[1]} − ${small[1]}) = ${n(b)}$ で、$b = ${n(b)}$ です。`,
      { neg: true, parts: [['$a =$'], ['$b =$']], fig: shop ? <Days rows={rows} /> : <Rooms rows={rows} /> });
  },
  // 0 か 1 の変数は、傾きを変えずに、直線の高さを変える
  (r) => {
    const [a, b] = [r.pick([1, 2, -1, -2]), r.pick([20, 30, 40, -20, -30, -40])];
    const c = r.pick([0, 10, 20]) + (a < 0 ? -30 * a : 0) + (b < 0 ? -b : 0);
    const line = (from: number, k: number): P2 => [from, from + 30 * k];
    const other = Math.sign(a) * (3 - Math.abs(a)); // 1 と 2 を入れかえた傾き
    const wide = c + (a < 0 ? 30 * (a - other) : 0); // 右下がりのときは、右の端をそろえて、0 より下へ出ないようにする
    const pairs: [P2, P2][] = [
      [line(c, a), line(c + b, a)],
      [line(c, a), line(c, a + b / 30)],
      [line(c + b, a), line(c, a)],
      [line(wide, other), line(wide + b, other)],
    ];
    const draw = ([plain, rest]: [P2, P2]) => <Plane small zero x={[0, 32]} y={[0, 130]} h={140} grid={10} xt={[10, 20, 30].map((v) => [v, `${v}`])} yt={[20, 40, 60, 80, 100, 120].map((v) => [v, `${v}`])} names={['', '']} curves={[{ f: (x) => plain[0] + ((plain[1] - plain[0]) * x) / 30, to: 30, c: 'blue', dash: true }, { f: (x) => rest[0] + ((rest[1] - rest[0]) * x) / 30, to: 30, c: 'red' }]} label={`平日の線は ${at([0, plain[0]])} と ${at([30, plain[1]])}、休日の線は ${at([0, rest[0]])} と ${at([30, rest[1]])} を通る`} />;
    return look(`売れた数を、$y = ${co(a)}x_1${term(b, 'x_2')}${term(c)}$ で見積もります。$x_1$ は気温、$x_2$ は休日なら 1、平日なら 0 です。横を気温、縦を $y$ にしたグラフは？ 青の点線が平日、赤い線が休日です。`, pairs.map(draw),
      `$x_2$ に 0 を入れると $y = ${co(a)}x_1${term(c)}$、1 を入れると $y = ${co(a)}x_1${term(b + c)}$ です。傾きはどちらも ${n(a)} で、休日のほうが、いつも ${Math.abs(b)} だけ${b > 0 ? '高い' : '低い'}所を通ります。2 本は平行です。`);
  },
  // 分けずに直線を引くと、休日の分が傾きに混ざる
  (r) => {
    const keep = r.int(0, 2);
    const [a, b, low] = [r.pick([1, 2, 3]), r.pick([20, 25, 30, -20, -25, -30]), r.pick([14, 16, 18, 20])];
    const hot = (keep === 0) === (b > 0); // 休日が、暑い日にかたよっているか
    const [cool, warm] = [range(low, low + 4, 2), range(low + 8, low + 12, 2)];
    const [plain, rest] = keep === 1 ? [range(low, low + 8, 4), range(low, low + 8, 4)] : hot ? [cool, warm] : [warm, cool];
    const raw = [plain.map((t): P2 => [t, a * t]), rest.map((t): P2 => [t, a * t + b])];
    const up = r.pick([10, 20, 30]) - Math.min(...raw.flat().map((p) => p[1]));
    const [ps, qs] = raw.map((set) => set.map(([x, y]): P2 => [x, y + up]));
    const all = tidy(Math.round(slope([...ps, ...qs]) * 10) / 10);
    const more = `${Math.abs(b)} 個${b > 0 ? '多く' : '少なく'}`;
    const group = (set: P2[], name: string, c: 'blue' | 'red', above: boolean) => set.map((p, i) => ({ at: p, c, ...(i === 1 && { name, d: [0, above ? -11 : 10] as P2 }) }));
    const along = (set: P2[], c: 'blue' | 'red') => ({ a: [set[0][0] - 1, set[0][1] - a] as P2, b: [set[2][0] + 1, set[2][1] + a] as P2, c, dash: true });
    return pick(`図は、平日 (青) と休日 (赤) の、気温と売れた数の例です。平日どうしも、休日どうしも、1 度で ${a} 個ずつ増えています。平日と休日を分けずに、1 本の回帰直線を引くと、傾きは ${a} と比べて？`, ['大きくなる', '同じになる', '小さくなる'],
      keep === 1 ? `平日も休日も、同じ 3 つの気温の日です。休日の分は、どの気温にも同じように入るので、傾きには混ざりません。傾きは ${a} のままで、直線の高さだけが変わります。`
        : `休日は${hot ? '暑い' : '涼しい'}日にかたよっていて、同じ気温の平日より ${more}売れています。分けないと、休日の分まで気温のせいになり、傾きは約 ${n(all)} に${keep ? '減ります' : '増えます'}。`,
      { keep, fig: <Plane x={[12, 34]} y={[0, 110]} h={190} grid={[2, 10]} xt={[15, 20, 25, 30].map((v) => [v, `${v}`])} yt={[20, 40, 60, 80, 100].map((v) => [v, `${v}`])} names={['気温', '売れた数']} segs={[along(ps, 'blue'), along(qs, 'red')]} points={[...group(ps, '平日', 'blue', b < 0), ...group(qs, '休日', 'red', b > 0)]} label={`平日の点は ${ps.map(at).join(', ')}。休日の点は ${qs.map(at).join(', ')}`} /> });
  },
  // いつもいっしょに動く 2 つは、分けられない
  (r) => {
    const [low, wide] = [r.pick([15, 18, 20, 22]), r.pick([4, 5, 8, 10])];
    const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [2, 4], [3, 4]]);
    const last = r.pick([5, 10, 15, 20]);
    const all = q * wide + last;
    return num(`平日は ${low} 度の日だけ、休日は ${low + wide} 度の日だけのデータです。売れた数の平均は、休日のほうが ${all} 個多くなりました。気温 1 度の分が ${p} 個だとすると、休日の分は何個？ ${q} 個だとすると、何個？`, [all - p * wide, last],
      `差の ${all} 個は、気温 ${wide} 度の分と、休日の分の和です。$${all} − ${p} × ${wide} = ${all - p * wide}$、$${all} − ${q} × ${wide} = ${last}$ です。どちらもデータに合うので、このデータだけでは、2 つの分を分けられません。`,
      { parts: [[`1 度で ${p} 個なら`, '個'], [`1 度で ${q} 個なら`, '個']] });
  },
] satisfies Drill;
