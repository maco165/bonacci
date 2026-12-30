import { numbers, type Solve } from '../check';

type P3 = [number, number, number];
const NAMES = 'アイウエオカキク';
/** 図の説明から、頂点の場所を [右, 奥, 上] で取る。面の 4 つの頂点は、左上から左まわり (左上 → 左下 → 右下 → 右上) */
const corners = (label: string) => {
  const m = /手前の面は、左上から左まわりに (.)、(.)、(.)、(.)。その奥の面は、左上から左まわりに (.)、(.)、(.)、(.)/.exec(label)!;
  const spots: [number, number][] = [[0, 1], [0, 0], [1, 0], [1, 1]];
  return new Map(m.slice(1).map((name, i) => [name, [spots[i % 4][0], i < 4 ? 0 : 1, spots[i % 4][1]] as P3]));
};
const minus = (a: P3, b: P3) => a.map((v, i) => v - b[i]) as P3;
const dot = (a: P3, b: P3) => a.reduce((s, v, i) => s + v * b[i], 0);
/** 0 でない成分が 1 つだけなら、辺の向き */
const along = (v: P3) => { const on = [0, 1, 2].filter((i) => v[i]); return on.length === 1 ? on[0] : null; };
const letters = (s: string) => [...s].filter((c) => NAMES.includes(c));
const only = <T,>(list: T[], ok: (v: T, i: number) => boolean, about: string) => {
  const right = list.flatMap((v, i) => (ok(v, i) ? [i] : []));
  if (right.length !== 1) throw new Error(`あてはまるものが ${right.length} 個: ${about}`);
  return right[0];
};
/** 展開図の上で立方体を転がし、それぞれのますに来る面の、外向きの向きを調べる。6 つの面が全部ちがえば、組み立てられる */
const roll = (at: [number, number][]) => {
  const back = (v: P3) => v.map((c) => -c) as P3;
  const face = new Map<string, P3>();
  // [下を向く面, 右を向く面, 手前 (図の下) を向く面]
  const go = ([x, y]: [number, number], [d, r, f]: [P3, P3, P3]) => {
    const key = `${x},${y}`;
    if (face.has(key) || !at.some(([a, b]) => a === x && b === y)) return;
    face.set(key, d);
    go([x + 1, y], [r, back(d), f]);
    go([x - 1, y], [back(r), d, f]);
    go([x, y + 1], [f, r, back(d)]);
    go([x, y - 1], [back(f), r, d]);
  };
  go(at[0], [[0, 0, -1], [1, 0, 0], [0, -1, 0]]);
  return at.map(([x, y]) => face.get(`${x},${y}`));
};
/** 「1 段目は左から 2・3 番目、…」を、ますの場所にする */
const cells = (label: string) => [...label.matchAll(/(\d) 段目は左から ([\d・]+) 番目/g)].flatMap(([, row, cols]) => cols.split('・').map((c) => [Number(c) - 1, Number(row) - 1] as [number, number]));

export default [
  // 辺は、たて・横・高さが 4 つずつ
  ({ fig }) => {
    const cube = /^1 辺が (\d+) cm の立方体$/.exec(fig.label);
    const [a, b, c] = cube ? [Number(cube[1]), Number(cube[1]), Number(cube[1])] : numbers(fig.label);
    return (a + b + c) * 4;
  },
  // 平行は、同じ向きの辺を数える (もとの辺は入れない)。垂直は、交わって直角になる辺を数える
  ({ ask, fig }) => {
    const at = corners(fig.label);
    const base = letters(ask.split(' に')[0]);
    const all = letters(NAMES).flatMap((a, i) => letters(NAMES).slice(i + 1).map((b) => [a, b])).filter(([a, b]) => along(minus(at.get(a)!, at.get(b)!)) !== null);
    if (all.length !== 12) throw new Error(`辺が ${all.length} 本`);
    const way = ([a, b]: string[]) => minus(at.get(a)!, at.get(b)!);
    const others = all.filter((e) => !(base.includes(e[0]) && base.includes(e[1])));
    if (ask.includes('平行')) return others.filter((e) => along(way(e)) === along(way(base))).length;
    return others.filter((e) => dot(way(e), way(base)) === 0 && e.some((v) => base.includes(v))).length;
  },
  ({ ask, fig, opts }) => {
    const at = corners(fig.label);
    const base = letters(/^面 (.{4})/.exec(ask)![1]).map((v) => at.get(v)!);
    const flat = (vs: P3[]) => [0, 1, 2].filter((i) => vs.every((v) => v[i] === vs[0][i]));
    const [normal] = flat(base);
    return only(opts, (o) => {
      const vs = letters(o).map((v) => at.get(v)!);
      const [a, b] = vs;
      if (ask.includes('と平行な面')) return flat(vs)[0] === normal && vs[0][normal] !== base[0][normal];
      if (ask.includes('に垂直な辺')) return along(minus(a, b)) === normal;
      if (ask.includes('に平行な辺')) return a[normal] === b[normal] && a[normal] !== base[0][normal];
      throw new Error(ask);
    }, `${ask} ${opts.join(' / ')}`);
  },
  ({ figs }) => only(figs, (f) => {
    const at = cells(f.label);
    if (at.length !== 6 || JSON.stringify([...at].sort()) !== JSON.stringify([...f.at].sort())) throw new Error(`説明と図がちがう: ${f.label}`);
    const faces = roll(at);
    if (faces.some((v) => !v)) throw new Error(`ますが 1 つにつながっていない: ${f.label}`);
    return new Set(faces.map(String)).size === 6;
  }, figs.map((f) => f.label).join(' / ')),
  // 向かい合う面は、外向きの向きが反対になる
  ({ ask, fig, opts }) => {
    const at = cells(fig.label);
    const names = [...fig.label.split('上の段の左から順に、')[1]].filter((c) => 'あいうえおか'.includes(c));
    const faces = roll(at).map((v) => { if (!v) throw new Error(fig.label); return v; });
    if (names.length !== 6 || new Set(faces.map(String)).size !== 6) throw new Error(`立方体にならない: ${fig.label}`);
    const base = faces[names.indexOf(/面 (.) と平行/.exec(ask)![1])];
    return only(opts, (o) => dot(faces[names.indexOf(o.at(-1)!)], base) === -1, `${ask} ${opts.join(' / ')}`);
  },
] satisfies Solve[];
