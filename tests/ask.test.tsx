// AI に渡す文。全部の単元の問題を文にして、答える前に答えが混ざらないことと、図や印の抜けが無いことを確かめる
import { expect, describe, it } from 'vitest';
import { OPEN } from '../src/content/open';
import { DRILLS } from '../src/islands';
import { wordsOf } from '../src/islands/Quiz';
import { asked, figure, links, prompt, told } from '../src/lib/ask';
import { answer, cells, makeSet, seedOf, spots, type Got, type Q } from '../src/lib/drill';
import { typed } from '../src/lib/math';
import { SETS, type SetId } from '../src/lib/quiz';
import { UNIT } from '../src/content/units';
import { fromOf } from '../src/views/Unit';

const LEFT = /\$|\*\*|\[\[|\[\^|\{[^{}]*\|[^{}]*\}|undefined|NaN|\[object/;
const HINT = 'すぐに答えを言わず、考え方のヒントから教えてください。';
/** わざとまちがえた答え */
const wrong = (q: Q): Got => (q.t === 'plot' ? Array.from({ length: q.need }, (_, i): [number, number] => [i, i + 1]) : q.t === 'pick' || q.t === 'look' ? [(q.ans + 1) % q.opts.length] : q.ans.map((v) => v + 1));

describe.each(OPEN.map((u) => [u.id, u] as const))('%s', (id, unit) => {
  const from = fromOf(unit);
  const all = [0, 1, 2, 3, 4, 5].flatMap((k) => makeSet(DRILLS[`./drills/${id}.tsx`].default, seedOf(id) + k * 7919, 10));
  it('答える前は、問いと図と答えの形だけを渡して、ヒントを頼む', () => {
    for (const q of all) {
      const text = prompt(asked(from, q));
      expect(text.startsWith(`${from}を勉強しています。`), text).toBe(true);
      expect(text).toContain(`問題: ${typed(q.ask)}\n`);
      expect(text.endsWith(`\n${HINT}`), text).toBe(true);
      expect(text).not.toContain(typed(q.why));
      expect(text).not.toMatch(LEFT);
      expect(text.length).toBeLessThanOrEqual(1500);
      if (q.fig) expect(text).toContain(`図の説明: ${figure(q.fig)}`);
      for (const node of [q.fig ?? [], q.t === 'look' ? q.opts : []].flat()) expect(figure(node).replace(/^表$/, ''), `${q.ask} の図に説明が無い`).not.toBe('');
      if (q.t === 'pick') for (const o of q.opts) expect(text).toContain(`\n- ${typed(o)}\n`);
      if (q.t === 'look') q.opts.forEach((o, i) => expect(text).toContain(`\n${'①②③④⑤⑥'[i]} ${figure(o)}\n`));
    }
  });
  it('答えたあとは、自分の答えと、正しい答えと、解き方を足す', () => {
    for (const q of all) {
      const text = prompt(asked(from, q), told(q, wrong(q), false));
      const right = q.t === 'plot' ? spots(q) : answer(q);
      expect(text).toContain('私の答えは「');
      if (right) expect(text).toContain(`で、まちがいでした。正しい答えは「${typed(right)}」です。\n`);
      else expect(text).toContain('で、まちがいでした。\n');
      expect(text).toContain(`解き方の説明: ${typed(q.why)}\n`);
      expect(text).not.toContain(HINT);
      expect(text).not.toMatch(LEFT);
      expect(text.length).toBeLessThanOrEqual(1500);
    }
  });
});

it('どこの単元かを、学校に合わせて言う', () => {
  expect(['area-triangle', 'negative', 'logarithm', 'clt', 'gradient', 'kelly'].map((id) => fromOf(UNIT.get(id)!))).toEqual([
    '小学 5 年の算数「三角形と四角形の面積」', '中学 1 年の数学「正の数と負の数」', '高校の数学 II「対数関数」', '大学の確率と統計「大数の法則と中心極限定理」', '大学の微分積分「勾配降下法」', 'お金の数学「ケリー基準」',
  ]);
});
it('表は 1 行ずつ、並べた図は名前を前に出して書く', () => {
  const find = (id: string, test: (q: Q) => boolean) => makeSet(DRILLS[`./drills/${id}.tsx`].default, 1, 60).find(test)!;
  expect(figure(find('tables-graphs', (q) => /生まれた季節の表/.test(q.ask)).fig)).toMatch(/^表\n季節 \| 春 \| 夏 \| 秋 \| 冬\n人数( \| \d+){4}$/);
  expect(figure(find('time-span', (q) => /左の時刻から/.test(q.ask)).fig)).toMatch(/^始まり: 時計。短い針は .+\n終わり: 時計。短い針は .+$/);
});
it('行列で答える問題は、答えの大きさを言う', () => {
  const formOf = (rows: number[][]) => asked('', cells('', rows, '')).form;
  expect([formOf([[2, 1], [0, 1]]), formOf([[3], [1]])]).toEqual(['答えの形: 2 行 2 列の行列', '答えの形: 数を縦に 2 つ並べたベクトル']);
});
it('リンクを開くと、同じ文が入っている', () => {
  const text = '問題: x² + 1 = 5 & y は？ #1\n「a⃗・b⃗」+ 50%';
  for (const [name, host] of [['Claude', 'claude.ai/new'], ['ChatGPT', 'chatgpt.com/']] as const) {
    const to = new URL(links(text)[name]);
    expect([to.host + to.pathname, to.searchParams.get('q')]).toEqual([host, text]);
  }
});
it('6 問の問題も、同じ形で渡す', () => {
  for (const [set, list] of Object.entries(SETS)) for (const x of list) {
    const before = wordsOf(set as SetId, x, '', null);
    expect(before).toContain(`問題: ${x.q}\n`);
    expect(before.endsWith(HINT)).toBe(true);
    expect(before).not.toContain(x.why);
    const after = wordsOf(set as SetId, x, '1 本', false);
    expect(after).toMatch(/私の答えは「1 本」で、まちがいでした。正しい答えは「[^」]+」です。/);
    expect(after).toContain(x.why);
    // 答えの言い方は、問いと同じ物 (溝の石か、記号) で数える
    if (x.type === 'build') expect(after).toContain(`正しい答えは「${[100, 10, 1].map((v, i) => (x.board ? `${v} の溝に ${x.ans[i]} 個` : `${v} が ${x.ans[i]} つ`)).join('、')}」`);
    for (const text of [before, after]) expect(text).not.toMatch(LEFT);
  }
});
