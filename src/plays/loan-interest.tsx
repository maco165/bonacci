import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** 100 万円を年 5% で借りる例。横は 40 年目まで */
const [LOAN, RATE, YEARS] = [100, 0.05, 40];
const [LEFT, SLOT] = [38, 7.4];
const X = (year: number) => r1(LEFT + 1 + (year - 1) * SLOT);
/** 上の図 (残っている額) と、下の図 (その年に返す額) の高さ */
const [UP, LOW] = [(v: number) => r1(84 - v * 0.62), (v: number) => r1(208 - v * 7)];
/** 毎年 p 万円を返すときの、年ごとの [始めの残り, 利息, 元の額を返す分] */
const plan = (p: number) => {
  const rows: [number, number, number][] = [];
  for (let left = LOAN; rows.length < YEARS && left > 1e-9; ) {
    const back = Math.min(p - left * RATE, left);
    rows.push([left, left * RATE, back]);
    left -= back;
  }
  return rows;
};
/** 文の途中に入れる、小数第 2 位までの数。丸めたときは「約」を付ける */
const told = (v: number) => { const near = Math.round(v * 100) / 100; return `${Math.abs(near - v) > 1e-9 ? '約' : ''} ${num(near)}`; };

export default play({
  sliders: [
    { key: 'p', name: '毎年返す額', min: 5, max: 12, start: 7, unit: '万円' },
    { key: 'k', name: '見る年', min: 1, max: YEARS, start: 1, unit: '年目' },
  ],
  draw: ({ p, k }) => {
    const rows = plan(p);
    const bar = (x: number, from: number, to: number, c: string) => to < from && <rect x={x} y={to} width={SLOT - 1.4} height={r1(from - to)} fill={c} />;
    return (
      <Svg h={232} label={`100 万円を年 5% で借り、毎年 ${p} 万円を返す例。上の棒は残っている額で、${p > 5 ? `100 から始まり、だんだん速く減って、${rows.length} 年目に返し終わる` : '100 のまま変わらない'}。下の棒は返す額の内わけで、1 年目は利息が 5、元の額を返す分が ${p - 5}。${p > 5 ? '年がたつほど利息が減り、元の額を返す分が増える' : '何年目も、全部が利息'}`}>
        {[[20, 84], [122, 208]].map(([y0, y1]) => <rect key={y0} x={r1(X(k) - 0.7)} y={y0} width={SLOT} height={y1 - y0} fill={C.gold} opacity="0.45" />)}
        <Tx x={LEFT - 24} y={13} s="残っている額 (万円)" at="start" size={13} />
        {[0, 50, 100].map((v) => <g key={v}><path d={`M${LEFT} ${UP(v)}H336`} stroke={C.line} /><Tx x={LEFT - 6} y={UP(v) + 4.5} s={v} at="end" size={12.5} c="soft" /></g>)}
        <Tx x={LEFT - 24} y={113} s="その年に返す額 (万円)" at="start" size={13} />
        {([['blue', '元の額', 214], ['red', '利息', 286]] as const).map(([c, s, x]) => <g key={c}><rect x={x} y="102" width="12" height="12" rx="2" fill={C[c]} /><Tx x={x + 17} y={113} s={s} at="start" size={13} /></g>)}
        {[0, 5, 10].map((v) => <g key={v}><path d={`M${LEFT} ${LOW(v)}H336`} stroke={C.line} /><Tx x={LEFT - 6} y={LOW(v) + 4.5} s={v} at="end" size={12.5} c="soft" /></g>)}
        {rows.map(([left, interest, back], i) => (
          <g key={i}>
            {bar(X(i + 1), UP(0), UP(left), C.soft)}
            {bar(X(i + 1), LOW(0), LOW(back), C.blue)}
            {bar(X(i + 1), LOW(back), LOW(back + interest), C.red)}
          </g>
        ))}
        <path d={`M${LEFT} ${UP(0)}H336M${LEFT} ${LOW(0)}H336`} stroke={C.ink} stroke-width="1.5" />
        {range(10, YEARS, 10).map((y) => <Tx key={y} x={r1(X(y) + 3)} y={225} s={y} size={12.5} />)}
        <Tx x={LEFT} y={225} s="1 年目" at="start" size={12.5} />
      </Svg>
    );
  },
  say: ({ p, k }) => {
    const rows = plan(p);
    if (p === 5) return `毎年 5 万円は、利息とちょうど同じ額です。元の額を返す分が無いので、${k} 年目も、残りは 100 万円のままです。`;
    if (k > rows.length) return `${rows.length} 年目に返し終わりました。払った利息は、全部で約 ${Math.round(rows.reduce((s, r) => s + r[1], 0))} 万円です。`;
    const [left, interest, back] = rows[k - 1];
    return k === rows.length ? `${k} 年目は、残りの${told(left)} 万円と、利息の${told(interest)} 万円を払って、返し終わります。`
      : `${k} 年目は、始めの残りが${told(left)} 万円で、利息は${told(interest)} 万円です。返す ${p} 万円のうち、元の額を返す分は${told(back)} 万円です。`;
  },
});
