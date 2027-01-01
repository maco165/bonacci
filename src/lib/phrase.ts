// 見出しを、文節で折る。組み立てのときだけ使い、ブラウザーに送る部品には入れない
import { loadDefaultJapaneseParser } from 'budoux';
import { WHOLE } from './math';

const parser = loadDefaultJapaneseParser();
const MARKS = /\$[^$]+\$|\*\*.+?\*\*|\[\[.+?\]\]/g;
/** 途中で切られることのある言葉。この中では折らず、言葉の頭で折る。前の字を見て決めるもの (さがす) と、数の付くものは、見出しだけで使う */
const WORDS = new RegExp(`(?<=[をで])さが[しす]|ショールズの式|(?:\\d+|いく)つ分|\\d+か[所月]|${WHOLE}`, 'g');

/** 文節の間に、折ってよい印 (U+200B。T が <wbr> にする) を入れる。「1 つ」のような文節の中の空白では、折らない */
export function phrase(s: string): string {
  const kept: string[] = [];
  const text = s.replace(MARKS, (m) => { kept.push(m); return '\uE000'; });
  const ends = new Set<number>();
  let at = 0;
  // 式は、数 1 つと同じに読む
  const bare = text.replaceAll(' ', '').replaceAll('\uE000', '1');
  for (const part of parser.parse(bare)) ends.add((at += part.length));
  for (const { 0: word, index } of bare.matchAll(WORDS)) {
    const cuts = [...ends].filter((k) => k > index && k < index + word.length);
    for (const k of cuts) ends.delete(k);
    if (cuts.length) ends.add(index);
  }
  let [out, seen] = ['', 0];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === ' ') out += ends.has(seen) || '×÷+−='.includes(text[i + 1]) ? ' ' : '\u00a0';
    else {
      if ('、–'.includes(text[i - 1] ?? ' ') || (seen && ends.has(seen) && text[i - 1] !== ' ')) out += '\u200b';
      out += text[i];
      seen++;
    }
  }
  return out.replace(/\uE000/g, () => kept.shift()!);
}
