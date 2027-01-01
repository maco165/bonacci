import { fileOf } from '../../art';
import { SCHOOLS } from '../../content/curriculum';
import { DOCS, READS, titleOf, unitsOf } from '../../content/open';
import { UNITS } from '../../content/units';
import { AskAi, Play } from '../../islands';
import { afterReading } from '../../lib/ask';
import { A, useHref, Words } from '../../lib/link';
import { T, typed } from '../../lib/math';
import { phrase } from '../../lib/phrase';
import { Blocks } from '../../lib/reading';
import { SITE } from '../../site';
import { Title } from '../parts';
import { fromOf, gradeOf, MoneyNote, UnitLink } from '../Unit';
import { READINGS } from './older';

/** 学校ごとの読み物。単元の順に並べる。いくつかの単元で使う読み物は、いちばん関わりの深い単元の所に 1 回だけ置く */
const LISTS = SCHOOLS.map(([school, at]) => ({ school, at, list: UNITS.filter((u) => gradeOf(u).school === school).flatMap((u) => u.read.filter((id) => READS.includes(id) && unitsOf(id)[0] === u)) })).filter(({ list }) => list.length);

/** 一覧の絵。明るい画面用と暗い画面用を置き、CSS が片方だけを見せる。見えないほうと、まだ遠い所の絵は、読まれない */
function Art({ id }: { id: string }) {
  const href = useHref();
  return <span class="art">{[false, true].map((dark) => <img key={`${dark}`} class={dark ? 'night' : 'day'} src={href(fileOf(id, dark))} alt="" loading="lazy" />)}</span>;
}

/** 読めなかった絵を、1 秒おいて 1 度だけ取り直す。置き場所 (GitHub Pages) が、ごくまれに 503 を返すため。絵より前に置く */
const AGAIN = `addEventListener('error',({target:e})=>{if(e.tagName=='IMG'&&!('again'in e.dataset)){e.dataset.again='';setTimeout(()=>e.src=e.src,1e3)}},true)`;

export const Readings = () => (
  <>
    <script dangerouslySetInnerHTML={{ __html: AGAIN }} />
    <Title name="読み物">
      <p>「なぜそうなる？」に、図で答えます。どれも、練習の単元とつながっています。</p>
      {LISTS.length > 1 && <nav class="tabs many" aria-label="学校">{LISTS.map(({ school, at }) => <a key={at} href={`#${at}`}><T s={phrase(school)} /></a>)}</nav>}
    </Title>
    <section class="band">
      <ul class="in cards">
        {READINGS.map((r) => (
          <li key={r.path}>
            <div class={`cover ${r.color}`} aria-hidden="true">{r.cover}</div>
            <h2><A to={r.path}><Words text={r.name} /></A></h2>
            <p>{r.lead}</p>
          </li>
        ))}
      </ul>
    </section>
    {LISTS.map(({ school, at, list }) => (
      <section key={at} id={at} class="band flush">
        <div class="in">
          <h2>{school}</h2>
          <ul class="tiles">
            {list.map((id) => <li key={id}><Art id={id} /><A to={`readings/${id}/`}><T s={phrase(titleOf(id))} /></A><small>{gradeOf(unitsOf(id)[0]).short}・<T s={phrase(unitsOf(id)[0].name)} /></small></li>)}
          </ul>
        </div>
      </section>
    ))}
  </>
);

/** 単元の読み物。動く図 → 本文 → 対応する練習 */
export const docPage = (id: string) => () => {
  const doc = DOCS.get(id)!;
  return (
    <article>
      <section class="title band"><div class="in"><h1><T s={phrase(titleOf(id))} /></h1><p><T s={doc.lead} /></p></div></section>
      <div class="band near prose">
        <Play file={id} />
        <Blocks body={doc.body} />
        <MoneyNote unit={unitsOf(id)[0]} />
        <AskAi lead="まだ分からなければ AI に聞く" text={afterReading(`${fromOf(unitsOf(id)[0])}の読み物`, typed(titleOf(id)), typed(doc.lead), `${SITE.origin}${SITE.base}readings/${id}/`)} />
        <section class="do">
          <h2>解いて確かめる</h2>
          <ul>{unitsOf(id).map((u) => <li key={u.id}><small>{gradeOf(u).name}</small><UnitLink unit={u} /></li>)}</ul>
        </section>
      </div>
    </article>
  );
};
