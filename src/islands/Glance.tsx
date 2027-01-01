import { useEffect, useRef, useState } from 'preact/hooks';
import { Tally } from '../lib/figures';

type Look = { n: number; grouped: boolean };
type Answer = Look & { said: number };

/** 短い版は、4 回でちがいを感じてもらう。長い版は、1〜8 本を 2 回ずつ、ばらばらの順で出す */
export const SHORT: Look[] = [[3, 0], [8, 0], [4, 0], [8, 1]].map(([n, g]) => ({ n, grouped: g === 1 }));
const COUNTS = [1, 2, 3, 4, 5, 6, 7, 8];
export function longRun(random = Math.random): Look[] {
  const list = [...COUNTS, ...COUNTS].map((n) => ({ n, grouped: false }));
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
/** 1 本から続けて、2 回とも当たった所まで */
export const reach = (log: Answer[]) => COUNTS.findIndex((n) => log.some((a) => a.n === n && a.said !== n));

export default function Glance({ long = false }: { long?: boolean }) {
  const [looks, setLooks] = useState(SHORT);
  const [log, setLog] = useState<Answer[]>([]);
  const [step, setStep] = useState<'ready' | 'show' | 'ask'>('ready');
  const box = useRef<HTMLDivElement>(null);
  const at = log.length;
  const rounds = long ? COUNTS.length * 2 : SHORT.length;
  const end = at === rounds;
  const look = looks[at];

  useEffect(() => {
    if (step === 'show') {
      const timer = setTimeout(() => setStep('ask'), 400);
      return () => clearTimeout(timer);
    }
    // 押したボタンが消えたときだけ、次に押す所へキーボードの位置を移す
    if ((step === 'ask' || at > 0) && document.activeElement === document.body) box.current!.querySelector('button')?.focus({ preventScroll: true });
  }, [step, at]);

  const start = () => {
    if (at === 0 || end) setLooks(long ? longRun() : SHORT);
    if (end) setLog([]);
    setStep('show');
  };
  const answer = (said: number) => {
    setLog([...log, { ...look, said }]);
    setStep('ready');
  };

  const miss = reach(log);
  return (
    <div class="flash" ref={box}>
      <div class="stage" aria-live="polite">
        {step === 'show' ? <Tally n={look.n} width={Math.min(230, look.n * (look.grouped ? 14 : 13) + 20)} height={44} grouped={look.grouped} />
          : step === 'ask' ? '何本ありましたか'
          : end ? (long ? (miss < 0 ? '8 本まで、全部当たりました' : miss === 0 ? '1 本から、まちがいがありました' : `${miss} 本までは、全部当たりました`) : 'おわり。束があると、同じ 8 本でも読みやすくなりませんでしたか')
          : at ? '次へ進めます' : '下のボタンを押すと始まります'}
      </div>
      {step === 'ask' ? (
        <div class="ten">{Array.from({ length: 10 }, (_, i) => <button key={i} onClick={() => answer(i + 1)}>{i + 1}</button>)}</div>
      ) : (
        <button aria-disabled={step === 'show'} onClick={() => step === 'ready' && start()}>
          {end ? 'もう一度試す' : at ? `次を見る (${at + 1} / ${rounds})` : '0.4 秒だけ見る'}
        </button>
      )}
      {!long && log.length > 0 && (
        <ol>{log.map((a, i) => <li key={i}>{a.n} 本{a.grouped && ' (5 本の束つき)'}: {a.said === a.n ? '当たり' : `${a.said} 本と答えました`}</li>)}</ol>
      )}
      {long && end && (
        <ul class="hits" aria-label="本数ごとの結果">
          {COUNTS.map((n) => {
            const got = log.filter((a) => a.n === n);
            const hit = got.filter((a) => a.said === n).length;
            return (
              <li key={n}>
                <span aria-hidden="true">{got.map((_, i) => <i key={i} class={i < hit ? 'hit' : ''} />)}</span>
                <b class="num">{n}</b>
                <span class="vh">本: {got.length} 回中 {hit} 回当たり</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
