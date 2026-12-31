// 単元の読み物が、決めた形で書けているか
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';
import { DOCS, OLDER, titleOf, unitsOf } from '../src/content/open';
import { UNITS } from '../src/content/units';
import { plain } from '../src/lib/math';
import { startOf, type Play } from '../src/lib/play';
import { Blocks, type Block } from '../src/lib/reading';
import { range } from '../src/lib/svg';
import { broken, chained, messy, told, wrong } from './marks';

const plays = new Map(Object.entries(import.meta.glob<{ default: Play }>('../src/plays/*.tsx', { eager: true })).map(([file, mod]) => [/([\w-]+)\.tsx$/.exec(file)![1], mod.default]));
const words = (b: Block): string[] => (typeof b === 'string' ? [b] : 'h' in b ? [b.h] : 'list' in b ? b.list : 'steps' in b ? b.steps.flatMap(([a, c]) => (c ? [a, c] : [a])) : b.cap ? [b.cap] : []);
/** 計算を確かめる文 */
const sums = (b: Block): string[] => (typeof b === 'object' && 'steps' in b ? [...chained(b.steps.map(([a]) => a)), ...b.steps.flatMap(([, c]) => c ?? [])] : words(b));

describe.each([...DOCS])('読み物 %s', (id, doc) => {
  it('単元があり、題と要約の長さが合う', () => {
    expect(unitsOf(id).length, 'どの単元の read にも無い').toBeGreaterThan(0);
    expect(plain(titleOf(id)).length).toBeLessThanOrEqual(48);
    const lead = plain(doc.lead);
    expect(lead.length, lead).toBeGreaterThanOrEqual(45);
    expect(lead.length, lead).toBeLessThanOrEqual(120);
    expect(lead).toMatch(/。$/);
  });
  it('文に、書きまちがいが無い', () => {
    expect([...[doc.lead, ...doc.body.flatMap(words)].flatMap(broken), ...[doc.lead, ...doc.body.flatMap(sums)].flatMap(wrong)]).toEqual([]);
    const html = renderToString(<Blocks body={doc.body} />);
    expect(/.{0,60}(NaN|undefined|Infinity|\[object|\$)/.exec(html)?.[0]).toBeUndefined();
    expect(messy(told(html))).toBeNull();
    for (const [tag] of html.matchAll(/<svg class="draw"[^>]*>/g)) expect(tag).toMatch(/aria-label="[^"]{2,}"/);
  });
  it('見出しと図があり、長すぎない', () => {
    expect(doc.body.filter((b) => typeof b === 'object' && 'h' in b).length).toBeGreaterThanOrEqual(2);
    expect(doc.body.filter((b) => typeof b === 'object' && ('fig' in b || 'steps' in b)).length).toBeGreaterThanOrEqual(1);
    const size = plain(doc.body.flatMap(words).join('')).length;
    expect(size).toBeGreaterThanOrEqual(250);
    expect(size).toBeLessThanOrEqual(1500);
  });
  it('年や世紀のある段落には、出典がある', () => {
    for (const s of [doc.lead, ...doc.body.flatMap(words)]) if (/紀元前|世紀|(?<![\d.])1[0-9]{3} 年|(?<![\d.])20[0-2]\d 年/.test(plain(s))) expect(s).toMatch(/\[\^\w+\]/);
  });
  it('動く図が、つまみのどこでも描けて、高さが変わらない', () => {
    const play = plays.get(id)!;
    expect(play, `src/plays/${id}.tsx が無い`).toBeDefined();
    const start = startOf(play);
    const states = (play.switches ?? []).reduce<Record<string, number>[]>((all, s) => all.flatMap((v) => s.opts.map((_, i) => ({ ...v, [s.key]: i }))), [start]);
    const draw = (v: Record<string, number>) => renderToString(play.draw(v));
    const box = (html: string) => [...html.matchAll(/viewBox="([^"]+)"/g)].map((m) => m[1]).join();
    let alive = 0;
    for (const v of states) {
      const size = box(draw(v));
      for (const s of play.sliders ?? []) {
        const all = range(s.min, s.max, s.step ?? 1);
        const some = all.length > 40 ? all.filter((_, i) => i % Math.ceil(all.length / 40) === 0 || i === all.length - 1) : all;
        const seen = some.map((x) => {
          const now = { ...v, [s.key]: x };
          const [html, said] = [draw(now), play.say(now)];
          expect(/.{0,60}(NaN|undefined|Infinity|\[object)/.exec(html + said)?.[0]).toBeUndefined();
          expect(messy(told(html))).toBeNull();
          expect([...broken(said), ...wrong(said)]).toEqual([]);
          expect(plain(said).length, said).toBeGreaterThanOrEqual(10);
          expect(plain(said).length, said).toBeLessThanOrEqual(130);
          expect(box(html), `${s.name} を ${x} にすると、図の大きさが変わる`).toBe(size);
          return html;
        });
        if (new Set(seen).size > 1) alive++;
      }
    }
    expect(alive > 0 || new Set(states.map(draw)).size > 1, '動かしても、図が変わらない').toBe(true);
    for (const s of play.sliders ?? []) expect(range(s.min, s.max, s.step ?? 1), `${s.name} の始めの値が、目もりに無い`).toContain(s.start);
  });
});

it('単元の read に、つづりのまちがいが無い (同じ名前の読み物か、まだ無いもの)', () => {
  const known = new Set(UNITS.flatMap((u) => u.read));
  for (const id of DOCS.keys()) expect(known.has(id), id).toBe(true);
  for (const id of OLDER) expect(known.has(id) || id === 'why-four', id).toBe(true);
});
