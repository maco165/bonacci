// 単元の問題・動く図・読み物を 1 枚に並べる (npm run look -- <単元>)。サイトには出さない
import { renderToString } from 'preact-render-to-string';
import type { ComponentChildren } from 'preact';
import { art } from '../art';
import { DOCS, titleOf } from '../content/open';
import { UNIT } from '../content/units';
import { DRILLS, PLAYS } from '../islands';
import { answer, rand, type Q } from '../lib/drill';
import { T } from '../lib/math';
import { phrase } from '../lib/phrase';
import { startOf } from '../lib/play';
import { Blocks } from '../lib/reading';

const Card = ({ name, children }: { name: string; children: ComponentChildren }) => <div class="card"><small>{name}</small>{children}</div>;
const Question = ({ q }: { q: Q }) => (
  <>
    <h2><T s={q.ask} /></h2>
    {q.fig && <div class="fig">{q.fig}</div>}
    {q.t === 'pick' && <ul>{q.opts.map((o, i) => <li key={i}>{i === q.ans ? '◎ ' : ''}<T s={o} /></li>)}</ul>}
    {q.t === 'look' && <div class="looks">{q.opts.map((o, i) => <div key={i}>{i === q.ans ? '◎' : ''}{o}</div>)}</div>}
    <p><b><T s={answer(q)} /></b>　<T s={q.why} /></p>
  </>
);

export function sheet(id: string) {
  const unit = UNIT.get(id);
  if (!unit) throw new Error(`無い単元: ${id}`);
  const drill = DRILLS[`./drills/${id}.tsx`]?.default ?? [];
  const reading = unit.read[0];
  const [play, doc] = [PLAYS[`./plays/${reading}.tsx`]?.default, DOCS.get(reading)];
  const states = play ? [startOf(play), ...(play.sliders ?? []).flatMap((s) => [s.min, s.max].map((v) => ({ ...startOf(play), [s.key]: v }))), ...(play.switches ?? []).flatMap((s) => s.opts.map((_, i) => ({ ...startOf(play), [s.key]: i })))] : [];
  return renderToString(
    <div class="sheet">
      {drill.flatMap((make, i) => [1, 2, 3].map((seed) => <Card key={`${i}-${seed}`} name={`${id} ${i + 1} 番目`}><Question q={make(rand(seed * 97 + i))} /></Card>))}
      {play && states.map((v, i) => <Card key={i} name={`動く図 ${JSON.stringify(v)}`}><div class="play"><div class="fig">{play.draw(v)}</div><p class="say"><T s={play.say(v)} /></p></div></Card>)}
      {play && <Card name="一覧の絵 (スマホでの大きさ)"><div>{[false, true].map((dark) => <img key={`${dark}`} src={`data:image/svg+xml,${encodeURIComponent(art(reading, dark))}`} width="168" height="105" style={{ objectFit: 'contain', background: 'var(--card)', colorScheme: dark ? 'dark' : 'light', border: '1px solid var(--line)' }} />)}</div></Card>}
      {doc && <Card name={`読み物 ${reading}`}><h1><T s={phrase(titleOf(reading))} /></h1><p><T s={doc.lead} /></p><div class="prose"><Blocks body={doc.body} /></div></Card>}
    </div>,
  );
}
