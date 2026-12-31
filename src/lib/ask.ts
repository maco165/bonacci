// 問題や読み物を、AI に貼れる文にする。サイトからは何も送らない。文の入ったリンクを作るだけ
import type { ComponentChildren, VNode } from 'preact';
import { answer, RINGS, sizeOf, spots, written, type Got, type Hidden, type Q } from './drill';
import { T, typed } from './math';
import { num, Svg } from './svg';

const BLOCKS = ['div', 'p', 'table', 'tr', 'ol', 'ul', 'li', 'svg'];
/** 図の中身をたどる。図の部品は状態を持たないので、そのまま呼んで中を見られる */
const walk = (node: ComponentChildren): string => {
  if (Array.isArray(node)) return node.map(walk).join(' ');
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (!node || typeof node !== 'object') return '';
  const { type, props } = node as VNode<any>;
  if (type === T) return typed(props.s);
  if (type === Svg) return `\n${typed(props.label)}\n`;
  if (typeof type === 'function') return walk((type as (p: unknown) => ComponentChildren)(props));
  // 並べた図は、下に付いた名前を、説明の前に出す
  if (props.class === 'pair') return props.children.map((one: VNode<any>) => { const [fig, name] = [one.props.children].flat(); return `\n${name ? `${line(walk(name))}: ` : ''}${line(walk(fig))}\n`; }).join('');
  const inner = `${props['aria-label'] ? `${props['aria-label']}\n` : ''}${walk(props.children)}`;
  if (type === 'th' || type === 'td') return `${inner} |`;
  return BLOCKS.includes(type) ? `\n${inner}\n` : inner;
};
const line = (s: string) => s.replace(/\s+/g, ' ').trim();
/** 図を、文で説明する。表は、1 行を 1 行に書く */
export const figure = (node: ComponentChildren): string => walk(node).split('\n').map((s) => line(s).replace(/ \|$/, '')).filter(Boolean).join('\n');

/** 答える前に渡すもの */
export type Asked = { from: string; ask: string; fig?: string; form: string };
/** 答えたあとに足すもの。right は、正しい答えを 1 つに書けないときは無い */
export type Told = { mine: string; ok: boolean; right?: string; why: string };

/**
 * AI に貼る文。答える前はヒントを、答えたあとは、そうなるわけを頼む。
 * 長すぎるリンクは開けないことがあるので、1500 字までにする (tests/ask.test.tsx が全部の単元で確かめる)
 */
export const prompt = ({ from, ask, fig, form }: Asked, told?: Told): string => [
  `${from}を勉強しています。次の問題について、日本語で教えてください。\n`,
  `問題: ${ask}`,
  fig,
  `${form}\n`,
  ...(told ? [
    `私の答えは「${told.mine}」で、${told.ok ? '正解でした。' : `まちがいでした。${told.right ? `正しい答えは「${told.right}」です。` : ''}`}`,
    `解き方の説明: ${told.why}`,
    `どうしてその答えになるのかを、もっと詳しく教えてください。${told.ok ? '' : '私がどこでまちがえたのかも、いっしょに考えてください。'}`,
  ] : ['すぐに答えを言わず、考え方のヒントから教えてください。']),
].filter(Boolean).join('\n');

/** 練習の問題。答えと解き方は、型の段階で受け取らない */
export const asked = (from: string, q: Hidden): Asked => {
  const figs = [q.fig && `図の説明: ${figure(q.fig)}`, q.t === 'look' && `選ぶ図の説明:\n${q.opts.map((o, i) => `${RINGS[i]} ${figure(o)}`).join('\n')}`];
  return {
    from,
    ask: typed(q.ask),
    fig: figs.filter(Boolean).join('\n'),
    form: q.t === 'num' ? (q.grid ? `答えの形: ${sizeOf(q.grid)}` : q.parts ? `答えの形: ${line(q.parts.map(([a, b = '']) => `${typed(a)} □ ${typed(b)}`).join(' '))}` : `答えの形: 数${q.unit ? ` (${q.unit})` : ''}`)
      : q.t === 'frac' ? '答えの形: 約分した分数'
      : q.t === 'pick' ? `選択肢:\n${q.opts.map((o) => `- ${typed(o)}`).join('\n')}`
      : q.t === 'look' ? '答えの形: 図を 1 つ選ぶ'
      : q.t === 'plot' ? `答えの形: 座標平面に点を ${q.need} つ打つ (x は ${num(q.x[0])} から ${num(q.x[1])}、y は ${num(q.y[0])} から ${num(q.y[1])} まで)`
      : `答えの形: ${q.line ? '折れ線グラフの点' : '棒グラフの棒'}の高さを合わせる (${q.names.join('、')}。0 から ${num(q.max)} まで、${num(q.step)} ごと${q.unit ? `、単位は ${q.unit}` : ''})`,
  };
};
/** 練習の問題の、答えたあとに足すもの */
export const told = (q: Q, got: Got, ok: boolean): Told => {
  const right = q.t === 'plot' ? spots(q) : answer(q);
  return { mine: typed(written(q, got)), ok, right: right && typed(right), why: typed(q.why) };
};

/** 読み物を読んだあとの文 */
export const afterReading = (from: string, title: string, lead: string, url: string) =>
  `${from}を読みました。分からない所があるので、日本語で教えてください。\n\n題: ${title}\n要点: ${lead}\n読んだページ: ${url}\n\n要点を、やさしい例で説明してください。そのあと、私が分かったかを確かめる短い問題を 1 つ出してください。`;

/** 文を入れた、AI のページ */
export const links = (text: string) => {
  const q = encodeURIComponent(text);
  return { Claude: `https://claude.ai/new?q=${q}`, ChatGPT: `https://chatgpt.com/?q=${q}` };
};
