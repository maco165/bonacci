import { useState } from 'preact/hooks';
import { Words } from '../lib/link';
import { bare, egypt, sayStones } from '../lib/notation';
import { wait } from '../lib/wait';

/** 98 匹が通ったところから始める。あと 2 匹で、くり上がりが 2 回続く */
const START = 98;
const MAX = 110;
const GROUND = 'M-2400 70C-1700 30-900 104-400 66C-240 54-90 62 60 66s200 4 340-2 260-14 420 6 900 40 1600 0v900H-2400z';
/** 100・10・1 の溝の、左の端 */
const SLOTS = [60, 162, 264];

/** 板で数える → 石の数だけを紙に写す → 空いた所に 0 を書く */
type Phase = 'board' | 'paper' | 'zero';

export function tell(n: number, phase: Phase) {
  const short = bare(egypt(n));
  if (phase === 'zero') return `空いた溝の所に 0 を書くと「${n}」です。0 は「ここは空いている」という印です。`;
  if (phase === 'paper') {
    return n < 100
      ? `紙にも「${n}」と書けました。100 匹を超えると、どうでしょう。板に戻って、羊を通してください。`
      : `石の数だけを書くと「${short}」です。空いた溝が見えなくなり、${n} 匹が ${short} 匹に読めます。`;
  }
  if (n === START) return '石は、10 の溝に 9 個、1 の溝に 8 個。98 匹が通ったところです。';
  if (n === 99) return '99 匹。10 の溝も 1 の溝も、石は 9 個です。次の 1 匹で、どう変わるでしょう。';
  if (n === 100) return '10 個たまった溝の石を、左の溝の 1 個に替えました。2 回続けて替えて、100 匹です。';
  if (n === MAX) return '1 の溝の 10 個を、10 の溝の 1 個に替えました。110 匹で、羊は全部です。';
  return `${n} 匹。10 の溝は空いています。ここで、紙に写してみてください。`;
}

export default function Board({ title, lead }: { title: string; lead: string }) {
  const [n, setN] = useState(START);
  const [counts, setCounts] = useState(egypt(START));
  const [merged, setMerged] = useState(-1); // 石を、左の溝の 1 個に替えたばかりの溝
  const [phase, setPhase] = useState<Phase>('board');
  const busy = merged >= 0 || counts.join() !== egypt(n).join();

  const pass = async () => {
    if (busy || phase !== 'board' || n === MAX) return;
    const now = [...counts];
    now[2]++;
    setN(n + 1);
    setCounts([...now]);
    if (now[2] < 10) return;
    for (let i = 2; now[i] === 10; i--) {
      await wait(650);
      now[i] = 0;
      now[i - 1]++;
      setMerged(i);
      setCounts([...now]);
    }
    await wait(650);
    setMerged(-1);
  };
  const step = () => {
    if (busy) return;
    if (phase === 'board') return setPhase('paper');
    if (phase === 'paper' && n > 99) return setPhase('zero');
    setPhase('board');
    if (n < MAX) return;
    setN(START);
    setCounts(egypt(START));
  };

  // 紙に書く字の場所。板では溝の上、写すと空いた溝の分がつまり、0 を書くと 3 けたに広がる
  const written = egypt(n).map((k) => phase === 'zero' || k > 0);
  const total = written.filter(Boolean).length;
  const at = (i: number) => (phase === 'board' ? SLOTS[i] + 38 : 200 + (written.slice(0, i).filter(Boolean).length - (total - 1) / 2) * 64);
  const paper = phase !== 'board';
  const label = paper ? `紙に ${phase === 'zero' ? n : bare(egypt(n))} と書いてある図` : `羊が門を通る図と、石を置く板。${sayStones(counts)}`;

  return (
    <section class="hero band" id="move">
      <div class="in">
        <h1><Words text={title} /></h1>
        <p>{lead}</p>
        <div class="scene">
          <svg viewBox="0 0 400 252" role="img" aria-label={label}>
            <path d={GROUND} fill="#3552cd" />
            {Array.from({ length: MAX - START + 4 }, (_, k) => {
              const i = START - 3 + k; // 何匹目の羊か
              const x = i <= n ? 224 + (n - i) * 42 : 142 - (i - n - 1) * 42;
              return <g key={i} class="walk" style={{ transform: `translate(${Math.max(-30, Math.min(396, x))}px,44px)`, opacity: x < 0 || x > 366 ? 0 : 1 }}><use href="#sheep" width="34" height="26" /></g>;
            })}
            <path d="M184 72V24M216 72V24M178 24h44" stroke="#f3ead4" stroke-width="5" stroke-linecap="round" fill="none" />
            <g class="walk" style={{ opacity: paper ? 0 : 1 }}>
              <rect x="36" y="88" width="328" height="162" rx="10" fill="#d3c092" />
              <rect x="36" y="82" width="328" height="162" rx="10" fill="#f3ead4" />
              {SLOTS.map((x, i) => (
                <g key={x}>
                  <text x={x + 38} y="103" font-size="16" font-weight="700" text-anchor="middle" fill="#5b4322">{[100, 10, 1][i]}</text>
                  <rect x={x} y="110" width="76" height="124" rx="10" fill="#d3c092" />
                  {Array.from({ length: 10 }, (_, k) => {
                    const on = k < counts[i];
                    // まだ無い石は上から落ち、替えた石は左の溝へ動きながら消える
                    const from = i === merged ? 'translate(-60px,0px)' : 'translate(0px,-16px)';
                    return <circle key={k} class="walk" cx={x + 24 + Math.floor(k / 5) * 28} cy={220 - (k % 5) * 23} r="10" fill={i === merged - 1 && k === counts[i] - 1 ? '#e0391c' : '#5b4322'} style={{ transform: on ? 'translate(0px,0px)' : from, opacity: on ? 1 : 0 }} />;
                  })}
                </g>
              ))}
            </g>
            <g class="walk" style={{ opacity: paper ? 1 : 0, transform: paper ? 'translate(0px,0px)' : 'translate(0px,14px)' }}>
              <rect x="84" y="88" width="232" height="152" rx="6" fill="#fff" />
              {egypt(n).map((k, i) => (
                <g key={i} class="walk" style={{ transform: `translate(${at(i)}px,202px)`, opacity: written[i] ? 1 : 0 }}>
                  <text class="num" font-size="108" text-anchor="middle" fill={k ? '#14172b' : '#c92d14'}>{k}</text>
                </g>
              ))}
            </g>
          </svg>
        </div>
        <div class="ctl">
          <button class="main" onClick={pass} aria-disabled={paper || n === MAX}>羊を 1 匹通す</button>
          <button onClick={step}>{!paper ? '紙に写す' : phase === 'paper' && n > 99 ? '0 を書く' : n === MAX ? '最初から' : '板に戻る'}</button>
        </div>
        <p class="say" aria-live="polite">{tell(n, phase)}</p>
      </div>
    </section>
  );
}
