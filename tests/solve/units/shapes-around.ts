import { numbers, type Asked, type Solve } from '../check';

/** 条件に合うものが、ちょうど 1 つあることを確かめて、その番号を返す */
const only = (ask: string, ok: boolean[]) => {
  if (ok.filter(Boolean).length !== 1) throw new Error(`正しい選択肢が ${ok.filter(Boolean).length} 個: ${ask}`);
  return ok.indexOf(true);
};
const THINGS: Record<string, string[]> = {
  箱: ['辞書', 'レンガ', '冷蔵庫', 'ティッシュの箱'],
  筒: ['茶筒', '缶詰', '乾電池', '丸い柱'],
  ボール: ['サッカーボール', '丸いあめ玉', 'シャボン玉', 'ビー玉'],
};
const kindOf = (thing: string) => {
  const kind = Object.keys(THINGS).find((k) => THINGS[k].includes(thing));
  if (!kind) throw new Error(`形の分からない物: ${thing}`);
  return kind;
};
/** なぞる物と、紙に写る形 */
const FACES: [RegExp, string][] = [
  [/^さいころの/, '真四角'], [/^(ティッシュの箱の底|レンガのいちばん広い所|閉じた辞書の表紙)/, '長四角'], [/^(乾電池|缶詰|茶筒)の底/, '丸'],
];
/** 描いてある点から、形の名前を決める */
const drawn = ({ pts }: Asked['figs'][number]) => {
  if (!pts) return '丸';
  if (pts.length === 3) return '三角';
  const sides = pts.map(([x, y]: number[], i: number) => { const [u, v] = pts[(i + 1) % 4]; return Math.hypot(u - x, v - y); });
  return Math.abs(sides[0] - sides[1]) < 1e-9 ? '真四角' : '長四角';
};
/** 説明の言葉から、作る形がます何個分かを出す */
const cells = (label: string) => {
  const shape = label.split('作る形。')[1];
  const n = numbers(shape);
  if (/かどを上に向けた/.test(shape)) return (n[0] * n[0]) / 2; // かどを通る、外側の四角の半分
  if (/取った、かぎの形/.test(shape)) return n[0] * n[1] - n[2];
  if (/屋根をのせた家/.test(shape)) return n[0] * n[0] + (n[0] * n[1]) / 2;
  if (/船の形/.test(shape)) return ((n[0] + n[1]) * n[2]) / 2;
  if (/ずれた四角/.test(shape)) return n[0] * n[1];
  if (/底も高さも/.test(shape)) return (n[0] * n[0]) / 2;
  if (/山の形の三角/.test(shape)) return (n[0] * n[1]) / 2;
  if (/横もたても/.test(shape)) return n[0] * n[0];
  if (/^横 \d ます、たて \d ますの四角$/.test(shape)) return n[0] * n[1];
  throw new Error(`知らない形: ${shape}`);
};

export default [
  ({ ask, fig, opts }) => { const kind = fig.label.split('の形')[0]; return only(ask, opts.map((o) => kindOf(o) === kind)); },
  ({ ask, figs }) => {
    const face = FACES.find(([re]) => re.test(ask))?.[1];
    if (!face) throw new Error(`面の分からない物: ${ask}`);
    for (const f of figs) if (drawn(f) !== f.label) throw new Error(`図と説明がちがう: ${f.label}`);
    return only(ask, figs.map((f) => f.label === face));
  },
  // 曲がった所があれば転がる向きがあり、平らな所があれば止まる向きがある
  ({ ask, figs }) => only(ask, figs.map(({ label }) => {
    const [flat, curved] = [label.includes('平ら'), label.includes('曲がっている')];
    if (ask.includes('どの向きに置いても転がらない')) return !curved;
    if (ask.includes('どの向きに置いても転がる')) return !flat;
    return flat && curved;
  })),
  // 板 1 枚は、ます半分
  ({ fig }) => cells(fig.label) * 2,
  ({ ask, fig }) => {
    const [rows, cols, left, right, up, down] = numbers(fig.label);
    if (left + 1 + right !== cols || up + 1 + down !== rows) throw new Error(`棚の数が合わない: ${fig.label}`);
    return [(ask.includes('右から') ? right : left) + 1, (ask.includes('下から') ? down : up) + 1];
  },
] satisfies Solve[];
