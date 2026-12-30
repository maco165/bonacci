// いま開ける単元と読み物。ファイルがそろったものから、自動で開く。書き出すときだけ読む (ブラウザーには渡さない)
import { DRILLS } from '../islands';
import { names, plain } from '../lib/math';
import type { Doc } from '../lib/reading';
import { GRADES, SCHOOLS } from './curriculum';
import { UNIT, UNITS, type Unit } from './units';

const files = import.meta.glob<{ default: Doc }>('./readings/*.tsx', { eager: true });
export const DOCS = new Map(Object.entries(files).map(([file, mod]) => [/([\w-]+)\.tsx$/.exec(file)![1], mod.default]));
/** 前から別の形で書いてある読み物 (src/views/readings/) */
export const OLDER = ['why-four', 'clock-60', 'fibonacci'];

/** 公開した学校。ほかの学校の単元は、ファイルがあっても「これから」のままにする */
export const PUBLIC: (typeof SCHOOLS)[number][] = ['小学校', '中学校'];
/** 練習と読み物がそろっている単元。学ぶ順 */
export const OPEN: Unit[] = UNITS.filter((u) => PUBLIC.some((school) => school === GRADES.find((g) => g.id === u.grade)?.school) && DRILLS[`./drills/${u.id}.tsx`] && u.read.some((id) => DOCS.has(id) || OLDER.includes(id)));
/** ページのある読み物 */
export const READS = [...DOCS.keys()].filter((id) => OPEN.some((u) => u.read.includes(id)));
const hasReading = (id: string) => READS.includes(id) || OLDER.includes(id);
export const isOpen = (id: string) => OPEN.some((u) => u.id === id);
/** 単元を押したときの行き先。練習か、「数の始まり」と「現在の研究」のページ。まだ無ければ null */
export const pathOf = (u: Unit): string | null => {
  const reading = u.path && /^readings\/(.+)\/$/.exec(u.path)?.[1];
  if (reading && !hasReading(reading)) return null;
  return u.path ?? (isOpen(u.id) ? `practice/${u.id}/` : null);
};
/** その読み物で分かる単元 */
export const unitsOf = (reading: string) => UNITS.filter((u) => u.read.includes(reading));
/** 読み物の題。書いていなければ、最初の単元の問い */
export const titleOf = (reading: string) => {
  const title = DOCS.get(reading)?.title ?? unitsOf(reading)[0]?.ask;
  if (!title) throw new Error(`題の無い読み物: ${reading}`);
  return title;
};

names.unit = (id) => {
  const unit = UNIT.get(id);
  if (!unit) throw new Error(`無い単元: ${id}`);
  return unit.name;
};
names.reading = (id) => plain(titleOf(id));
names.open = (path) => {
  const [kind, id] = path.split('/');
  if (kind === 'practice') { names.unit(id); return isOpen(id); }
  if (!hasReading(id) && !UNITS.some((u) => u.read.includes(id))) throw new Error(`無い読み物: ${id}`);
  return hasReading(id);
};
