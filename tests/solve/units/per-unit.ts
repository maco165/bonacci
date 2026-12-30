import { numbers, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};

export default [
  // 速さの言い方と、かかった時間の単位が合っていることも見る
  ({ ask, nums: [far, time] }) => {
    const [, unit, , speed] = /^\d+ k?m を \d+ (秒|分|時間)で(走る|歩く).+の速さは、(秒速|分速|時速)何 k?m？$/.exec(ask)!;
    if (unit[0] !== speed[0]) throw new Error(`時間の単位がちがう: ${ask}`);
    return far / time;
  },
  ({ ask, nums: [speed, time], fig }) => {
    const [, one, per, t] = numbers(fig.label);
    if (one !== 1 || per !== speed || t !== time) throw new Error(`問いと図がちがう: ${ask} ${fig.label}`);
    return speed * time;
  },
  // 1 m²、1 km²、1 L で分ける
  ({ ask, nums: [size, all, one] }) => { if (one !== 1 || !/1 (m²|km²|L) あたり/.test(ask)) throw new Error(ask); return all / size; },
  // 1 m² あたりの人数。A の人数 × B の面積と、B の人数 × A の面積で比べる
  ({ ask, fig, opts }) => {
    const [, areaA, menA, areaB, menB] = [0, ...numbers(fig.label.replace(/^2 つの部屋/, ''))];
    const [a, b] = [menA * areaB, menB * areaA];
    return only(ask, opts.map((o) => { if (!['A の部屋', 'B の部屋', 'どちらも同じ'].includes(o)) throw new Error(o); return o === (a > b ? 'A の部屋' : a < b ? 'B の部屋' : 'どちらも同じ'); }));
  },
  // 単位を m と分に、または km と時間にそろえる
  ({ ask, nums: [a, b] }) => {
    if (/^家から駅まで .+ km あります。分速 .+ m で歩くと、何分かかる？$/.test(ask)) return Math.round(a * 1000) / b;
    if (/^時速 .+ km で走るバスは、.+ 分間に何 km 進む？$/.test(ask)) return (a * b) / 60;
    throw new Error(ask);
  },
] satisfies Solve[];
