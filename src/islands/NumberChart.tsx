import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { STORIES } from '../content/stories';
import { Dots, Egypt, Sixty, Tally, Triangle } from '../lib/figures';
import { A } from '../lib/link';
import { sayEgypt, sixties } from '../lib/notation';
import { arrange, divisors, factors, fibonacci, isPrime, isSquare, KINDS, triangleAt } from '../lib/numbers';

const TENS = Array.from({ length: 10 }, (_, r) => Array.from({ length: 10 }, (_, c) => r * 10 + c + 1));

/** その数をひとことで言う */
export function describe(n: number) {
  const { rows, cols, rest } = arrange(n);
  if (n === 1) return '始まりの数です。';
  if (isPrime(n)) return rest ? `素数です。${rows} × ${cols} に並べると ${rest} 余り、どんな長方形にも並びません。` : '素数です。1 列にしか並びません。';
  if (isSquare(n)) return `${rows} × ${cols} の正方形に並びます。`;
  return `${rows} × ${cols} の長方形に並びます。`;
}

/** 何番目の仲間か */
export function belongs(n: number) {
  const fib = fibonacci(n);
  return [
    isPrime(n) && '素数',
    isSquare(n) && `四角の数 (${Math.sqrt(n)} × ${Math.sqrt(n)})`,
    triangleAt(n) > 0 && `三角の数 (1 から ${triangleAt(n)} までの和)`,
    fib.includes(n) && (n < 3 ? 'フィボナッチの数' : `フィボナッチの数 (${fib.at(-3)} + ${fib.at(-2)})`),
  ].filter((s) => s !== false);
}

function Panel({ n, open }: { n: number; open: (n: number) => void }) {
  const story = STORIES[n];
  const parts = factors(n);
  return (
    <div class="panel" id="panel" role="region" aria-label={`${n} の説明`}>
      <div class="lead">
        <b class="num">{n}</b>
        <div>
          <p>{describe(n)}</p>
          {belongs(n).length > 0 && <p class="tags">{belongs(n).map((t) => <span key={t}>{t}</span>)}</p>}
        </div>
      </div>
      <div class="cols">
        <div>
          <h3>並べる</h3>
          <Dots n={n} />
          {n > 3 && triangleAt(n) > 0 && <Triangle n={n} />}
        </div>
        <div>
          <h3>割り切れる数</h3>
          <div class="chips">{divisors(n).map((d) => <button key={d} class="num" aria-disabled={d === n} onClick={() => d !== n && open(d)}>{d}</button>)}</div>
          {parts.length > 1 && <p class="eq">{n} = {parts.join(' × ')}</p>}
        </div>
        <div>
          <h3>書き方</h3>
          <dl class="ways">
            <dt>刻み目</dt><dd><span role="img" aria-label={`5 本の束と端数で ${n} 本`}><Tally n={n} width={210} height={64} grouped /></span></dd>
            <dt>エジプト</dt><dd><span role="img" aria-label={sayEgypt(n)}><Egypt n={n} h={26} /></span></dd>
            <dt>バビロニア</dt><dd><span role="img" aria-label={sixties(n).length > 1 ? `60 が ${sixties(n)[0]} つと、${sixties(n)[1]}` : `${n}`}><Sixty n={n} h={26} /></span></dd>
            <dt>2 進</dt><dd class="num">{n.toString(2)}</dd>
          </dl>
        </div>
      </div>
      {story && <p class="story">{story.text}{story.to && <> <A to={story.to}>{story.label!}</A></>}</p>}
    </div>
  );
}

export default function NumberChart() {
  const [kind, setKind] = useState(KINDS[0]);
  const [n, setN] = useState(12);
  const chart = useRef<HTMLDivElement>(null);
  const keep = useRef<number | null>(null); // 開く前の、押した数の高さ
  const cell = (v: number) => chart.current!.querySelector<HTMLElement>(`#n${v}`)!;

  // #n60 の形のリンクで来たら、その数を開いて、画面の中ほどへ送る
  useEffect(() => {
    const read = () => {
      const v = Number(/^#n(\d+)$/.exec(location.hash)?.[1]);
      if (!(v >= 1 && v <= 100)) return;
      setN(v);
      requestAnimationFrame(() => cell(v).scrollIntoView({ block: 'center', behavior: 'instant' }));
    };
    read();
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);

  // 上で開いていた説明が閉じても、押した数が画面の同じ高さに残るようにする。説明が画面の下に隠れるときだけ、続けて送る
  useLayoutEffect(() => {
    if (keep.current === null) return;
    scrollBy({ top: cell(n).getBoundingClientRect().top - keep.current, behavior: 'instant' });
    keep.current = null;
    const under = chart.current!.querySelector('.panel')!.getBoundingClientRect().top + 190 - innerHeight;
    if (under > 0) scrollBy({ top: under });
  }, [n]);

  const open = (v: number, from?: HTMLElement) => {
    if (from) keep.current = from.getBoundingClientRect().top;
    setN(v);
    history.replaceState(null, '', `#n${v}`);
    if (!from) requestAnimationFrame(() => { cell(v).scrollIntoView({ block: 'center' }); cell(v).focus({ preventScroll: true }); });
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -10, ArrowDown: 10 }[e.key];
    const now = Number(/^n(\d+)$/.exec((e.target as HTMLElement).id)?.[1]);
    if (!step || !now || now + step < 1 || now + step > 100) return;
    e.preventDefault();
    cell(now + step).focus();
  };

  const members = TENS.flat().filter(kind.has);
  return (
    <div class="atlas">
      <div class="filter">
        <div class="kinds" role="group" aria-label="表で光らせる仲間">
          {KINDS.map((k) => <button key={k.id} aria-pressed={k === kind} onClick={() => setKind(k)}>{k.label}</button>)}
        </div>
        <p aria-live="polite">{kind.note} 100 までに <b class="num">{members.length}</b> 個。</p>
      </div>
      <div class="chart" ref={chart} onKeyDown={onKeyDown}>
        {TENS.map((row) => (
          <>
            {row.map((v) => (
              <button key={v} id={`n${v}`} class={`num${kind.has(v) ? ' on' : ''}`} tabIndex={v === n ? 0 : -1} aria-expanded={v === n} aria-controls={v === n ? 'panel' : undefined}
                aria-label={`${v}${kind.has(v) ? `、${kind.label}` : ''}`} onClick={(e) => open(v, e.currentTarget)}>{v}</button>
            ))}
            {row.includes(n) && <Panel key="panel" n={n} open={open} />}
          </>
        ))}
      </div>
    </div>
  );
}
