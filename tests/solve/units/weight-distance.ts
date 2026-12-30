import { type Solve } from '../check';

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
/** 測る物の長さの見当 (m) と、まるい物のまわりか */
const LENGTHS: [RegExp, number, boolean][] = [[/教室のたての長さ/, 8, false], [/木のみきのまわりの長さ/, 1, true]];
/** 道具で測れる量と、測れるいちばん大きな量 (m か g)、まるい物に巻けるか */
const toolOf = (name: string): { kind: string; max: number; bends: boolean } => {
  const scale = /^(\d+) kg まで量れるはかり$/.exec(name);
  if (scale) return { kind: '重さ', max: Number(scale[1]) * SIZE.kg, bends: false };
  if (name === 'はかり') return { kind: '重さ', max: Infinity, bends: false };
  if (name === '30 cm のものさし') return { kind: '長さ', max: 0.3, bends: false };
  if (name === 'まきじゃく') return { kind: '長さ', max: 50, bends: true };
  throw new Error(`知らない道具: ${name}`);
};
/** 測る物に合う道具。「いちばん細かく」と聞かれていないのに 2 つ合えば、答えが決まらない */
const tool = (ask: string, opts: string[]) => {
  const weight = /重さが (\d+) (kg|g) ぐらい/.exec(ask);
  const length = LENGTHS.find(([what]) => what.test(ask));
  if (!weight === !length) throw new Error(`何を測るのか分からない: ${ask}`);
  const [kind, size, round] = weight ? ['重さ', Number(weight[1]) * SIZE[weight[2]], false] : ['長さ', length![1], length![2]];
  // 「ぐらい」なので、2 割の余裕があるものだけを合うとする
  const fits = opts.map((name) => ({ name, ...toolOf(name) })).filter((t) => t.kind === kind && t.max >= size * 1.2 && (t.bends || !round)).sort((a, b) => a.max - b.max);
  if (!fits.length || (fits.length > 1 && !ask.includes('いちばん細かく'))) throw new Error(`合う道具が ${fits.length} 個: ${ask} ${opts}`);
  return fits[0].name;
};

export default [
  ({ ask }) => { const at = ask.indexOf('何'); return split(amount(ask.slice(0, at)), ask.slice(at)); },
  // 「4 kg まで量れて、数字は 500 g ごと、その間は 10 目もり。針は 3 kg から 7 目もり進んだ所」
  ({ fig }) => {
    const hit = /^はかり。(.+) まで量れて、数字は (.+) ごと、その間は (\d+) 目もり。針は (0|\d+ k?g)(?: から (\d+) 目もり進んだ所)?$/.exec(fig.label);
    if (!hit) throw new Error(`針が読めない: ${fig.label}`);
    const g = (hit[4] === '0' ? 0 : amount(hit[4])) + (amount(hit[2]) / Number(hit[3])) * Number(hit[5] ?? 0);
    if (g > amount(hit[1])) throw new Error(`針が、量れる重さをこえている: ${fig.label}`);
    return g;
  },
  ({ ask, fig }) => split(amount(fig.label), ask.slice(ask.indexOf('何'))),
  ({ ask, opts }) => {
    if (ask.includes('道具')) return tool(ask, opts);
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
