import { numbers, type Solve } from '../check';
import { must } from '../j1-calc';

/** 角の数を表す漢字 */
const KANJI: Record<string, number> = { 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 十二: 12 };

export default [
  // 半回転の 180° から、間の角 (向かい側と同じ大きさ) と、もう 1 つの角を引く
  ({ fig }) => { const [a, b] = [...fig.label.matchAll(/(\d+)°/g)].map((m) => Number(m[1])); must(a + b < 180, '半回転に収まるか'); return 180 - a - b; },
  // 向かい合う角は等しく、平行なら同じ側の角も等しい。左上と右下が 1 組、右上と左下がもう 1 組で、となりどうしは合わせて 180°
  ({ fig }) => {
    const [, at, deg, x] = /上の ℓ との交点の(..)が (\d+)°、下の m との交点の(..)が ∠x/.exec(fig.label)!;
    const kind = (s: string) => (s === '左上' || s === '右下' ? 0 : 1);
    return kind(at) === kind(x) ? Number(deg) : 180 - Number(deg);
  },
  // 残りの内角は 180° − a − b。外角は、それと合わせて 180°
  ({ fig }) => { const [, a, b] = numbers(fig.label); must(a + b < 180, '三角形になるか'); return 180 - (180 - a - b); },
  ({ ask, nums, fig }) => {
    const name = /(\S+?)角形の、内角の和/.exec(ask)?.[1];
    if (!name) { must(Number.isInteger(360 / nums[1]) && 360 / nums[1] >= 3, '正多角形があるか'); return 360 / nums[1]; } // 外角の和は 360°
    must(fig.label.startsWith(`${name}角形を`), '図の形が、問いと同じか');
    return 180 * (KANJI[name] - 2);
  },
  // 折れ曲がった所を通り、ℓ に平行な線を引くと、錯角が 2 つできる
  ({ fig }) => { const [, , a, b] = numbers(fig.label); return a + b; },
] satisfies Solve[];
