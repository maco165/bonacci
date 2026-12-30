import { useState } from 'preact/hooks';
import { startOf, type Play } from '../lib/play';
import { T } from '../lib/math';
import { num } from '../lib/svg';

export default function PlayPart({ data }: { data: Play }) {
  const [v, setV] = useState(() => startOf(data));
  return (
    <div class="play">
      <div class="fig">{data.draw(v)}</div>
      <div class="dials">
        {data.switches?.map((s) => (
          <div key={s.key} class="switch" role="group" aria-label={s.name}>
            <span>{s.name}</span>
            {s.opts.map((o, i) => <button key={o} aria-pressed={v[s.key] === i} onClick={() => setV({ ...v, [s.key]: i })}><T s={o} /></button>)}
          </div>
        ))}
        {data.sliders?.map((s) => (
          <label key={s.key} class="slide">
            <span><T s={s.name} /></span>
            <input type="range" min={s.min} max={s.max} step={s.step ?? 1} value={v[s.key]} onInput={(e) => setV({ ...v, [s.key]: +e.currentTarget.value })} aria-valuetext={`${s.fmt ? s.fmt(v[s.key]) : num(v[s.key])}${s.unit ? ` ${s.unit}` : ''}`} />
            <output><T s={s.fmt ? s.fmt(v[s.key]) : num(v[s.key])} />{s.unit && <small> {s.unit}</small>}</output>
          </label>
        ))}
      </div>
      <p class="say" aria-live="polite"><T s={data.say(v)} /></p>
    </div>
  );
}
