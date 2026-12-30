import type { ComponentChildren } from 'preact';
import { DEVICES, ERAS, since, SPANS, type Era } from '../content/tally';
import { A, Words } from '../lib/link';

export const SHEEP_NOTE = '羊の場面は、考え方を見せるための例で、特定の時代の記録ではありません。';

/** ページの頭の帯。色は帯ごとに決める */
export const Title = ({ name, children, color = '' }: { name: string; children?: ComponentChildren; color?: '' | ' quiz' }) => (
  <section class={`title band${color}`}>
    <div class="in">
      <h1><Words text={name} /></h1>
      {children}
    </div>
  </section>
);

/** 帯の終わりに置く、次に行く先 */
export const Links = ({ to }: { to: [string, string][] }) => (
  <p class="links">{to.map(([path, label]) => <A key={path} to={path}>{label}</A>)}</p>
);

export const Devices = ({ full = false }: { full?: boolean }) => (
  <div class="why">
    {DEVICES.map(({ name, short, text, Fig }) => <div key={name}><Fig /><h3>{name}</h3><p>{full ? text : short}</p></div>)}
  </div>
);

export const Span = () => (
  <div class="span">
    {SPANS.map(([name, year]) => <div key={name}><span>{name}</span><i style={`--p:${since(year).toFixed(1)}%`} /></div>)}
  </div>
);

export const Eras = ({ list = ERAS, full = false }: { list?: Era[]; full?: boolean }) => (
  <div class="eras">
    {list.map((e) => (
      <article class="era" key={e.id} id={full ? e.id : undefined}>
        <div>
          <p class="when">{e.when}</p>
          <h3>{full ? <Words text={e.name} /> : <A to={`themes/tally/#${e.id}`}>{e.name}</A>}</h3>
          {full ? <dl><dt>困ったこと</dt><dd>{e.trouble}</dd><dt>考えたこと</dt><dd>{e.idea}</dd></dl> : <p>{e.short}</p>}
        </div>
        <figure class="fig">
          <div role="img" aria-label={e.label}>{e.Fig()}</div>
          {full && <figcaption>{e.caption}</figcaption>}
        </figure>
      </article>
    ))}
  </div>
);
