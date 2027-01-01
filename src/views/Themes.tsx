import { GRADES } from '../content/curriculum';
import { pathOf } from '../content/open';
import { UNITS } from '../content/units';
import { UnitMap } from '../islands';
import { Title } from './parts';

export const Themes = () => (
  <>
    <Title name="テーマ"><p>押すと、その単元が何でできていて、この先のどこで使うのかが見えます。</p></Title>
    <nav class="steps-nav" aria-label="学年">{GRADES.map((s) => <a key={s.id} href={`#${s.id}`}>{s.short}</a>)}</nav>
    <section class="band atlas-map"><div class="in"><UnitMap open={UNITS.filter(pathOf).map((u) => u.id)} /></div></section>
  </>
);
