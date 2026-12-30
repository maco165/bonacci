// 見出しを、文節で折る。組み立てのときだけ使い、ブラウザーに送る部品には入れない
import { loadDefaultJapaneseParser } from 'budoux';

const parser = loadDefaultJapaneseParser();
const MARKS = /\$[^$]+\$|\*\*.+?\*\*|\[\[.+?\]\]/g;

/** 文節の間に、折ってよい印 (U+200B。T が <wbr> にする) を入れる。「1 つ」のような文節の中の空白では、折らない */
export function phrase(s: string): string {
  const kept: string[] = [];
  const text = s.replace(MARKS, (m) => { kept.push(m); return '\uE000'; });
  const ends = new Set<number>();
  let at = 0;
  // 式は、数 1 つと同じに読む
  for (const part of parser.parse(text.replaceAll(' ', '').replaceAll('\uE000', '1'))) ends.add((at += part.length));
  let [out, seen] = ['', 0];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === ' ') out += ends.has(seen) || '×÷+−='.includes(text[i + 1]) ? ' ' : '\u00a0';
    else {
      if (text[i - 1] === '、' || (seen && ends.has(seen) && text[i - 1] !== ' ')) out += '\u200b';
      out += text[i];
      seen++;
    }
  }
  return out.replace(/\uE000/g, () => kept.shift()!);
}
