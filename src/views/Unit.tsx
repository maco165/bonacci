import type { ComponentChildren } from 'preact';
import { FIELDS, GRADES } from '../content/curriculum';
import { DOCS, isOpen, OLDER, OPEN, pathOf, READS, titleOf } from '../content/open';
import { needsOf, nextOf, UNIT, type Unit } from '../content/units';
import { Drill, DRILLS } from '../islands';
import { graphsOf } from '../lib/drill';
import { Done, FieldIcon } from '../lib/icons';
import { A } from '../lib/link';
import { T, typed } from '../lib/math';
import { phrase } from '../lib/phrase';
import { READINGS } from './readings/older';

export const gradeOf = (u: Unit) => GRADES.find((g) => g.id === u.grade)!;
/** AI に渡す文の始まり。「小学 5 年の算数「面積」」「高校の数学 I「三角比」」「大学の確率と統計「回帰直線」」「お金の数学「現在価値」」「現在の研究「暗号」」 */
export const fromOf = (u: Unit) => {
  const { name, school } = gradeOf(u);
  const place = { 小学校: `${name}の算数`, 中学校: `${name}の数学`, 高校: `高校の${name}`, 大学: name, お金の数学: school, 始まりと研究: name }[school];
  return `${place}「${typed(u.name)}」`;
};
/** お金の数学と、売買を例にする単元に置く一言 */
export const MoneyNote = ({ unit }: { unit: Unit }) => (unit.money || gradeOf(unit).school === 'お金の数学' ? <p class="note">計算を学ぶためのページです。投資をすすめるものではありません。例の数は、計算用に作りました。</p> : null);
/** グラフを読む・選ぶ・かく問題があるか */
export const hasGraph = (u: Unit) => graphsOf(DRILLS[`./drills/${u.id}.tsx`].default).length > 0;

/** 単元への入り口。まだ無い単元は、字だけにする */
export const UnitLink = ({ unit, children, hash = '', to = pathOf(unit) }: { unit: Unit; children?: ComponentChildren; hash?: string; to?: string | null }) => {
  const body = <><FieldIcon field={unit.field} /><span><T s={unit.name} /></span>{children}<Done /></>;
  return to ? <A to={to + hash} class="unit" data-unit={unit.id}>{body}</A> : <span class="unit soon">{body}</span>;
};

const MOST = 5;
/** 前の単元と、先の単元を、線で結ぶ */
function Near({ unit }: { unit: Unit }) {
  const before = needsOf(unit).map((id) => UNIT.get(id)!);
  const all = nextOf(unit.id);
  const after = all.length > MOST ? all.slice(0, MOST - 1) : all;
  const right = after.length + (all.length > after.length ? 1 : 0);
  const rows = Math.max(before.length, right, 1);
  /** 上から i 番目の札の、真ん中の高さ。数が少ない側は、上下の真ん中に寄せる */
  const y = (i: number, n: number) => (rows - n) / 2 + i + 0.5;
  const mid = rows / 2;
  return (
    <div class="near-units">
      <ul>{before.length ? before.map((u) => <li key={u.id}><UnitLink unit={u} /></li>) : <li class="start">ここから始まり</li>}</ul>
      <svg viewBox={`0 0 100 ${rows}`} preserveAspectRatio="none" aria-hidden="true">
        {before.map((u, i) => <path key={u.id} class="need" d={`M0 ${y(i, before.length)}C30 ${y(i, before.length)} 20 ${mid} 50 ${mid}`} />)}
        {Array.from({ length: right }, (_, i) => <path key={i} class="next" d={`M50 ${mid}C80 ${mid} 70 ${y(i, right)} 100 ${y(i, right)}`} />)}
      </svg>
      <ul>
        {after.map((u) => <li key={u.id}><UnitLink unit={u} /></li>)}
        {all.length > after.length && <li><A to={`themes/#${unit.id}`} class="unit">ほか {all.length - after.length} 単元</A></li>}
      </ul>
    </div>
  );
}

/** 例を、使っている単元に分けて見せる */
const Parts = ({ unit }: { unit: Unit }) => (
  <ol class="parts">
    {unit.ex.map(([text, note, from], i) => (
      <li key={i} class={from ? undefined : 'new'}>
        <b><T s={text} /></b>
        <span><T s={note} /></span>
        {from ? <T s={`[[${from}]]`} /> : <em>ここで学ぶ</em>}
      </li>
    ))}
  </ol>
);

const leadOf = (reading: string) => DOCS.get(reading)?.lead ?? READINGS.find((r) => r.path === `readings/${reading}/`)!.lead;

export const unitPage = (unit: Unit) => () => {
  const at = OPEN.indexOf(unit);
  const [prev, next] = [OPEN[at - 1], OPEN[at + 1]] as (Unit | undefined)[];
  const reads = unit.read.filter((id) => READS.includes(id) || OLDER.includes(id));
  const after = [...nextOf(unit.id).filter((u) => isOpen(u.id)), ...(next ? [next] : [])];
  const go = [...new Set(after)].slice(0, 2).map((u) => ({ to: `practice/${u.id}/`, name: u.name }));
  return (
    <>
      <section class="title band quiz">
        <div class="in">
          <div><p class="where"><A to={`themes/#${unit.id}`}>{gradeOf(unit).name}</A>・{FIELDS[unit.field]}</p><h1><T s={phrase(unit.name)} /></h1></div>
          <Drill file={unit.id} unit={unit.id} name={unit.name} from={fromOf(unit)} read={{ to: `readings/${reads[0]}/`, ask: titleOf(reads[0]) }} next={go} />
          <noscript><p class="q">問題を解くには、ブラウザーの設定で JavaScript を使えるようにしてください。読み物は、このままで読めます。</p></noscript>
        </div>
      </section>
      <section class="band">
        <div class="in">
          <h2>なぜそうなる？</h2>
          <ul class="whys">
            {reads.map((id) => <li key={id}><h3><A to={`readings/${id}/`}><T s={phrase(titleOf(id))} /></A></h3><p><T s={leadOf(id)} /></p></li>)}
          </ul>
          <MoneyNote unit={unit} />
        </div>
      </section>
      <section class="band flush">
        <div class="in">
          <h2>どこからつながる？</h2>
          <p class="sub">左が、先に分かっていると楽な単元。右が、この先で使う単元です。</p>
          <Near unit={unit} />
          <h3 class="made">例を分けて見ると</h3>
          <Parts unit={unit} />
          <nav class="turn" aria-label="前後の単元">
            {prev && <A to={`practice/${prev.id}/`}><small>前の単元</small><T s={prev.name} /></A>}
            <A to={`themes/#${unit.id}`}><small>つながりの地図</small>全体で見る</A>
            {next && <A to={`practice/${next.id}/`}><small>次の単元</small><T s={next.name} /></A>}
          </nav>
        </div>
      </section>
    </>
  );
};

