// 問題から、答えとわけを除いて、解く人に見えるものだけを渡す
import type { VNode } from 'preact';
import { renderToString } from 'preact-render-to-string';
import '../../src/content/open';
import type { Q } from '../../src/lib/drill';
import { plain } from '../../src/lib/math';
import { Web } from '../../src/lib/web';

/** 図。name は部品の名前、label は読み上げの説明。ほかは、部品に渡した値 */
export type Shown = { name: string; label: string; [prop: string]: any };
export type Asked = {
  /** 問いの文。式は、ふつうの文字になる (x²、1/2、√3、−5、log₂ 8) */
  ask: string;
  /** 問いの文の、印の付いたままの形 ($x^{−2}$、${1|2}$、$log_2 8$)。式の中の数を取り出しやすい */
  raw: string;
  /** 問いの文に出てくる数。− の付いた数は負の数 */
  nums: number[];
  fig: Shown;
  /** 選択肢の文 */
  opts: string[];
  /** 選択肢の、印の付いたままの形 */
  rawOpts: string[];
  /** 選択肢の図 */
  figs: Shown[];
};

export const numbers = (s: string) => [...s.replace(/(?<=\d),(?=\d{3})/g, '').matchAll(/(?<![\d)a-z] ?)−?\d+(?:\.\d+)?|\d+(?:\.\d+)?/g)].map((m) => Number(m[0].replace('−', '-')));

/** 書き出した HTML から、読み上げの説明を取り出す */
const spoken = (v: VNode) => [...renderToString(v).matchAll(/aria-label="([^"]*)"/g)].map((m) => m[1].replaceAll('&lt;', '<').replaceAll('&quot;', '"').replaceAll('&amp;', '&')).join(' / ');
const shown = (v?: VNode): Shown => {
  if (!v) return { name: '', label: '' };
  const { figs, label, ...props } = v.props as Record<string, any>;
  const out = { ...props, name: (v.type as { name: string }).name, ...(figs && { figs: figs.map(shown) }) };
  // 使うときだけ描く (何万回も描くと遅い)。点と線の図 (Web) は、渡した説明に、線と字を足して読み上げるので、label があっても描く
  return Object.defineProperty(out, 'label', { enumerable: true, get: () => (typeof label === 'string' && v.type !== Web ? plain(label) : spoken(v)) }) as Shown;
};
export const askedOf = (q: Q): Asked => {
  const ask = plain(q.ask);
  return { ask, raw: q.ask, nums: numbers(ask), fig: shown(q.fig), opts: q.t === 'pick' ? q.opts.map(plain) : [], rawOpts: q.t === 'pick' ? q.opts : [], figs: q.t === 'look' ? q.opts.map(shown) : [] };
};
