// 設定と記録の、読み書きと印の付け方
import { describe, expect, it } from 'vitest';
import { nextUnit } from '../src/content/next';
import { addResult, clean, EMPTY, isDone, merge, today } from '../src/lib/store';

describe('設定と記録', () => {
  it('壊れた値は捨てて、使える値だけを残す', () => {
    expect(clean(null)).toEqual(EMPTY);
    expect(clean('x')).toEqual(EMPTY);
    expect(clean({ grade: 'e9', count: 7, theme: 'red', units: [] })).toEqual(EMPTY);
    const good = { grade: 'j2', count: 10, theme: 'dark', units: { 'linear-function': { best: 80, n: 2, at: '2026-12-30' } } };
    expect(clean(good)).toEqual(good);
    expect(clean({ units: { a: { best: 101, n: 1, at: '2026-12-30' }, b: { best: 50, n: 0, at: '2026-12-30' }, c: { best: 50, n: 1, at: 'きょう' }, '<b>': { best: 50, n: 1, at: '2026-12-30' }, d: null } })).toEqual(EMPTY);
  });
  it('いちばん良かった結果を残し、8 割から「できた」になる', () => {
    let s = addResult(EMPTY, 'area', 3, 5, '2026-12-30');
    expect([s.units.area, isDone(s, 'area')]).toEqual([{ best: 60, n: 1, at: '2026-12-30' }, false]);
    s = addResult(s, 'area', 4, 5, '2026-12-31');
    s = addResult(s, 'area', 1, 5, '2027-01-01');
    expect([s.units.area, isDone(s, 'area')]).toEqual([{ best: 80, n: 3, at: '2027-01-01' }, true]);
    expect(EMPTY.units).toEqual({});
  });
  it('ファイルから読んだ記録は、いまの記録に合わせる。消えるものは無い', () => {
    const at = (best: number, n: number, day: string) => ({ best, n, at: `2026-12-${day}` });
    const now = { ...EMPTY, count: 10 as const, units: { area: at(100, 5, '30'), percent: at(80, 1, '29') } };
    const old = clean({ grade: 'e5', count: 20, theme: 'dark', units: { area: at(40, 7, '01'), ratio: at(60, 2, '02') } });
    // 選んであった問題数は変えない。まだ選んでいない学年と色は、ファイルのものにする
    expect(merge(now, old)).toEqual({ grade: 'e5', count: 10, theme: 'dark', units: { area: at(100, 7, '30'), percent: at(80, 1, '29'), ratio: at(60, 2, '02') } });
    expect(merge(EMPTY, old)).toEqual(old);
    expect(merge(now, EMPTY)).toEqual(now);
  });
  it('次の単元は、選んだ学年から先で、まだできていないもの', () => {
    const open = ['count-to-100', 'add-sub-1', 'column-add', 'negative', 'primes'];
    expect(nextUnit(EMPTY, open)).toBe('count-to-100');
    // 学年を選んでいない人には、その前の「数の始まり」からではなく、小学 1 年からすすめる
    expect(nextUnit(EMPTY, ['number-words', ...open])).toBe('count-to-100');
    expect(nextUnit(addResult(EMPTY, 'count-to-100', 5, 5, '2026-12-30'), open)).toBe('add-sub-1');
    const j1 = { ...EMPTY, grade: 'j1' as const };
    expect(nextUnit(j1, open)).toBe('negative');
    expect(nextUnit(addResult(j1, 'negative', 5, 5, '2026-12-30'), open)).toBe('primes');
    // その先が全部できていたら、前に戻る
    expect(nextUnit(addResult(addResult(j1, 'negative', 5, 5, '2026-12-30'), 'primes', 5, 5, '2026-12-30'), open)).toBe('count-to-100');
    // まだ開いていない学年を選んでいたら、最初から
    expect(nextUnit({ ...EMPTY, grade: 'mc' }, open)).toBe('count-to-100');
  });
  it('日付は、端末の時刻で書く', () => expect(today(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05'));
});
