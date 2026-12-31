import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { CODES, GRADES } from '../src/content/curriculum';
import { needsOf, nextOf, UNIT, UNITS } from '../src/content/units';
import { GRAPHS } from './drills/graphs';
import { broken } from './marks';

const drills = UNITS.filter((u) => u.grade !== 'o' && u.grade !== 'r');
/** 学習指導要領のある、小・中・高の単元 */
const school = drills.filter((u) => /^[ejm]/.test(u.grade));

test('学習指導要領の内容の項目は、全部どれかの単元に入っている', () => {
  expect(CODES).toHaveLength(110);
  const covered = new Set(UNITS.flatMap((u) => u.code));
  expect(CODES.filter((c) => !covered.has(c))).toEqual([]);
  // 単元の側に、要領に無い項目を書いていない
  expect([...covered].filter((c) => !CODES.includes(c))).toEqual([]);
  // 小・中・高の単元は、要領のどれかの項目に当たる。学年も合う
  for (const u of school) {
    const short = GRADES.find((g) => g.id === u.grade)!.short;
    expect(u.code.some((c) => c.startsWith(short)), u.id).toBe(true);
  }
  // 大学とお金の数学は、要領の外
  for (const u of drills) if (!school.includes(u)) expect(u.code, u.id).toEqual([]);
});

test('どの学校の単元も、練習と答えの検査に入っている', () => {
  for (const head of new Set(drills.map((u) => u.grade[0]))) {
    expect(readFileSync(`tests/drills/${head}.test.tsx`, 'utf-8')).toContain(`checkDrills('${head}');`);
    expect(readFileSync(`tests/solve/${head}.test.ts`, 'utf-8')).toContain(`checkAnswers('${head}');`);
  }
});

test('グラフの問題の数を決めた単元が、全部ある', () => expect(Object.keys(GRAPHS).filter((id) => !UNIT.has(id))).toEqual([]));

test('単元の名前・問い・URL の名前は重ならない', () => {
  for (const key of ['id', 'name', 'ask'] as const) expect(new Set(UNITS.map((u) => u[key])).size, key).toBe(UNITS.length);
  for (const u of UNITS) expect(u.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
});

test('先に要る単元は実在し、先へ進む向きだけにつながっている', () => {
  const at = new Map(UNITS.map((u, i) => [u.id, i]));
  for (const u of UNITS) {
    for (const id of needsOf(u)) {
      expect(UNIT.has(id), `${u.id} が使う ${id}`).toBe(true);
      // 並びの順 (学年の順) で、必ず前にある。だから輪もできない
      expect(at.get(id)!, `${u.id} より前に ${id}`).toBeLessThan(at.get(u.id)!);
      expect(nextOf(id)).toContain(u);
    }
  }
});

test('どの単元も、数の始まりから道がつながっている', () => {
  // 根: 前に何も要らない単元。形・量の入り口だけにある
  const roots = UNITS.filter((u) => !needsOf(u).length).map((u) => u.id);
  expect(roots).toEqual(['tally', 'shapes-around']);
  // 行き止まりは、学年の終わりか、読み物で終わるものだけ
  const ends = UNITS.filter((u) => u.grade !== 'r' && !nextOf(u.id).length);
  for (const u of ends) expect(['o', 'e3', 'e4', 'e6', 'j3', 'm1', 'ma', 'm2', 'mb', 'm3', 'mc', 'e2', 'e5', 'uc', 'ub', 'ua', 'ud', 'fa', 'fb', 'fc', 'fd'], u.id).toContain(u.grade);
});

test('例の部品には、題も説明もある', () => {
  for (const u of UNITS) {
    expect([u.name, u.ask, ...u.ex.flatMap(([text, note]) => [text, note ?? ''])].flatMap(broken), u.id).toEqual([]);
    expect(u.ex.length, u.id).toBeGreaterThan(0);
    for (const [text, note] of u.ex) {
      expect(text.trim(), u.id).not.toBe('');
      expect((text.match(/\$/g) ?? []).length % 2, `${u.id}: ${text}`).toBe(0);
      if (note) expect((note.match(/\$/g) ?? []).length % 2, `${u.id}: ${note}`).toBe(0);
    }
  }
});
