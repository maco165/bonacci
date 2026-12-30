import { n, num, pick, type Drill } from '../lib/drill';
import { Geo, poly, seg, txt } from '../lib/shapes';

/** 1 の位が 0 でない 2 けたの整数。10 で割って、小数にする */
const TENS = [20, 30, 40, 50, 60, 70, 80, 90];
/** 掛けると、きりのよい数になる 2 つ */
const NICE = [[25, 100, 4, 1], [25, 10, 4, 10], [125, 100, 8, 10], [125, 1000, 8, 1], [5, 10, 2, 1], [2, 10, 5, 1], [15, 10, 2, 3]].map(([a, by, b, whole]) => [a / by, b, whole]);
/** 2 本の数直線。上が重さ、下が長さ。長さ len の所が part、1 の所が □ */
const twin = (len: number, part: number) => {
  const wide = 18 / Math.max(1, len);
  return (
    <Geo box={[0, 0, 20, 4]} max={120} label={`2 本の数直線。長さが ${n(len)} m の所は ${n(part)} kg、長さが 1 m の所は □ kg`} items={[
      poly([[0, 1.2], [wide * len, 1.2], [wide * len, 2.8], [0, 2.8]], { c: 'red', fill: 'red' }),
      seg([0, 2.8], [20, 2.8], { c: 'blue' }),
      seg([0, 1.2], [20, 1.2], { c: 'blue' }),
      ...[[0, '0', '0'], [wide * len, `${n(part)} kg`, `${n(len)} m`], [wide, '□ kg', '1 m']].flatMap(([x, up, low]) => [seg([+x, 1.2], [+x, 2.8], { w: 1.5 }), txt([+x, 3.7], String(up)), txt([+x, 0.3], String(low))]),
    ]} />
  );
};

export default [
  // 整数にして計算し、小数点を戻す
  (r) => {
    const [a, b] = [r.int(12, 48, TENS), r.pick([r.int(3, 9), r.int(12, 25, TENS)])];
    return num(`$${n(a / 10)} × ${n(b / 10)}$ は？`, (a * b) / 100, `両方を 10 倍すると $${a} × ${b} = ${a * b}$ です。10 倍を 2 回したので、100 で割ります。答えは ${n((a * b) / 100)} です。`);
  },
  // 1 より大きいか小さいかで、答えの大きさを見る
  (r) => {
    const v = r.int(12, 98, TENS) / 10;
    const [small, big] = [r.int(2, 9) / 10, r.int(12, 25, TENS) / 10];
    const [less, by] = [r.int(0, 1) === 1, r.int(0, 1) === 1];
    const [times, over] = [(k: number) => `$${n(v)} × ${n(k)}$`, (k: number) => `$${n(v)} ÷ ${n(k)}$`];
    const right = less === by ? small : big;
    return pick(`計算しないで選びます。答えが ${n(v)} より${less ? '小さく' : '大きく'}なるのは、どれ？`, [by ? times(right) : over(right), times(less ? big : small), over(less ? small : big), times(1)], `${by ? `${n(right)} 倍は、1 倍${less ? 'に足りません' : 'をこえます'}。1 より${less ? '小さい' : '大きい'}数を掛けると、もとの数より${less ? '小さく' : '大きく'}なります。` : `1 より${less ? '大きい' : '小さい'}数で割ると、もとの数より${less ? '小さく' : '大きく'}なります。掛けるときとは反対です。`}1 を掛けると、もとの数のままです。`);
  },
  // 1 m あたりへ戻す。小数で割る意味
  (r) => {
    const len = r.pick([4, 5, 6, 8, 12, 14]);
    const one = r.int(12, 48, TENS);
    const part = (one * len) / 100;
    return num(`${n(len / 10)} m の重さが ${n(part)} kg の棒があります。この棒 1 m の重さは何 kg？`, one / 10, `1 m の重さを □ kg とすると、$□ × ${n(len / 10)} = ${n(part)}$ です。$${n(part)} ÷ ${n(len / 10)} = ${n(one / 10)}$`, { unit: 'kg', fig: twin(len / 10, part) });
  },
  // 計算のきまりは、小数でも成り立つ
  (r) => {
    if (r.int(0, 1)) {
      const [[a, b, whole], v] = [r.pick(NICE), r.int(12, 98, TENS) / 10];
      return num(`くふうして計算します。$${n(a)} × ${n(v)} × ${b}$ は？`, v * whole, `掛ける順番を変えても、答えは同じです。先に $${n(a)} × ${b} = ${whole}$ とすると、$${n(v)} × ${whole} = ${n(v * whole)}$`);
    }
    const [a, v] = [r.int(12, 88, TENS), r.int(12, 48, TENS) / 10];
    return num(`くふうして計算します。$${n(a / 10)} × ${n(v)} + ${n((100 - a) / 10)} × ${n(v)}$ は？`, v * 10, `どちらも ${n(v)} を掛けているので、先にまとめます。$(${n(a / 10)} + ${n((100 - a) / 10)}) × ${n(v)} = 10 × ${n(v)} = ${n(v * 10)}$`);
  },
  // あまりは、0.1 が何個分かで考える
  (r) => {
    const [size, bottles] = [r.int(3, 8), r.int(3, 8)];
    const rest = r.int(1, size - 1);
    const all = size * bottles + rest;
    return num(`${n(all / 10)} L のお茶を、${n(size / 10)} L ずつ水とうに入れます。${n(size / 10)} L 入りの水とうは何本できて、何 L あまる？`, [bottles, rest / 10], `0.1 L が何個分かで考えると、$${all} ÷ ${size}$ は ${bottles} あまり ${rest} です。あまりは 0.1 L が ${rest} 個分で、${n(rest / 10)} L です。$${n(size / 10)} × ${bottles} + ${n(rest / 10)} = ${n(all / 10)}$ と確かめられます。`, { parts: [['', '本'], ['あまり', 'L']] });
  },
] satisfies Drill;
