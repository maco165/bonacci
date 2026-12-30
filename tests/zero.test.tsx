// テーマ「0 と位取り」。図と文の数を、画面とは別の計算で確かめる
import { renderToString } from 'preact-render-to-string';
import { describe, expect, it } from 'vitest';
import { ERAS, HORN, SAKA, SHELL, WEDGE } from '../src/content/zero';
import Board, { tell } from '../src/islands/Board';
import { roman } from '../src/lib/notation';
import { plain } from '../src/lib/math';
import bases from '../src/plays/bases';
import byZero from '../src/plays/by-zero';
import { SAME, ZeroTheme } from '../src/views/Zero';
import { count, piles } from './again';
import { broken } from './marks';

const text = (html: string) => html.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '');
const noZero = (n: number) => `${n}`.replaceAll('0', '');
/** 1〜999 の漢数字 */
const kanji = (n: number) => piles(n, 10).counts.map((d, i, all) => {
  const unit = ['', '十', '百'][all.length - 1 - i];
  return d ? `${unit && d === 1 ? '' : ' 一二三四五六七八九'[d]}${unit}` : '';
}).join('');

describe('羊と板', () => {
  const ALL = Array.from({ length: 13 }, (_, i) => 98 + i);
  it('板の一言が、石の数と合う', () => {
    for (const n of ALL) {
      const tens = piles(n, 10).counts.at(-2)!;
      const say = tell(n, 'board');
      expect(say, `${n}`).toContain(`${n} 匹`);
      if (n === 98) expect(say).toContain(`10 の石が ${tens} 個、1 の石が ${n - tens * 10} 個`);
      if (n > 100 && n < 110) expect([say.includes('10 の溝は空いています'), tens], `${n}`).toEqual([true, 0]);
    }
  });
  it('紙に写すと 0 が消え、0 を書くと元の数に戻る', () => {
    for (const n of ALL) {
      const paper = tell(n, 'paper');
      if (n < 100) expect(paper).toContain(`「${n}」と書けました`);
      else expect(paper, `${n}`).toMatch(new RegExp(`「${noZero(n)}」です。.*${n} 匹が ${noZero(n)} 匹に読めます。$`));
      if (n >= 100) expect(tell(n, 'zero'), `${n}`).toContain(`「${n}」です。`);
    }
  });
  it('一言は、短くて、書きまちがいが無い', () => {
    for (const n of ALL) for (const phase of ['board', 'paper', 'zero'] as const) {
      const s = tell(n, phase);
      expect(broken(s)).toEqual([]);
      expect(s.length, s).toBeLessThanOrEqual(70);
      for (const part of s.split('。')) expect(part.length, part).toBeLessThanOrEqual(50);
    }
  });
  it('最初の図は、10 の石が 9 個と、1 の石が 8 個', () => {
    const html = renderToString(<Board title="題" lead="文" />);
    const stones = [...html.matchAll(/<circle class="walk" cx="(\d+)"[^>]*opacity:(\d)/g)].filter((m) => m[2] === '1').map((m) => Number(m[1]));
    expect([stones.filter((x) => x < 150).length, stones.filter((x) => x > 150 && x < 250).length, stones.filter((x) => x > 250).length]).toEqual([0, 9, 8]);
  });
});

describe('まとめ方を変える図', () => {
  const KINDS: Record<number, string> = { 2: '0 と 1 の 2 種類', 5: '0〜4 の 5 種類', 10: '0〜9 の 10 種類', 60: '0〜59 の 60 種類' };
  const bys = bases.switches![0].opts.map((o) => Number(/^(\d+) ずつ$/.exec(o as string)![1]));
  const { min, max } = bases.sliders![0];
  it('選べるのは 2・5・10・60 ずつ', () => expect(bys).toEqual([2, 5, 10, 60]));
  it.each(bys.map((base, by) => [base, by]))('%i ずつ: 図・式・一言が、どの数でも合う', (base, by) => {
    const bad: string[] = [];
    for (let n = min; n <= max; n++) {
      const { values, counts } = piles(n, base);
      const say = plain(bases.say({ n, by }));
      const html = renderToString(<>{bases.draw({ n, by })}</>);
      const label = /aria-label="([^"]+)"/.exec(html)![1];
      const right = values.map((v, i) => `${v} が ${counts[i]}`).join('、');
      if (!label.endsWith(`書いた図。${right}`)) bad.push(`${n} の図の名前: ${label}`);
      // 枠の中の数字。使う位だけに入り、0 は赤い
      const drawn = [...html.matchAll(/font-weight="900" fill="var\(--c([12])\)"><tspan>(\d+)<\/tspan>/g)].map((m) => [Number(m[2]), m[1] === '2']);
      if (JSON.stringify(drawn) !== JSON.stringify(counts.map((d) => [d, d === 0]))) bad.push(`${n} の枠の数字: ${JSON.stringify(drawn)}`);
      const sum = /^(\d+) = ([^。]+) です。/.exec(say);
      const total = sum ? sum[2].split(' + ').reduce((s, part) => s + part.split(' × ').reduce((p, v) => p * Number(v), 1), 0) : Number(/^(\d+) は、1 の位だけで書けます。/.exec(say)?.[1]);
      if (total !== n || (sum && Number(sum[1]) !== n) || !sum !== n < base) bad.push(`${n} の式: ${say}`);
      if (say.includes('赤い 0 が、空いた位です。') !== counts.includes(0)) bad.push(`${n} の空いた位: ${say}`);
      if (!say.includes(`使う記号は ${KINDS[base]}です。`)) bad.push(`${n} の記号: ${say}`);
    }
    expect(bad).toEqual([]);
  });
});

it('0〜6 個ずつ取る図は、引き算をくり返した残りと合う', () => {
  for (let b = 0; b <= 6; b++) {
    const left = [12];
    while (b && left.at(-1)! >= b) left.push(left.at(-1)! - b);
    const html = renderToString(<>{byZero.draw({ b })}</>);
    const say = plain(byZero.say({ b }));
    expect(count(html, /<circle/g), `${b} 個ずつ`).toBe(b ? left.reduce((s, v) => s + v, 0) : 12 * 13);
    if (!b) expect(say).toContain('何回取っても 12 個のまま');
    else if (left.at(-1) === 0) expect(say).toBe(`12 ÷ ${b} = ${left.length - 1} です。${b} 個ずつ取ると、${left.length - 1} 回でちょうど無くなります。`);
    else expect(say).toMatch(new RegExp(`^12 ÷ ${b} は、${left.length - 1} あまり ${left.at(-1)} です。`));
  }
});

describe('本文と歴史', () => {
  const html = renderToString(<ZeroTheme />);
  const era = (id: string) => {
    const e = ERAS.find((x) => x.id === id)!;
    return { ...e, svg: renderToString(<e.Fig />) };
  };
  it('3 つの数は、0 を書かないと同じになる', () => {
    expect(new Set(SAME).size).toBe(3);
    expect(new Set(SAME.map(noZero))).toEqual(new Set(['13']));
    const fig = /<svg[^>]*aria-label="103、130、13[^"]*"[\s\S]*?<\/svg>/.exec(html)![0];
    expect(count(fig, /<circle/g)).toBe(SAME.reduce((s, n) => s + piles(n, 10).counts.reduce((a, b) => a + b, 0), 0));
  });
  it('表の漢数字とローマ数字', () => {
    const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => c[1].replace(/<[^>]+>/g, '').replaceAll('\u00a0', ' ')));
    expect(rows).toEqual([['書き方', ...SAME.map((n) => `${n} 匹`)], ['漢数字', ...SAME.map(kanji)], ['ローマ数字', ...SAME.map(roman)], ['0〜9', ...SAME.map(String)]]);
  });
  it('歴史は古い順で、どれにも出典がある', () => {
    expect(ERAS.map((e) => (e.when.startsWith('紀元前') ? -1 : 1) * Number(/\d+/.exec(e.when)![0]))).toEqual([-700, 357, 628, 683, 1000, 1202]);
    for (const e of ERAS) expect(renderToString(<>{e.idea}</>), e.id).toMatch(/href="#s/);
  });
  it('バビロニアの例は、60 の位だけが空く', () => {
    const { values, counts } = piles(WEDGE, 60);
    expect([values, counts]).toEqual([[3600, 60, 1], [1, 0, 1]]);
    const { svg, caption } = era('era-wedge');
    expect([count(svg, /#b1"/g), count(svg, /<path/g), text(svg.replace(/<\/?svg[^>]*>/g, ''))]).toEqual([2, 2, values.map((v, i) => `${v} が ${counts[i]}`).join('')]);
    expect(caption).toContain(`${WEDGE}。3600 が 1、60 の位は空き、1 が 1`);
  });
  it('マヤの例は、20 が 5 つと、1 が 0 個', () => {
    expect(piles(SHELL, 20)).toEqual({ values: [20, 1], counts: [5, 0] });
    expect(text(era('era-shell').svg.replace(/<\/?svg[^>]*>/g, ''))).toBe('20 が 51 が 0');
  });
  it('ブラーマグプタの 4 つの式は、どれも成り立つ', () => {
    const all = [...era('era-rules').svg.matchAll(/(\d) ([−+×]) (\d) = (\d)/g)];
    expect(all.length).toBe(4);
    for (const [s, a, op, b, c] of all) expect({ '−': +a - +b, '+': +a + +b, '×': +a * +b }[op], s).toBe(+c);
  });
  it('石碑の 605 は、シャカ暦に 78 を足した 683 年ごろ', () => {
    expect([SAKA + 78, piles(SAKA, 10).counts]).toEqual([683, [6, 0, 5]]);
    const { svg, when } = era('era-dot');
    expect([when, count(svg, /<circle/g), [...svg.matchAll(/>(\d)<\/text>/g)].map((m) => m[1])]).toEqual(['683 年ごろ', 1, ['6', '5']]);
  });
  it('板の例は、10 の列だけが空く', () => {
    expect(piles(HORN, 10).counts).toEqual([1, 0, 3]);
    expect([...era('era-board').svg.matchAll(/class="num"[^>]*>(\d)</g)].map((m) => m[1])).toEqual(['1', '3']);
  });
  it('9 つの数字と 0 の記号', () => {
    const digits = [...era('era-paper').svg.matchAll(/>(\d)<\/text>/g)].map((m) => Number(m[1]));
    expect([digits.length, new Set(digits).size, digits.at(-1)]).toEqual([10, 10, 0]);
  });
  it('0〜999 から 103 へ、けたごとに 10 分の 1 にしぼる図', () => {
    const fig = /<svg[^>]*aria-label="0〜999 の中から、103 を選ぶ図[^"]*"[\s\S]*?<\/svg>/.exec(html)![0];
    // 選んだますの数字と、段ごとの「どこからどこまでを、いくつずつ」
    expect([...fig.matchAll(/font-weight="900" fill="var\(--on\)"><tspan>(\d)</g)].map((m) => Number(m[1]))).toEqual(piles(103, 10).counts);
    let [from, to] = [0, 999];
    for (const d of piles(103, 10).counts) {
      const step = (to - from + 1) / 10;
      expect(fig).toContain(`<tspan>${from}〜${to} を、${step} 個ずつに分ける</tspan>`);
      [from, to] = [from + d * step, from + (d + 1) * step - 1];
    }
    expect([from, to, count(fig, /<rect/g)]).toEqual([103, 103, 30]);
    expect(fig).toContain('百の位の 1 で 100〜199 に、十の位の 0 で 100〜109 に、一の位の 3 で 103 にしぼる');
  });
});
