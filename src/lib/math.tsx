// 式と、文の中の印。文はどこでも、ただの文字列で書く
//   $…$      式。{a|b} 分数、^ 右上、_ 右下、√ 根号、~a ベクトル、¯x 上の線、[1 0; 0 1] 行列 (1 行なら [1 0;])、¦a¦ 分数の中の絶対値
//            ^ _ √ ~ ¯ の相手は、続く数字か 1 文字。長いときは { } で囲む。1{1|4} は帯分数
//   **…**    強める
//   [[単元]] / [[単元|文字]]  その単元の練習へのリンク。[[r:読み物|文字]] は読み物へ
//   [^出典]  出典の番号 (src/content/sources.ts の名前)
import type { ComponentChildren } from 'preact';
import type { SourceId } from '../content/sources';
import { Cite } from './cite';
import { A } from './link';

export type Node =
  | { t: 'text'; s: string }
  | { t: 'var'; s: string }
  | { t: 'fn'; s: string }
  | { t: 'frac'; a: Node[]; b: Node[] }
  | { t: 'root' | 'vec' | 'bar' | 'group'; a: Node[] }
  | { t: 'paren'; a: Node[]; open: string; close: string }
  | { t: 'script'; up?: Node[]; down?: Node[] }
  | { t: 'matrix'; rows: Node[][][] };

const FUNCS = ['sin', 'cos', 'tan', 'log', 'lim', 'max', 'min', 'det', 'mod'];
const GREEK = /[αβγδεθλμσφχω]/;
const ends: Record<string, string> = { '(': ')', '{': '}', '[': ']' };

/** s[i] のかっこに合う、閉じかっこの位置 */
function closing(s: string, i: number) {
  const [open, close] = [s[i], ends[s[i]]];
  for (let depth = 0, k = i; k < s.length; k++) {
    if (s[k] === open) depth++;
    else if (s[k] === close && --depth === 0) return k;
  }
  throw new Error(`かっこが閉じていない: ${s}`);
}
/** かっこの外にある文字で分ける */
function split(s: string, by: string) {
  const parts = [''];
  let depth = 0;
  for (const c of s) {
    if ('({['.includes(c)) depth++;
    if (')}]'.includes(c)) depth--;
    if (c === by && depth === 0) parts.push('');
    else parts[parts.length - 1] += c;
  }
  return parts;
}

export function parse(s: string): Node[] {
  const out: Node[] = [];
  let i = 0;
  /** ^ や √ の相手を読む */
  const arg = (): Node[] => {
    if (s[i] === '{') {
      const end = closing(s, i);
      const inner = s.slice(i + 1, end);
      i = end + 1;
      return parse(inner);
    }
    const run = /^−?\d+(\.\d+)?|^./u.exec(s.slice(i));
    if (!run) throw new Error(`相手が無い: ${s}`);
    i += run[0].length;
    return parse(run[0]);
  };
  while (i < s.length) {
    const c = s[i];
    if (c === '{') {
      const end = closing(s, i);
      const parts = split(s.slice(i + 1, end), '|');
      if (parts.length > 2) throw new Error(`分数の | が多い: ${s}`);
      out.push(parts.length === 2 ? { t: 'frac', a: parse(parts[0]), b: parse(parts[1]) } : { t: 'group', a: parse(parts[0]) });
      i = end + 1;
    } else if (c === '^' || c === '_') {
      i++;
      const script: Extract<Node, { t: 'script' }> = { t: 'script', [c === '^' ? 'up' : 'down']: arg() };
      if ((s[i] === '^' || s[i] === '_') && s[i] !== c) {
        const next = s[i++];
        script[next === '^' ? 'up' : 'down'] = arg();
      }
      out.push(script);
    } else if (c === '√' || c === '~' || c === '¯') {
      i++;
      out.push({ t: c === '√' ? 'root' : c === '~' ? 'vec' : 'bar', a: arg() });
    } else if (c === '(' || (c === '[' && s.slice(i, closing(s, i)).includes(';'))) {
      const end = closing(s, i);
      const inner = s.slice(i + 1, end);
      if (c === '[') out.push({ t: 'matrix', rows: inner.split(';').map((row) => row.trim().replace(/ +/g, ' ')).filter(Boolean).map((row) => split(row, ' ').map(parse)) });
      else out.push({ t: 'paren', a: parse(inner), open: c, close: ')' });
      i = end + 1;
    } else if (/[A-Za-z]/.test(c)) {
      const word = /^[A-Za-z]+/.exec(s.slice(i))![0];
      const fn = FUNCS.find((f) => word.startsWith(f));
      if (fn) out.push({ t: 'fn', s: fn });
      else if (/[a-z]/.test(c)) out.push({ t: 'var', s: c });
      else out.push({ t: 'text', s: c });
      i += fn ? fn.length : 1;
    } else if (GREEK.test(c)) {
      out.push({ t: 'var', s: c });
      i++;
    } else {
      const last = out.at(-1);
      const ch = c === '¦' ? '|' : c;
      if (last?.t === 'text' && !/[A-Z]$/.test(last.s)) last.s += ch;
      else out.push({ t: 'text', s: ch });
      i++;
    }
  }
  return out;
}

/** 帯分数の分数の所か。1{1|4} のように、数のすぐ後ろに分数が来る */
export const mixed = (nodes: Node[], i: number) => { const [before, n] = [nodes[i - 1], nodes[i]]; return n.t === 'frac' && before?.t === 'text' && /\d$/.test(before.s); };
/** 分数や行列の入る、背の高い部分か */
const tall = (nodes: Node[]): boolean => nodes.some((n) => n.t === 'frac' || n.t === 'matrix' || ('a' in n && tall(n.a)));

/** 間に空白の無い続きを、折れない 1 つにまとめる。まとめないと、分数や背の高いかっこの前後でも、行が折れる */
function hold(parts: ComponentChildren[]): ComponentChildren[] {
  const out: ComponentChildren[] = [];
  let run: ComponentChildren[] = [];
  const close = () => { if (run.length) out.push(run.length > 1 ? <span key={`h${out.length}`}>{run}</span> : run[0]); run = []; };
  for (const part of parts.flat() as ComponentChildren[]) {
    if (part === ' ') { close(); out.push(part); } else if (part) run.push(part);
  }
  close();
  return out;
}

/** list は、, で区切った並びの中。成分の途中で折ると、(2 − b, 2 と −a − b の 2 行が、別の数に見えるので、, のあとでだけ折る */
function draw(nodes: Node[], list = false): ComponentChildren[] {
  return nodes.map((n, i) => {
    switch (n.t) {
      case 'text': {
        // 演算の記号の前後 (空白) でだけ、行を折ってよい。lim や sin と、その相手の間では折らない
        const after = nodes[i - 1]?.t === 'fn' || (nodes[i - 1]?.t === 'script' && nodes[i - 2]?.t === 'fn');
        return n.s.split(' ').flatMap((part, k, all) => [k ? ((after && k === 1) || (list && !all[k - 1].endsWith(',')) ? '\u00a0' : ' ') : null, part && <span key={`${i}-${k}`}>{part}</span>]);
      }
      case 'var': return <i key={i}>{n.s}</i>;
      case 'fn': return <span key={i} class="fn">{n.s}</span>;
      case 'group': return <span key={i}>{draw(n.a)}</span>;
      // 漢字・かっこ・∂・√ は、数字より背が高い。分母に来ると線に触れるので、すき間を足す (肩の数は、site.css で低く置く)
      case 'frac': return <span key={i} class={/[(|∂√ぁ-鿿]/.test(flat(n.b)) ? 'fr high' : 'fr'}><span>{draw(n.a)}</span><span>{draw(n.b)}</span></span>;
      case 'root':
        return (
          <span key={i} class={tall(n.a) ? 'rt tall' : 'rt'}>
            <svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M.5 12.500L3 11l3 8L10 .8" /></svg><span>{draw(n.a)}</span>
          </span>
        );
      case 'vec': return <span key={i} class={lofty(n.a) ? 'vec high' : 'vec'}>{draw(n.a)}</span>;
      case 'bar': return <span key={i} class={lofty(n.a) ? 'ov high' : 'ov'}>{draw(n.a)}</span>;
      case 'paren': {
        const big = tall(n.a) ? 'big' : undefined;
        const long = flat(n.a).length > 20; // 長いかっこの中は、記号の前後で折ってよい。折らないと、せまい画面からはみ出す
        const list = n.a.some((x) => x.t === 'text' && x.s.includes(','));
        const all = [<span key="open" class={big}>{n.open}</span>, ...draw(n.a, long && list), <span key="close" class={big}>{n.close}</span>];
        return <span key={i} class={`pa${big ? ' pr' : ''}${long ? ' long' : ''}`}>{long ? hold(all) : all}</span>;
      }
      case 'script':
        return n.up && n.down
          ? <span key={i} class="sc"><span>{draw(n.up)}</span><span>{draw(n.down)}</span></span>
          : n.up ? <sup key={i}>{draw(n.up)}</sup> : <sub key={i}>{draw(n.down!)}</sub>;
      case 'matrix':
        return (
          <span key={i} class="mx" style={`--n:${n.rows[0].length}`}>
            {n.rows.flatMap((row, r) => row.map((cell, c) => <span key={`${r}-${c}`}>{draw(cell)}</span>))}
          </span>
        );
    }
  });
}

/** ∫ と ∑ と、代入の ] に付く上下の数。「0 の 2 乗」ではなく「0 から 2 まで」 */
const range = (nodes: Node[], i: number) => { const [before, n] = [nodes[i - 1], nodes[i]]; return n.t === 'script' && n.up && n.down && before?.t === 'text' && /[∫∑\]]$/.test(before.s); };
/** 前の sin や log の名前 */
const fnOf = (n?: Node) => (n?.t === 'fn' ? n.s : undefined);

/** 読み上げの文。目で見る形が無いと伝わらない式だけに添える */
const say = (nodes: Node[]): string =>
  nodes
    .map((n, i) => {
      switch (n.t) {
        case 'fn': { const next = nodes[i + 1]; return n.s === 'log' && next?.t === 'script' && next.down ? `底 ${say(next.down)} の log` : n.s === 'mod' ? 'モッド' : n.s; }
        case 'text': return n.s.replaceAll('≡', ' 合同 ');
        case 'var': return n.s;
        case 'group': return say(n.a);
        case 'frac': return `${mixed(nodes, i) ? ' と ' : ''}${say(n.b)} 分の ${say(n.a)}`;
        case 'root': return `ルート ${say(n.a)}`;
        case 'vec': return `ベクトル ${say(n.a)}`;
        case 'bar': return `${say(n.a)} バー`;
        case 'paren': return `${n.open}${say(n.a)}${n.close}`;
        case 'script': {
          if (range(nodes, i)) return ` ${say(n.down!)} から ${say(n.up!)} まで `;
          const fn = fnOf(nodes[i - 1]);
          const down = !n.down || fn === 'log' ? '' : ` ${say(n.down)}${fn === 'lim' ? ' のとき' : ''}`;
          return `${down}${n.up ? ` の ${say(n.up)} 乗` : ''} `;
        }
        case 'matrix': return `行列 ${n.rows.map((row) => row.map(say).join('、')).join('、次の行 ')}`;
      }
    })
    .join('')
    .replace(/ +/g, ' ')
    .trim();

const pairs = (from: string, to: string) => Object.fromEntries([...from].map((c, i) => [c, [...to][i]]));
const UP = pairs('0123456789−n', '⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ');
const DOWN = pairs('0123456789+−=()aehijklmnoprstuvx', '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ');
/** 小さい字にする。無い字があれば、記号を付けて書く */
const tiny = (s: string, to: Record<string, string>, mark: string) => { const t = s.replaceAll(' ', ''); return [...t].every((c) => c in to) ? [...t].map((c) => to[c]).join('') : mark + ([...t].length > 1 ? `(${t})` : t); };
/** 1 行に続けて書くとき、かっこが要るか。(x + 1)/2 を x + 1/2 と、√(x + 1) を √x + 1 と書くと、ちがう式になる */
export const wraps = (nodes: Node[], root?: boolean) => { const s = flat(nodes); return root ? s.length > 1 && !/^\d+$/.test(s) : / /.test(s); };
/** 式を、ふつうの文字だけで書く。over を付けると、ベクトルの矢印と上の線も残す */
const flat = (nodes: Node[], over = false): string => {
  const go = (a: Node[]) => flat(a, over);
  return nodes
    .map((n, i) => {
      switch (n.t) {
        case 'text': case 'var': case 'fn': return n.s;
        case 'group': return go(n.a);
        case 'frac': { const [a, b] = [n.a, n.b].map((side) => (wraps(side) ? `(${go(side)})` : go(side))); return `${mixed(nodes, i) ? 'と' : ''}${a}/${b}`; }
        case 'root': return wraps(n.a, true) ? `√(${go(n.a)})` : `√${go(n.a)}`;
        case 'vec': return go(n.a) + (over ? '\u20d7' : '');
        case 'bar': { const s = go(n.a); return !over ? s : s.length > 1 ? `\\overline{${s}}` : `${s}\u0304`; }
        case 'paren': return n.open + go(n.a) + n.close;
        case 'script': return (n.down ? tiny(go(n.down), DOWN, '_') : '') + (n.up ? tiny(go(n.up), UP, '^') : '');
        // 横に並ぶ成分は空白で分けるので、2 − λ のような成分は ( ) で囲む
        case 'matrix': return `(${n.rows.map((row) => row.map((cell) => (row.length > 1 && wraps(cell) ? `(${go(cell)})` : go(cell))).join(' ')).join('; ')})`;
      }
    })
    .join('');
};

/** b や AB のように、背の高い字があるか。上に付ける矢印や線を、字の頭に触れない高さに置く */
export const lofty = (nodes: Node[]) => /[A-Zbdfhklt]/.test(flat(nodes));

const simple = (nodes: Node[]): boolean => nodes.every((n) => n.t === 'text' || n.t === 'var' || (n.t === 'fn' && n.s !== 'mod') || (n.t === 'paren' && simple(n.a)) || (n.t === 'group' && simple(n.a)));

/** 1 つの式 */
export function M({ s }: { s: string }) {
  const nodes = parse(s);
  const long = flat(nodes).length > 16; // 短い式は、途中で折らない
  const [cls, body] = long ? ['m', hold(draw(nodes))] : ['m short', draw(nodes)];
  if (simple(nodes)) return <span class={cls}>{body}</span>;
  return <span class={cls}><span class="vh">{say(nodes)}</span><span aria-hidden="true">{body}</span></span>;
}

/** 文を描く。whole は、問いと選択肢に付ける。大きい字で折れるので、言葉の途中では折らない。数と単位の間 (「16 時」「8 kg」「何 %」) と、( ) の中では折らない。折ってよい所の印 (phrase.ts が見出しに入れる) は、<wbr> にする */
const soft = (s: string, whole?: boolean): ComponentChildren[] => s.replace(/(\d) (?=[a-zぁ-ヿ一-鿿])|何 (?=[%A-Za-z])/g, (m) => m.replace(' ', '\u00a0')).replaceAll('( )', '(\u00a0)').split('\u200b').flatMap((part, i) => [i > 0 && <wbr />, ...(whole ? part.split(WORDS).map((w, k) => (k % 2 ? <span class="pr">{w}</span> : w)) : [part])]);
/** 文節の区切りをまちがえて、途中で切られることのある言葉。見出し (phrase.ts) でも使う */
export const WHOLE = 'ま?ちが[いえ]|確からしさ|さいころ|はさむ|のびる|しくみ|でこぼこ|がい数|さかのぼ|入れかわ|こみぐあい|結ばない|結び目|切り上げ|切り開|成り立|言い伝え|[正長]方形|直方体|方[眼法]|半分|いくつ|たがい|割り引|横向き|もどる|はずれ|ふくみ|えんぴつ|かたよ[っるり]|かご|はい(?=」)';
const WORDS = new RegExp(`(${WHOLE})`);

/** 「、」や「。」のすぐ後ろが「−」や「|」(絶対値は ¦ と書く) だと、文字の決まりで行が折れず、続けて書いた式が画面からはみ出す。折ってよい所の印を入れる */
const loose = (s: string) => s.replace(/([、。」』])(?=[$*]*[−+±|¦])/g, '$1\u200b');

const MARK = /\$([^$]+)\$|\*\*(.+?)\*\*|\[\[(r:)?([\w-]+)(?:\|([^\]]+))?\]\]|\[\^(\w+)\]/g;
/** 単元と読み物の名前と、ページの道 (まだ無ければ null)。src/content/open.ts が入れる (ここから一覧を読むと、動く部品まで重くなる) */
export const names = {
  unit: (id: string) => id,
  reading: (id: string) => id,
  to: (id: string, reading: boolean): string | null => `${reading ? 'readings' : 'practice'}/${id}/`,
};

/** 印のある文を描く */
export function T({ s: raw, whole }: { s: string; whole?: boolean }): ComponentChildren {
  const s = loose(raw);
  const out: ComponentChildren[] = [];
  let at = 0;
  for (const m of s.matchAll(MARK)) {
    if (m.index > at) out.push(...soft(s.slice(at, m.index), whole));
    const [, math, bold, reading, id, label, cite] = m;
    if (math) out.push(<M s={math} />);
    else if (bold) out.push(<b><T s={bold} whole={whole} /></b>);
    else if (cite) out.push(<Cite id={cite as SourceId} />);
    else {
      const to = names.to(id, !!reading);
      const body = <T s={label ?? (reading ? names.reading(id) : names.unit(id))} />;
      out.push(to ? <A to={to}>{body}</A> : body);
    }
    at = m.index + m[0].length;
  }
  if (at < s.length) out.push(...soft(s.slice(at), whole));
  return <>{out}</>;
}

const strip = (s: string, over: boolean): string =>
  s.replace(MARK, (_, math, bold, reading, id, label) => (math ? flat(parse(math), over) : bold ? strip(bold, over) : id ? strip(label ?? (reading ? names.reading(id) : names.unit(id)), over) : ''));
/** 印を取って、ふつうの文字だけにする */
export const plain = (s: string): string => strip(s, false);
/** 1 行の文に打つ形にする。ベクトルの矢印と上の線も残す (落とすと、$~a$ と $a$ が同じ字になる) */
export const typed = (s: string): string => strip(s, true);
/** 図の説明 (aria-label) に使う、読み上げの文 */
export const spoken = (s: string): string => plain(s.replace(/\$([^$]+)\$/g, (_, math) => say(parse(math))));

/** 分数の書き方。`` 文字列の中では {1|2} と書けないので、これを使う */
export const fr = (a: number | string, b: number | string) => `{${a}|${b}}`;
