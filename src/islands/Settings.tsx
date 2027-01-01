import type { TargetedEvent } from 'preact';
import { useState } from 'preact/hooks';
import { GRADES, SCHOOLS, type GradeId } from '../content/curriculum';
import { clean, isDone, load, merge, paint, PASS, save, today, useStore, type Count, type Store, type Theme } from '../lib/store';

const THEMES: [Theme, string][] = [['system', '端末に合わせる'], ['light', 'ライト'], ['dark', 'ダーク']];
const COUNTS: Count[] = [5, 10, 20];
/** 書き出したファイルに付ける印。ほかのアプリのファイルと見分ける */
const APP = 'bonacci';

/** grades は、もう開ける単元のある学年 */
export default function Settings({ grades }: { grades: GradeId[] }) {
  const [store, setStore] = useStore();
  const [note, setNote] = useState('');
  const [asking, setAsking] = useState(false); // 記録を消すか、確かめているところ

  const keep = (change: Partial<Store>, said: string) => {
    const next = { ...load(), ...change }; // ほかのタブで解いた記録を、消さない
    setStore(next);
    setNote(save(next) ? said : 'このブラウザーでは、設定を残せませんでした。');
    if (change.theme) paint(change.theme);
  };
  const read = async (e: TargetedEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text());
      if (raw?.app !== APP) throw new Error();
      const more = clean(raw);
      keep(merge(load(), more), `${Object.keys(more.units).length} 単元の記録を読み込み、いまの記録に合わせました。`);
    } catch {
      setNote('読み込めませんでした。Bonacci で書き出したファイルを選んでください。');
    }
    input.value = '';
  };
  const write = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify({ app: APP, ...load() }, null, 2)], { type: 'application/json' }));
    link.download = `bonacci-${today()}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
    setNote('記録をファイルに書き出しました。');
  };
  const tried = Object.keys(store.units).length;
  const done = Object.keys(store.units).filter((id) => isDone(store, id)).length;

  return (
    <div class="settings">
      <section>
        <h2>学年</h2>
        <p>地図と練習が、選んだ学年から開きます。</p>
        <div class="grades" role="group" aria-label="学年">
          <button aria-pressed={!store.grade} onClick={() => keep({ grade: '' }, '学年を決めずに、小学 1 年から並べます。')}>決めない</button>
          {SCHOOLS.map(([school]) => ({ school, own: GRADES.filter((g) => g.school === school && grades.includes(g.id)) })).filter(({ own }) => own.length).map(({ school, own }) => (
            <div key={school} role="group" aria-label={school}><b>{school}</b>{own.map((g) => <button key={g.id} aria-pressed={store.grade === g.id} onClick={() => keep({ grade: g.id }, `${g.name}から開きます。`)}>{g.short}</button>)}</div>
          ))}
        </div>
      </section>
      <section>
        <h2>1 回の問題数</h2>
        <div class="choice" role="group" aria-label="1 回の問題数">{COUNTS.map((n) => <button key={n} aria-pressed={store.count === n} onClick={() => keep({ count: n }, `1 回に ${n} 問出します。`)}>{n} 問</button>)}</div>
      </section>
      <section>
        <h2>画面の色</h2>
        <div class="choice" role="group" aria-label="画面の色">{THEMES.map(([id, name]) => <button key={id} aria-pressed={store.theme === id} onClick={() => keep({ theme: id }, `画面の色を「${name}」にしました。`)}>{name}</button>)}</div>
      </section>
      <section>
        <h2>解いた記録</h2>
        <p>{tried ? `解いた単元は ${tried}、そのうち「できた」(正解が ${PASS}% から上) は ${done} です。` : 'まだ記録がありません。練習を最後まで解くと、残ります。'}記録は、このブラウザーの中にだけあります。ほかの端末へは、ファイルに書き出して移せます。</p>
        <div class="acts">
          <button onClick={write}>書き出す</button>
          <label class="button">読み込む<input class="vh" type="file" accept="application/json,.json" onChange={read} /></label>
          {/* 同じボタンのまま字を替える。キーボードの位置が残り、続けて 2 回押しても消えない */}
          <button disabled={!tried} onClick={() => setAsking(!asking)}>{asking ? 'やめる' : '記録を消す'}</button>
          {asking && (
            <button
              class="danger"
              onClick={(e) => {
                e.currentTarget.parentElement!.querySelector('button')!.focus(); // このボタンは無くなるので、先頭のボタンに移る
                setAsking(false);
                keep({ units: {} }, '記録を消しました。');
              }}
            >{tried} 単元の記録を消す</button>
          )}
        </div>
      </section>
      <p class="toast" role="status">{note}</p>
    </div>
  );
}
