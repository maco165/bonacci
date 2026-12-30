// 設定と、解いた記録。このブラウザーの中にだけ残す
import { useEffect, useState } from 'preact/hooks';
import { GRADES, type GradeId } from '../content/curriculum';

export type Theme = 'system' | 'light' | 'dark';
export type Count = 5 | 10 | 20;
/** best は、いちばん良かったときの正解の割合 (%)。n は解いた回数、at は最後に解いた日 */
export type Mark = { best: number; n: number; at: string };
export type Store = { grade: GradeId | ''; count: Count; theme: Theme; units: Record<string, Mark> };

/** ページの頭のスクリプト (src/render.tsx) も、この名前で色を読む */
export const KEY = 'bonacci.v1';
export const EMPTY: Store = { grade: '', count: 5, theme: 'system', units: {} };
/** この割合から上を「できた」にする */
export const PASS = 80;

/** 壊れた値や知らない値は捨てて、使える形にする */
export function clean(raw: unknown): Store {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const units = Object.entries(r.units && typeof r.units === 'object' ? r.units : {}).flatMap(([id, m]) => {
    const { best, n, at } = (m ?? {}) as Record<string, unknown>;
    const ok = /^[a-z0-9-]{1,40}$/.test(id) && typeof best === 'number' && best >= 0 && best <= 100 && Number.isInteger(n) && (n as number) > 0 && typeof at === 'string' && /^\d{4}-\d\d-\d\d$/.test(at);
    return ok ? [[id, { best, n, at }] as [string, Mark]] : [];
  });
  return {
    grade: GRADES.some((g) => g.id === r.grade) ? (r.grade as GradeId) : '',
    count: ([5, 10, 20] as unknown[]).includes(r.count) ? (r.count as Count) : 5,
    theme: (['light', 'dark'] as unknown[]).includes(r.theme) ? (r.theme as Theme) : 'system',
    units: Object.fromEntries(units),
  };
}
export function load(): Store {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return clean(null);
  }
}
/** 残せなかったら false (保存を止めているブラウザーなど) */
export function save(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}
/** 記録を読む。「戻る」で前の画面がそのまま出たとき (ページは読み直されない) にも、読み直す */
export function useStore() {
  const [store, setStore] = useState(EMPTY);
  useEffect(() => {
    const read = () => setStore(load());
    read();
    addEventListener('pageshow', read);
    return () => removeEventListener('pageshow', read);
  }, []);
  return [store, setStore] as const;
}
/** ファイルから読んだ記録を、いまの記録に合わせる。単元ごとに、良いほうの割合・多いほうの回数・新しいほうの日付を残す。もう選んである設定は変えない */
export function merge(now: Store, more: Store): Store {
  const units = { ...more.units };
  for (const [id, a] of Object.entries(now.units)) {
    const b = units[id];
    units[id] = b ? { best: Math.max(a.best, b.best), n: Math.max(a.n, b.n), at: a.at > b.at ? a.at : b.at } : a;
  }
  return { grade: now.grade || more.grade, count: now.count === EMPTY.count ? more.count : now.count, theme: now.theme === EMPTY.theme ? more.theme : now.theme, units };
}
export const isDone = (store: Store, id: string) => (store.units[id]?.best ?? 0) >= PASS;
/** 解き終えた結果を足す */
export function addResult(store: Store, id: string, right: number, count: number, today: string): Store {
  const old = store.units[id];
  const best = Math.round((right / count) * 100);
  return { ...store, units: { ...store.units, [id]: { best: Math.max(old?.best ?? 0, best), n: (old?.n ?? 0) + 1, at: today } } };
}
/** 端末の時刻での、今日の日付 */
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** ページの色を、設定に合わせる */
export function paint(theme: Theme) {
  if (theme === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
}
/** 札に「できた」の印を付ける */
export function stamp(store = load()) {
  for (const el of document.querySelectorAll<HTMLElement>('[data-unit]')) el.toggleAttribute('data-done', isDone(store, el.dataset.unit!));
}
