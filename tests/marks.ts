// 文の書きまちがいをさがす。印 ($…$・**…**・[[…]]・[^…]) と、式の計算
import { SOURCES } from '../src/content/sources';
import { parse, type Node } from '../src/lib/math';

/** 計算の誤差がそのまま出た長い小数 (48.00000000000001 など) と、1e-7 の形の数 (式の中では「1 e -7」に分かれる。2e^{−2x} は正しい式なので、離れた − は見ない)。前後の文も返す。「…」で終わる 0.142857142857… は、わざと書いたもの */
export const messy = (s: string): string | null => { const m = /\d\.\d{10,}(?![\d…])|\d\s*e\s*-\s*\d|\de[−+]\d/.exec(s); return m && s.slice(Math.max(m.index - 40, 0), m.index + 40); };
/** 描いた HTML のうち、目か耳に届く文だけ */
export const told = (html: string): string => [...html.matchAll(/ aria-label="([^"]*)"/g)].map((m) => m[1]).join(' ') + html.replace(/<[^>]*>/g, ' ');

/** 式と印を取りのぞいたあとに残ってはいけない字と、行き先の無い出典、長すぎる小数 */
export function broken(s: string): string[] {
  const out: string[] = [];
  if ((s.match(/\$/g) ?? []).length % 2) out.push(`$ が奇数: ${s}`);
  const rest = s.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\$[^$]+\$/g, '').replace(/\[\[(r:)?[\w-]+(\|[^\]]+)?\]\]/g, '');
  for (const [, id] of rest.matchAll(/\[\^(\w+)\]/g)) if (!(id in SOURCES)) out.push(`無い出典 ${id}: ${s}`);
  const left = /\*\*|\[\[|\]\]|[{}|_^]|--|—|[!！]/.exec(rest.replace(/\[\^\w+\]/g, ''));
  if (left) out.push(`${left[0]} が残っている: ${s}`);
  const digits = messy(s);
  if (digits) out.push(`けたの多すぎる数: ${digits}`);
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
/** -3**(2) は JavaScript では書けないので、−1 × の形にする */
const safe = (js: string) => js.replace(/(^|[(*/+=\-\s])-(?=\s*[\d(M][^+\-*/=]*\*\*)/g, '$1-1*');
const run = (js: string): unknown => { try { return Function(`return (${js})`)(); } catch { return undefined; } };
const value = (js: string): number => (run(safe(js)) as number | undefined) ?? NaN;

/** 数だけの式を、整数のまま計算する。文字があれば null、分数や小数になる書き方なら undefined */
const whole = (math: string): bigint | null | undefined => {
  const js = code(parse(math.trim()));
  return js === null ? null : /[./]|Math/.test(js) ? undefined : (run(safe(js).replace(/\d+/g, '$&n')) as bigint | undefined);
};
/** かっこの外の = と ≡ で分けた、[前の記号, 式] の並び */
const sided = (math: string) => {
  const out: [string, string][] = [['', '']];
  let depth = 0;
  for (const c of math) {
    if ('({['.includes(c)) depth++;
    if (')}]'.includes(c)) depth--;
    if (!depth && '=≡'.includes(c)) out.push([c, '']);
    else out.at(-1)![1] += c;
  }
  return out;
};
/** 合同式の終わりの (mod 7) */
const MOD = / *\(mod ([^()]+)\)$/;
/** 合同式 (100 ≡ 2 (mod 7)) の、書き方と計算のまちがい。= は等しいか、≡ は割った余りが同じかを見る。図形の合同 (△ABC ≡ △CDA) と、文字のある所は見ない */
function uneven(math: string): string[] {
  const [body, by] = [math.replace(MOD, ''), MOD.exec(math)?.[1]];
  if (!by && !/\d/.test(body)) return [];
  const m = by && whole(by);
  if (!by || !body.includes('≡') || /≢|\(mod/.test(body)) return [`合同式は、≡ を使い、(mod m) を終わりに 1 つ付ける: ${math}`];
  if (m === null) return [];
  const sides = sided(body).map(([sign, side]) => [sign, whole(side)] as const);
  if (!m || sides.some(([, v]) => v === undefined)) return [`計算できない式: ${math}`];
  let [last, exact]: [bigint | null, boolean] = [null, true];
  for (const [sign, v] of sides) {
    exact &&= sign !== '≡';
    if (v === null) continue;
    // 負の数の % は負になるので、余りどうしではなく、差が割り切れるかで見る
    if (last !== null && (exact ? last !== v : (last - v!) % m)) return [`合わない式: ${math} (${last} と ${v})`];
    [last, exact] = [v!, true];
  }
  return [];
}
type Grid = number[][];
const one = (g: Grid) => g.length === 1 && g[0].length === 1;
const times = (a: Grid, b: Grid): Grid => (one(a) ? b.map((row) => row.map((v) => v * a[0][0])) : one(b) ? times(b, a)
  : a[0].length !== b.length ? [[NaN]] : a.map((row) => b[0].map((_, k) => row.reduce((s, v, j) => s + v * b[j][k], 0))));
const plus = (a: Grid, b: Grid): Grid => (a.length !== b.length || a[0].length !== b[0].length ? [[NaN]] : a.map((row, i) => row.map((v, j) => v + b[i][j])));
/** 行列を 2 回・3 回と掛けたものと、2 行 2 列の逆行列。ほかの指数は NaN */
const power = (g: Grid, n: number): Grid => {
  if (one(g)) return [[g[0][0] ** n]];
  if (Number.isInteger(n) && n > 0) return Array.from({ length: n }, () => g).reduce(times);
  if (n !== -1 || g.length !== 2 || g[0].length !== 2) return [[NaN]];
  const [[a, b], [c, d]] = g;
  return times([[1 / (a * d - b * c)]], [[d, -b], [-c, a]]);
};
/** 数だけの行列の式を計算して、等号で分けた順に返す。数は 1 行 1 列の行列とみなす。文字や、知らない記号があれば null */
function grids(nodes: Node[]): Grid[] | null {
  const sides: { by: number; all: Grid[] }[][] = [[{ by: 1, all: [] }]];
  let det = false;
  const put = (g: Grid) => {
    sides.at(-1)!.at(-1)!.all.push(!det ? g : g.length === 2 && g[0].length === 2 ? [[g[0][0] * g[1][1] - g[0][1] * g[1][0]]] : [[NaN]]);
    det = false;
  };
  for (const n of nodes) {
    if (n.t === 'text') {
      for (const mark of n.s.match(/[\d.]+|\S/g) ?? []) {
        const terms = sides.at(-1)!;
        if (/\d/.test(mark)) put([[Number(mark)]]);
        else if (mark === '=') sides.push([{ by: 1, all: [] }]);
        else if (mark === '+' || mark === '−') {
          const by = mark === '+' ? 1 : -1;
          if (terms.at(-1)!.all.length) terms.push({ by, all: [] });
          else terms.at(-1)!.by *= by;
        } else if (mark !== '×' && mark !== '·') return null;
      }
    } else if (n.t === 'fn' && n.s === 'det') det = true;
    else if (n.t === 'matrix') {
      const cells = n.rows.map((row) => row.map(code));
      if (cells.flat().some((js) => js === null || js.includes('='))) return null;
      put(cells.map((row) => row.map((js) => value(js!))));
    } else if (n.t === 'paren' || n.t === 'group') {
      const inner = grids(n.a);
      if (inner?.length !== 1) return null;
      put(inner[0]);
    } else if (n.t === 'script' && n.up && !n.down) {
      const [js, all] = [code(n.up), sides.at(-1)!.at(-1)!.all];
      if (js === null || !all.length) return null;
      all.push(power(all.pop()!, value(js)));
    } else {
      const js = code([n]);
      if (js === null) return null;
      put([[value(js)]]);
    }
  }
  return sides.map((terms) => terms.map(({ by, all }) => (all.length ? all.reduce(times, [[by]]) : [[NaN]])).reduce(plus));
}
/** 式のすぐ後ろで、「は、まちがいです」「ではありません」と言っているか */
const denied = /^[^。$]{0,20}?(まちが|誤り|ではな|ではあり|にならな|になりませ|とはならな|とはなりませ|できな|できませ|成り立たな|成り立ちませ|おかし)/;
/** 「8 × 4 ÷ 2 = 16」のような式の、等号の両側が合わないもの。すぐ後ろで、まちがいだと言っている式は見ない */
export function wrong(s: string): string[] {
  return [...s.matchAll(/\$([^$]+)\$/g)].flatMap(({ 0: all, 1: math, index }) => {
    if (denied.test(s.slice(index + all.length))) return [];
    if (/[≡≢]|\(mod/.test(math)) return uneven(math);
    const nodes = parse(math);
    const js = code(nodes);
    const sides = js === null ? (math.includes(';') ? grids(nodes) : null) : js.split('=').map((side): Grid => [[side.trim() ? value(side) : NaN]]);
    if (!sides || sides.length < 2) return [];
    // 計算できない書き方は、まちがいではなく書き直しの印として返す
    if (sides.flat(2).some((v) => !Number.isFinite(v))) return [`計算できない式: ${math}`];
    const [first, ...rest] = sides;
    const same = (g: Grid) => g.length === first.length && g.every((row, i) => row.length === first[i].length && row.every((v, j) => Math.abs(v - first[i][j]) <= 1e-6 * Math.max(1, Math.abs(v))));
    return rest.every(same) ? [] : [`合わない式: ${math} (${sides.map((g) => g.map((row) => row.join(' ')).join('; ')).join(' と ')})`];
  });
}
/** 「= …」「≡ …」で始まる途中の式を、前の行の式の続きにして返す。1 行ずつ見ると、左辺が無くて確かめられない。(mod 7) は、終わりに 1 つだけ残す */
export const chained = (lines: string[]): string[] => lines.reduce<string[]>((out, s) => {
  const before = out.at(-1)?.match(/^\$([^$]+)\$$/)?.[1];
  return [...out, before ? s.replace(/^\$([=≡] [^$]*)\$/, (_, now: string) => {
    const [a = '', b = ''] = [before, now].map((math) => MOD.exec(math)?.[0]);
    return `$${a && b && a !== b ? before : before.replace(MOD, '')} ${now.replace(MOD, '')}${b || a}$`;
  }) : s];
}, []);
