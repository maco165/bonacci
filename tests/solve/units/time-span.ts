import { type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
/** 針の説明から、12 時から何分たった所かを読む */
const minutes = (label: string) => {
  const hit = /短い針は (\d+)(?: と \d+ の間)?、長い針は (\d+)(?: から (\d) 目もり進んだ所)?$/.exec(label);
  if (!hit) throw new Error(`針の説明が読めない: ${label}`);
  return (Number(hit[1]) % 12) * 60 + (Number(hit[2]) % 12) * 5 + Number(hit[3] ?? 0);
};

export default [
  ({ fig }) => {
    const [left, right] = fig.label.split(' / ').map(minutes);
    return (right - left + 720) % 720;
  },
  ({ ask, nums: [a, b] }) => {
    if (/ 時間 \d+ 分は、何分？$/.test(ask)) return a * 60 + b;
    if (/ 日と \d+ 時間は、合わせて何時間？$/.test(ask)) return a * 24 + b;
    throw new Error(ask);
  },
  // 「◯ 時 ◯ 分に」は時計の針が指すとき、「◯ 分間」「◯ 時間」は長さ
  ({ ask, opts }) => {
    const want = /^「(時刻|時間)」/.exec(ask)![1];
    return only(ask, opts.map((o) => {
      const [point, span] = [/\d 時(?: \d+ 分)?に/.test(o), /\d (?:分間|時間)/.test(o)];
      if (point === span) throw new Error(`時刻とも時間とも決まらない: ${o}`);
      return want === '時刻' ? point : span;
    }));
  },
  ({ ask, nums: [h, m, more], fig }) => {
    if (minutes(fig.label) !== (h % 12) * 60 + m) throw new Error(`問いと図の時刻がちがう: ${ask}`);
    const end = h * 60 + m + more;
    if (end >= 720) throw new Error(`12 時をまたぐ: ${ask}`); // 答えの欄の「午前」「午後」が変わってしまう
    return [Math.floor(end / 60), end % 60];
  },
  // 24 時までの数え方に直して、引く
  ({ ask, nums: [from, to] }) => {
    if (/^午前 \d+ 時に.+、午後 \d+ 時に/.test(ask)) return to + 12 - from;
    if (/^午後 \d+ 時に.+、次の日の午前 \d+ 時に/.test(ask)) return to + 24 - (from + 12);
    throw new Error(ask);
  },
] satisfies Solve[];
