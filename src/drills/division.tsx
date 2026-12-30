import { num, pick, type Drill } from '../lib/drill';
import { Blocks } from '../lib/shapes';

const THINGS = [['いちご', '個', '袋'], ['色紙', '枚', '封筒'], ['鉛筆', '本', '箱']] as const;

export default [
  // 九九 1 回のわり算。1 人分を聞く場合と、何人分かを聞く場合
  (r) => {
    const [a, b] = [r.int(2, 9), r.int(3, 9)];
    const [thing, unit] = r.pick(THINGS);
    const all = a * b;
    return r.pick([true, false])
      ? num(`${thing}が ${all} ${unit}あります。${b} 人で同じ数ずつ分けると、1 人分は何${unit}？`, a, `$□ × ${b} = ${all}$ の □ を、${b} の段の九九でさがします。$${all} ÷ ${b} = ${a}$`, { unit })
      : num(`${thing}が ${all} ${unit}あります。1 人に ${b} ${unit}ずつ配ると、何人に配れる？`, a, `$${b} × □ = ${all}$ の □ を、${b} の段の九九でさがします。$${all} ÷ ${b} = ${a}$`, { unit: '人' });
  },
  // 式に合うお話を選ぶ
  (r) => {
    const [a, b] = [r.int(3, 9), r.int(2, 6)];
    const [thing, unit, bag] = r.pick(THINGS);
    const all = `${a * b} ${unit}の${thing}`;
    const share = r.pick([true, false]);
    return pick(`$${a * b} ÷ ${b}$ で答えが出るお話は？`, [
      share ? `${all}を、${b} 人で同じ数ずつ分ける` : `${all}を、${b} ${unit}ずつ${bag}に入れる`,
      `${all}から、${b} ${unit}を使う`,
      `${all}が入った${bag}を、${b} つ買う`,
    ], `${share ? '1 人分の数' : `${bag}の数`}を求めるのがわり算です。使った残りは $${a * b} − ${b}$、${b} つ買うと $${a * b} × ${b}$ で出します。`);
  },
  // 10 のまとまりごとに分ける
  (r) => {
    const b = r.int(2, 4);
    const [t, o] = [r.int(1, Math.floor(9 / b)), r.int(0, Math.floor(9 / b))];
    const [a, q] = [(t * 10 + o) * b, t * 10 + o];
    return num(`$${a} ÷ ${b}$ は？`, q, `10 の棒 ${t * b} 本を ${b} つに分けると ${t} 本${o ? `、1 の粒 ${o * b} 個を分けると ${o} 個` : ''}です。10 が ${t} つ${o ? `と 1 が ${o} つ` : ''}で、${q} です。`, { fig: <Blocks n={a} /> });
  },
  // あまりのあるわり算
  (r) => {
    const [b, q] = [r.int(3, 9), r.int(2, 9)];
    const rest = r.int(1, b - 1);
    const a = b * q + rest;
    return num(`$${a} ÷ ${b}$ の答えとあまりは？`, [q, rest], `${a} を超えない、いちばん大きい ${b} の段の答えは $${b} × ${q} = ${b * q}$ です。$${a} − ${b * q} = ${rest}$ なので、${q} あまり ${rest} です。`, { parts: [['答え'], ['あまり']] });
  },
  // あまりの扱いを考える
  (r) => {
    const [b, q] = [r.int(3, 6), r.int(4, 9)];
    const rest = r.int(1, b - 1);
    const a = b * q + rest;
    const kind = r.int(0, 2);
    if (kind === 0) return num(`${a} 人が、1 きゃくに ${b} 人ずつ長いすに座ります。全員が座るには、長いすは何きゃく要る？`, q + 1, `$${a} ÷ ${b}$ は ${q} あまり ${rest} です。残りの ${rest} 人にも 1 きゃく要るので、$${q} + 1 = ${q + 1}$`, { unit: 'きゃく' });
    if (kind === 1) return num(`${a} cm のリボンから、${b} cm のリボンは何本とれる？`, q, `$${a} ÷ ${b}$ は ${q} あまり ${rest} です。あまりの ${rest} cm では ${b} cm に足りないので、とれるのは ${q} 本です。`, { unit: '本' });
    return num(`ある数を ${b} で割ると、${q} あまり ${rest} になります。ある数は？`, a, `${b} が ${q} つと、あまりの ${rest} を合わせると、もとの数に戻ります。$${b} × ${q} + ${rest} = ${a}$`);
  },
] satisfies Drill;
