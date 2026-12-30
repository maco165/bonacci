import type { Store } from '../lib/store';
import { isDone } from '../lib/store';
import { UNIT } from './units';

/** 次に解く単元。選んだ学年から先で、まだ「できた」が付いていない最初のもの。open は、開ける単元 (学ぶ順) */
export function nextUnit(store: Store, open: string[]) {
  const from = store.grade ? Math.max(open.findIndex((id) => UNIT.get(id)!.grade === store.grade), 0) : 0;
  const order = [...open.slice(from), ...open.slice(0, from)];
  return order.find((id) => !isDone(store, id)) ?? order[0];
}
