// 文の書きまちがいをさがす。印 ($…$・**…**・[[…]]・[^…]) と、式の計算
import { SOURCES } from '../src/content/sources';
import { parse, type Node } from '../src/lib/math';

/** 式と印を取りのぞいたあとに残ってはいけない字と、行き先の無い出典 */
export function broken(s: string): string[] {
  const out: string[] = [];
  if ((s.match(/\$/g) ?? []).length % 2) out.push(`$ が奇数: ${s}`);
  const rest = s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\$[^$]+\$/g, '').replace(/\[\[(r:)?[\w-]+(\|[^\]]+)?\]\]/g, '');
  for (const [, id] of rest.matchAll(/\[\^(\w+)\]/g)) if (!(id in SOURCES)) out.push(`無い出典 ${id}: ${s}`);
  const left = /\*\*|\[\[|\]\]|[{}|_^]|--|—|[!！]/.exec(rest.replace(/\[\^\w+\]/g, ''));
  if (left) out.push(`${left[0]} が残っている: ${s}`);
  const name = /足し算|引き算|掛け算|割り算/.exec(s);
  if (name) out.push(`${name[0]} は、「たし算・ひき算・かけ算・わり算」の形で書く: ${s}`);
  return out;
}

/** 数だけの式を JavaScript の式にする。文字や、知らない記号があれば null */
function code(nodes: Node[]): string | null {
  let out = '';
  for (const [i, n] of nodes.entries()) {
    const before = nodes[i - 1];
    // 2√3・2(3 + 4) はかけ算、1{1|2} は帯分数
    const joined = before && /[\d)]$/.test(out);
    if (n.t === 'text') {
      if (!/^[\d.\s+−×÷=]*$/.test(n.s)) return null;
      out += (joined && /^\d/.test(n.s) ? '*' : '') + n.s.replaceAll('−', '-').replaceAll('×', '*').replaceAll('÷', '/');
    } else if (n.t === 'frac') {
      const [a, b] = [code(n.a), code(n.b)];
      if (a === null || b === null) return null;
      if (joined && before.t === 'text') out = `${out.replace(/(\d+)$/, '($1+')}(${a})/(${b}))`;
      else out += `${joined ? '*' : ''}((${a})/(${b}))`;
    } else if (n.t === 'root' || n.t === 'group' || (n.t === 'paren' && n.open === '(')) {
      const a = code(n.a);
      if (a === null || a.includes('=')) return null;
      out += `${joined ? '*' : ''}${n.t === 'root' ? 'Math.sqrt' : ''}(${a})`;
    } else if (n.t === 'script' && n.up && !n.down) {
      const a = code(n.up);
      if (a === null || !/[\d)]$/.test(out)) return null;
      // −3^2 は −9。底だけにかける
      out += `**(${a})`;
    } else return null;
  }
  return out;
}
const value = (js: string): number => {
  // -3**(2) は JavaScript では書けないので、−1 × の形にする
  const safe = js.replace(/(^|[(*/+=\-\s])-(?=\s*[\d(M][^+\-*/=]*\*\*)/g, '$1-1*');
  try { return Function(`return (${safe})`)() as number; } catch { return NaN; }
};
/** 式のすぐ後ろで、「は、まちがいです」「ではありません」と言っているか */
const denied = /^[^。$]{0,20}?(まちが|誤り|ではな|ではあり|にならな|になりませ|とはならな|とはなりませ|できな|できませ|成り立たな|成り立ちませ|おかし)/;
/** 「8 × 4 ÷ 2 = 16」のような式の、等号の両側が合わないもの。すぐ後ろで、まちがいだと言っている式は見ない */
export function wrong(s: string): string[] {
  return [...s.matchAll(/\$([^$]+)\$/g)].flatMap(({ 0: all, 1: math, index }) => {
    if (denied.test(s.slice(index + all.length))) return [];
    const js = code(parse(math));
    if (!js?.includes('=')) return [];
    const sides = js.split('=').map((side) => (side.trim() ? value(side) : NaN));
    // 計算できない書き方は、まちがいではなく書き直しの印として返す
    return sides.some((v) => !Number.isFinite(v)) ? [`計算できない式: ${math}`] : sides.some((v) => Math.abs(v - sides[0]) > 1e-6 * Math.max(1, Math.abs(v))) ? [`合わない式: ${math} (${sides.join(' と ')})`] : [];
  });
}
