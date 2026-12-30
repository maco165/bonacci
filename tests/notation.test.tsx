// 数の書き方と図。画面の計算とは別のやり方で数え直して、1〜999 を全部比べる
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';
import { Egypt, Match, Sixty, Stones, Symbols, Tally } from '../src/lib/figures';
import { bare, compare, digits, marks, places, roman, sayEgypt, sayStones, sixties, spell, tally } from '../src/lib/notation';
import { count, piles, signs, strokes, wedges } from './again';

const ALL = Array.from({ length: 999 }, (_, i) => i + 1);

describe('1〜999 の書き方', () => {
  it('目で追う数', () => {
    for (const n of ALL) expect(marks(n), `${n}`).toEqual([n, strokes(n), signs(n).reduce((a, b) => a + b), `${n}`.length]);
  });
  it('エジプトの図と読み上げ', () => {
    for (const n of ALL) {
      const [h, t, o] = signs(n);
      const svg = renderToString(<Egypt n={n} />);
      expect([count(svg, /#eg100"/g), count(svg, /#eg10"/g), count(svg, /#eg1"/g)], `${n}`).toEqual([h, t, o]);
      expect(sayEgypt(n)).toBe(`うずまき ${h} 個、門の形 ${t} 個、棒 ${o} 個`);
    }
  });
  it('刻み目の図は、束にすると 5 本目だけ斜めになる', () => {
    // 数が多いので、合わない数だけを集めてから比べる
    const lines = (d: string) => `${count(d, /v/g)} ${count(d, /l/g)}`;
    const slanted = (n: number) => (n % 5 ? strokes(n) - 1 : strokes(n));
    for (const [w, h] of [[340, 120], [230, 60], [840, 120]]) {
      expect(ALL.filter((n) => lines(tally(n, w, h, false).d) !== `${n} 0`)).toEqual([]);
      expect(ALL.filter((n) => lines(tally(n, w, h, true).d) !== `${n - slanted(n)} ${slanted(n)}`)).toEqual([]);
    }
    for (const n of [1, 5, 17, 276, 999]) expect(renderToString(<Tally n={n} width={340} height={120} grouped />)).toContain(tally(n, 340, 120, true).d);
  });
  it('刻み目の図は、線の端の丸みまで、幅と高さに収まる', () => {
    // [幅, 高さ, いちばん大きい数]。サイトで使っている大きさ。100 より上は、時間がかかるので 7 つおきに見る
    for (const [w, h, max] of [[340, 120, 999], [840, 120, 999], [210, 64, 100], [250, 90, 40], [230, 60, 60], [92, 34, 8], [24, 20, 5]]) {
      const bad = [false, true].flatMap((grouped) => ALL.slice(0, max).filter((n) => n <= 100 || n % 7 === 0).filter((n) => {
        const t = tally(n, w, h, grouped);
        const half = t.stroke / 2 - 0.1; // 小数 1 桁に丸めている分のゆとり
        return t.height > h || [...t.d.matchAll(/M(\S+) (\S+?)(?:v([\d.]+)|l(\S+) (-[\d.]+))/g)].some((m) => {
          const [x, y, down, dx, dy] = m.slice(1).map((v) => Number(v ?? 0));
          return x < half || x + dx > t.width - half || y + dy < half || y + down > t.height - half;
        });
      }));
      expect(bad, `幅 ${w}・高さ ${h}`).toEqual([]);
    }
  });
  it('バビロニアの図は、かぎの形が 10、くさびが 1', () => {
    for (const n of ALL) {
      const svg = renderToString(<Sixty n={n} />);
      const [tens, ones] = wedges(n);
      expect([count(svg, /#b10"/g), count(svg, /#b1"/g)], `${n}`).toEqual([tens, ones]);
      expect(sixties(n).reduce((a, b) => a * 60 + b), `${n}`).toBe(n);
      expect(sixties(n).every((v) => v >= 0 && v < 60), `${n}`).toBe(true);
    }
  });
  it('まとめ方を変えても、位の大きさと数が合う', () => {
    for (const base of [2, 5, 10, 20, 60]) {
      expect(ALL.filter((n) => {
        const { values, counts } = piles(n, base);
        return `${digits(n, base)}|${places(values.length, base)}|${sayStones(digits(n, base), base)}` !== `${counts}|${values}|${values.map((v, i) => `${v} の溝に ${counts[i]} 個`).join('、')}`;
      }), `${base} ずつ`).toEqual([]);
    }
  });
  it('溝の石の数だけを書くと、0 が消える', () => {
    expect(ALL.filter((n) => bare(digits(n, 10)) !== `${n}`.replaceAll('0', ''))).toEqual([]);
  });
  it('板の図は、どの溝にも石が正しい数だけあり、溝からはみ出さず、重ならない', () => {
    for (const [n, base] of [...ALL.filter((v) => v > 99).map((v) => [v, 10]), [53, 5], [124, 5]]) {
      const { values, counts } = piles(n, base);
      const grooves = renderToString(<Stones counts={counts} base={base} />).split('<rect ').slice(1);
      grooves.forEach((g, i) => {
        const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((k) => Number(new RegExp(`(?:^|\\s)${k}="([\\d.]+)"`).exec(g)![1]));
        const stones = [...g.matchAll(/cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
        const inside = stones.every(([cx, cy, r]) => cx - r > x && cx + r < x + w && cy - r > y && cy + r < y + h);
        const apart = stones.every(([cx, cy, r], k) => stones.slice(k + 1).every(([dx, dy]) => Math.hypot(cx - dx, cy - dy) > 2 * r));
        expect([stones.length, inside, apart], `${n} を ${base} ずつの、${values[i]} の溝`).toEqual([counts[i], true, true]);
      });
    }
  });
  it('並べた図の下の一言が、実際の数と合う', () => {
    for (const n of ALL) {
      const [a, b, c, d] = [n, strokes(n), signs(n).reduce((x, y) => x + y), `${n}`.length];
      const note = compare(n);
      expect([/まだ束になりません/.test(note), /エジプトの数字より短く/.test(note), /まだ差がありません/.test(note)], `${n}`)
        .toEqual([n < 5, n >= 5 && c > b, n >= 5 && c <= b && d >= b]);
      if (/0〜9 なら/.test(note)) expect(note.match(/\d+(?= [本組文])/g)!.map(Number), `${n}`).toEqual([a, b, d]);
    }
  });
});

it('ローマ数字は、読み戻すと元の数になる', () => {
  const value: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  for (let n = 1; n <= 3999; n++) {
    const s = roman(n);
    const back = [...s].reduce((sum, ch, i) => sum + (value[ch] < (value[s[i + 1]] ?? 0) ? -value[ch] : value[ch]), 0);
    expect(back, s).toBe(n);
    expect(s, `${n}`).not.toMatch(/(IIII|XXXX|CCCC|MMMM|VV|LL|DD)/);
  }
  expect([roman(888), roman(1202)]).toEqual(['DCCCLXXXVIII', 'MCCII']);
});

it('記号の形: 1 は直線、10 は弧、100 は弧と曲線のうずまき', () => {
  const svg = renderToString(<Symbols />);
  for (const [id, arc, curve] of [['eg1', false, false], ['eg10', true, false], ['eg100', true, true]] as const) {
    const d = new RegExp(`id="${id}"[\\s\\S]*? d="([^"]*)"`).exec(svg)![1];
    expect([d.includes('a'), d.includes('c')], id).toEqual([arc, curve]);
  }
});

it('羊と刻み目の図は、余りの数だけ赤い刻み目が残る', () => {
  for (const [all, left] of [[9, 2], [5, 0], [12, 3]]) {
    const svg = renderToString(<Match all={all} left={left} />);
    expect([count(svg, /#sheep/g), count(svg, /--red2/g)]).toEqual([all - left, left]);
  }
});

it('答えの書き方', () => expect(spell([1, 3, 2])).toBe('100 が 1 つ、10 が 3 つ、1 が 2 つ'));
