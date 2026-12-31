// 読み物の一覧に出す絵。動く図の始めの形を、画像のファイル (SVG) にする。書き出すときだけ使う (ブラウザーには渡さない)
import { renderToString } from 'preact-render-to-string';
import { ARTS } from './content/arts';
import { READS } from './content/open';
import { PLAYS } from './islands';
import { startOf } from './lib/play';
import css from './styles/site.css?raw';

/** site.css に書いてある決まり。画像の中からはページの CSS が見えないので、要る分だけを写して入れる */
const rule = (start: RegExp) => {
  const found = start.exec(css)?.[1];
  if (!found) throw new Error(`site.css に無い決まり: ${start}`);
  return found;
};
const VARS = new Map([...rule(/^:root\{([^}]*)\}/m).matchAll(/(--[\w-]+):([^;]+)/g)].map(([, name, value]) => [name, value]));
const FONT = `svg{font:500 14px ${rule(/^body\{[^}]*font:[^;"]*("[^;]*);/m)}}`;
const MARKS = [['tx halo', `.halo{${rule(/^\.halo\{([^}]*)\}/m)}}`], ['mt', `.mt{${rule(/^\.mt,[^{]*\{([^}]*)\}/m)}}`], ['mi', `.mi{${rule(/^\.mi,[^{]*\{([^}]*)\}/m)}}`]];

/** 明るい画面か暗い画面での、色の値。図の後ろ (--face) は、一覧の札の色 */
function color(name: string, dark: boolean): string {
  const value = name === '--face' ? 'var(--card)' : VARS.get(name);
  if (!value) throw new Error(`site.css に無い色: ${name}`);
  const pair = /^light-dark\(([^,()]+),([^,()]+)\)$/.exec(value);
  const one = pair ? pair[dark ? 2 : 1] : value;
  const link = /^var\((--[\w-]+)\)$/.exec(one);
  return link ? color(link[1], dark) : one;
}

const GAP = 24;
/** 読み物の絵 1 枚。画像の中ではサイトの書体を使えず、端末の書体で字の幅が変わる。端の字が切れないように、まわりを少し空ける */
export function art(id: string, dark: boolean): string {
  const play = PLAYS[`./plays/${id}.tsx`]?.default;
  if (!play) throw new Error(`絵のもとになる動く図が無い: src/plays/${id}.tsx`);
  const { v, box } = ARTS[id] ?? {};
  const parts = [...renderToString(play.draw({ ...startOf(play), ...v })).matchAll(/<svg[^>]*viewBox="0 0 ([\d.]+) ([\d.]+)"[^>]*>([\s\S]*?)<\/svg>/g)];
  let w = -GAP; // 図が 2 枚あるものは、横に並べて 1 枚にする
  const inside = parts.map(([, wide, , shapes]) => { const x = w + GAP; w = x + Number(wide); return x ? `<g transform="translate(${x})">${shapes}</g>` : shapes; }).join('');
  const h = Math.max(...parts.map(([, , tall]) => Number(tall)));
  const style = FONT + MARKS.filter(([mark]) => inside.includes(mark)).map(([, text]) => text).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(box ?? [-8, -4, w + 16, h + 8]).join(' ')}"><style>${style}</style>${inside}</svg>`
    .replace(/<path d(?: [^>]*)?><\/path>/g, '') // 何も描かない線。HTML では書けるが、画像のファイルでは全体が読めなくなる
    .replace(/var\((--[\w-]+)\)/g, (_, name) => color(name, dark));
}

export const fileOf = (id: string, dark: boolean) => `art/${id}${dark ? '-dark' : ''}.svg`;
/** 全部の絵の、道と中身 */
export const arts = (): [string, string][] => READS.flatMap((id) => [false, true].map((dark): [string, string] => [fileOf(id, dark), art(id, dark)]));
