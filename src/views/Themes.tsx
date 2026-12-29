import { STAGES } from '../content/themes';
import { A } from '../lib/link';
import { Title } from './parts';

const count = STAGES.reduce((n, s) => n + s.themes.length, 0);
const ready = STAGES.flatMap((s) => s.themes).filter((t) => t.path).length;

/** テーマの数だけ刻み目がある骨。開けるテーマの刻み目だけ赤い */
function Bone() {
  let x = 34;
  return (
    <svg class="stick" viewBox="0 0 360 74" role="img" aria-label={`${count} 本の刻み目のある骨。${ready} 本だけ赤い`}>
      <path d="M22 18c-12-6-22 4-14 14-8 12 2 24 16 18 60 8 252 8 312 0 16 6 26-6 18-18 8-10-2-20-14-14-70 7-256 7-318 0z" fill="#f3ead4" />
      {STAGES.map((s) => {
        const marks = s.themes.map((t) => {
          x += 15;
          return <path key={t.name} d={`M${x} 25l-3 19`} stroke={t.path ? '#e0391c' : '#8a734b'} stroke-width={t.path ? 6 : 3.5} stroke-linecap="round" />;
        });
        x += 14;
        return marks;
      })}
    </svg>
  );
}

export function Themes() {
  return (
    <>
      <Title name="テーマ">
        <p>数の始まりから、現在の研究までを順に進みます。{count} のテーマのうち、いま開けるのは {ready} つです。1 つできるたびに、骨の刻み目が赤くなります。</p>
        <Bone />
      </Title>
      <section class="band">
        <ol class="in stages">
          {STAGES.map((stage, i) => (
            <li key={stage.name}>
              <div><span class="num" aria-hidden="true">{i + 1}</span><h2>{stage.name}</h2><p>{stage.about}</p></div>
              <ul>
                {stage.themes.map((t) => (
                  <li key={t.name}>
                    <h3>{t.path ? <A to={t.path}>{t.name}</A> : t.name}</h3>
                    <p>{t.ask}</p>
                    <small>{t.path ? '開けます' : '準備中'}</small>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
