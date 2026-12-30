import { h, hydrate, type ComponentType } from 'preact';
import { Root } from './lib/link';
import { load, paint, stamp } from './lib/store';

// 部品の名前とファイル。src/islands.ts と同じ名前にする (scripts/prerender.mjs が、先に読むファイルを決めるのにも使う)
const parts = import.meta.glob<{ default: ComponentType<any> }>('./islands/*.tsx');

let grade = '';
/** 記録と設定を、いまのページに映す */
function show() {
  const store = load();
  paint(store.theme);
  stamp(store);
  // 選んだ学年の一覧だけを開いておく
  const lists = [...document.querySelectorAll<HTMLDetailsElement>('details[data-grade]')];
  if (store.grade !== grade && lists.some((d) => d.dataset.grade === store.grade)) for (const d of lists) d.open = d.dataset.grade === store.grade;
  grade = store.grade;
}
show();
// 「戻る」で、前の画面がそのまま出たとき。ページは読み直されないので、もう一度映す
addEventListener('pageshow', (e) => e.persisted && show());

for (const el of document.querySelectorAll<HTMLElement>('[data-island]')) {
  Promise.all([parts[`./islands/${el.dataset.island}.tsx`](), el.dataset.load ? import(/* @vite-ignore */ new URL(el.dataset.load, document.baseURI).href) : null]).then(([{ default: Part }, data]) => {
    hydrate(h(Root.Provider, { value: document.documentElement.dataset.root!, children: h(Part, { ...JSON.parse(el.dataset.props!), ...(data && { data: data.default }) }) }), el);
    stamp();
    el.dataset.ready = ''; // 動き始めた印。ブラウザーの検査は、これを待ってから押す
  });
}
