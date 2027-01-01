import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Egypt, Signs, Sixty, Tally } from '../lib/figures';
import { egypt, sixties, spell } from '../lib/notation';
import { readNumber } from '../lib/quiz';

type Mode = { id: string; name: string; hint: string; ok: (n: number) => boolean; show: (n: number) => ComponentChildren; say: (n: number) => string };

const signs = (n: number) => egypt(n).reduce((a, b) => a + b, 0);

/** 出す数は 1〜999 から選ぶ。記号が多すぎて数えるだけになる数は出さない */
export const MODES: Mode[] = [
  { id: 'tally', name: '刻み目を読む', hint: '斜めの線で閉じた束は 5 本です。', ok: (n) => n >= 6 && n <= 40, show: (n) => <Tally n={n} width={250} height={90} grouped />, say: (n) => `5 本の束が ${Math.floor(n / 5)} つと、残り ${n % 5} 本` },
  { id: 'egypt', name: 'エジプトの数字を読む', hint: 'うずまきが 100、門の形が 10、棒が 1 です。', ok: (n) => n >= 11 && signs(n) <= 14, show: (n) => <Egypt n={n} h={44} />, say: (n) => `100 が ${egypt(n)[0]} つ、10 が ${egypt(n)[1]} つ、1 が ${egypt(n)[2]} つ` },
  { id: 'write', name: 'エジプトの数字で書く', hint: 'うずまきが 100、門の形が 10、棒が 1 です。', ok: (n) => n >= 11 && signs(n) <= 12, show: () => null, say: () => '' },
  // 60 は 1 と同じ形になり、区別できないので出さない
  { id: 'sixty', name: 'バビロニアの数字を読む', hint: '縦のくさびが 1、かぎの形が 10。枠が 2 つなら、左は 60 がいくつあるかを表します。', ok: (n) => n >= 11 && n <= 180 && n % 60 > 0, show: (n) => <Sixty n={n} h={44} />, say: (n) => sixties(n).map((v, i, all) => `${all.length - i === 2 ? '60 の枠' : '1 の枠'}に、10 が ${Math.floor(v / 10)} つと 1 が ${v % 10} つ`).join('、') },
];

const ROUND = 10;
export function pick(mode: Mode, random = Math.random) {
  const all = Array.from({ length: 999 }, (_, i) => i + 1).filter(mode.ok);
  return Array.from({ length: ROUND }, () => all.splice(Math.floor(random() * all.length), 1)[0]);
}

export const why = (id: string, n: number) => {
  if (id === 'tally') return `5 本の束が ${Math.floor(n / 5)} つで ${n - (n % 5)}、残りが ${n % 5} 本で、${n} です。`;
  if (id !== 'sixty') return `${spell(egypt(n))}で、${n} です。`;
  const [a, b] = sixties(n);
  return b === undefined ? `かぎの形が ${Math.floor(n / 10)} つと、くさびが ${n % 10} つで、${n} です。` : `左の枠は 60 が ${a} つで ${a * 60}、右の枠は ${b}。${a * 60} + ${b} = ${n} です。`;
};

export default function Rewrite() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [list, setList] = useState<number[]>([]);
  const [said, setSaid] = useState<number[]>([]);
  const [typed, setTyped] = useState('');
  const [built, setBuilt] = useState([0, 0, 0]);
  const [open, setOpen] = useState(false); // 答え合わせを出しているか
  const [hint, setHint] = useState('');
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (moved.current) box.current!.querySelector<HTMLElement>(open ? '.next' : 'h2')?.focus({ preventScroll: true });
  }, [mode, open, said.length]);

  const start = (m: Mode | null) => {
    moved.current = true;
    setMode(m);
    setList(m ? pick(m) : []);
    setSaid([]);
    setOpen(false);
  };

  if (!mode) {
    return (
      <div class="q" ref={box}>
        <h2 tabIndex={-1}>どれを練習しますか</h2>
        <div class="modes">
          {MODES.map((m) => (
            <button key={m.id} onClick={() => start(m)}>
              <span aria-hidden="true">{m.id === 'tally' ? <Tally n={8} width={92} height={34} grouped /> : m.id === 'sixty' ? <Sixty n={23} h={22} /> : <Egypt n={m.id === 'egypt' ? 121 : 12} h={30} />}</span>
              <b>{m.name}</b>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const at = open ? said.length - 1 : said.length;
  if (at === ROUND) {
    const wrong = list.filter((n, i) => said[i] !== n);
    return (
      <div class="q" ref={box}>
        <h2 tabIndex={-1}>{ROUND} 問中 {ROUND - wrong.length} 問、正解でした</h2>
        {wrong.length > 0 && (
          <>
            <p class="sub">まちがえた数です。もう一度、形を見てください。</p>
            <ul class="wrong">{wrong.map((n) => <li key={n}><b class="num">{n}</b><span class="fig" aria-hidden="true">{mode.id === 'write' ? <Egypt n={n} h={30} /> : mode.show(n)}</span></li>)}</ul>
          </>
        )}
        <div class="acts">
          <button class="go-on" onClick={() => start(mode)}>もう 10 問</button>
          <button onClick={() => start(null)}>ほかの書き方</button>
        </div>
      </div>
    );
  }

  const n = list[at];
  const ok = said[at] === n;
  const submit = (e: Event) => {
    e.preventDefault();
    if (open) return;
    const v = mode.id === 'write' ? built[0] * 100 + built[1] * 10 + built[2] : readNumber(typed);
    if (v === null) return setHint('数字で入れてください。');
    setHint('');
    setSaid([...said, v]);
    setOpen(true);
  };
  const next = () => {
    setOpen(false);
    setTyped('');
    setBuilt([0, 0, 0]);
  };

  return (
    <div class="q" ref={box}>
      <small>{mode.name}・{ROUND} 問中 {at + 1} 問目</small>
      {mode.id === 'write' ? <h2 tabIndex={-1}><span class="num">{n}</span> を書いてください</h2> : <h2 tabIndex={-1}>いくつですか</h2>}
      {mode.id === 'write' ? (
        <>
          <div class="fig" role="img" aria-label={`いま並んでいる記号: ${built.map((k, i) => `${[100, 10, 1][i]} が ${k} 個`).join('、')}`}><Signs counts={built} h={40} /></div>
          <div class="keys">
            {[100, 10, 1].map((v, i) => (
              <button key={v} type="button" disabled={open} aria-label={`${v} を 1 つ足す`} onClick={() => setBuilt(built.map((k, j) => (j === i ? Math.min(9, k + 1) : k)))}>
                <Signs counts={[0, 1, 2].map((j) => +(j === i))} h={28} />{v}
              </button>
            ))}
            <button type="button" disabled={open} onClick={() => setBuilt([0, 0, 0])}>消す</button>
          </div>
        </>
      ) : (
        <div class="fig" role="img" aria-label={mode.say(n)}>{mode.show(n)}</div>
      )}
      <p class="sub">{mode.hint}</p>
      <form onSubmit={submit}>
        {mode.id !== 'write' && <input inputMode="numeric" autocomplete="off" aria-label="答え" value={typed} disabled={open} onInput={(e) => setTyped(e.currentTarget.value)} />}
        <button class="go-on" disabled={open}>答える</button>
      </form>
      <div aria-live="polite">
        {hint && <p class="res">{hint}</p>}
        {open && (
          <div class="res">
            <b class={ok ? 'y' : 'n'}>{ok ? '正解です' : `答えは ${mode.id === 'write' ? spell(egypt(n)) : n} です`}</b>
            <p>{why(mode.id, n)}</p>
            <div class="acts"><button class="go-on next" onClick={next}>{said.length < ROUND ? '次の問題へ' : '結果を見る'}</button></div>
          </div>
        )}
      </div>
    </div>
  );
}
