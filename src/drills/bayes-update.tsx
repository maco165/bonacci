import { frac, gcd, num, pick, rat, reduce, type Drill } from '../lib/drill';
import { fr } from '../lib/math';
import { C, r1, Svg, Tx } from '../lib/svg';

/** 袋の中身。[1 つの袋の玉の数, A の赤, B の赤] */
const BAGS: [number, number, number][] = [[4, 3, 1], [4, 3, 2], [4, 2, 1], [5, 4, 1], [5, 4, 2], [5, 3, 1], [5, 3, 2], [5, 4, 3], [6, 5, 1], [6, 5, 2], [6, 4, 1], [6, 5, 3]];
const bags = ([all, a, b]: [number, number, number]) => `袋 A は赤 ${a} 個と白 ${all - a} 個、袋 B は赤 ${b} 個と白 ${all - b} 個です。`;
/** いちばん小さい整数の比にして、式で書く */
const ratio = (a: number, b: number) => `$${a / gcd(a, b)} : ${b / gcd(a, b)}$`;
/** はじめの確率の比 (A : B) */
const STARTS: [number, number][] = [[1, 2], [1, 3], [1, 4], [2, 1], [3, 1], [2, 3], [3, 2], [4, 1]];
/** 出る結果の組。[A で出る %, B で出る %]。先頭が、比のいちばん大きいもの */
const SIGNS: [number, number][][] = [
  [[20, 1], [90, 45], [60, 20], [50, 50]], [[30, 3], [90, 60], [80, 40], [70, 70]], [[10, 1], [95, 76], [70, 35], [60, 20]], [[40, 5], [90, 30], [99, 66], [60, 60]],
  [[12, 2], [80, 40], [90, 30], [75, 60]], [[45, 5], [90, 45], [80, 20], [96, 80]], [[16, 2], [96, 48], [75, 25], [60, 50]], [[25, 5], [80, 40], [90, 60], [60, 30]],
];
/** 横の幅がはじめの確率、塗った高さが赤の出やすさの図 */
const Areas = ({ start: [u, v], bag: [all, a, b] }: { start: [number, number]; bag: [number, number, number] }) => {
  const [left, top, wide, tall] = [20, 30, 300, 110];
  const cut = r1((wide * u) / (u + v));
  const parts = [{ name: 'A', x: left, w: cut, p: u, red: a, c: C.blue }, { name: 'B', x: left + cut, w: wide - cut, p: v, red: b, c: C.gold }];
  return (
    <Svg h={150} label={`長方形を、横の幅で、袋 A の $${rat(u, u + v)}$ と袋 B の $${rat(v, u + v)}$ に分けた図。赤が出る所として、A は下から $${rat(a, all)}$、B は下から $${rat(b, all)}$ の高さまで塗ってある`}>
      {parts.map((s) => {
        const h = r1((tall * s.red) / all);
        return (
          <g key={s.name}>
            <rect x={s.x} y={top + tall - h} width={s.w} height={h} fill={s.c} />
            <rect x={s.x} y={top} width={s.w} height={tall} fill="none" stroke={C.ink} stroke-width="1.5" />
            <Tx x={s.x + s.w / 2} y={top - 9} s={`${s.name} $${rat(s.p, u + v)}$`} size={14} bold />
            <Tx x={s.x + s.w / 2} y={top + tall - h / 2 + 5} s={`赤 $${rat(s.red, all)}$`} size={13} c="on" bold />
          </g>
        );
      })}
    </Svg>
  );
};

export default [
  // 1 回目の証拠
  (r) => {
    const bag = r.pick(BAGS);
    const [all, a, b] = bag;
    const red = r.pick([true, false]);
    const [x, y, color] = red ? [a, b, '赤'] : [all - a, all - b, '白'];
    return frac(`${bags(bag)}どちらの袋かは、$${fr(1, 2)}$ ずつの確率です。1 個出すと、${color}でした。袋 A の確率は？`, reduce(x, x + y), `${color}が出る確率は、A で $${fr(x, all)}$、B で $${fr(y, all)}$ です。はじめは半分ずつなので、比は ${ratio(x, y)} です。A の確率は $${x} ÷ (${x} + ${y}) = ${rat(x, x + y)}$ です。`);
  },
  // 2 回目の証拠。1 回目のあとの確率が、次の始まりになる
  (r) => {
    const bag = r.pick(BAGS);
    const [all, a, b] = bag;
    const again = r.pick([true, false]);
    const [x, y, color] = again ? [a, b, '赤'] : [all - a, all - b, '白'];
    const [p, q] = [rat(a, a + b), rat(b, a + b)];
    return frac(`${bags(bag)}1 回目は赤で、A の確率は $${p}$ になりました。玉を戻してもう 1 回出すと、${again ? 'また赤' : '白'}でした。A の確率は？`, reduce(a * x, a * x + b * y), `A の $${p}$、B の $${q}$ から始めます。${color}で残るのは、A が $${p} × ${fr(x, all)} = ${rat(a * x, (a + b) * all)}$、B が $${q} × ${fr(y, all)} = ${rat(b * y, (a + b) * all)}$ です。比は ${ratio(a * x, b * y)} なので、$${rat(a * x, a * x + b * y)}$ です。`);
  },
  // はじめの確率が半分ずつでないとき。図がいつも付く
  (r) => {
    const [bag, start] = [r.pick(BAGS), r.pick(STARTS)];
    const [[all, a, b], [u, v]] = [bag, start];
    const [p, q] = [rat(u, u + v), rat(v, u + v)];
    return frac(`図の横の幅は、はじめの確率で、袋 A が $${p}$、袋 B が $${q}$ です。塗った高さは、赤が出る確率です。赤が出たとき、袋 A の確率は？`, reduce(u * a, u * a + v * b), `塗った面積は、A が $${p} × ${rat(a, all)} = ${rat(u * a, (u + v) * all)}$、B が $${q} × ${rat(b, all)} = ${rat(v * b, (u + v) * all)}$ です。比は ${ratio(u * a, v * b)} なので、A の確率は $${rat(u * a, u * a + v * b)}$ です。`, { fig: <Areas start={start} bag={bag} /> });
  },
  // どの証拠が強いか
  (r) => {
    const signs = r.pick(SIGNS);
    const [me, other] = r.pick([['A', 'B'], ['B', 'A']]);
    const tell = ([p, q]: [number, number]) => (me === 'A' ? `A で ${p}%、B で ${q}% の確率で出る結果` : `A で ${q}%、B で ${p}% の確率で出る結果`);
    const [[p, q], ...rest] = signs;
    return pick(`袋が A か B かを見分けます。${me} の確率をいちばん大きく上げるのは、どの結果が出たとき？`, signs.map(tell), `証拠の強さは、出やすさの比で決まります。$${p} ÷ ${q} = ${p / q}$ 倍で、ほかは ${Math.max(...rest.map(([a, b]) => a / b))} 倍までです。${me} で出やすくても、${other} でも同じくらい出る結果は、見分ける役に立ちません。`);
  },
  // 前の確率が 0 / 赤と白の回数の差
  (r) => {
    if (r.pick([true, false, false])) {
      const [all, a, b] = r.pick(BAGS);
      const k = r.int(2, 9);
      return num(`はじめに「袋 A のはずは無い」と決めて、A の確率を 0 にしました。赤が出る確率は、A で $${rat(a, all)}$、B で $${rat(b, all)}$ です。赤が ${k} 回続けて出たあとの、A の確率は？`, 0, '0 に何を掛けても 0 です。赤が何回続いても、A の確率は 0 のままです。ありえると思うことには、小さくても 0 でない確率を置いておきます。');
    }
    const [k, gap] = r.pick<[number, number]>([[2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [4, 1], [4, 2], [2, 0], [3, 0]]);
    const less = r.int(1, 5);
    const more = r.pick([true, false]);
    const [reds, whites] = more ? [less + gap, less] : [less, less + gap];
    const big = k ** gap;
    return frac(`袋 A は赤 ${k} 個と白 1 個、袋 B は赤 1 個と白 ${k} 個です。はじめは $${fr(1, 2)}$ ずつです。1 個出して戻すのをくり返すと、赤が ${reds} 回、白が ${whites} 回でした。A の確率は？`, [more ? big : 1, big + 1], `A と B の比は、赤 1 回で ${k} 倍、白 1 回で $${fr(1, k)}$ 倍になります。${gap ? `${less} 回ずつは打ち消し合い、${more ? '赤' : '白'} ${gap} 回分が残ります。比は ${more ? ratio(big, 1) : ratio(1, big)} なので、` : '同じ回数なので、全部打ち消し合います。比は $1 : 1$ のままなので、'}A の確率は $${more ? fr(big, big + 1) : fr(1, big + 1)}$ です。`);
  },
] satisfies Drill;
