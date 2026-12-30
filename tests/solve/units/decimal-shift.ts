import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
/** 10、100、1000 の 0 の数 */
const zeros = (n: number) => { const s = String(n); if (!/^10+$/.test(s)) throw new Error(`10 倍を重ねた数ではない: ${n}`); return s.length - 1; };
/** 小数点を右へ k けた動かした数。k が負なら左へ (1.23 と 2 → 123) */
const move = (n: number, k: number) => Number(`${n}e${k}`);

export default [
  ({ ask, nums: [n, times], fig }) => {
    // 位の表の数字を、位ごとに足し直すと、問いの数になる
    const [ones, , , tenths, , , hundredths] = numbers(fig.label.split('、').join('、 '));
    if (Math.round(n * 100) !== ones * 100 + tenths * 10 + hundredths) throw new Error(`問いと表がちがう: ${ask} ${fig.label}`);
    return move(n, zeros(times));
  },
  ({ ask, nums: [n, one, part] }) => { if (one !== 1) throw new Error(ask); return move(n, -zeros(part)); },
  ({ ask, nums: [now, from], opts }) => only(ask, opts.map((o) => {
    const [a, b] = numbers(o);
    return (o.includes('倍した数') ? move(from, zeros(a)) : move(from, -zeros(b))) === now;
  })),
  // 0.001 が 1000 個で 1。集める数の大きさは、1 が何個でできるかで決まる
  ({ nums: [n, unit] }) => move(n, zeros(Math.round(1 / unit))),
  // まちがえた倍で割って、もとの数に戻してから、正しい倍を掛ける
  ({ nums: [right, wrong, got] }) => move(move(got, -zeros(wrong)), zeros(right)),
] satisfies Solve[];
