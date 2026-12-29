import { Boxes, DotPlot } from '../lib/charts';
import { num, pick, type Drill, type Rand } from '../lib/drill';

type Five = [number, number, number, number, number];
/** 小さい順に並べたデータの、5 つの値。個数が奇数なら、中央値を除いて 2 つに分ける (中学の教科書の決め方) */
const five = (d: number[]): Five => {
  const mid = (v: number[]) => (v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2);
  const half = Math.floor(d.length / 2);
  return [d[0], mid(d.slice(0, half)), mid(d), mid(d.slice(-half)), d[d.length - 1]];
};
/** 記録の名前、単位、「○ 分以上かかる」の、数より後ろの言い方 */
const KINDS: [string, string, string][] = [['通学時間', '分', '分以上かかる'], ['ハンドボール投げ', ' m', 'm 以上投げた'], ['上体起こし', '回', '回以上できた'], ['漢字テスト', '点', '点以上取った']];
const axis = { from: 0, to: 30, step: 1, label: 5 };
/** 間があく、小さい順の 5 つの値 */
const spread = (r: Rand): Five => {
  const v = [r.int(1, 5)];
  for (let i = 0; i < 4; i++) v.push(v[i] + r.int(3, 6));
  return v as Five;
};

export default [
  // 四分位範囲を読む
  (r) => {
    const [name, unit] = r.pick(KINDS);
    const at = spread(r);
    return num(`ある組の${name}の箱ひげ図です。四分位範囲は何${unit}？`, at[3] - at[1], `四分位範囲は、箱の長さです。第 3 四分位数から第 1 四分位数を引いて、$${at[3]} − ${at[1]} = ${at[3] - at[1]}$`, { unit: unit.trim(), fig: <Boxes {...axis} unit={unit.trim()} rows={[{ five: at }]} /> });
  },
  // データから、箱ひげ図を選ぶ
  (r) => {
    for (;;) {
      const [size, cut] = r.pick([[7, 1], [11, 2]]); // 個数と、第 1 四分位数の番号 (0 から)
      const d = r.some(size, 1, 29).sort((a, b) => a - b);
      const right = five(d);
      const [lo, q1, m, q3, hi] = right;
      const part = (k: number) => Math.round(lo + ((hi - lo) * k) / 4);
      const all: Five[] = [right, [lo, part(1), part(2), part(3), hi], [lo, d[cut + 1], m, d[size - 2 - cut], hi], [lo, q1, d[(size + 1) / 2], q3, hi]];
      if (all.some((a, i) => all.slice(i + 1).some((b) => a.every((v, k) => Math.abs(v - b[k]) < 2)))) continue;
      const rows = r.shuffle(all);
      return pick(`小さい順に並べた ${size} 個の記録です。${d.join('、')}。この記録の箱ひげ図は？`, ['ア', 'イ', 'ウ', 'エ'], `中央値は ${(size + 1) / 2} 番目の ${m} です。前の ${(size - 1) / 2} 個の真ん中が第 1 四分位数で、${q1} です。後ろの ${(size - 1) / 2} 個の真ん中が第 3 四分位数で、${q3} です。`, {
        keep: rows.indexOf(right), fig: <Boxes {...axis} rows={rows.map((v, i) => ({ name: 'アイウエ'[i], five: v }))} />,
      });
    }
  },
  // 3 つの組を比べる
  (r) => {
    const [name, , verb] = r.pick(KINDS);
    const [t, k] = [r.pick([10, 15, 20]), r.pick([1, 2])]; // k は、比べる値の番号 (第 1 四分位数か中央値)
    const row = (hit: boolean): Five => {
      const v: number[] = [];
      v[k] = hit ? t + r.int(0, 2) : t - r.int(2, 4);
      for (let i = k - 1; i >= 0; i--) v[i] = v[i + 1] - r.int(2, 4);
      for (let i = k + 1; i < 5; i++) v[i] = v[i - 1] + r.int(2, 4) + (hit || i > k + 1 ? 0 : 3);
      return v.map((x) => Math.min(Math.max(x, 0), 34)) as Five;
    };
    const ans = r.int(0, 2);
    const names = ['A 組', 'B 組', 'C 組'];
    return pick(`3 つの組の、${name}の記録です。${k === 2 ? '半分' : '4 分の 3 '}以上の人が ${t} ${verb}といえるのは、どの組？`, names, `${k === 2 ? '中央値以上の人は、全体の半分以上います。中央値' : '第 1 四分位数以上の人は、全体の 4 分の 3 以上います。第 1 四分位数'}が ${t} 以上なのは、${names[ans]}だけです。`, {
      keep: ans, fig: <Boxes from={0} to={35} step={1} label={5} rows={names.map((s, i) => ({ name: s, five: row(i === ans) }))} />,
    });
  },
  // ドットプロットから、四分位数を求める
  (r) => {
    for (;;) {
      const size = r.pick([7, 11]);
      const d = Array.from({ length: size }, () => r.int(1, 12)).sort((a, b) => a - b);
      const [, q1, m, q3] = five(d);
      if (q3 - q1 < 3 || m === q1 || m === q3 || d.some((v) => d.filter((w) => w === v).length > 3)) continue;
      const [half, k] = [(size - 1) / 2, (size + 1) / 4];
      return num(`${size} 人の、小テストの得点です。第 1 四分位数と第 3 四分位数は？`, [q1, q3], `中央値は、小さいほうから ${half + 1} 番目です。その前の ${half} 人の真ん中は ${k} 番目の ${q1} 点、後ろの ${half} 人の真ん中は ${size + 1 - k} 番目の ${q3} 点です。`, {
        parts: [['第 1 四分位数', '点'], ['第 3 四分位数', '点']], fig: <DotPlot values={d} from={0} to={12} step={1} unit="点" />,
      });
    }
  },
  // 箱の長さは、人数ではない
  (r) => {
    const people = r.pick([32, 36, 40, 120, 200]);
    const [lo, q1] = [r.int(1, 4), r.int(7, 10)];
    const m = q1 + r.int(2, 4);
    const q3 = m + r.int(6, 8);
    const hi = q3 + r.int(4, 6);
    const [right, why] = r.pick([
      [`${q1} 分から ${q3} 分までに、約半分の人が入る`, '箱には、真ん中の約半分の人が入ります。'],
      [`${q3} 分以上の人は、約 4 分の 1 いる`, `第 3 四分位数の ${q3} 分より上には、約 4 分の 1 の人が入ります。`],
      [`${q1} 分以下の人は、約 4 分の 1 いる`, `第 1 四分位数の ${q1} 分より下には、約 4 分の 1 の人が入ります。`],
    ]);
    return pick(`${people} 人の通学時間の箱ひげ図です。読み取れることは？`, [right, `${m} 分から ${q3} 分までの人は、${q1} 分から ${m} 分までの人よりずっと多い`, `平均値は、ちょうど ${m} 分`, `${q3} 分以上の人は、約半分いる`], `${why}箱が長い所は、人が多いのではなく、値が散らばっています。`, { fig: <Boxes {...axis} unit="分" rows={[{ five: [lo, q1, m, q3, hi] }]} /> });
  },
] satisfies Drill;
