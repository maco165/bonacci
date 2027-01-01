// 同じ言葉は、サイト全体で同じ書き方にする
import { expect, it } from 'vitest';

const files = import.meta.glob<string>(['../src/**/*.{ts,tsx}', '!../src/content/sources/**'], { query: '?raw', import: 'default', eager: true }); // 出典の題は、もとの書き方のまま
/** [使わない書き方, そろえた書き方] */
const SPELLINGS: [RegExp, string][] = [
  [/例えば/, 'たとえば'],
  [/まん中/, '真ん中'],
  [/違/, 'ちがう・まちがい'],
  [/コンピュータ(?!ー)/, 'コンピューター'],
  [/一目で/, 'ひと目で'],
  [/ならべ|ならんで/, '並べる・並んで'],
];

it('使わない書き方が、残っていない', () => {
  expect(Object.keys(files).length).toBeGreaterThan(400);
  const found = Object.entries(files).flatMap(([file, text]) => text.split('\n').flatMap((line, i) => SPELLINGS.flatMap(([old, now]) => { const m = old.exec(line); return m ? [`${file}:${i + 1} ${m[0]} → ${now}`] : []; })));
  expect(found).toEqual([]);
});
