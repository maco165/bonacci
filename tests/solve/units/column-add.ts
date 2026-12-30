import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
const tens = (n: number) => Math.floor(n / 10);
const ones = (n: number) => n % 10;

export default [
  ({ ask, nums: [a, b], fig }) => {
    if (fig.label !== `筆算。${a}、+ ${b}、${'□'.repeat(String(a + b).length)}`) throw new Error(`問いと図がちがう: ${ask} ${fig.label}`);
    return a + b;
  },
  ({ ask, nums: [a, b], fig }) => {
    if (fig.label !== `筆算。${a}、− ${b}、${'□'.repeat(fig.rows.at(-1).length)}` || a <= b) throw new Error(`問いと図がちがう: ${ask} ${fig.label}`);
    return a - b;
  },
  ({ ask, nums: [a, b, c, round] }) => {
    if (round !== 100 || ![a + b, b + c, a + c].includes(100)) throw new Error(`100 になる組が無い: ${ask}`);
    return a + b + c;
  },
  // 3 つのまちがいを、それぞれまねて計算し、書いてある答えになるものを選ぶ
  ({ ask, fig, opts }) => {
    const [a, b, wrote] = numbers(fig.label);
    const slipped = fig.label.includes('十の位にそろえて書いてある');
    if (wrote === a + b || slipped !== (b < 10)) throw new Error(`まちがった筆算になっていない: ${fig.label}`);
    const made: Record<string, number> = {
      '位をそろえて書いていない': slipped ? a + b * 10 : NaN,
      'くり上げないで、2 けたのまま書いた': ones(a) + ones(b) > 9 ? Number(`${tens(a) + tens(b)}${ones(a) + ones(b)}`) : NaN,
      'くり上げた 1 を、足していない': ones(a) + ones(b) > 9 ? (tens(a) + tens(b)) * 10 + ones(ones(a) + ones(b)) : NaN,
    };
    return only(`${ask} ${fig.label}`, opts.map((o) => { if (!(o in made)) throw new Error(o); return made[o] === wrote; }));
  },
  // 逆にたどる
  ({ ask, nums: [moved, now] }) => {
    if (/もらうと、全部で/.test(ask) && now > moved) return now - moved;
    if (/(使う|あげる|食べる)と、残りは/.test(ask)) return now + moved;
    throw new Error(ask);
  },
] satisfies Solve[];
