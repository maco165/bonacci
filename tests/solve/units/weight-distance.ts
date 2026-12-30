import { numbers, type Solve } from '../check';

/** g か m を 1 とした、単位の大きさ */
const SIZE: Record<string, number> = { t: 1_000_000, kg: 1000, g: 1, km: 1000, m: 1, cm: 0.01, mm: 0.001 };
/** 「4 kg 880 g」を g で、「1 km 700 m」を m で表す */
const amount = (s: string) => {
  const parts = [...s.matchAll(/(\d+) (kg|km|t|g|m)(?![a-z])/g)];
  if (!parts.length) throw new Error(`量が無い: ${s}`);
  return parts.reduce((sum, [, n, unit]) => sum + Number(n) * SIZE[unit], 0);
};
/** 聞かれた単位の順に分ける。「何 km 何 m？」 */
const split = (v: number, want: string) => {
  const out = [...want.matchAll(/何 (kg|km|t|g|m)(?![a-z])/g)].map(([, unit]) => { const k = Math.floor(v / SIZE[unit]); v -= k * SIZE[unit]; return k; });
  if (v || !out.length) throw new Error(`聞かれた単位では表せない: ${want}`);
  return out;
};

/** 見当。ふだん見聞きする大きさ (g か m) */
const ABOUT: [RegExp, number][] = [
  [/1 円玉/, 1], [/りんご 1 個/, 300], [/米/, 10_000], [/自転車/, 15_000], [/ゾウ/, 6_000_000], [/ダンプカーが運ぶ土/, 10_000_000],
  [/教科書の厚さ/, 0.008], [/プールの長さ/, 25], [/1 時間歩いて/, 4000], [/富士山/, 3776], [/マラソン/, 42_195],
];

export default [
  ({ ask }) => { const at = ask.indexOf('何'); return split(amount(ask.slice(0, at)), ask.slice(at)); },
  // 「4 kg まで量れて、1 目もり 50 g。針は 0 から 67 目もり」
  ({ fig }) => {
    const [max, one, step, from, ticks] = numbers(fig.label);
    if (one !== 1 || from !== 0 || step * ticks > max * 1000) throw new Error(`針が読めない: ${fig.label}`);
    return step * ticks;
  },
  ({ ask, fig }) => split(amount(fig.label), ask.slice(ask.indexOf('何'))),
  ({ ask, opts }) => {
    const found = ABOUT.filter(([what]) => what.test(ask));
    if (found.length !== 1) throw new Error(`見当の表に無い: ${ask}`);
    const shown = Number(/(\d+) □/.exec(ask)![1]);
    const fits = opts.filter((unit) => { const ratio = (shown * SIZE[unit]) / found[0][1]; return ratio > 0.5 && ratio < 2; });
    if (fits.length !== 1) throw new Error(`合う単位が ${fits.length} 個: ${ask}`);
    return fits[0];
  },
  // 全体から、入れ物の分を引く
  ({ ask }) => {
    const [all, box] = ask.split('でした。');
    const rest = amount(all) - amount(box.slice(0, box.indexOf('です。')));
    if (rest <= 0) throw new Error(ask);
    return split(rest, ask.slice(ask.lastIndexOf('何')));
  },
] satisfies Solve[];
