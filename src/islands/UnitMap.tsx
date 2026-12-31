import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { FIELDS, GRADES, type FieldId } from '../content/curriculum';
import { nextUnit } from '../content/next';
import { needsOf, nextOf, UNIT, UNITS, type Unit } from '../content/units';
import { Done, FieldIcon } from '../lib/icons';
import { keep } from '../lib/keep';
import { useHref } from '../lib/link';
import { T } from '../lib/math';
import { isDone, load, useStore, type Store } from '../lib/store';

/** 先に要る単元を、全部たどる */
function road(id: string, found = new Set<string>()) {
  for (const n of needsOf(UNIT.get(id)!)) {
    if (found.has(n)) continue;
    found.add(n);
    road(n, found);
  }
  return found;
}
// ふだん見せる線。ほかの単元を通ってもたどれる線は、省く
const LINES = UNITS.flatMap((u) => {
  const needs = needsOf(u);
  return needs.filter((n) => !needs.some((other) => other !== n && road(other).has(n))).map((n) => [n, u.id] as const);
});

export const STEPS = [{ id: 'o', short: '始まり', name: '数の始まり' }, ...GRADES, { id: 'r', short: '研究', name: '現在の研究' }] as const;
/** 学年の中を、使う順に段に分ける。上の段だけを使えば、その段の単元は始められる */
const rows = (grade: Unit['grade']) => {
  const units = UNITS.filter((u) => u.grade === grade);
  const depth = (u: Unit): number => Math.max(-1, ...needsOf(u).map((n) => UNIT.get(n)!).filter((n) => n.grade === grade).map(depth)) + 1;
  return Object.values(Object.groupBy(units, depth)) as Unit[][];
};
/** 名前が 2 行になるときは、「の」や「と」や「–」のあとで折る。最後の 1 字だけは残さない (phrase.ts は、ブラウザーに送らない) */
const folds = (name: string) => name.replace(/[のとをで](?!、|.$)|[、・–]/g, '$&\u200b');
const done = (grade: string, store: Store) => UNITS.filter((u) => u.grade === grade && isDone(store, u.id)).length;
const ROWS = STEPS.map((step) => ({ ...step, rows: rows(step.id) }));

/** open は、押すとページが開く単元 (学ぶ順) */
export default function UnitMap({ open }: { open: string[] }) {
  const href = useHref();
  const box = useRef<HTMLDivElement>(null);
  const was = useRef<number | undefined>(undefined); // 開く前の、押した札の高さ
  const drills = open.filter((id) => !UNIT.get(id)!.path);
  const [now, setNow] = useState(drills[0]);
  const [store] = useStore();
  const [at, setAt] = useState<Map<string, DOMRect>>();
  const [back, setBack] = useState<string[]>([]);
  const unit = UNIT.get(now)!;
  const needs = needsOf(unit);
  const next = nextOf(now).map((u) => u.id);
  const before = road(now);

  // 札の位置を測って線を引く。幅が変わったときと、欄が開いたときに測り直す
  const measure = () => {
    const base = box.current!.getBoundingClientRect();
    setAt(new Map([...box.current!.querySelectorAll<HTMLElement>('[data-unit]')].map((el) => {
      const r = el.getBoundingClientRect();
      return [el.dataset.unit!, new DOMRect(r.x - base.x, r.y - base.y, r.width, r.height)];
    })));
  };
  useLayoutEffect(() => {
    measure();
    if (was.current !== undefined) keep(document.getElementById(now)!, was.current, box.current!.querySelector('.web-panel')!);
    was.current = undefined;
  }, [now]);
  useEffect(() => {
    const watch = new ResizeObserver(measure);
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);

  // 道の # で単元を開く。前へ・次へのボタンでも、その単元に戻る。# が無ければ、次に解く単元を見せる。
  // 上で開いていた欄が閉じると札が動くので、札の所へ送る (見ている所を保つ働きが無いブラウザーでは、画面の外へ出てしまう)
  useEffect(() => {
    const saved = load();
    const first = nextUnit(saved, drills);
    const read = (block?: ScrollLogicalPosition) => {
      const id = location.hash.slice(1) || first;
      if (!UNIT.has(id)) return; // 学年の帯の #e4 など
      setNow(id);
      if (block) requestAnimationFrame(() => document.getElementById(id)!.scrollIntoView({ block, behavior: 'instant' }));
    };
    const turn = () => { setBack([]); read('nearest'); }; // ブラウザーの「戻る」で道が変わるので、欄の「戻る」は作り直す
    read(location.hash ? 'start' : saved.grade ? 'center' : undefined);
    addEventListener('popstate', turn);
    return () => removeEventListener('popstate', turn);
  }, []);
  /** trail は、ここまで戻ってきた道。地図の札を押したときは、道を作り直す */
  const go = (id: string, trail?: string[]) => {
    if (id === now) return;
    if (!trail) was.current = document.getElementById(id)!.getBoundingClientRect().top;
    setBack(trail ?? []);
    setNow(id);
    history.pushState(null, '', `#${id}`);
    if (trail) requestAnimationFrame(() => document.getElementById(id)!.scrollIntoView({ block: 'center' }));
  };
  const hop = (id: string, trail: string[]) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // 新しいタブで開く
    e.preventDefault();
    go(id, trail);
  };

  const line = ([a, b]: readonly [string, string]) => {
    const [p, q] = [at!.get(a)!, at!.get(b)!];
    const [x1, y1, x2, y2] = [p.x + p.width / 2, p.bottom, q.x + q.width / 2, q.top];
    const bend = Math.min((y2 - y1) / 2, 60);
    return `M${x1} ${y1}C${x1} ${y1 + bend} ${x2} ${y2 - bend} ${x2} ${y2}`;
  };
  const ready = open.includes(now);
  const page = (u: Unit) => (open.includes(u.id) ? href(u.path ?? `practice/${u.id}/`) : `#${u.id}`);

  return (
    <div class="web" ref={box}>
      {at && (
        <svg aria-hidden="true">
          {LINES.map((l) => <path key={l.join()} class={before.has(l[1]) ? 'far' : undefined} d={line(l)} />)}
          {next.map((n) => <path key={`n${n}`} class="next" d={line([now, n])} />)}
          {needs.map((n) => <path key={`p${n}`} class="need" d={line([n, now])} />)}
        </svg>
      )}
      {ROWS.map((step) => (
        <section key={step.id} id={step.id}>
          <h2>{folds(step.name)}{done(step.id, store) > 0 && <small>{done(step.id, store)} できた</small>}</h2>
          {step.rows.map((units, i) => (
            <div key={i} class="web-row">
              {(Object.keys(FIELDS) as FieldId[]).map((field) => (
                <ul key={field} class={`f-${field}`}>
                  {units.filter((u) => u.field === field).map((u) => (
                    <li key={u.id}>
                      <a
                        id={u.id}
                        data-unit={u.id}
                        href={page(u)}
                        class={u.id === now ? 'now' : needs.includes(u.id) ? 'need' : next.includes(u.id) ? 'next' : before.has(u.id) ? 'far' : undefined}
                        aria-expanded={u.id === now}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                          e.preventDefault();
                          go(u.id);
                        }}
                      >
                        <FieldIcon field={u.field} /><span><T s={folds(u.name)} /></span><Done />
                      </a>
                    </li>
                  ))}
                </ul>
              ))}
              {units.some((u) => u.id === now) && (
                <div class="web-panel">
                  {back.length > 0 && <button class="back" onClick={hop(back.at(-1)!, back.slice(0, -1))}>← <T s={UNIT.get(back.at(-1)!)!.name} />に戻る</button>}
                  <h3><T s={unit.ask} /></h3>
                  <ol class="parts">
                    {unit.ex.map(([text, note, from], k) => (
                      <li key={k} class={from ? undefined : 'new'}>
                        <b><T s={text} /></b>
                        {note && <span><T s={note} /></span>}
                        {from ? <a href={`#${from}`} onClick={hop(from, [...back, now])}><T s={UNIT.get(from)!.name} /></a> : <em>ここで学ぶ</em>}
                      </li>
                    ))}
                  </ol>
                  <p class="acts">
                    {ready ? <a class="button go-on" href={page(unit)}>{unit.path ? '開く' : '練習する'}</a> : <span class="soon">これから作ります</span>}
                    {ready && !unit.path && <a class="button" href={href(`readings/${unit.read[0]}/`)}>なぜかを読む</a>}
                  </p>
                  {next.length > 0 && (
                    <p class="after"><span>この先で使う {next.length}</span>{next.map((n) => <a key={n} href={`#${n}`} onClick={hop(n, [...back, now])}><T s={UNIT.get(n)!.name} /></a>)}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
