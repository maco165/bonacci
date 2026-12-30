// 問題の答え・解説・図を、別の計算で確かめる
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';
import { longRun, reach, SHORT } from '../src/islands/Glance';
import QuizPart from '../src/islands/Quiz';
import { MODES, pick, why } from '../src/islands/Rewrite';
import { AFTER, readNumber, SETS, type SetId } from '../src/lib/quiz';
import { PAGES } from '../src/pages';
import { count, piles, signs, strokes, wedges } from './again';

// 計算で正解を出せない選択問題は、正解に入る言葉をここに持つ
const WORDS: Record<string, string> = { '0 が必要になった': '26 と 206', '12 ÷ 0 の答え': '0 を掛けて 12 に戻る数が、1 つも無い', '1 と 60': '終わりの空いた位' };

describe('テーマの問題', () => {
  for (const [set, quiz] of Object.entries(SETS)) {
    quiz.forEach((x, i) => {
      it(`${set} の ${i + 1} 問目`, () => {
        const nums = (x.q.match(/\d+/g) ?? []).map(Number);
        if (x.type === 'num') {
          const [kind, a, b = 0] = x.fig;
          expect(x.ans).toBe(kind === 'match' ? a - b : a);
          if (kind === 'match') {
            expect([nums[0], nums.at(-1)]).toEqual([a, b]);
            expect(x.why).toContain(`余った ${b} 本が、帰っていない ${b} 匹です。${a} 本のうち ${a - b} 本`);
          } else if (kind === 'egypt') {
            const [h, t, o] = signs(a);
            expect(x.why).toContain(`うずまき (100) が ${h} つ、門の形 (10) が ${t} つ、棒 (1) が ${o} 本なので ${h * 100} + ${t * 10} + ${o} = ${a}`);
          } else if (kind === 'stones') {
            const { values, counts } = piles(a, b || 10);
            expect(x.why).toContain(`${values.map((v, k) => `${v} の溝に ${counts[k]} 個`).join('、')}なので、${values.map((v, k) => v * counts[k]).join(' + ')} = ${a} です`);
            expect(nums).toEqual(b ? [b, 1] : []);
          } else {
            const full = a % 5 ? strokes(a) - 1 : strokes(a);
            expect(x.why).toContain(`5 本の束が ${full} つで ${full * 5} 本、残りが ${a - full * 5} 本なので ${a} 本`);
          }
        } else if (x.type === 'build') {
          expect(x.ans).toEqual(signs(x.target));
          expect(nums[0]).toBe(x.target);
          expect(x.why).toContain(x.board ? `100 の溝に ${x.ans[0]} 個、10 の溝に ${x.ans[1]} 個、1 の溝に ${x.ans[2]} 個` : `100 を ${x.ans[0]} つ、10 を ${x.ans[1]} つ、1 を ${x.ans[2]} つ`);
        } else if (x.count) {
          const [h, t, o] = signs(x.count);
          expect(x.opts[x.ans]).toBe(`${h + t + o} 個`);
          expect(new Set(x.opts).size).toBe(x.opts.length);
          expect(nums[0]).toBe(x.count);
          expect(x.why).toContain(`100 が ${h} 個、10 が ${t} 個、1 が ${o} 個で ${h + t + o} 個`);
        } else if (x.bare) {
          const left = (n: string) => n.replaceAll('0', '');
          expect(nums[0]).toBe(x.bare);
          expect(x.opts[x.ans]).toBe(left(`${x.bare}`));
          expect(new Set(x.opts).size).toBe(x.opts.length);
          // わけに挙げた別の数も、0 を書かないと同じになる
          const others = /(\d+) や (\d+) も、0 を書かないと同じ (\d+) です/.exec(x.why)!.slice(1);
          expect(others.map(left)).toEqual([x.opts[x.ans], x.opts[x.ans], x.opts[x.ans]]);
          expect(new Set([...others, `${x.bare}`]).size).toBe(4);
        } else {
          const word = Object.entries(WORDS).find(([q]) => x.q.includes(q))?.[1];
          expect(word, '正解に入る言葉が、この検査に無い').toBeDefined();
          expect(x.opts.flatMap((o, k) => (o.includes(word!) ? [k] : []))).toEqual([x.ans]);
        }
      });
    });
  }
  it('最初の画面に、1 問目の文と図が出ている', () => {
    const html = renderToString(<QuizPart set="tally" />);
    expect(html).toContain(SETS.tally[0].q);
    expect(html).toContain(`${SETS.tally.length} 問中 1 問目`);
    expect(count(/ d="([^"]*)"/.exec(html)![1], /M/g)).toBe(17);
    const board = renderToString(<QuizPart set="zero" />);
    expect(board).toContain(SETS.zero[0].q);
    expect(count(board, /<circle/g)).toBe(8);
  });
  it('終わったあとの行き先が、組ごとにある', () => {
    const paths = PAGES.map((p) => p.path);
    for (const set of Object.keys(SETS) as SetId[]) for (const to of [`themes/${set}/`, `practice/${set}/`, AFTER[set].next[0]]) expect(paths, set).toContain(to);
  });
  it('打った答えの読み取り', () => {
    expect(['17', ' 17 ', '１７', '017'].map(readNumber)).toEqual([17, 17, 17, 17]);
    expect(['', '十七', '17本', '-17', '1.7', '1 7'].map(readNumber)).toEqual([null, null, null, null, null, null]);
  });
});

describe('書きかえの練習', () => {
  const range = (id: string) => {
    const mode = MODES.find((m) => m.id === id)!;
    return Array.from({ length: 999 }, (_, i) => i + 1).filter(mode.ok).map((n) => ({ n, say: mode.say(n), svg: renderToString(<>{mode.show(n)}</>), why: why(id, n) }));
  };
  it('刻み目: 束と残りの数', () => {
    const all = range('tally');
    expect([all[0].n, all.at(-1)!.n]).toEqual([6, 40]);
    for (const { n, say, svg, why } of all) {
      const rest = [...Array(n)].reduce((r) => (r === 4 ? 0 : r + 1), 0);
      const full = (n - rest) / 5;
      expect(say).toBe(`5 本の束が ${full} つと、残り ${rest} 本`);
      expect(why).toBe(`5 本の束が ${full} つで ${full * 5}、残りが ${rest} 本で、${n} です。`);
      expect(count(/ d="([^"]*)"/.exec(svg)![1], /M/g)).toBe(n);
    }
  });
  it('エジプト: 図・読み上げ・わけ', () => {
    for (const { n, say, svg, why } of range('egypt')) {
      const [h, t, o] = signs(n);
      expect(say).toBe(`100 が ${h} つ、10 が ${t} つ、1 が ${o} つ`);
      expect(why).toBe(`${say}で、${n} です。`);
      expect([count(svg, /#eg100"/g), count(svg, /#eg10"/g), count(svg, /#eg1"/g)]).toEqual([h, t, o]);
      expect(h + t + o).toBeLessThanOrEqual(14);
    }
  });
  it('バビロニア: 60 の倍数を出さず、図・読み上げ・わけが合う', () => {
    const all = range('sixty');
    expect(all.some(({ n }) => n % 60 === 0)).toBe(false);
    expect([all[0].n, all.at(-1)!.n]).toEqual([11, 179]);
    for (const { n, say, svg, why } of all) {
      expect([count(svg, /#b10"/g), count(svg, /#b1"/g)], `${n}`).toEqual(wedges(n));
      const said = [...say.matchAll(/(60|1) の枠に、10 が (\d) つと 1 が (\d) つ/g)].reduce((sum, m) => sum + Number(m[1]) * (Number(m[2]) * 10 + Number(m[3])), 0);
      expect(said, say).toBe(n);
      const got = (why.match(/\d+/g) ?? []).map(Number);
      if (n < 60) expect(got[0] * 10 + got[1], why).toBe(n);
      else expect([got[1] * 60, got[2] + got[3], got.at(-1)], why).toEqual([got[2], n, n]);
    }
  });
  it('10 問とも違う数で、出してよい数だけ', () => {
    for (const mode of MODES) {
      for (let k = 0; k < 50; k++) {
        const list = pick(mode);
        expect(new Set(list).size).toBe(10);
        expect(list.every(mode.ok)).toBe(true);
      }
      expect(pick(mode, () => 0.999999).every((n) => n > 0)).toBe(true);
    }
  });
});

describe('ひと目で', () => {
  it('長いほうは、1〜8 本を 2 回ずつ', () => {
    for (let k = 0; k < 30; k++) expect(longRun().map((l) => l.n).sort()).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8]);
    expect(longRun().some((l) => l.grouped)).toBe(false);
  });
  it('短いほうは、束の有る無しで 8 本を比べる', () => {
    expect(SHORT).toEqual([{ n: 3, grouped: false }, { n: 8, grouped: false }, { n: 4, grouped: false }, { n: 8, grouped: true }]);
  });
  it('どこまで当たったか', () => {
    const log = (wrong: number[]) => [1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) => [{ n, grouped: false, said: n }, { n, grouped: false, said: wrong.includes(n) ? n + 1 : n }]);
    expect([reach(log([])), reach(log([5, 7])), reach(log([1])), reach(log([8]))]).toEqual([-1, 4, 0, 7]);
  });
});
