import type { P2 } from '../lib/charts';
import { look, num, pick, type Drill, type Rand } from '../lib/drill';
import { Cells, Geo, pt, seg, Solid } from '../lib/shapes';
import { range } from '../lib/svg';

/** 頂点の名前と場所 [右, 奥, 上] */
const TOPS: [string, number, number, number][] = [['ア', 0, 1, 1], ['イ', 0, 0, 1], ['ウ', 1, 0, 1], ['エ', 1, 1, 1], ['オ', 0, 1, 0], ['カ', 0, 0, 0], ['キ', 1, 0, 0], ['ク', 1, 1, 0]];
const AT = new Map(TOPS.map(([name, ...p]) => [name, p]));
/** 辺。2 つの頂点の名前と、向き (0 右、1 奥、2 上) */
const EDGES = ['イウ', 'アエ', 'カキ', 'オク', 'アイ', 'エウ', 'オカ', 'クキ', 'アオ', 'イカ', 'ウキ', 'エク'].map((name, i) => ({ name, way: Math.floor(i / 4) }));
/** 面。4 つの頂点の名前と、面に垂直な向き、その向きでの場所 */
const FACES = [['イカキウ', 1, 0], ['アオクエ', 1, 1], ['アオカイ', 0, 0], ['エクキウ', 0, 1], ['オカキク', 2, 0], ['アイウエ', 2, 1]].map(([name, way, side]) => ({ name: name as string, way: way as number, side: side as number }));
const inside = (edge: string, f: { way: number; side: number }) => [...edge].every((v) => AT.get(v)![f.way] === f.side);

/** 頂点に名前を付けた、直方体の見取図 */
function Box({ size: [a, b, c] }: { size: [number, number, number] }) {
  const at = (v: string): P2 => { const [x, y, z] = AT.get(v)!; return [x * a + y * b * 0.5, z * c + y * b * 0.36]; };
  const [w, h] = [a + b * 0.5, c + b * 0.36];
  return <Geo box={[-0.4, -0.4, w + 0.4, h + 0.4]} max={215} label="直方体の見取図。手前の面は、左上から左まわりに イ、カ、キ、ウ。その奥の面は、左上から左まわりに ア、オ、ク、エ" items={[
    ...EDGES.map(({ name }) => seg(at(name[0]), at(name[1]), name.includes('オ') ? { c: 'blue', dash: true, w: 1.5 } : { c: 'blue' })),
    // 名前は、辺の通らない側に置く
    ...TOPS.map(([name, x, , z]) => pt(at(name), name, { none: true, d: [x ? 12 : -12, (z && name !== 'ウ') || name === 'オ' ? 8 : -8] })),
  ]} />;
}
const sizeOf = (r: Rand): [number, number, number] => [r.int(4, 6), r.int(3, 5), r.int(3, 4)];

/** 立方体の展開図、11 種類。上の段から、ますのある所を書く */
const NETS = ['#---/####/#---', '#---/####/-#--', '#---/####/--#-', '#---/####/---#', '-#--/####/-#--', '-#--/####/--#-', '##--/-###/-#--', '##--/-###/--#-', '##--/-###/---#', '##--/-##-/--##', '###--/--###'];
/** 正方形 6 つでも、立方体にならない形 */
const FAKES = ['##--/####', '#-#-/####', '#--#/####', '-##-/####', '#####/#----', '#####/--#--', '#####/-#---', '##-/###/#--', '##-/###/-#-', '#--/###/#--/#--', '##-/##-/-##', '###/#--/##-'];
const read = (s: string): P2[] => s.split('/').flatMap((row, y) => [...row].flatMap((c, x): P2[] => (c === '#' ? [[x, y]] : [])));
/** 回したり、裏返したりする。左上をそろえ、上の段から並べる */
const turn = (at: P2[], times: number, flip: boolean): P2[] => {
  let out = at.map(([x, y]): P2 => [flip ? -x : x, y]);
  for (let i = 0; i < times; i++) out = out.map(([x, y]) => [-y, x]);
  const [left, top] = [Math.min(...out.map((p) => p[0])), Math.min(...out.map((p) => p[1]))];
  return out.map(([x, y]): P2 => [x - left, y - top]).sort((p, q) => p[1] - q[1] || p[0] - q[0]);
};
const spin = (r: Rand, s: string) => turn(read(s), r.int(0, 3), r.pick([true, false]));
const rowsOf = (at: P2[]) => range(0, Math.max(...at.map((p) => p[1]))).map((y) => `${y + 1} 段目は左から ${at.filter((p) => p[1] === y).map((p) => p[0] + 1).join('・')} 番目`).join('、');
/** ますの上で立方体を転がし、底に来る面の番号を出す。0 と 1、2 と 3、4 と 5 が向かい合う面 */
const roll = (at: P2[]) => {
  const out: number[] = [];
  const go = (i: number, [d, u, e, w, s, n]: number[]) => {
    out[i] = d;
    at.forEach(([x, y], k) => {
      if (out[k] !== undefined) return;
      const step = `${x - at[i][0]},${y - at[i][1]}`;
      if (step === '1,0') go(k, [e, w, u, d, s, n]);
      if (step === '-1,0') go(k, [w, e, d, u, s, n]);
      if (step === '0,1') go(k, [s, n, e, w, u, d]);
      if (step === '0,-1') go(k, [n, s, e, w, d, u]);
    });
  };
  go(0, [0, 1, 2, 3, 4, 5]);
  return out;
};

export default [
  // 同じ長さの辺が 4 本ずつ
  (r) => {
    const [a, b, c] = r.some(3, 3, 9);
    const cube = r.int(1, 4) === 1;
    if (cube) return num(`1 辺が ${a} cm の立方体を、ひごで作ります。ひごは、全部で何 cm 要る？`, a * 12, `立方体の辺は 12 本で、長さはどれも同じです。$${a} × 12 = ${a * 12}$`, { unit: 'cm', fig: <Solid kind="box" size={[a, a, a]} names={[`${a} cm`]} label={`1 辺が ${a} cm の立方体`} /> });
    return num('この直方体を、ひごで作ります。ひごは、全部で何 cm 要る？', (a + b + c) * 4, `直方体の辺は 12 本で、同じ長さの辺が 4 本ずつあります。$(${a} + ${b} + ${c}) × 4 = ${(a + b + c) * 4}$`, { unit: 'cm', fig: <Solid kind="box" size={[a, b, c]} names={[`${a} cm`, `${b} cm`, `${c} cm`]} label={`たて ${b} cm、横 ${a} cm、高さ ${c} cm の直方体`} /> });
  },
  // 辺と辺の、平行と垂直。離れた辺まで数えないように、垂直は「交わる」辺だけを聞く
  (r) => {
    const e = r.pick(EDGES);
    const para = r.pick([true, false]);
    const list = EDGES.filter((v) => v !== e && (para ? v.way === e.way : v.way !== e.way && [...v.name].some((k) => e.name.includes(k)))).map((v) => v.name);
    return num(`辺 ${e.name} ${para ? 'に平行な' : 'と垂直に交わる'}辺は、いくつある？`, list.length, para
      ? `直方体では、同じ向きの辺が 4 つずつあり、たがいに平行です。辺 ${e.name} と平行なのは、辺 ${list.join('、辺 ')} の ${list.length} つです。`
      : `辺 ${e.name} の両はしの頂点で、2 つずつの辺が垂直に交わります。辺 ${list.join('、辺 ')} の ${list.length} つです。`, { unit: 'つ', fig: <Box size={sizeOf(r)} /> });
  },
  // 面と辺、面と面の関係
  (r) => {
    const f = r.pick(FACES);
    const fig = <Box size={sizeOf(r)} />;
    const kind = r.int(1, 3);
    const upright = EDGES.filter((e) => e.way === f.way);
    const within = EDGES.filter((e) => inside(e.name, f));
    const beside = EDGES.filter((e) => e.way !== f.way && !inside(e.name, f));
    if (kind === 1) {
      const right = FACES.find((g) => g.way === f.way && g !== f)!;
      return pick(`面 ${f.name} と平行な面は？`, [right, ...r.shuffle(FACES.filter((g) => g.way !== f.way)).slice(0, 3)].map((g) => `面 ${g.name}`), `直方体では、向かい合う面が平行です。面 ${f.name} の向かいは、面 ${right.name} です。となり合う 4 つの面とは、垂直になります。`, { fig });
    }
    const [right, wrong] = kind === 2 ? [r.pick(upright), [...r.shuffle(within).slice(0, 2), r.pick(beside)]] : [r.pick(beside), [...r.shuffle(upright).slice(0, 2), r.pick(within)]];
    return pick(`面 ${f.name} に${kind === 2 ? '垂直' : '平行'}な辺は？`, [right, ...wrong].map((e) => `辺 ${e.name}`), kind === 2
      ? `面 ${f.name} に垂直な辺は、向かい合う 2 つの面をつなぐ辺です。辺 ${upright.map((e) => e.name).join('、辺 ')} の 4 つがあります。`
      : `面 ${f.name} と向かい合う面の、まわりの辺が平行です。辺 ${beside.map((e) => e.name).join('、辺 ')} の 4 つがあります。`, { fig });
  },
  // 展開図になる形
  (r) => {
    const others = r.shuffle(FAKES).slice(0, 3);
    return look('組み立てると立方体になるのは？', [r.pick(NETS), ...others].map((s, i) => { const at = spin(r, s); return <Cells key={i} at={at} label={`正方形を 6 つつないだ形。${rowsOf(at)}`} />; }), '6 つの面が、重ならずに全部の場所をふさぐ形をさがします。ほかの 3 つは、組み立てると面が重なる所と、ふたの無い所ができます。');
  },
  // 組み立てたときに、向かい合う面
  (r) => {
    const at = spin(r, r.pick(NETS));
    const ids = roll(at);
    const names = ['あ', 'い', 'う', 'え', 'お', 'か'];
    const i = r.int(0, 5);
    const k = ids.findIndex((v) => v === (ids[i] ^ 1));
    const next = names.filter((_, j) => j !== i && j !== k);
    return pick(`この展開図を組み立てて、立方体を作ります。面 ${names[i]} と平行になる面は？`, [names[k], ...r.shuffle(next).slice(0, 3)].map((v) => `面 ${v}`), `組み立てると、面 ${names[i]} のとなりに来るのは、面 ${next.join('、')} の 4 つです。残った面 ${names[k]} が向かい側に来て、平行になります。`, { fig: <Cells at={at} names={names} label={`立方体の展開図。${rowsOf(at)}。上の段の左から順に、${names.join('、')}`} /> });
  },
] satisfies Drill;
