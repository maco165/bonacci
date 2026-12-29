import { useState } from 'preact/hooks';
import { A, Words } from '../lib/link';

const MAX = 12;
// 丘は、図を片側に寄せる広い画面でも端が見えないように、左右へ長く描く
const HILL = 'M-2400 90C-1700 40-700 168-400 96C-250 60-120 70 0 92s130-38 220-26 110 34 180 18 300-30 420 10 900 60 1600 0v900H-2400z';
const FIELD = 'M-2400 120C-1700 80-800 184-400 128C-200 100-60 108 60 116s180-14 340-6 260-10 420 10 900 40 1600 0v900H-2400z';

/** 外に出ている → 帰ってくる途中 → 1 匹足りない → 探している → そろった */
type Phase = 'out' | 'returning' | 'missing' | 'searching' | 'done';

const pen = (i: number) => [10 + (i % 4) * 36, 104 + Math.floor(i / 4) * 22];
const field = (k: number) => [178 + (k % 6) * 35, 112 + Math.floor(k / 6) * 28 + (k % 2) * 6];
const GONE = [362, 66];

const wait = (ms: number) =>
  new Promise((done) => setTimeout(done, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : ms));

type Props = { title: string; lead: string; more?: { to: string; label: string } };

export default function Sheep({ title, lead, more }: Props) {
  const [out, setOut] = useState(0);
  const [back, setBack] = useState(0);
  const [phase, setPhase] = useState<Phase>('out');
  const [say, setSay] = useState('骨にはまだ何も刻まれていません。');
  const busy = phase === 'returning' || phase === 'searching';
  const found = phase === 'searching' || phase === 'done';

  const goOut = () => {
    if (phase !== 'out' || out === MAX) return;
    setOut(out + 1);
    setSay(
      out + 1 < 3 ? '羊が 1 匹出て、刻み目が 1 本増えました。続けて出してください。'
      : out + 1 === MAX ? '羊が全部出ました。夕方にしてみましょう。'
      : '羊 1 匹に刻み目 1 本。いくつあるかを言えなくても、記録は残ります。',
    );
  };

  const next = async () => {
    if (busy) return;
    if (phase === 'out') {
      if (out < 3) return setSay('先に、羊を 3 匹以上出してください。');
      setPhase('returning');
      setSay('帰ってきた羊を、刻み目に 1 つずつ合わせます。');
      await wait(500);
      for (let k = 1; k < out; k++) {
        setBack(k);
        await wait(170);
      }
      setPhase('missing');
      setSay('刻み目が 1 本余りました。数字を知らなくても、1 匹帰っていないと分かります。');
    } else if (phase === 'missing') {
      setPhase('searching');
      await wait(500);
      setPhase('done');
      setSay('羊と刻み目が 1 つずつつながりました。1 つずつ合わせれば、数字が無くても多い少ないを比べられます。');
    } else {
      setOut(0);
      setBack(0);
      setPhase('out');
      setSay('骨にはまだ何も刻まれていません。');
    }
  };

  // k 番目に出た羊の居場所。最後に出た羊が、夕方に帰ってこない
  const place = (i: number) => {
    const k = MAX - 1 - i;
    const lost = k === out - 1;
    if (k >= out || (lost ? found : k < back)) return { at: pen(i), shown: true };
    if (lost && phase !== 'out') return { at: GONE, shown: false };
    return { at: field(k), shown: true };
  };
  const cut = (k: number) => (k < back || (k === out - 1 && found) ? ' ok' : k === out - 1 && phase === 'missing' ? ' left' : '');
  const label = `羊と骨の図。囲いの外の羊 ${phase === 'out' ? out : phase === 'missing' ? 1 : 0} 匹、骨の刻み目 ${out} 本${phase === 'missing' ? '、羊とつながらない刻み目 1 本' : ''}`;

  return (
    <section class={`hero band${phase === 'out' ? '' : ' dusk'}`} id="move">
      <div class="in">
        <h1><Words text={title} /></h1>
        <p>{lead}</p>
        <div class="scene">
          <svg viewBox="0 0 400 252" role="img" aria-label={label}>
            <circle class="sun" cx="322" cy="40" r="24" fill="#ff5a3c" />
            <path d={HILL} fill="#3552cd" />
            <path d={FIELD} fill="#4865da" />
            {Array.from({ length: MAX }, (_, i) => {
              const { at: [x, y], shown } = place(i);
              return <g key={i} class="walk" style={{ transform: `translate(${x}px,${y}px)`, opacity: shown ? 1 : 0 }}><use href="#sheep" width="34" height="26" /></g>;
            })}
            <path d="M6 112v66M44 106v72M82 104v74M120 106v72M158 112v66M2 128h160M2 156h160" stroke="#f3ead4" stroke-width="4" stroke-linecap="round" fill="none" />
            <path d="M24 200c-12-6-22 4-14 14-8 12 2 24 16 18 60 8 280 8 346 0 16 6 26-6 18-18 8-10-2-20-14-14-70 7-290 7-352 0z" fill="#f3ead4" />
            <path d="M10 224c4 8 10 10 16 8 60 8 280 8 346 0 8 3 14 0 18-7-80 10-300 10-380-1z" fill="#d3c092" />
            {Array.from({ length: MAX }, (_, k) => (
              <path key={k} d={`M${56 + k * 26} 203l-3 21`} class={`notch${cut(k)}`} style={{ opacity: k < out ? 1 : 0 }} />
            ))}
          </svg>
        </div>
        <div class="ctl">
          <button class="main" onClick={goOut} aria-disabled={phase !== 'out' || out === MAX}>羊を 1 匹出す</button>
          <button onClick={next} aria-disabled={busy || (phase === 'out' && out < 3)}>
            {phase === 'done' ? '最初から' : phase === 'missing' || phase === 'searching' ? '探しに行く' : '夕方にする'}
          </button>
        </div>
        <p class="say" aria-live="polite">{say}</p>
        {more && <p><A class="go" to={more.to}>{more.label}</A></p>}
      </div>
    </section>
  );
}

