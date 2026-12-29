import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import { SOURCES, type SourceId } from '../content/sources';

/** そのページで引いた出典を、出てきた順に集める。番号は何番目かで決まる */
export const Cites = createContext<SourceId[]>([]);

export function Cite({ id }: { id: SourceId }) {
  const list = useContext(Cites);
  const n = list.indexOf(id) + 1 || list.push(id);
  // 前の文字と番号のあいだで、行を折らない
  return <>{'\u2060'}<a class="cite" href={`#s${n}`} aria-label={`出典 ${n}: ${SOURCES[id].title}`}>{n}</a></>;
}

/** ページの終わりの出典の一覧。本文を描いたあとに置く */
export function Sources() {
  const list = useContext(Cites);
  if (!list.length) return null;
  return (
    <section class="band sources" id="sources">
      <div class="in">
        <h2>出典</h2>
        <ol>
          {list.map((id, i) => (
            <li id={`s${i + 1}`} key={id}>
              <a href={SOURCES[id].url}>{SOURCES[id].title}</a> ({SOURCES[id].by})
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
