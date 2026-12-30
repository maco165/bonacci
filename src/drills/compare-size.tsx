import type { P2 } from '../lib/charts';
import { look, num, pick, type Drill } from '../lib/drill';
import { Cells, Geo, grid, poly, seg, txt } from '../lib/shapes';

type Bar = [from: number, length: number, up?: number];
/** 2 本の棒。up は、右の端が持ち上がる高さ */
const Two = ({ red, blue, label }: { red: Bar; blue: Bar; label: string }) => (
  <Geo box={[0, 0, 12, 4]} w={220} max={110} label={label} items={([[red, 3, 'red'], [blue, 1, 'blue']] as const).map(([[x, len, up = 0], y, c]) => seg([x, y - up / 2], [x + len, y + up / 2], { c, w: 10 }))} />
);
/** ます目の上に置いた、2 本のテープ */
const Tapes = ({ rows }: { rows: [string, number, number][] }) => (
  <Geo box={[-3, 0, 13, 4]} max={150} label={`ます目の上に、左の端のずれたテープが 2 本。${rows.map(([name, , len]) => `${name}のテープは ${len} ます分`).join('、')}`} items={[
    grid([0, 0, 13, 4]),
    ...rows.flatMap(([name, x, len], i) => {
      const y = 2.500 - i * 2;
      return [poly([[x, y], [x + len, y], [x + len, y + 1], [x, y + 1]], { c: i ? 'red' : 'blue', fill: i ? 'red' : 'blue' }), txt([-1.600, y + 0.5], name)];
    }),
  ]} />
);
const PAIRS = ['鉛筆', 'リボン', 'ひも', '棒', 'テープ'];
const PLACES = ['棚', 'ドア', '窓', '机', 'ベッド'];
const POTS = ['やかん', '水とう', '花びん', 'なべ', 'ペットボトル'];

export default [
  (r) => {
    const what = r.pick(PAIRS);
    const [a, b] = r.some(2, 5, 8);
    // ずらしたほうの右の端が、もう片方より先に出る幅。右の端がそろうと、正しい並べ方になってしまう
    const [s, u] = [Math.max(1, b - a) + r.int(1, 2), Math.max(1, a - b) + r.int(1, 2)];
    return look(`赤い${what}と青い${what}の、長さを比べます。正しい並べ方は？`, [
      <Two red={[0.5, a]} blue={[0.5, b]} label={`長さ ${a} と ${b}。左の端がそろっている`} />,
      <Two red={[0.5 + s, a]} blue={[0.5, b]} label={`長さ ${a} と ${b}。赤が、右へ ${s} ずれている`} />,
      <Two red={[0.5, a]} blue={[0.5 + u, b]} label={`長さ ${a} と ${b}。青が、右へ ${u} ずれている`} />,
      <Two red={[0.5, a, 1.600]} blue={[0.5 + u, b]} label={`長さ ${a} と ${b}。赤がななめで、青がずれている`} />,
    ], '片方の端をそろえて、まっすぐ並べます。反対の端が先に出ているほうが、長いと分かります。');
  },
  // 並べられない 2 つを、テープに写して比べる
  (r) => {
    const [p, q] = r.shuffle(PLACES);
    const [a, b] = r.some(2, 4, 9);
    const [x, y] = r.some(2, 0, 4);
    return num(`${p}の幅と${q}の幅を、テープに写しました。ちがいは、ます何個分？`, Math.abs(a - b), `${p}は ${a} 個分、${q}は ${b} 個分です。多いほうから引いて、$${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)}$ 個分です。`, { unit: '個分', fig: <Tapes rows={[[p, x, a], [q, y, b]]} /> });
  },
  // 陣取り。段ごとに、左から何個が赤か
  (r) => {
    const reds = r.pick([3, 4]) === 3 ? [r.int(1, 5), r.int(1, 5), r.int(1, 5)] : [r.int(1, 5), r.int(1, 5), r.int(1, 5), r.int(1, 5)];
    if (reds.reduce((a, b) => a + b, 0) === reds.length * 3) reds[0] = reds[0] === 5 ? 4 : reds[0] + 1;
    const at = reds.flatMap((_, y) => [0, 1, 2, 3, 4, 5].map((x): P2 => [x, y]));
    const hi = at.flatMap(([x, y], i) => (x < reds[y] ? [i] : []));
    const [red, blue] = [hi.length, at.length - hi.length];
    return num('赤と青で、陣取りをしました。広いほうは、ます何個分？', Math.max(red, blue), `同じ大きさのますなので、数で比べられます。赤は ${red} 個、青は ${blue} 個。広いのは${red > blue ? '赤' : '青'}で、${Math.max(red, blue)} 個分です。`, { unit: '個分', fig: <Cells at={at} hi={hi} size={30} label={`同じ大きさのますが、横に 6 個ずつ ${reds.length} 段。${reds.map((n, i) => `${i + 1} 段目は赤 ${n} 個と青 ${6 - n} 個`).join('、')}`} /> });
  },
  (r) => {
    const [a, b] = r.shuffle(POTS);
    const over = r.int(0, 1) === 1;
    return pick(`${a}いっぱいの水を、空の${b}に${over ? '移すと、途中であふれました' : `全部移しました。${b}には、まだ水が入ります`}。多く入るのは？`, [over ? a : b, over ? b : a, 'どちらも同じ'], over ? `${b}がいっぱいになっても、水が残りました。だから、${a}のほうが多く入ります。` : `水を全部移しても、${b}には空きがあります。だから、${b}のほうが多く入ります。`);
  },
  // 自分の手や歩幅は、人によって大きさがちがうので、数だけでは比べられない
  (r) => {
    const [what, own, size, count] = r.pick([['机', '手', '手の大きさ', 'つ分'], ['棚', '手', '手の大きさ', 'つ分'], ['窓', '手', '手の大きさ', 'つ分'], ['部屋', '歩幅', '歩幅', '歩分'], ['庭', '歩幅', '歩幅', '歩分']] as const);
    const n = r.int(4, 8);
    const m = n + r.int(1, 2);
    return pick(`${what}の横の長さを、それぞれ自分の${own}で測りました。A さんの${what}は ${n} ${count}、B さんの${what}は ${m} ${count}です。どちらが長い？`, ['これだけでは、分からない', 'B さん。数が大きいから', 'A さん。数が小さいから'], `${size}は、人によってちがいます。同じ物で測らないと、数の大きさでは比べられません。`);
  },
] satisfies Drill;
