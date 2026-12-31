// 単元の練習が、いつも出せる形になっているか。答えの正しさは tests/solve/ で、別の計算と比べる。
// 学校ごとにファイルを分けて、並べて走らせる (段の id の先頭の字の .test.tsx)
import type { VNode } from 'preact';
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';
import '../../src/content/open';
import { UNIT } from '../../src/content/units';
import DrillPart from '../../src/islands/Drill';
import { Plane, type Curve, type P2, type PlaneProps } from '../../src/lib/charts';
import { answer, gcd, graphsOf, isGraph, judge, makeSet, rand, type Drill, type Q } from '../../src/lib/drill';
import { plain, T } from '../../src/lib/math';
import { num } from '../../src/lib/svg';
import { broken, messy, told, wrong } from '../marks';
import { GRAPHS } from './graphs';

const files = import.meta.glob<{ default: Drill }>('../../src/drills/*.tsx', { eager: true });
const DRILLS = Object.entries(files).map(([file, mod]) => [/([\w-]+)\.tsx$/.exec(file)![1], mod.default] as const);
const TIMES = 300;
/** 画面に描いて確かめる回数。残りは、文と答えの形だけを見る */
const DRAWN = 30;
const show = (s: string) => renderToString(<T s={s} />);
/** 同じ問題かどうかを比べる形。図は、部品に渡した値で比べる */
const face = (q: Q) => JSON.stringify([q.ask, q.fig?.props, q.t === 'look' ? q.opts.map((o) => JSON.stringify(o.props)).sort() : q.t === 'pick' ? [...q.opts].sort() : 0]);
/** 計算や書き方のまちがいで出る字。前後の文も返す */
const odd = (seen: string) => { const m = /NaN|undefined|Infinity|\[object|\$/.exec(seen); return m && seen.slice(Math.max(m.index - 80, 0), m.index + 40); };
/** 線が、格子の点 (x, y) を通るか。媒介変数の線と、点を囲む小さい円は、細かく刻んで近さで見る */
const meets = (c: Curve, x: number, y: number) => {
  if ('f' in c) return Math.abs(c.f(x) - y) < 1e-6;
  const [from, to] = c.t;
  return Array.from({ length: 401 }, (_, i) => c.p(from + ((to - from) * i) / 400)).some(([a, b]) => Math.hypot(a - x, b - y) < 0.3);
};

/** 中にある座標平面の図 */
const planes = (v: unknown): PlaneProps[] => {
  if (Array.isArray(v)) return v.flatMap(planes);
  if (!v || typeof v !== 'object' || !('props' in v)) return [];
  const { type, props } = v as VNode<{ children?: unknown }>;
  return type === Plane ? [props as unknown as PlaneProps] : planes(props.children);
};
/** 図の範囲から、はみ出した点。点・線分の端・多角形の角を見る */
const outside = ({ x, y, points = [], segs = [], polys = [] }: PlaneProps) => [...points.map((p) => p.at), ...segs.flatMap(({ a, b }) => [a, b]), ...polys.flatMap((p) => p.at)]
  .filter((at: P2) => [x, y].some(([low, high], i) => at[i] < low - 1e-6 || at[i] > high + 1e-6));

function check(q: Q, draw: boolean) {
  expect([q.ask, q.why].flatMap(broken)).toEqual([]);
  expect(wrong(q.why), q.ask).toEqual([]);
  // わけの中に、答えの数が出てくる
  if (q.t === 'num') for (const v of q.ans) expect(plain(q.why), `${plain(q.ask)}: わけに、答えの ${v} が無い`).toContain(num(v));
  if (q.t === 'frac') expect(plain(q.why), `${plain(q.ask)}: わけに、答えの分数が無い`).toContain(`${Math.abs(q.ans[0])}/${q.ans[1]}`);
  expect(odd([q.ask, q.why, ...(q.t === 'pick' ? q.opts : []), answer(q)].map((v) => (draw ? show(v) : plain(v))).join(' '))).toBeNull();
  expect(messy(`${answer(q)} ${(q.fig?.props as { label?: string } | undefined)?.label ?? ''}`), q.ask).toBeNull();
  if (draw && q.fig) {
    const html = renderToString(q.fig);
    expect([odd(html), messy(told(html))], q.ask).toEqual([null, null]);
  }
  for (const g of planes([q.fig, q.t === 'look' && q.opts])) expect(outside(g), `${q.ask}: 図 (${g.x}、${g.y}) からはみ出す点`).toEqual([]);
  expect(plain(q.ask).length, q.ask).toBeLessThanOrEqual(130);
  expect(plain(q.why).length, q.why).toBeLessThanOrEqual(170);
  expect(q.ask).toMatch(/[？。]$/);
  if (q.t === 'num') {
    // 行列の欄は、スマホの幅に入る 3 列まで。3 列だと欄が細いので、小数は端が隠れる
    if (q.grid) expect([q.grid[0] * q.grid[1], q.grid[1] < 3 || (q.grid[1] === 3 && q.ans.every(Number.isInteger)), q.neg, q.parts, q.unit], q.ask).toEqual([q.ans.length, true, true, undefined, undefined]);
    else expect(q.parts?.length ?? 1, q.ask).toBe(q.ans.length);
    for (const v of q.ans) expect(Math.abs(v * 1e4 - Math.round(v * 1e4)), `${q.ask} → ${v} は、けたが多くて打てない`).toBeLessThan(1e-5);
    if (!q.neg) expect(Math.min(...q.ans), `${q.ask}: 負の数が答えなら neg を付ける`).toBeGreaterThanOrEqual(0);
    expect(judge(q, q.ans.map((v) => String(+v.toFixed(6))))).toBe(true);
  } else if (q.t === 'frac') {
    const [a, b] = q.ans;
    expect(Number.isInteger(a) && Number.isInteger(b) && b > 1 && gcd(a, b) === 1, `${q.ask} → ${a}/${b}`).toBe(true);
    if (!q.neg) expect(a).toBeGreaterThanOrEqual(0);
    expect(judge(q, [String(a), String(b)])).toBe(true);
  } else if (q.t === 'pick') {
    const words = q.opts.map(plain);
    expect(new Set(words).size, words.join(' / ')).toBe(words.length);
    expect(words.length).toBeGreaterThanOrEqual(2);
    expect(q.opts.flatMap(broken)).toEqual([]);
  } else if (q.t === 'look') {
    expect(q.opts.length).toBeGreaterThanOrEqual(2);
    if (draw) {
      const html = q.opts.map((o) => renderToString(o));
      const drawn = html.map((s) => s.replace(/ aria-label="[^"]*"/g, ''));
      expect([odd(drawn.join('')), messy(told(html.join('')))], q.ask).toEqual([null, null]);
      expect(new Set(drawn).size, `${q.ask}: 同じ図の選択肢`).toBe(drawn.length);
    }
  } else if (q.t === 'plot') {
    const all = [];
    for (let x = Math.ceil(q.x[0]); x <= q.x[1]; x++) for (let y = Math.ceil(q.y[0]); y <= q.y[1]; y++) all.push([x, y]);
    const hits = all.filter(([x, y]) => q.on(x, y));
    expect(hits.length, `${q.ask}: 打てる点が足りない`).toBeGreaterThanOrEqual(q.need);
    expect(hits.length).toBeLessThan(all.length / 3);
    // 答え合わせで見せる線が、正しい点を通る
    for (const [x, y] of hits) expect(q.show.some((c) => meets(c, x, y)), `${q.ask}: 見せる線が (${x}, ${y}) を通らない`).toBe(true);
  } else {
    expect(q.ans.length).toBe(q.names.length);
    for (const v of q.ans) expect(v >= 0 && v <= q.max && Number.isInteger(+(v / q.step).toFixed(6)), `${q.ask}: ${v} の高さにできない`).toBe(true);
  }
}

export const checkDrills = (school: string) => describe.each(DRILLS.filter(([id]) => (UNIT.get(id)?.grade ?? 'e')[0] === school))('練習 %s', (id, drill) => {
  it('単元があり、作り方が 5 つ', () => {
    expect(UNIT.has(id)).toBe(true);
    expect(drill.length).toBe(5);
  });
  it.each(drill.map((make, i) => [i + 1, make] as const))('%i 番目の作り方', (_, make) => {
    const r = rand(7);
    const kinds = new Set<string>();
    for (let i = 0; i < TIMES; i++) {
      const q = make(r);
      check(q, i < DRAWN);
      kinds.add(face(q));
    }
    expect(kinds.size, '出る問題の種類が少ない').toBeGreaterThanOrEqual(4);
  });
  it('数がよく変わる', () => {
    const many = drill.filter((make) => { const r = rand(3); return new Set(Array.from({ length: 200 }, () => face(make(r)))).size >= 8; });
    expect(many.length, '8 種類より多く出る作り方').toBeGreaterThanOrEqual(4);
  });
  it('問い方が混ざっている', () => {
    const first = drill.map((make) => make(rand(11)));
    expect(first.filter((q) => q.t === 'pick').length, '選ぶ問題 (pick) は 3 つまで').toBeLessThanOrEqual(3);
    expect(first.filter(isGraph).length, 'グラフの問題 (tests/drills/graphs.ts)').toBeGreaterThanOrEqual(GRAPHS[id] ?? 0);
    expect(first.filter((q) => q.fig || q.t === 'look' || q.t === 'plot' || q.t === 'rods').length, '図のある問題').toBeGreaterThanOrEqual(1);
  });
  it('「グラフの問題だけ」にすると、ほかの問題は出ない', () => {
    const only = graphsOf(drill);
    if (only.length) expect(makeSet(only, 3, 40).filter((q) => !isGraph(q)).map((q) => q.ask)).toEqual([]);
  });
  it('最初の画面が描ける。20 問でも、同じ問題は続かない', () => {
    const html = renderToString(<DrillPart unit={id} from="小学 1 年の算数" name="単元" data={drill} next={[]} />);
    expect(html).toContain('5 問中 1 問目');
    const set = makeSet(drill, 5, 20);
    expect(set.length).toBe(20);
    expect(set.some((q, i) => i > 0 && face(q) === face(set[i - 1]))).toBe(false);
  });
});
