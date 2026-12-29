import { h, hydrate, type ComponentType } from 'preact';
import { Root } from './lib/link';
import { load, stamp } from './lib/store';

// 部品の名前とファイル。src/islands.ts と同じ名前にする (scripts/prerender.mjs が、先に読むファイルを決めるのにも使う)
const parts = import.meta.glob<{ default: ComponentType<any> }>('./islands/*.tsx');

stamp();
// 選んだ学年の一覧だけを開いておく
const { grade } = load();
const lists = [...document.querySelectorAll<HTMLDetailsElement>('details[data-grade]')];
if (lists.some((d) => d.dataset.grade === grade)) for (const d of lists) d.open = d.dataset.grade === grade;

for (const el of document.querySelectorAll<HTMLElement>('[data-island]')) {
  Promise.all([parts[`./islands/${el.dataset.island}.tsx`](), el.dataset.load ? import(/* @vite-ignore */ new URL(el.dataset.load, document.baseURI).href) : null]).then(([{ default: Part }, data]) => {
    hydrate(h(Root.Provider, { value: document.documentElement.dataset.root!, children: h(Part, { ...JSON.parse(el.dataset.props!), ...(data && { data: data.default }) }) }), el);
    stamp();
    el.dataset.ready = ''; // 動き始めた印。ブラウザーの検査は、これを待ってから押す
  });
}
