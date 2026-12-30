import type { P2 } from '../lib/charts';
import { look, n, num, type Drill, type Rand } from '../lib/drill';
import { circ, Geo, poly, polar, seg, Solid, type Item } from '../lib/shapes';
import { range, tidy } from '../lib/svg';
import { count, OnGrid, runs, type Blob } from '../plays/leaf-area';

/** 方眼にのせる形。どのますも、入り方がひと目で分かるものを選んである */
const BLOBS: [Blob['kind'], x: number, y: number, a: number, b: number][] = [
  ['leaf', 4.5, 2.5, 2.2, 2.2], ['leaf', 4.4, 2.5, 4, 1.3], ['leaf', 4.5, 2.8, 3, 1.6], ['leaf', 4.5, 2.9, 3.3, 1.7], ['leaf', 4, 2.5, 2.8, 2.3], ['leaf', 4, 2.5, 3.2, 2.1],
  ['pond', 4.4, 2.5, 3.2, 1.3], ['pond', 4.5, 2.9, 2.3, 1.7], ['pond', 4, 2.8, 2.6, 1.6], ['pond', 4.5, 2.7, 2.3, 2], ['pond', 4, 2.5, 2.8, 1.9], ['pond', 4.5, 2.5, 2.3, 2.3], ['pond', 4, 2.7, 2.8, 2.1],
];

/** 多角形のふちを、なだらかにゆらした輪かく。どの辺でも、出た分とへこんだ分は同じくらい */
const wavy = (r: Rand, pts: P2[], size: number): P2[] => {
  let out = pts.flatMap((p, i): P2[] => {
    const q = pts[(i + 1) % pts.length];
    const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
    const side = r.pick([size, -size]) / Math.hypot(dx, dy);
    return range(0, 11).map((k): P2 => { const off = side * Math.sin((k / 6) * Math.PI); return [p[0] + (dx * k) / 12 + dy * off, p[1] + (dy * k) / 12 - dx * off]; });
  });
  const at = (i: number) => out[(i + out.length) % out.length];
  for (let k = 0; k < 3; k++) out = out.map((p, i): P2 => [0, 1].map((j) => (at(i - 1)[j] + p[j] * 2 + at(i + 1)[j]) / 4) as P2);
  return out.map((p) => p.map((v) => +v.toFixed(3)) as P2);
};
const dashed = { c: 'red', dash: true, w: 2.5 } as const;
const land = { c: 'green', fill: 'green' } as const;

export default [
  // 方眼で数える。全部入るますは 1、一部だけ入るますは半分
  (r) => {
    const [kind, x, y, a, b] = r.pick(BLOBS);
    const blob = { kind, x, y, a, b };
    const { full, part } = count(runs(blob, 1, 9));
    const [name, u] = kind === 'leaf' ? ['葉', 'cm²'] : ['湖', 'km²'];
    return num(`1 ますは 1 ${u} です。青は${name}の中に全部入るます、赤は一部だけ入るますです。赤を半分と数えると、${name}の面積は約何 ${u}？`, full + part / 2, `青いますは ${full} 個、赤いますは ${part} 個です。赤は半分と数えるので、$${full} + ${part} ÷ 2 = ${full + part / 2}$`, {
      unit: u,
      fig: <OnGrid blob={blob} w={9} h={6} label={`方眼にのせた${name}。全部入るます (青) は ${full} 個、一部だけ入るます (赤) は ${part} 個`} />,
    });
  },
  // 1 ますの広さが 1 でない方眼
  (r) => {
    const [name, u, s] = r.pick<[string, string, number]>([['池', 'm', 2], ['池', 'm', 5], ['公園', 'm', 10], ['公園', 'm', 20], ['島', 'km', 2], ['島', 'km', 5]]);
    const [full, part] = [r.int(6, 20), r.int(4, 11) * 2];
    const all = full + part / 2;
    return num(`${name}の図を、1 ますの 1 辺が ${s} ${u} の方眼にのせました。全部入るますは ${full} 個、半分と数えるますは ${part} 個です。面積は約何 ${u}²？`, all * s * s, `ますの数は、$${full} + ${part} ÷ 2 = ${all}$ 個分です。1 ますは $${s} × ${s} = ${s * s}$ ${u}² なので、$${all} × ${s * s} = ${all * s * s}$`, { unit: `${u}²` });
  },
  // 知っている形と見て、公式で求める
  (r) => {
    const [name, u] = r.pick([['湖', 'km'], ['池', 'm'], ['島', 'km'], ['公園', 'm']]);
    const kind = r.pick(['三角形', '台形', '平行四辺形', '円']);
    const [w, h] = [r.int(4, 8) * 2, r.int(4, 8)];
    const top = r.int(2, w / 2 - 1) * 2;
    const slant = r.int(2, 3);
    const ask = (more = '') => `${name}を、点線の${kind}と見ます。${more}およその面積は何 ${u}²？`;
    const label = `でこぼこした${name}の輪かくに、点線の${kind}を重ねた図。`;
    if (kind === '円') {
      const a = r.int(2, 10);
      const ring = range(0, 7).map((i) => polar([0, 0], a * 1.03, i * 45));
      return num(ask('円周率は 3.14 とします。'), tidy(a * a * 3.14), `円の面積は、半径 × 半径 × 円周率です。$${a} × ${a} × 3.14 = ${n(a * a * 3.14)}$`, {
        unit: `${u}²`, fig: <Geo box={[-a * 1.1, -a * 1.1, a * 1.1, a * 1.1]} max={210} label={`${label}半径は ${a} ${u}`} items={[poly(wavy(r, ring, a * 0.06), land), circ([0, 0], a, dashed), seg([0, 0], [a, 0], { c: 'red', name: `${a} ${u}` })]} />,
      });
    }
    const shape: P2[] = kind === '三角形' ? [[0, 0], [w, 0], [top, h]] : kind === '台形' ? [[0, 0], [w, 0], [slant + top - 1, h], [slant - 1, h]] : [[0, 0], [w - slant, 0], [w, h], [slant, h]];
    const base = shape[1][0];
    const foot = kind === '三角形' ? top : slant + (kind === '台形' ? 0 : 1);
    const marks: Item[] = [seg([0, 0], [base, 0], { c: 'red', name: `${base} ${u}`, gap: 20 }), seg([foot, h], [foot, 0], { c: 'ink', dash: true, name: `${h} ${u}`, side: kind === '三角形' && top > w / 2 ? 1 : -1 })]; // 高さの字は、広い側に置く
    const [ans, why, told] = kind === '三角形'
      ? [(w * h) / 2, `三角形の面積は、底辺 × 高さ ÷ 2 です。$${w} × ${h} ÷ 2 = ${(w * h) / 2}$`, `底辺 ${w} ${u}、高さ ${h} ${u}`]
      : kind === '台形'
        ? [((top + w) * h) / 2, `台形の面積は、(上底 + 下底) × 高さ ÷ 2 です。$(${top} + ${w}) × ${h} ÷ 2 = ${((top + w) * h) / 2}$`, `上底 ${top} ${u}、下底 ${w} ${u}、高さ ${h} ${u}`]
        : [base * h, `平行四辺形の面積は、底辺 × 高さです。$${base} × ${h} = ${base * h}$`, `底辺 ${base} ${u}、高さ ${h} ${u}`];
    if (kind === '台形') marks.push(seg(shape[2], shape[3], { c: 'red', name: `${top} ${u}`, gap: 20 }));
    return num(ask(), ans, why, { unit: `${u}²`, fig: <Geo box={[-w * 0.05, -h * 0.08, w * 1.05, h * 1.08]} max={230} label={label + told} items={[poly(wavy(r, shape, w * 0.03), land), poly(shape, dashed), ...marks]} /> });
  },
  // 見立てのよしあし。はみ出した所と、足りない所が同じくらいの形を選ぶ
  (r) => {
    const p = r.int(1, 5);
    const [name, shape] = r.pick<[string, P2[]]>([['三角形', [[0, 0], [6, 0], [p, 4]]], ['台形', [[0, 0], [6, 0], [2 + p / 2, 4], [p / 2, 4]]], ['平行四辺形', [[0, 0], [3.4, 0], [6, 4], [2.6, 4]]], ['ひし形', [[0, 2], [3, 0], [6, 2], [3, 4]]]]);
    const turned = r.pick([true, false]) ? shape : shape.map(([x, y]): P2 => [6 - x, 4 - y]);
    const real = wavy(r, turned, 0.22);
    const [cx, cy] = [0, 1].map((i) => turned.reduce((s, q) => s + q[i], 0) / turned.length);
    const by = (k: number) => turned.map(([x, y]): P2 => [tidy(cx + (x - cx) * k), tidy(cy + (y - cy) * k)]);
    const draw = (pts: P2[], label: string) => <Geo w={170} max={130} box={[-1.2, -1, 7.2, 5]} label={label} items={[poly(real, land), poly(pts, dashed)]} />;
    return look('湖の面積を、点線の形と見て求めます。本当の面積に、いちばん近くなるのはどれ？', [
      draw(turned, `点線の${name}が、湖の輪かくとほぼ重なる`), draw([[0, 0], [6, 0], [6, 4], [0, 4]], '点線の長方形が、湖を囲む。四すみに大きなすき間がある'),
      draw(by(0.55), `点線の小さい${name}が、湖の内側に入る。湖が大きくはみ出す`), draw(by(1.35), `点線の大きい${name}が、湖を囲む。まわりにすき間がある`),
    ], 'はみ出した所と、足りない所が、だいたい同じ広さになる形を選びます。大きすぎる形や小さすぎる形では、ずれが大きくなります。');
  },
  // およその容積
  (r) => {
    const [name, deep, wide, tall] = r.pick<[string, number[], number[], number[]]>([['浴そう', [50, 60, 70], [80, 90, 100, 110], [40, 50, 60]], ['クーラーボックス', [20, 30], [40, 50, 60], [30, 40]], ['リュックサック', [10, 20], [30, 40], [40, 50]]]);
    const [a, b, c] = [deep, wide, tall].map((v) => r.pick(v));
    const v = a * b * c;
    return num(`${name}の内側を、たて ${a} cm、横 ${b} cm、${name === '浴そう' ? '深さ' : '高さ'} ${c} cm の直方体と見ます。およその容積は何 L？`, v / 1000, `$${a} × ${b} × ${c} = ${v}$ cm³。1000 cm³ が 1 L なので、$${v} ÷ 1000 = ${v / 1000}$`, {
      unit: 'L', fig: <Solid kind="box" size={[b, a, c]} names={[`${b} cm`, `${a} cm`, `${c} cm`]} label={`たて ${a} cm、横 ${b} cm、高さ ${c} cm の直方体`} />,
    });
  },
] satisfies Drill;
