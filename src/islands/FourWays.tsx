import { useEffect, useRef, useState } from 'preact/hooks';
import { Egypt, Tally } from '../lib/figures';
import { compare, marks, sayEgypt } from '../lib/notation';

const WAYS = [
  ['刻み目', '2 万年以上前から'],
  ['5 本の束', '刻み目をまとめる'],
  ['エジプトの数字', '紀元前 3000 年ごろから'],
  ['0〜9', 'いまの数字'],
];

export default function FourWays() {
  const [n, setN] = useState(276);
  const [width, setWidth] = useState(340);
  const pic = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setWidth(Math.round(e.contentRect.width)));
    watch.observe(pic.current!);
    return () => watch.disconnect();
  }, []);

  const pictures = [
    <Tally n={n} width={width} height={120} grouped={false} />,
    <Tally n={n} width={width} height={120} grouped />,
    <Egypt n={n} h={30} />,
    <span class="num big">{n}</span>,
  ];
  const labels = [`${n} 本の刻み目`, `5 本の束と端数で ${n} 本の刻み目`, `エジプトの数字: ${sayEgypt(n)}`];

  return (
    <>
      <div class="pick">
        <output class="num">{n}</output>
        <input type="range" min="1" max="999" value={n} aria-label="書き表す数" onInput={(e) => setN(Number(e.currentTarget.value))} />
        {[7, 276, 999].map((v) => <button key={v} onClick={() => setN(v)}>{v}</button>)}
      </div>
      <div class="four">
        {WAYS.map(([name, when], i) => (
          <div class="row" key={name}>
            <div><b>{name}</b><small>{when}</small></div>
            <div class="pic" ref={i ? undefined : pic} role={i < 3 ? 'img' : undefined} aria-label={labels[i]}>{pictures[i]}</div>
            <div class="cnt"><span class="num">{marks(n)[i]}</span><br /><small>目で追う数</small></div>
          </div>
        ))}
      </div>
      <p class="sub" aria-live="polite">{compare(n)}</p>
    </>
  );
}
