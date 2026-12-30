import { GRADES } from '../content/curriculum';
import { OPEN } from '../content/open';
import { Settings as Panel } from '../islands';
import { Title } from './parts';

export const Settings = () => (
  <>
    <Title name="設定" />
    <section class="band near"><div class="in"><Panel grades={GRADES.map((g) => g.id).filter((id) => OPEN.some((u) => u.grade === id))} /></div></section>
  </>
);
