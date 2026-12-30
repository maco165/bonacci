import { num, type Drill } from '../lib/drill';
import { Clock, Pair } from '../lib/shapes';

const FIVES = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

/** 始めと終わりの時計。渡すのは数だけにする (同じ問題かどうかを、図に渡した値で比べるため) */
const Two = ({ from, to }: { from: [number, number]; to: [number, number] }) => <Pair figs={[from, to].map(([h, m]) => <Clock key={h} h={h} m={m} />)} names={['始めた時刻', '終わった時刻']} />;

export default [
  // 分と秒
  (r) => {
    const [m, s] = [r.int(1, 4), r.int(5, 55)];
    const v = m * 60 + s;
    const what = r.pick(['この曲の長さ', 'なわとびを続けた時間', '校庭を走った時間']);
    return r.pick([true, false])
      ? num(`${what}は ${m} 分 ${s} 秒です。何秒？`, v, `${m === 1 ? '1 分は 60 秒です。' : `1 分は 60 秒なので、${m} 分は $60 × ${m} = ${m * 60}$ 秒です。`}$${m * 60} + ${s} = ${v}$`, { unit: '秒' })
      : num(`${what}は ${v} 秒です。何分何秒？`, [m, s], `60 秒で 1 分です。${v} から 60 を ${m} 回取ると ${s} 残るので、${m} 分 ${s} 秒です。`, { parts: [['', '分'], ['', '秒']] });
  },
  // 何分後の時刻
  (r) => {
    const [h, m] = [r.int(1, 11), r.pick([35, 40, 45, 50, 55])];
    const left = 60 - m;
    const add = left + r.pick([5, 10, 15, 20, 25]);
    return num(`時計の時刻から ${add} 分後は、何時何分？`, [h + 1, add - left], `今は ${h} 時 ${m} 分です。${h + 1} 時まで ${left} 分なので、残りの $${add} − ${left} = ${add - left}$ 分を進めて、${h + 1} 時 ${add - left} 分です。`, { parts: [['', '時'], ['', '分']], fig: <Clock h={h} m={m} /> });
  },
  // 2 つの時刻の間
  (r) => {
    const [h, a, b] = [r.int(1, 11), r.pick([25, 35, 40, 45, 50, 55]), r.pick([5, 10, 15, 20])];
    return num('本を、左の時刻から右の時刻まで読みました。何分読んだ？', 60 - a + b, `左は ${h} 時 ${a} 分、右は ${h + 1} 時 ${b} 分です。${h + 1} 時までが ${60 - a} 分、そのあとが ${b} 分で、合わせて ${60 - a + b} 分です。`, { unit: '分', fig: <Two from={[h, a]} to={[h + 1, b]} /> });
  },
  // 時間を足して、60 でくり上げる
  (r) => {
    const a = r.pick(FIVES.filter((v) => v >= 25));
    const b = r.pick(FIVES.filter((v) => v > 60 - a));
    const [x, y, did] = r.pick([['国語に', '算数に', '使いました'], ['行きに', '帰りに', '歩きました'], ['午前に', '午後に', '練習しました']]);
    return num(`${x} ${a} 分、${y} ${b} 分${did}。合わせて何時間何分？`, [1, a + b - 60], `$${a} + ${b} = ${a + b}$ 分です。60 分を 1 時間にくり上げると、残りは $${a + b} − 60 = ${a + b - 60}$ 分なので、1 時間 ${a + b - 60} 分です。`, { parts: [['', '時間'], ['', '分']] });
  },
  // さかのぼって、出る時刻を求める
  (r) => {
    const [h, m] = [r.int(8, 11), r.pick([5, 10, 15, 20])];
    const need = m + r.pick([5, 10, 15, 20, 25, 30, 35]);
    const place = r.pick(['駅', '図書館', '公園', '体育館']);
    return num(`${place}まで ${need} 分かかります。${h} 時 ${m} 分に着くには、何時何分に出ればよい？`, [h - 1, 60 - (need - m)], `着く時刻から ${need} 分戻ります。${m} 分戻ると ${h} 時で、残りは $${need} − ${m} = ${need - m}$ 分です。${h} 時の ${need - m} 分前は、${h - 1} 時 ${60 - (need - m)} 分です。`, { parts: [['', '時'], ['', '分']] });
  },
] satisfies Drill;
