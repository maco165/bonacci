// 単元の読み物の書き方。1 本を src/content/readings/<読み物>.tsx に、文と図の並びで書く
import type { ComponentChildren } from 'preact';
import { Steps } from './shapes';
import { T } from './math';
import { phrase } from './phrase';

export type Block = string | { h: string } | { fig: ComponentChildren; cap?: string } | { list: string[] } | { steps: [string, string?][] };
export type Doc = {
  /** 書かなければ、単元の問いが題になる */
  title?: string;
  /** 問いへの答えを、1〜2 文で。検索の結果にも出る */
  lead: string;
  body: Block[];
};
export const h = (text: string): Block => ({ h: text });
/** 図。cap は、図から分かること */
export const fig = (node: ComponentChildren, cap?: string): Block => ({ fig: node, cap });
export const list = (...items: string[]): Block => ({ list: items });
/** 計算や証明を、1 行ずつ [式, 理由] で並べる */
export const steps = (...rows: [string, string?][]): Block => ({ steps: rows });

export const Blocks = ({ body }: { body: Block[] }) => (
  <>
    {body.map((b, i) => {
      if (typeof b === 'string') return <p key={i}><T s={b} /></p>;
      if ('h' in b) return <h2 key={i}><T s={phrase(b.h)} /></h2>;
      if ('list' in b) return <ul key={i}>{b.list.map((s, k) => <li key={k}><T s={s} /></li>)}</ul>;
      if ('steps' in b) return <Steps key={i} rows={b.steps} />;
      return <figure key={i} class="fig">{b.fig}{b.cap && <figcaption><T s={b.cap} /></figcaption>}</figure>;
    })}
  </>
);
