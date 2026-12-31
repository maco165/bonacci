// 練習の問題。単元ごとの作り方は src/drills/<単元>.tsx に書く
import type { VNode } from 'preact';
import { Band, Bars, Boxes, DotPlot, Hist, Lines, NumLine, Pareto, Pics, Pie, Plane, Scatter, type Curve, type P2 } from './charts';
import { num as show, range } from './svg';

type Base = {
  /** 問いの文。$…$ で式を書ける */
  ask: string;
  fig?: VNode;
  /** 答えのあとに出す説明。どう計算するかを 1〜2 文で */
  why: string;
};
/** grid は、答えが行列のときの [行の数, 列の数]。ans は、左上から右へ、行の順に並べる */
export type Num = Base & { t: 'num'; ans: number[]; unit?: string; parts?: [string, string?][]; neg?: boolean; grid?: [number, number] };
export type Frac = Base & { t: 'frac'; ans: [number, number]; neg?: boolean };
export type Pick = Base & { t: 'pick'; opts: string[]; ans: number };
export type Look = Base & { t: 'look'; opts: VNode[]; ans: number };
export type Plot = Base & { t: 'plot'; x: P2; y: P2; need: number; on: (x: number, y: number) => boolean; show: Curve[]; zero?: boolean };
export type Rods = Base & { t: 'rods'; names: string[]; ans: number[]; max: number; step: number; unit?: string; line?: boolean };
export type Q = Num | Frac | Pick | Look | Plot | Rods;
type Hide<T> = T extends unknown ? Omit<T, 'ans' | 'why' | 'on' | 'show'> : never;
/** 答えと解き方の無い問題。答える前に人や AI に見せる文は、これから作る */
export type Hidden = Hide<Q>;
/** 問題を 1 つ作る。呼ぶたびに、ちがう数にする */
export type Maker = (r: Rand) => Q;
export type Drill = Maker[];

type More = { fig?: VNode };
/** 数で答える。ans を配列にすると欄が増え、parts に [前の字, 後ろの字] を書く。負の数もありえる問題には neg を付ける */
export const num = (ask: string, ans: number | number[], why: string, more: More & { unit?: string; parts?: [string, string?][]; neg?: boolean } = {}): Num => ({ t: 'num', ask, ans: [ans].flat(), why, ...more });
/** 行列で答える。行ごとに成分を並べる。cells('…', [[2, 1], [0, 1]], '…')。1 列にすると、縦に並べたベクトルになる */
export const cells = (ask: string, rows: number[][], why: string, more: More = {}): Num => ({ t: 'num', ask, ans: rows.flat(), grid: [rows.length, rows[0].length], neg: true, why, ...more });
/** 分数で答える。約分した [分子, 分母] を書く */
export const frac = (ask: string, ans: [number, number], why: string, more: More & { neg?: boolean } = {}): Frac => ({ t: 'frac', ask, ans, why, ...more });
/** 言葉や式から選ぶ。先頭が正解。並びは毎回変わる。順番に意味があるとき (はい・いいえ など) は keep に正解の番号を書く */
export const pick = (ask: string, opts: (string | number)[], why: string, more: More & { keep?: number } = {}): Pick => {
  const { keep, ...rest } = more;
  return { t: 'pick', ask, opts: opts.map((o) => (typeof o === 'number' ? show(o) : o)), ans: keep ?? 0, why, ...rest, ...(keep === undefined ? {} : { kept: true }) };
};
/** 図から選ぶ。先頭が正解 */
export const look = (ask: string, opts: VNode[], why: string, more: More = {}): Look => ({ t: 'look', ask, opts, ans: 0, why, ...more });
/** 座標平面に点を打つ。need 個の点が、全部 on に合えば正解。need が 2 なら、2 点を通る直線を引く。show は答え合わせで見せるグラフ */
export const plot = (ask: string, at: Pick2<Plot, 'x' | 'y' | 'need' | 'on' | 'show' | 'zero'>, why: string, more: More = {}): Plot => ({ t: 'plot', ask, why, ...at, ...more });
/** 棒の高さを合わせて、棒グラフを作る */
export const rods = (ask: string, at: Pick2<Rods, 'names' | 'ans' | 'max' | 'step' | 'unit' | 'line'>, why: string, more: More = {}): Rods => ({ t: 'rods', ask, why, ...at, ...more });
type Pick2<T, K extends keyof T> = { [P in K]: T[P] };

/** 乱数。同じ種からは、同じ問題ができる */
export type Rand = ReturnType<typeof rand>;
export function rand(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  /** a 以上 b 以下の整数。avoid の数は出さない */
  const int = (a: number, b: number, avoid: number[] = []): number => {
    for (let i = 0; i < 200; i++) {
      const n = a + Math.floor(next() * (b - a + 1));
      if (!avoid.includes(n)) return n;
    }
    throw new Error(`出せる数が無い: ${a}〜${b}`);
  };
  const pick = <T,>(list: readonly T[]): T => list[Math.floor(next() * list.length)];
  const shuffle = <T,>(list: readonly T[]): T[] => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(next() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; }
    return out;
  };
  return {
    int, pick, shuffle,
    /** 0 でない、−b〜b の整数 */
    signed: (b: number, avoid: number[] = []) => int(-b, b, [0, ...avoid]),
    /** a〜b の、小数第 places 位までの数。0.1 の位は 0 にしない */
    dec: (a: number, b: number, places = 1) => { const k = 10 ** places; return int(a * k, b * k, Array.from({ length: Math.floor(b - a) + 2 }, (_, i) => (Math.floor(a) + i) * k)) / k; },
    /** n 個の、重ならない整数 */
    some: (n: number, a: number, b: number) => shuffle(Array.from({ length: b - a + 1 }, (_, i) => a + i)).slice(0, n),
    /** 選ぶ問題の選択肢を作る。right と、wrong のうち重ならないもの。足りなければ、近い数で補う */
    opts: (right: number, wrong: number[], n = 4, ok: (v: number) => boolean = (v) => v > 0): number[] => {
      const out = [right];
      for (const w of [...wrong, ...shuffle([1, -1, 2, -2, 3, -3, 10, -10]).map((d) => right + d)]) if (out.length < n && ok(w) && !out.some((v) => Math.abs(v - w) < 1e-9)) out.push(+w.toFixed(6));
      return out;
    },
  };
}
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);
/** 約分する。分母は正にする */
export const reduce = (a: number, b: number): [number, number] => { const g = gcd(a, b) * Math.sign(b); return [a / g, b / g]; };
/** 式の中の数。負の数と、係数の 1 を書き分ける */
export const n = show;
/** 文字に付く係数。1 は書かず、−1 は − だけ。k('x') の前に置く */
export const co = (a: number) => (a === 1 ? '' : a === -1 ? '−' : show(a));
/** 式の途中の項。「+ 3x」「− 5」のように、符号を前に出す。0 なら空 */
export const term = (a: number, s = '') => (a === 0 ? '' : ` ${a < 0 ? '−' : '+'} ${Math.abs(a) === 1 && s ? '' : show(Math.abs(a))}${s}`);
/** x の式。係数を、次数の高い順に書く。expr([3, -2, 1]) は 3x^2 − 2x + 1 */
export const expr = (cs: number[], x = 'x') =>
  cs.reduce((s, c, i) => {
    const deg = cs.length - 1 - i;
    const v = deg > 1 ? `${x}^${deg > 9 ? `{${deg}}` : deg}` : deg ? x : '';
    return s ? s + term(c, v) : c ? `${v ? co(c) : show(c)}${v}` : '';
  }, '') || '0';
/** 式の中の分数。約分し、負の符号は前に出す。割り切れれば整数。rat(2, -4) は −{1|2}、rat(6, 3) は 2 */
export const rat = (a: number, b: number) => { const [p, q] = reduce(a, b); return q === 1 ? show(p) : `${p < 0 ? '−' : ''}{${Math.abs(p)}|${q}}`; };
/** 式の中の k√n。√ の中を、いちばん小さい整数にする。surd(12) は 2√3、surd(9) は 3、surd(8, 3) は 6√2 */
export const surd = (n: number, k = 1) => {
  let [out, rest] = [k, n];
  for (let i = 2; i * i <= rest; i++) while (rest % (i * i) === 0) { rest /= i * i; out *= i; }
  return rest === 1 ? show(out) : `${co(out)}√${rest}`;
};

/** 式の中の行列。行ごとに成分を並べる。mat([[2, -1], [0, 1]]) は [2 −1; 0 1]。空白の入る式は { } で囲む。1 行だけなら [2 −1;] */
export const mat = (rows: (number | string)[][]) => `[${rows.map((row) => row.map((v) => (typeof v === 'number' ? show(v) : / /.test(v) ? `{${v}}` : v)).join(' ')).join('; ')}${rows.length === 1 ? ';' : ''}]`;
/** 式の中の、縦に並べたベクトル。col(3, -1) は [3; −1] */
export const col = (...vs: (number | string)[]) => mat(vs.map((v) => [v]));

const GRAPHS: unknown[] = [Band, Bars, Boxes, DotPlot, Hist, Lines, NumLine, Pareto, Pics, Pie, Plane, Scatter];
/** グラフを読む・選ぶ・かく問題か */
export const isGraph = (q: Q) => q.t === 'plot' || q.t === 'rods' || (!!q.fig && GRAPHS.includes(q.fig.type)) || (q.t === 'look' && GRAPHS.includes(q.opts[0].type));

const keyOf = (q: Q) => JSON.stringify([q.ask, q.fig?.props, q.t === 'look' ? q.opts.map((o) => o.props) : 'ans' in q ? q.ans : 0]);
/** 問題の組。作り方を順に使い、同じ問題は 2 度出さない */
export function makeSet(drill: Drill, seed: number, count: number): Q[] {
  const r = rand(seed);
  const [out, seen]: [Q[], Set<string>] = [[], new Set()];
  for (let i = 0; out.length < count; i++) {
    const make = drill[i % drill.length];
    for (let k = 0; k < 12; k++) {
      const q = make(r);
      const key = keyOf(q);
      // 作り方がどれも尽きたら、同じ問題も許す
      if (seen.has(key) && i < drill.length * 40) continue;
      seen.add(key);
      if ((q.t === 'pick' && !('kept' in q)) || q.t === 'look') {
        const order = r.shuffle(q.opts.map((_, j) => j));
        out.push({ ...q, opts: order.map((j) => q.opts[j]), ans: order.indexOf(q.ans) } as Q);
      } else out.push(q);
      break;
    }
  }
  return out;
}
/** グラフの問題を作るものだけにする。ほかの問いが混ざる作り方は、グラフの問題が出るまで作り直す */
export const graphsOf = (drill: Drill): Drill => drill
  .filter((make) => { const r = rand(1); return Array.from({ length: 20 }, () => make(r)).some(isGraph); })
  .map((make) => (r) => { let q = make(r); for (let k = 0; k < 60 && !isGraph(q); k++) q = make(r); return q; });
/** 名前から決まる種。書き出した HTML と、開いた直後の画面を同じにする */
export const seedOf = (name: string) => [...name].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** 打った字を数にする。全角・小数・負の数・3 けたごとの「,」を受け取る。数でなければ null (0,5 や 3² を、ちがう数として読まない) */
export function readNumber(typed: string): number | null {
  const s = typed.replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[−‐‑–—ー]/g, '-').replace(/\s/g, '');
  return /^[-+]?(\d+|\d{1,3}(,\d{3})+)?(\.\d+)?$/.test(s) && /\d/.test(s) ? Number(s.replaceAll(',', '')) : null;
}
const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;
/** 答え合わせ。読めない・約分できるときは、まちがいにせず文で返す */
export function judge(q: Num | Frac, typed: string[]): boolean | string {
  const got = typed.map(readNumber);
  if (got.some((v) => v === null)) return typed.length > 1 && typed.some((t) => !t.trim()) ? '欄を全部うめてください。' : '数字で入れてください。';
  const v = got as number[];
  if (q.t === 'num') return q.ans.every((a, i) => same(a, v[i]));
  const [a, b] = v;
  if (b === 0) return '分母は 0 にできません。';
  if (!same(a * q.ans[1], q.ans[0] * b)) return false;
  return !Number.isInteger(a) || !Number.isInteger(b) || gcd(a, b) > 1 ? '大きさは合っています。もっと約分できます。' : true;
}
const isMath = (s: string) => /^(\$[^$]*\$)?$/.test(s);
/** 後ろに文字が続く欄か。1x は x と書くが、1 : 3 や 1 < x の 1 は残す */
const letter = (after: string) => /^\$[a-zπ√(]/i.test(after);
/** 欄が 2 つ以上ある答え。前後の字が全部式なら、1 つの式にまとめる (y = □x + □ → y = 3x − 2) */
const joined = (parts: [string, string?][], ans: number[]) => {
  const all = parts.map(([a, b = ''], i) => [a, show(ans[i]), b]);
  if (parts.length > 1 && parts.every(([a, b = '']) => isMath(a) && isMath(b))) {
    const math = all.map(([a, v, b], i) => `${i ? (a ? ', ' : ' ') : ''}${a.replaceAll('$', '')} ${letter(b) && v === '1' ? '' : letter(b) && v === '−1' ? '−' : v}${b.replaceAll('$', '')}`.trimEnd()).join('');
    return `$${math.trim().replace(/\+ +−/g, '− ').replace(/ +/g, ' ')}$`;
  }
  // 「6 cm 2 mm」「午前 8 時 35 分」のように、名前の無い欄は、前の単位にそのまま続ける
  return all.map(([a, v, b], i) => {
    const glued = /^\$?[√π]/.test(b); // 4√3、12π cm²。1√3 は √3、−1√3 は −√3 と書く
    return `${i ? (a ? '、' : ' ') : ''}${`${a} ${glued && /^−?1$/.test(v) ? v.replace('1', '') : v}${glued || b.startsWith('%') ? '' : ' '}${b}`.trim()}`;
  }).join('');
};
const dots = (at: P2[]) => at.map(([x, y]) => `$(${show(x)}, ${show(y)})$`).join('、');
/** 点を打つ問題で、正解の点が need 個だけのとき、その座標。ほかにもあれば undefined */
export const spots = (q: Plot) => {
  const all = range(Math.ceil(q.x[0]), q.x[1]).flatMap((x) => range(Math.ceil(q.y[0]), q.y[1]).filter((y) => q.on(x, y)).map((y): P2 => [x, y]));
  return all.length === q.need ? dots(all) : undefined;
};
/** 行列で答える問題の、答えの大きさ */
export const sizeOf = ([rows, cols]: [number, number]) => (cols === 1 ? `数を縦に ${rows} つ並べたベクトル` : `${rows} 行 ${cols} 列の行列`);
/** 数に単位を付ける */
const sized = (v: number, unit?: string) => `${show(v)}${unit ? `${unit === '%' ? '' : ' '}${unit}` : ''}`;
/** 図から選ぶ問題の、選択肢の印 */
export const RINGS = '①②③④⑤⑥';
/** 入れた答え。選ぶ問題は選んだ番号だけ、点を打つ問題は打った点、ほかは欄や棒の順の数 */
export type Got = number[] | P2[];
/** 入れた答えを、文に出す形にする */
export const written = (q: Hidden, got: Got): string => {
  if (q.t === 'plot') return dots(got as P2[]);
  const v = got as number[];
  const cols = q.t === 'num' && q.grid?.[1];
  if (cols) return `$${mat(range(0, v.length - 1, cols).map((i) => v.slice(i, i + cols)))}$`;
  return q.t === 'num' ? (q.parts ? joined(q.parts, v) : sized(v[0], q.unit))
    : q.t === 'frac' ? `$${v[0] < 0 ? '−' : ''}{${show(Math.abs(v[0]))}|${show(v[1])}}$`
    : q.t === 'pick' ? q.opts[v[0]]
    : q.t === 'look' ? RINGS[v[0]]
    : q.names.map((name, i) => `${name} ${sized(v[i], q.unit)}`).join('、');
};
/** 正しい答えを、文に出す形にする */
export const answer = (q: Q): string => (q.t === 'plot' ? spots(q) ?? '赤い線のとおり' : written(q, [q.ans].flat()));
