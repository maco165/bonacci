import type { TargetedEvent, VNode } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { asked, prompt, told } from '../lib/ask';
import { plane, Plane, type P2 } from '../lib/charts';
import { answer, graphsOf, judge, makeSet, readNumber, RINGS, seedOf, sizeOf, type Drill as Makers, type Got, type Plot, type Q, type Rods } from '../lib/drill';
import { useHref } from '../lib/link';
import { plain, spoken, T } from '../lib/math';
import { addResult, load, PASS, save, stamp, today } from '../lib/store';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';
import AskAi from './AskAi';

/** 答えの線は、赤で見せる */
const red = (show: Plot['show']) => show.map((c) => ({ c: 'red' as const, ...c }));
/** 座標平面に点を打つ。押すか、矢印キーと Enter */
function PlotPad({ q, dots, done, onDots }: { q: Plot; dots: P2[]; done: boolean; onDots: (change: (d: P2[]) => P2[]) => void }) {
  const [at, setAt] = useState<P2 | null>(null);
  const spot = useRef<P2 | null>(null); // 続けて速く押しても、直前の場所から動かす
  const move = (p: P2 | null) => { spot.current = p; setAt(p); };
  const { W, H, X, Y } = plane(q);
  const put = (p: P2) => onDots((now) => (now.some((d) => d[0] === p[0] && d[1] === p[1]) ? now.filter((d) => d[0] !== p[0] || d[1] !== p[1]) : [...now, p].slice(-q.need)));
  const clamp = (v: number, [a, b]: P2) => Math.min(Math.max(Math.round(v), Math.ceil(a)), Math.floor(b));
  const line = !done && q.need === 2 && dots.length === 2 && dots[0][0] !== dots[1][0]
    ? [{ f: (x: number) => dots[0][1] + ((dots[1][1] - dots[0][1]) / (dots[1][0] - dots[0][0])) * (x - dots[0][0]), c: 'blue' as const }] : [];
  return (
    <div
      class="pad"
      role="application"
      tabIndex={0}
      aria-label={`座標平面。矢印キーで動かし、Enter で点を打つ。いまの点は ${dots.length ? dots.map((d) => `(${num(d[0])}, ${num(d[1])})`).join(' と ') : 'まだ無い'}`}
      // 触れたときではなく離したときに打つ。図の上をなぞって画面を送っても、点が付かない
      onClick={(e) => {
        if (done) return;
        const box = e.currentTarget.querySelector('svg')!.getBoundingClientRect();
        const [px, py] = [((e.clientX - box.x) / box.width) * W, ((e.clientY - box.y) / box.height) * H];
        const p: P2 = [clamp(q.x[0] + ((px - X(q.x[0])) / (X(q.x[1]) - X(q.x[0]))) * (q.x[1] - q.x[0]), q.x), clamp(q.y[0] + ((py - Y(q.y[0])) / (Y(q.y[1]) - Y(q.y[0]))) * (q.y[1] - q.y[0]), q.y)];
        put(p);
      }}
      onKeyDown={(e) => {
        const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
        if (done || (!step && e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        const [x, y] = spot.current ?? [0, 0];
        const p: P2 = [clamp(x + (step?.[0] ?? 0), q.x), clamp(y + (step?.[1] ?? 0), q.y)];
        move(p);
        if (!step) put(p);
      }}
      onBlur={() => move(null)}
    >
      <Plane x={q.x} y={q.y} zero={q.zero} label="点を打つ座標平面" curves={done ? red(q.show) : line} points={[...dots.map((d) => ({ at: d, c: 'blue' as const })), ...(at ? [{ at, open: true, c: 'gold' as const }] : [])]} />
      <span class="vh" aria-live="polite">{at && `(${num(at[0])}, ${num(at[1])})`}</span>
    </div>
  );
}

/** 棒の高さ。まだ触っていない棒は 0 */
const heights = (q: Rods, tall: number[]) => q.names.map((_, i) => tall[i] ?? 0);
/** 棒の高さか、折れ線の点の高さを合わせる。押すか、上下の矢印キー */
function RodPad({ q, tall, done, onTall }: { q: Rods; tall: number[]; done: boolean; onTall: (change: (t: number[]) => number[]) => void }) {
  const [left, top, h] = [36, 28, 168];
  const slot = 296 / q.names.length;
  const y = (v: number) => r1(top + h - (v / q.max) * h);
  const set = (i: number, to: (was: number) => number) => !done && onTall((now) => now.map((t, k) => (k === i ? Math.min(Math.max(to(t), 0), q.max) : t)));
  const big = q.max / q.step > 10 ? q.step * 5 : q.max / q.step > 6 ? q.step * 2 : q.step;
  const mid = (i: number) => r1(left + slot * (i + 0.5));
  const join = (v: number[], c: string) => <path d={v.map((t, i) => `${i ? 'L' : 'M'}${mid(i)} ${y(t)}`).join('')} fill="none" stroke={c} stroke-width="2.600" />;
  return (
    <div class="pad">
      <Svg h={top + h + 30} label={`高さを合わせる${q.line ? '折れ線' : '棒'}グラフ`}>
        {range(0, q.max, q.step).map((v) => <path key={v} d={`M${left} ${y(v)}H332`} stroke={C.line} stroke-width={v % big ? 0.800 : 1.500} />)}
        {range(0, q.max, big).map((v) => <Tx key={v} x={left - 6} y={y(v) + 5} s={num(v)} at="end" size={13} c="soft" />)}
        {q.unit && <Tx x={Math.max(left - 6, q.unit.length * 12 + 8)} y={12} s={`(${q.unit})`} at="end" size={12} c="soft" />}
        {q.line && <>{join(tall, C.blue)}{done && join(q.ans, C.red)}</>}
        {q.names.map((name, i) => {
          const x = left + slot * i;
          return (
            <g
              key={name}
              role="slider"
              tabindex={0} // SVG の中では、小文字でないと効かない
              aria-label={name}
              aria-valuemin={0}
              aria-valuemax={q.max}
              aria-valuenow={tall[i]}
              aria-valuetext={q.unit && `${num(tall[i])} ${q.unit}`}
              aria-orientation="vertical"
              onClick={(e) => {
                const box = e.currentTarget.ownerSVGElement!.getBoundingClientRect();
                const py = ((e.clientY - box.y) / box.height) * (top + h + 30);
                set(i, () => Math.round((((top + h - py) / h) * q.max) / q.step) * q.step);
              }}
              onKeyDown={(e) => {
                const d = { ArrowUp: q.step, ArrowRight: q.step, ArrowDown: -q.step, ArrowLeft: -q.step }[e.key];
                if (d) { e.preventDefault(); set(i, (was) => was + d); }
              }}
            >
              <rect x={r1(x)} y={top - 10} width={r1(slot)} height={h + 36} fill="transparent" />
              {q.line ? (
                <><circle cx={mid(i)} cy={y(tall[i])} r="7" fill={C.blue} />{done && <circle cx={mid(i)} cy={y(q.ans[i])} r="4.500" fill={C.red} />}</>
              ) : (
                <>
                  {tall[i] > 0 && <rect x={r1(x + slot * 0.24)} y={y(tall[i])} width={r1(slot * 0.52)} height={r1(top + h - y(tall[i]))} fill={C.blue} />}
                  {done && <path d={`M${r1(x + slot * 0.14)} ${y(q.ans[i])}h${r1(slot * 0.72)}`} stroke={C.red} stroke-width="4" />}
                  <path d={`M${r1(x + slot * 0.24)} ${y(tall[i])}h${r1(slot * 0.52)}`} stroke={C.ink} stroke-width="3" />
                </>
              )}
              <Tx x={r1(x + slot / 2)} y={top + h + 19} s={name} size={Math.min(14, (slot / name.length) * 1.050)} />
            </g>
          );
        })}
        <path d={`M${left} ${top - 8}V${top + h}H332`} fill="none" stroke={C.ink} stroke-width="1.500" />
      </Svg>
    </div>
  );
}

/** 欄の、読み上げる名前。前に字が無ければ、前の欄の後ろの字から続けて読む: 「□ x +」「x + □」 */
const nameOf = (parts: [string, string?][], i: number) => {
  const [before, after = ''] = parts[i];
  const words = [before || parts[i - 1]?.[1] || '', after];
  return words.join('') ? spoken(words.join(' □ ')).trim() : `${i + 1} つ目の答え`;
};

/** from は、AI に渡す文の始まり。「小学 5 年の算数「面積」」 */
type Props = { unit: string; name: string; from: string; data: Makers; read?: { to: string; ask: string }; next: { to: string; name: string }[] };

export default function Drill({ unit, name, from, data, read, next }: Props) {
  const href = useHref();
  const [graph, setGraph] = useState(false);
  const [set, setSet] = useState<Q[]>(() => makeSet(data, seedOf(unit), 5));
  const [at, setAt] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [hint, setHint] = useState('');
  const [got, setGot] = useState<Got>([]); // 答え合わせをした、自分の答え
  const [dots, setDots] = useState<P2[]>([]);
  const [tall, setTall] = useState<number[]>([]);
  const [kept, setKept] = useState(true); // 記録を残せたか
  const [live, setLive] = useState(false); // 動き出したか。前に「答える」を押すと、ページが開き直って、打った字が消える
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const last = useRef<HTMLInputElement | null>(null); // 行列の欄のうち、± で符号を変える欄

  const q = set[at] as Q | undefined;
  const done = results.length > at;
  const right = results.filter(Boolean).length;
  const words = useMemo(() => (q ? prompt(asked(from, q), done ? told(q, got, results[at]) : undefined) : ''), [q, done]);

  const start = (only: boolean, seed = Math.floor(Math.random() * 2 ** 31)) => {
    const makers = only ? graphsOf(data) : data;
    setGraph(only);
    setSet(makeSet(makers.length ? makers : data, seed, load().count));
    setAt(0);
    setResults([]);
    setHint('');
    setDots([]);
    setTall([]);
  };
  // 解いたことのある単元は、開くたびに数を変える。#graph なら、グラフの問題だけにする。もう答えを打ち始めていたら、変えない
  useEffect(() => {
    setLive(true);
    if ([...box.current!.querySelectorAll('input')].some((el) => el.value)) return;
    const store = load();
    const only = location.hash === '#graph';
    if (only || store.units[unit]) start(only);
    else if (store.count !== 5) start(false, seedOf(unit));
  }, []);
  // 答えたら「次へ」に、次の問題へ進んだら問題文に、キーボードの位置を移す (開いた直後は動かさない)。
  // 答え合わせや問題文が画面の外なら、見える所まで送る
  useEffect(() => {
    if (!moved.current) return;
    const card = box.current!;
    card.querySelector<HTMLElement>(done ? '.go-next' : 'h2')?.focus({ preventScroll: true });
    if (done) card.querySelector('.res')!.scrollIntoView({ block: 'nearest' });
    else if (card.getBoundingClientRect().top < 0) card.scrollIntoView({ block: 'start' });
  }, [at, done, set]);

  const mark = (ok: boolean, mine: Got) => {
    moved.current = true;
    setHint('');
    setGot(mine);
    setResults([...results, ok]);
  };
  const go = () => {
    setAt(at + 1);
    setDots([]);
    setTall([]);
    if (at + 1 === set.length && !graph) {
      const store = addResult(load(), unit, right, set.length, today());
      setKept(save(store));
      stamp(store);
    }
  };

  if (!q) {
    const pass = (right / set.length) * 100 >= PASS;
    return (
      <div class="q" ref={box}>
        <h2 tabIndex={-1}>{set.length} 問中 {right} 問、正解でした</h2>
        <p class="sub">{graph ? 'グラフの問題だけを解きました。' : pass ? <>「<T s={name} />」に、「できた」の印を付けました。{!kept && 'ただし、このブラウザーでは記録を残せませんでした。'}</> : `${PASS}% から上なら、「できた」の印が付きます。`}</p>
        <div class="acts">
          <button class="go-on" onClick={() => { moved.current = true; start(graph); }}>ちがう数でもう一度</button>
          {graph && <button onClick={() => { moved.current = true; start(false); }}>全部の問題を解く</button>}
          {read && <a class="button" href={href(read.to)}>なぜかを読む</a>}
        </div>
        {next.length > 0 && <p class="after"><span>次は</span>{next.map((n) => <a key={n.to} href={href(n.to)}><T s={n.name} /></a>)}</p>}
        {right < set.length && (
          <>
            <h3>まちがえた問題</h3>
            <ul class="missed">{set.map((x, i) => !results[i] && (
              <li key={i}>
                <p><T s={x.ask} /></p>
                {x.fig && <div class="fig">{x.fig}</div>}
                <p><b>答え {x.t !== 'look' && <T s={answer(x)} />}</b></p>
                {x.t === 'look' && <div class="fig">{x.opts[x.ans]}</div>}
                {x.t === 'plot' && <div class="fig"><Plane x={x.x} y={x.y} zero={x.zero} label="答えの図" curves={red(x.show)} /></div>}
                <p><T s={x.why} /></p>
              </li>
            ))}</ul>
          </>
        )}
      </div>
    );
  }

  const submit = (e: TargetedEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (done) return;
    if (q.t === 'plot') return dots.length < q.need ? setHint(`点を ${q.need} つ打ってください。`) : mark(dots.every(([x, y]) => q.on(x, y)), dots);
    if (q.t === 'rods' && !tall.length) return setHint(`${q.line ? '点' : '棒'}の高さを合わせてください。`);
    if (q.t === 'rods') return mark(tall.every((v, i) => Math.abs(v - q.ans[i]) < 1e-9), tall);
    if (q.t !== 'num' && q.t !== 'frac') return;
    // この部品が動き出す前に打たれた答えも読めるように、欄の中の字をそのまま読む
    const typed = [...e.currentTarget.querySelectorAll('input')].map((el) => el.value);
    const ok = judge(q, typed);
    if (typeof ok === 'string') setHint(ok);
    else mark(ok, typed.map((s) => readNumber(s)!));
  };
  /** 行列の欄で、± の相手を覚える。打った欄か、押した欄。± を押したときは、そのとき選んでいた欄 (部品が動き出す前や、スマホの「次へ」で選んだ欄も分かる)。Tab で通っただけの欄は、入れない */
  const hold = (e: Event) => {
    const el = (e.target as HTMLElement).closest('.minus') ? document.activeElement : e.target;
    if (el instanceof HTMLInputElement) last.current = el;
  };
  /** 符号を変える。行列の欄では、覚えている欄 (まだ無ければ、左上) */
  const flip = (e: Event) => {
    const part = (e.currentTarget as HTMLElement).parentElement!;
    const input = part.contains(last.current) ? last.current! : part.querySelector('input')!;
    input.value = /^[−-]/.test(input.value) ? input.value.slice(1) : `−${input.value}`;
    input.focus();
  };
  /** 答えたあとの選択肢の色。正解と、まちがえて押したもの */
  const look = (i: number, ans: number) => (!done ? undefined : i === ans ? 'hit' : i === got[0] ? 'miss' : undefined);
  const minus = (label: string) => <button type="button" class="minus" disabled={done} aria-label={label} onClick={flip}>±</button>;
  const input = (i: number, label: string) => <input key={`${at}-${i}`} inputMode="decimal" autocomplete="off" aria-label={label} disabled={done} />;
  const field = (i: number, label: string) => <span class="field">{(q.t === 'num' || q.t === 'frac') && q.neg && minus('符号を変える')}{input(i, label)}</span>;
  /** 行列の形に並べた欄。± は、欄ごとに付けるとスマホに入らないので、1 つにまとめる */
  const matrix = ([rows, cols]: [number, number]) => (
    <span class="part" onInput={hold} onPointerDown={hold}>
      <span class="cells" role="group" aria-label={sizeOf([rows, cols])} style={`--n:${cols}`}>
        {Array.from({ length: rows * cols }, (_, i) => input(i, cols === 1 ? `上から ${i + 1} つ目` : `${Math.floor(i / cols) + 1} 行 ${(i % cols) + 1} 列`))}
      </span>
      {minus('打っていた欄の符号を変える')}
    </span>
  );

  return (
    <div class="q" ref={box}>
      <small>{graph && 'グラフの問題 '}{set.length} 問中 {at + 1} 問目</small>
      <h2 tabIndex={-1} class={plain(q.ask).length > 42 ? 'long' : undefined}><T s={q.ask} whole /></h2>
      {q.fig && <div class="fig">{q.fig}</div>}
      {q.t === 'pick' && (
        <div class={q.opts.every((o) => plain(o).length < 15) ? 'opts short' : 'opts'}>{q.opts.map((o, i) => <button key={`${at}-${i}`} disabled={done} class={look(i, q.ans)} onClick={() => mark(i === q.ans, [i])}><T s={o} whole /></button>)}</div>
      )}
      {q.t === 'look' && (
        <div class="looks">{q.opts.map((o: VNode, i) => <button key={`${at}-${i}`} disabled={done} class={look(i, q.ans)} onClick={() => mark(i === q.ans, [i])}><span>{RINGS[i]}</span>{o}</button>)}</div>
      )}
      {q.t === 'plot' && <PlotPad q={q} dots={dots} done={done} onDots={(change) => { setDots(change); setHint(''); }} />}
      {q.t === 'rods' && <RodPad q={q} tall={heights(q, tall)} done={done} onTall={(change) => { setTall((now) => change(heights(q, now))); setHint(''); }} />}
      {q.t !== 'pick' && q.t !== 'look' && (
        <form onSubmit={submit}>
          {q.t === 'num' && (q.grid ? matrix(q.grid) : q.parts
            ? q.parts.map(([before, after = ''], i) => <span key={i} class="part"><T s={before} />{field(i, nameOf(q.parts!, i))}<T s={after} /></span>)
            : <span class="part">{field(0, '答え')}{q.unit}</span>)}
          {q.t === 'frac' && <span class="over">{field(0, '分子')}<i />{field(1, '分母')}</span>}
          {!done && <button class="go-on" disabled={!live}>答える</button>}
        </form>
      )}
      <div aria-live="polite">
        {hint && <p class="res">{hint}</p>}
        {done && (
          <div class="res">
            <b class={results[at] ? 'y' : 'n'}>{results[at] ? '正解です' : <>答えは <T s={answer(q)} /></>}</b>
            <p><T s={q.why} /></p>
            <div class="acts"><button class="go-on go-next" onClick={go} onKeyDown={(e) => e.repeat && e.preventDefault() /* Enter を押したままでも、説明を飛ばさない */}>{at + 1 < set.length ? '次の問題へ' : '結果を見る'}</button></div>
          </div>
        )}
      </div>
      <AskAi text={words} lead={done ? 'もっと詳しく聞く' : 'AI にヒントを聞く'} />
    </div>
  );
}
