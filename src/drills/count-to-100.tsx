import { NumLine } from '../lib/charts';
import { num, pick, type Drill } from '../lib/drill';
import { Blocks } from '../lib/shapes';
import { C, range, Svg } from '../lib/svg';

/** 横に並んだ丸。at 番目 (左の端が 0) だけ赤い */
const Row = ({ n, at }: { n: number; at: number }) => (
  <Svg h={48} label={`丸が ${n} 個、横に並ぶ。赤い丸は 1 つで、その左に ${at} 個、右に ${n - 1 - at} 個ある`}>
    {range(0, n - 1).map((i) => <circle key={i} cx={170 + (i - (n - 1) / 2) * 32} cy="24" r="12" fill={i === at ? C.red : C.blue} />)}
  </Svg>
);

export default [
  (r) => {
    const [t, o] = [r.int(2, 9), r.int(1, 9)];
    return num('青い棒は、10 個のまとまりです。全部で何個？', t * 10 + o, `10 が ${t} つで ${t * 10}、ばらが ${o} 個です。合わせて ${t * 10 + o} 個です。`, { unit: '個', fig: <Blocks n={t * 10 + o} /> });
  },
  (r) => {
    const n = r.int(7, 10);
    const at = r.int(1, n - 2);
    const [side, before] = r.pick([['左', at], ['右', n - 1 - at]] as const);
    return num(`赤い丸は、${side}から何番目？`, before + 1, `赤い丸の${side}に、${before} 個あります。赤い丸はその次なので、${before + 1} 番目です。`, { unit: '番目', fig: <Row n={n} at={at} /> });
  },
  (r) => {
    const from = r.int(0, 10) * 10;
    const [ten, more] = [r.int(0, 1) * 10, r.int(1, 9)];
    const v = from + ten + more;
    return num('ア の目もりが表す数は？', v, `1 目もりは 1 です。${from + ten} から右へ ${more} 目もり進んだ所なので、${v} です。`, { fig: <NumLine name="数の線" from={from} to={from + 20} step={1} label={10} points={[[v, 'ア']]} /> });
  },
  // 100 の後ろに 8 を書き足して、1008 とするまちがいが多い
  (r) => {
    const k = r.int(2, 9);
    const ask = r.pick([`100 と ${k} を合わせた数は？`, `100 より ${k} 大きい数は？`]);
    return pick(ask, [100 + k, `100${k}`, 100 + k * 10, 10 + k], `100 の次は 101、その次は 102 です。100 から ${k} つ進むと、${100 + k} になります。`);
  },
  // ばらが 10 個より多いときは、新しい束を作る
  (r) => {
    const [t, o] = [r.int(2, 7), r.int(1, 9)];
    return num(`10 円玉が ${t} 枚と、1 円玉が ${10 + o} 枚あります。全部で何円？`, (t + 1) * 10 + o, `1 円玉 10 枚は、10 円玉 1 枚と同じです。10 円玉 ${t + 1} 枚と 1 円玉 ${o} 枚と考えて、${(t + 1) * 10 + o} 円です。`, { unit: '円' });
  },
] satisfies Drill;
