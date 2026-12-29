import { h, hydrate, type ComponentType } from 'preact';
import { Root } from './lib/link';

// 部品の名前とファイル。src/islands.ts と同じ名前にする (scripts/prerender.mjs が、先に読むファイルを決めるのにも使う)
const parts = import.meta.glob<{ default: ComponentType<any> }>('./islands/*.tsx');

for (const el of document.querySelectorAll<HTMLElement>('[data-island]')) {
  parts[`./islands/${el.dataset.island}.tsx`]().then(({ default: Part }) => {
    hydrate(h(Root.Provider, { value: document.documentElement.dataset.root!, children: h(Part, JSON.parse(el.dataset.props!)) }), el);
    el.dataset.ready = ''; // 動き始めた印。ブラウザーの検査は、これを待ってから押す
  });
}
