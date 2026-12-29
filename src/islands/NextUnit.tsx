import { useEffect, useState } from 'preact/hooks';
import { GRADES } from '../content/curriculum';
import { nextUnit } from '../content/next';
import { UNIT } from '../content/units';
import { useHref } from '../lib/link';
import { T } from '../lib/math';
import { EMPTY, isDone, load } from '../lib/store';

/** 次に解く単元への入り口。設定の学年と、解いた記録から決める */
export default function NextUnit({ open }: { open: string[] }) {
  const href = useHref();
  const [store, setStore] = useState(EMPTY);
  useEffect(() => setStore(load()), []);
  const unit = UNIT.get(nextUnit(store, open))!;
  const done = open.filter((id) => isDone(store, id)).length;
  return (
    <div class="q next-unit">
      <small>{done ? `できた単元 ${done} / ${open.length}。次はここ` : 'まずはここから'}</small>
      <h2><T s={unit.name} /> <small>{GRADES.find((g) => g.id === unit.grade)!.short}</small></h2>
      <p><T s={unit.ask} /></p>
      <div class="acts"><a class="button go-on" href={href(`practice/${unit.id}/`)}>{store.count} 問を解く</a><a class="button" href={href(`themes/#${unit.id}`)}>地図で見る</a></div>
    </div>
  );
}
