import type { Solve } from '../check';

const SIZE: Record<string, number> = { 兆: 1e12, 億: 1e8, 万: 1e4 };
/** 「8 兆 7000 億」のような書き方を、数にする */
const read = (s: string) => [...s.matchAll(/(\d+) (兆|億|万)/g)].reduce((v, m) => v + Number(m[1]) * SIZE[m[2]], 0);
/** 下から 4 けたずつ区切る。[一, 万, 億, 兆] の順 */
const groups = (s: string) => {
  const out: number[] = [];
  for (let end = s.length; end > 0; end -= 4) out.push(Number(s.slice(Math.max(end - 4, 0), end)));
  return out;
};
/** 大きいほうの単位と、その 1 万分の 1 の単位に分ける */
const split = (v: number, unit: number) => {
  const low = (v % unit) / (unit / 1e4);
  if (!Number.isInteger(low)) throw new Error(`2 つの単位では書ききれない: ${v}`);
  return [Math.floor(v / unit), low];
};

export default [
  // 4 けたずつ区切って、上から 2 つを読む。残りが 0 でなければ、2 つの単位では書けない
  ({ ask }) => {
    const [one, man, oku = 0, cho = 0] = groups(/^\d+/.exec(ask)![0]);
    if (ask.includes('兆と億')) { if (one || man) throw new Error(ask); return [cho, oku]; }
    if (one || cho) throw new Error(ask);
    return [oku, man];
  },
  ({ ask, opts }) => {
    const right = opts.filter((o) => Number(o) === read(ask));
    if (right.length !== 1) throw new Error(`正しい選択肢が ${right.length} 個: ${ask}`);
    return right[0];
  },
  // 1 目もりは 0.1 兆 = 1000 億 (0.1 億 = 1000 万)。左の端から目もりを数える
  ({ fig }) => {
    const count = Math.round((fig.points[0][0] - fig.from) / fig.step);
    return split(fig.from * SIZE[fig.unit] + count * Math.round(fig.step * 10) * (SIZE[fig.unit] / 10), SIZE[fig.unit]);
  },
  ({ ask }) => {
    const times = /を (\d+) 倍/.exec(ask);
    const by = /を (\d+) で割る/.exec(ask);
    const v = times ? read(ask) * Number(times[1]) : read(ask) / Number(by![1]);
    const [high, low] = split(v, ask.includes('兆') ? SIZE.兆 : SIZE.億);
    return low ? [high, low] : high;
  },
  ({ ask }) => read(ask.replace('全部 1 万円札', '')) / 1e4,
] satisfies Solve[];
