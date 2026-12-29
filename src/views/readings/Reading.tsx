import type { ComponentChildren } from 'preact';
import { Words } from '../../lib/link';
import { Links, Title } from '../parts';

/** 記事の中の見出し。| は、折ってよい所 */
export const H = ({ name }: { name: string }) => <h2><Words text={name} /></h2>;

/** 記事の中の図。label は図の中身を、caption は図から分かることを書く */
export const Fig = ({ label, caption, children }: { label: string; caption: string; children: ComponentChildren }) => (
  <figure class="fig" aria-label={label}>
    {children}
    <figcaption>{caption}</figcaption>
  </figure>
);

export const Reading = ({ name, lead, next, children }: { name: string; lead: string; next: [string, string][]; children: ComponentChildren }) => (
  <article>
    <Title name={name}><p>{lead}</p></Title>
    <div class="band prose">{children}<Links to={next} /></div>
  </article>
);
