import { num, pick, type Drill } from '../lib/drill';
import { Sum } from '../lib/shapes';

const digits = (n: number) => [...String(n)].map(Number);
const join = (ds: number[]) => Number(ds.join(''));

export default [
  // くり上がりが 2 回あるたし算。3 けたと 4 けた
  (r) => {
    const [o, p] = [r.int(4, 9), r.int(4, 9)];
    const [t, u] = [r.int(3, 9), r.int(3, 9)];
    const [o2, t2] = [Math.max(p, 10 - o), Math.max(u, 9 - t)]; // 一の位も十の位も、必ずくり上がる
    const big = r.int(1, 3) === 1 ? [r.int(1, 4), r.int(1, 7)] : [r.int(1, 5)];
    const [a, b] = [join([...big, t, o]), join([r.int(1, 8 - big.at(-1)!), t2, o2])];
    const [one, ten] = [o + o2, 1 + t + t2];
    return num('たし算の筆算です。答えは？', a + b, `一の位は ${o} + ${o2} = ${one} で、1 くり上がります。十の位は 1 + ${t} + ${t2} = ${ten} で、また 1 くり上がります。答えは ${a + b} です。`, { fig: <Sum rows={[String(a), `+ ${b}`, '―']} /> });
  },
  // 十の位が 0 のひき算。百の位から順に借りる
  (r) => {
    const [h, o] = [r.int(3, 9), r.int(0, 6)];
    const [h2, t2, o2] = [r.int(1, h - 2), r.int(1, 8), r.int(o + 1, 9)];
    const [a, b] = [join([h, 0, o]), join([h2, t2, o2])];
    return num('ひき算の筆算です。答えは？', a - b, `十の位が 0 なので、百の位から順に借ります。一の位は ${o + 10} − ${o2} = ${o + 10 - o2}、十の位は 9 − ${t2} = ${9 - t2}、百の位は ${h - 1} − ${h2} = ${h - 1 - h2} で、${a - b} です。`, { fig: <Sum rows={[String(a), `− ${b}`, '―']} /> });
  },
  // 1000 円札のおつり。0 が続くひき算
  (r) => {
    const pay = r.pick([1000, 1000, 2000, 5000]);
    const cost = pay - 1000 + r.int(12, 98, [20, 30, 40, 50, 60, 70, 80, 90]) * 10 + r.int(1, 9);
    const thing = r.pick(['ノートと筆箱', '本', 'おかし', '花']);
    return num(`${thing}の代金は ${cost} 円です。${pay} 円を出すと、おつりは何円？`, pay - cost, `${pay} は、${pay - 1} と 1 に分けると、くり下がり無しで引けます。$${pay - 1} − ${cost} = ${pay - 1 - cost}$ に残りの 1 を足して、${pay - cost} 円です。`, { unit: '円' });
  },
  // 切りのよい数に直して、暗算する。答えの見当もつける
  (r) => {
    if (r.int(1, 3) === 1) {
      const [p, q] = [r.int(3, 5) * 100, r.int(2, 4) * 100];
      const [top, op, v, way] = r.pick([[p, '+', p + q, 1], [p + 400, '−', p + 400 - q, -1]] as const);
      // まちがいは、片方か両方の数を、となりの何百と見た答え。i と j は、そのとき答えが増えるか減るか
      const [i, j] = r.pick([[-1, -1], [1, 1], r.shuffle([-1, 1])]);
      const [a, b] = [top + i * r.int(2, 4), q + way * j * r.int(2, 4)];
      return pick(`$${a} ${op} ${b}$ の答えに、いちばん近いのは？`, [v, v + i * 100, v + (i === j ? 200 : 100) * j], `${a} を ${top}、${b} を ${q} と見ると、$${top} ${op} ${q} = ${v}$ です。先に見当をつけておくと、大きなまちがいに気付けます。`);
    }
    const [near, d] = [r.int(2, 4) * 100, r.int(1, 3)];
    const b = near - d;
    if (r.pick([true, false])) {
      const a = r.int(12, 49) * 10 + r.int(4, 9);
      return num(`$${a} + ${b}$ は？ ${b} を ${near} と見ると、暗算でできます。`, a + b, `$${a} + ${near} = ${a + near}$ です。${d} だけ多く足したので、${d} を引いて ${a + b} です。`);
    }
    const a = near + r.int(12, 49) * 10 + r.int(1, 6);
    return num(`$${a} − ${b}$ は？ ${b} を ${near} と見ると、暗算でできます。`, a - b, `$${a} − ${near} = ${a - near}$ です。${d} だけ多く引いたので、${d} を足して ${a - b} です。`);
  },
  // まちがった筆算を直す
  (r) => {
    if (r.pick([true, false])) {
      const [h, t, o] = [r.int(1, 4), r.int(1, 6), r.int(5, 9)];
      const [h2, t2, o2] = [r.int(1, 4), r.int(1, 8 - t), r.int(10 - o, 9)];
      const [a, b] = [join([h, t, o]), join([h2, t2, o2])];
      return num('この筆算は、まちがっています。正しい答えは？', a + b, `一の位は ${o} + ${o2} = ${o + o2} です。くり上げた 1 を、十の位に足し忘れています。十の位は 1 + ${t} + ${t2} = ${1 + t + t2} なので、${a + b} です。`, { fig: <Sum rows={[String(a), `+ ${b}`, '―', String(a + b - 10)]} /> });
    }
    const [h, t, o] = [r.int(4, 9), r.int(3, 9), r.int(1, 6)];
    const [h2, t2, o2] = [r.int(1, h - 1), r.int(1, t - 1), r.int(o + 1, 9)];
    const [a, b] = [join([h, t, o]), join([h2, t2, o2])];
    const [bh, bt, bo] = digits(b);
    return num('この筆算は、まちがっています。正しい答えは？', a - b, `一の位で、下の ${o2} から上の ${o} を引いてしまっています。十の位から 1 借りると ${o + 10} − ${o2} = ${o + 10 - o2}、十の位は ${t - 1} − ${t2} = ${t - 1 - t2} なので、${a - b} です。`, { fig: <Sum rows={[String(a), `− ${b}`, '―', join([h - bh, t - bt, bo - o]).toString()]} /> });
  },
] satisfies Drill;
