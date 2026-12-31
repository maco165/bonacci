import type { Solve } from '../check';
import { calc, maths, must, only } from './lib/calc';

const DIGITS = '一二三四五六七八九';
const UNITS: Record<string, number> = { 百: 100, 十: 10 };
const upTo = (n: number) => Array.from({ length: n }, (_, k) => k + 1);

/** 漢字の数の言葉を、前から 1 字ずつ読む。まとまりの前の数は掛け、まとまりの後ろの数は足す */
const read = (word: string) => {
  let [sum, front, last] = [0, 0, Infinity];
  for (const c of word) {
    const digit = DIGITS.indexOf(c) + 1;
    must(digit ? front === 0 : UNITS[c] < last && front !== 1, `こうは言わない: ${word}`);
    if (digit) { front = digit; continue; }
    sum += (front || 1) * UNITS[c];
    [front, last] = [0, UNITS[c]];
  }
  return sum + front;
};
/** 数える順に、1 から 999 までの言葉を並べたもの。n 番目が、n の言葉 */
const COUNTED = ['', '百', ...[...DIGITS].slice(1).map((d) => `${d}百`)].flatMap((h) => ['', '十', ...[...DIGITS].slice(1).map((d) => `${d}十`)].flatMap((t) => ['', ...DIGITS].map((o) => h + t + o)));
/** 読んだ数が、数えたときの順番とも合うか */
const both = (word: string) => { const v = read(word); must(v > 0 && COUNTED[v] === word, `読んだ数と、数えた順番がちがう: ${word}`); return v; };
/** 言葉を 1 字ずつ写した式。四百八十五 は 4 × 100 + 8 × 10 + 5 */
const written = (word: string) => [...word].map((c) => (c in UNITS ? ` × ${UNITS[c]}` : ` + ${DIGITS.indexOf(c) + 1}`)).join('').replace(/^ \+ /, '');

/**
 * フランスで使う、1 から 99 までの言葉。1〜20 と、10 ごとの 1 の位が 0・1・2 の所は、ロベールの表 (petitrobert.lerobert.com の nombres.pdf) から写した。
 * ほかは、アカデミー・フランセーズの決まり (100 より小さい所は - でつなぐ。et が入る所だけは、つながない) どおり
 */
const SMALL = 'un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'.split(' ');
const FRENCH = [
  '', ...SMALL,
  ...['vingt', 'trente', 'quarante', 'cinquante'].flatMap((t) => [t, `${t} et un`, ...SMALL.slice(1, 9).map((w) => `${t}-${w}`)]),
  'soixante', 'soixante et un', ...SMALL.slice(1, 10).map((w) => `soixante-${w}`), 'soixante et onze', ...SMALL.slice(11).map((w) => `soixante-${w}`),
  'quatre-vingts', ...SMALL.map((w) => `quatre-vingt-${w}`),
];

export default [
  // 2 つの言葉を別々に読む。同じ字を、逆の順に並べた組かも見る
  ({ ask }) => {
    const [, big, small] = /^「(.+)」は、「(.+)」より、いくつ大きい？$/.exec(ask)!;
    must([...big].reverse().join('') === small && both(big) > both(small), ask);
    return both(big) - both(small);
  },
  // 選択肢を全部計算して、もとの数になるものをさがす。式は、言葉を 1 字ずつ写したものとも合うか
  ({ raw, opts, rawOpts }) => {
    must(new Set(opts).size === 4, opts.join(' / '));
    const word = /^「(.+)」の表す数を、式で書くと？$/.exec(raw)?.[1];
    if (word) {
      const at = only(rawOpts.map((o) => calc(maths(o)[0]) === both(word)));
      must(rawOpts[at] === `$${written(word)}$`, `${raw} ${rawOpts.join(' / ')}`);
      return at;
    }
    const [, sum] = /^\$([^$]+)\$ の答えを、言葉で言うと？$/.exec(raw)!;
    const at = only(opts.map((o) => both(o) === calc(sum)));
    must(opts[at] === COUNTED[calc(sum)] && written(opts[at]) === sum, `${raw} ${opts.join(' / ')}`);
    return at;
  },
  // 表と、問いに書いた決まりだけで計算し、辞書のつづりとも照らす。意味の書いてない部品があれば止まる
  ({ ask, fig }) => {
    const [, twenties, , word, total, blank] = /^フランスで使う数の言葉です。(?:(vingt の前の数は掛け、後ろの数は足します)|(soixante の後ろの数は、足します))。(?:「([^」]+)」は、いくつ？|(\d+) は「([^」]+)-□」です。□ に入る言葉の表す数は？)$/.exec(ask)!;
    const parts = fig.parts as [string, number][];
    const { label } = fig;
    must(fig.name === 'Parts' && label === `言葉と、表す数の表。${parts.map(([w, v]) => `${w} は ${v}`).join('、')}`, `${ask} ${label}`);
    must(parts.map(([w]) => w).join('-') === (word ?? blank) && parts.every(([w, v]) => FRENCH[v] === w), `表の言葉と、問いの言葉: ${ask} ${label}`);
    const at = parts.findIndex(([w]) => w === (twenties ? 'vingt' : 'soixante'));
    must(at === (twenties ? 1 : 0) && parts.length === at + (word ? 2 : 1), ask);
    const [front, unit, back] = [parts[at - 1]?.[1] ?? 1, parts[at][1], parts[at + 1]?.[1]];
    if (word) { must(FRENCH[front * unit + back] === word, `辞書のつづりとちがう: ${ask}`); return front * unit + back; }
    // 1 から順に、□ に入れてみる
    const rest = upTo(99).find((k) => front * unit + k === Number(total))!;
    must(FRENCH[Number(total)] === `${blank}-${FRENCH[rest]}`, `辞書のつづりとちがう: ${ask}`);
    return rest;
  },
  // まとまりを 1 つずつ置き、残りを 1 個ずつ足して数える
  ({ ask, fig }) => {
    const [, size, name, again, front, back, total] = /^(\d+) のまとまりを「(.+?)」と呼ぶことにします。(.+?)の前の数は掛け、後ろの数は足します。「(.)\2(.)」は(?:、いくつ？| (\d+) です。□ に入る数は？)$/.exec(ask)!;
    const n = Number(size);
    must(again === name && fig.name === 'Unit' && fig.size === n && fig.word === name && fig.label === `丸を ${n} 個囲んだ図。これが 1 つの「${name}」`, `${ask} ${fig.label}`);
    let [circles, left] = [0, 0];
    for (let k = 0; k < read(front); k++) circles += n;
    if (total) while (circles < Number(total)) { circles++; left++; }
    else while (left < read(back)) { circles++; left++; }
    // 残りがまとまりより多いと、同じ数に、2 つの言い方ができる
    must((back === '□') === !!total && left > 0 && left < n && left <= 9, ask);
    return total ? left : circles;
  },
  ({ ask }) => {
    const save = /^1 から (\d+) までの数は、一から九までと、(十|十と百)だけで言えます。1 つずつちがう名前を付けるときと比べて、覚える名前は何個少ない？$/.exec(ask);
    if (save) {
      // 1 から順に、言葉を全部書き出す。どの言葉も、挙げた名前だけでできていて、使わない名前も無い
      const names = [...DIGITS, ...save[2].replace('と', '')];
      const all = COUNTED.slice(1, Number(save[1]) + 1);
      must(all.length === Number(save[1]) && all.every((w) => both(w) && [...w].every((c) => names.includes(c))) && names.every((c) => all.some((w) => w.includes(c))), ask);
      return all.length - names.length;
    }
    const [, last, size, name, , three, unit, two] = /^一から(.)までと、(\d+) を表す「(.+?)」だけで、数を言います。「三(.+?)二」は (\d) × (\d+) \+ (\d) です。\4は 1 回だけ使い、その前と後ろに 1 つずつ付けます \(同じ数でもよい\)。言える、いちばん大きい数は？$/.exec(ask)!;
    const [n, top] = [Number(size), read(last)];
    must(ask.includes(`「三${name}二」`) && `${three} ${unit} ${two}` === `3 ${n} 2` && top === n - 1, ask);
    // 前と後ろに入れる数の組を、同じ数どうしの組も入れて、全部作る
    const best = Math.max(...upTo(top).flatMap((a) => upTo(top).map((b) => a * n + b)));
    // 前や後ろを省いてもよいことにすると、1 からその数まで抜けが無い。それでも、次の数は言えない
    const loose = new Set([0, ...upTo(top)].flatMap((a) => [0, ...upTo(top)].map((b) => a * n + b)));
    must(upTo(best).every((v) => loose.has(v)) && !loose.has(best + 1), ask);
    return best;
  },
] satisfies Solve[];
