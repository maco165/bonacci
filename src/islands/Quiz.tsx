import type { TargetedEvent } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { prompt } from '../lib/ask';
import { Egypt, Match, Signs, Stones, Tally } from '../lib/figures';
import { A } from '../lib/link';
import { digits, sayEgypt, sayStones, spell } from '../lib/notation';
import { AFTER, readNumber, SETS, type Fig, type Question, type SetId } from '../lib/quiz';
import AskAi from './AskAi';

const EMPTY = [0, 0, 0];
/** 数と単位の間 (「9 本」) では折らない */
const tied = (s: string) => s.replace(/(\d) (?=[ぁ-ヿ一-鿿])/g, '$1\u00a0');

/** 図の説明。読み上げと、AI に渡す文に使う */
const say = (fig: Fig) =>
  fig[0] === 'egypt' ? `エジプトの数字の図: ${sayEgypt(fig[1])}`
  : fig[0] === 'match' ? `刻み目 ${fig[1]} 本のうち ${fig[2]} 本に羊がつながっていない図`
  : fig[0] === 'stones' ? `石を置いた板の図: ${sayStones(digits(fig[1], fig[2] ?? 10), fig[2])}`
  : `刻み目の図: 5 本の束が ${Math.floor(fig[1] / 5)} つと、残り ${fig[1] % 5} 本`;
const Figure = ({ fig }: { fig: Fig }) => (
  <div class="fig" role="img" aria-label={say(fig)}>
    {fig[0] === 'egypt' ? <Egypt n={fig[1]} h={44} /> : fig[0] === 'match' ? <Match all={fig[1]} left={fig[2]} /> : fig[0] === 'stones' ? <Stones counts={digits(fig[1], fig[2] ?? 10)} base={fig[2]} /> : <Tally n={fig[1]} width={230} height={60} grouped />}
  </div>
);

/** 答えを文にする。v は、選んだ番号か、入れた数か、並べた記号の数 */
const write = (x: Question, v: number | number[]) => (x.type === 'pick' ? x.opts[v as number] : x.type === 'num' ? `${v}${x.unit && ` ${x.unit}`}` : (x.board ? sayStones : spell)(v as number[]));
/** AI に貼る文。mine は、答えたあとの、自分の答え */
export const wordsOf = (set: SetId, x: Question, mine: string, result: boolean | null) => prompt({
  from: `数の歴史の「${AFTER[set].name}」`,
  ask: x.q,
  fig: x.type === 'num' ? `図の説明: ${say(x.fig)}` : undefined,
  form: x.type === 'pick' ? `選択肢:\n${x.opts.map((o) => `- ${o}`).join('\n')}` : x.type === 'num' ? `答えの形: 数${x.unit && ` (${x.unit})`}` : `答えの形: 100・10・1 の${x.board ? '溝に、石をいくつずつ置くか' : 'エジプトの記号を、いくつずつ並べるか'}`,
}, result === null ? undefined : { mine, ok: result, right: write(x, x.ans), why: x.why });

export default function Quiz({ set }: { set: SetId }) {
  const quiz = SETS[set];
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const [result, setResult] = useState<boolean | null>(null);
  const [built, setBuilt] = useState(EMPTY);
  const [mine, setMine] = useState('');
  const [hint, setHint] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  // 答えたら「次へ」に、次の問題へ進んだら問題文に、キーボードの位置を移す (開いた直後は動かさない)
  useEffect(() => {
    if (moved.current) box.current!.querySelector<HTMLElement>(result === null ? 'h3' : '.next')?.focus({ preventScroll: true });
  }, [at, result]);

  const mark = (ok: boolean, v: number | number[]) => {
    moved.current = true;
    setHint('');
    setMine(write(quiz[at], v));
    if (ok) setRight(right + 1);
    setResult(ok);
  };
  const go = (to: number) => {
    moved.current = true;
    setAt(to);
    setResult(null);
    setBuilt(EMPTY);
    if (to === 0) setRight(0);
  };

  if (at === quiz.length) {
    return (
      <div class="q" ref={box}>
        <h3 tabIndex={-1}>{quiz.length} 問中 {right} 問、正解でした</h3>
        <p class="sub">{right === quiz.length ? AFTER[set].done : <>まちがえたところは、<A to={`themes/${set}/`}>テーマのページ</A>の図を動かすと確かめられます。</>}</p>
        <div class="acts">
          <button class="go-on" onClick={() => go(0)}>もう一度解く</button>
          <A class="button" to={AFTER[set].next[0]}>{AFTER[set].next[1]}</A>
        </div>
      </div>
    );
  }

  const x = quiz[at];
  const done = result !== null;
  const submit = (e: TargetedEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (done) return;
    if (x.type === 'build') return mark(built.every((k, i) => k === x.ans[i]), built);
    // この部品が動き出す前に打たれた答えも読めるように、欄の中の字をそのまま読む
    const v = readNumber(e.currentTarget.querySelector('input')!.value);
    if (v === null) return setHint('数字で入れてください。');
    mark(v === x.ans, v);
  };

  return (
    <div class="q" ref={box}>
      <small>{quiz.length} 問中 {at + 1} 問目</small>
      <h3 tabIndex={-1}>{tied(x.q)}</h3>
      {x.type === 'num' && <Figure fig={x.fig} />}
      {x.type === 'pick' && (
        <div class="opts">
          {x.opts.map((o, i) => <button key={o} disabled={done} onClick={() => mark(i === x.ans, i)}>{tied(o)}</button>)}
        </div>
      )}
      {x.type === 'build' && (
        <>
          <div class="fig" role="img" aria-label={x.board ? `いま石を置いた板: ${sayStones(built)}` : `いま並んでいる記号: ${built.map((k, i) => `${[100, 10, 1][i]} が ${k} 個`).join('、')}`}>{x.board ? <Stones counts={built} /> : <Signs counts={built} h={40} />}</div>
          <div class="keys">
            {[100, 10, 1].map((v, i) => (
              <button key={v} disabled={done} aria-label={x.board ? undefined : `${v} を 1 つ足す`} onClick={() => setBuilt(built.map((k, j) => (j === i ? Math.min(9, k + 1) : k)))}>
                {x.board ? `${v} の溝に置く` : <><Signs counts={[0, 1, 2].map((j) => +(j === i))} h={28} />{v}</>}
              </button>
            ))}
            <button disabled={done} onClick={() => setBuilt(EMPTY)}>消す</button>
          </div>
        </>
      )}
      {x.type !== 'pick' && (
        <form onSubmit={submit}>
          {x.type === 'num' && <input key={at} inputMode="numeric" autocomplete="off" aria-label="答え" disabled={done} />}
          <button class="go-on" disabled={done}>答える</button>
        </form>
      )}
      <div aria-live="polite">
        {hint && <p class="res">{hint}</p>}
        {done && (
          <div class="res">
            <b class={result ? 'y' : 'n'}>{result ? '正解です' : `答えは ${write(x, x.ans)} です`}</b>
            <p>{x.why}</p>
            <div class="acts"><button class="go-on next" onClick={() => go(at + 1)}>{at + 1 < quiz.length ? '次の問題へ' : '結果を見る'}</button></div>
          </div>
        )}
      </div>
      <AskAi text={wordsOf(set, x, mine, result)} lead={done ? 'もっと詳しく聞く' : 'AI にヒントを聞く'} />
    </div>
  );
}
