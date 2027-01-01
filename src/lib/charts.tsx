// グラフの部品。値は全部、渡したデータから描く。目もりの字は、読む値と同じ線の上に置く
import { C, num, r1, range, Svg, tidy, TURNS, Tx, type Color, wide } from './svg';
import { plain } from './math';

/** 縦の目もり。step ごとに字を付け、minor ごとに細い線を引く */
type Axis = { min?: number; max: number; step: number; minor?: number; unit?: string };
const [LEFT, RIGHT, TOP] = [38, 332, 22];
const yAxis = ({ min = 0, max, step, minor = step, unit }: Axis, h: number) => {
  const y = (v: number) => r1(TOP + h - ((v - min) / (max - min)) * h);
  return {
    y,
    lines: (
      <>
        {range(min, max, minor).map((v) => {
          const main = Math.abs((v - min) / step - Math.round((v - min) / step)) < 1e-6;
          return <path key={v} d={`M${LEFT} ${y(v)}H${RIGHT}`} stroke={C.line} stroke-width={main ? 1.500 : 0.800} />;
        })}
        {range(min, max, step).map((v) => <Tx key={v} x={LEFT - 6} y={y(v) + 4.500} s={num(v)} at="end" size={13} c="soft" />)}
        {unit && <Tx x={Math.max(LEFT - 6, unit.length * 12 + 14)} y={12} s={`(${unit})`} at="end" size={12} c="soft" />}
      </>
    ),
    // 負の値があるグラフでは、横の軸を 0 の高さに引く
    base: <path d={min < 0 && max > 0 ? `M${LEFT} ${TOP - 6}V${TOP + h}M${LEFT} ${y(0)}H${RIGHT}` : `M${LEFT} ${TOP - 6}V${TOP + h}H${RIGHT}`} stroke={C.ink} stroke-width="1.500" fill="none" />,
  };
};
/** 数と単位。「12 人」「30%」 */
const amount = (v: number, unit = '') => `${num(v)}${unit === '%' ? '' : ' '}${unit}`.trimEnd();
/** 目もりの読み上げ。untold なら、1 目もりの大きさを言わない (それを聞く問題で使う) */
const scale = ({ min = 0, max, minor, step, unit }: Axis, untold?: boolean) => {
  const of = (v: number) => amount(v, unit);
  return `縦の目もりは ${num(min)} から ${of(max)}、${untold && minor ? `${of(step)}ごとに数字があって、その間は ${num(step / minor)} 目もり` : `1 目もり ${of(minor ?? step)}`}`;
};

/** 棒 1 本の形。y0 から y1 まで、上か下へ伸びる。round なら、伸びた先の角を丸くする */
const bar = (x: number, w: number, y0: number, y1: number, round: boolean) => {
  const r = round ? Math.min(3, Math.abs(y1 - y0)) : 0;
  const d = y1 < y0 ? -r : r;
  return `M${x} ${y0}V${r1(y1 - d)}q0 ${d} ${r} ${d}h${r1(w - 2 * r)}q${r} 0 ${r} ${-d}V${y0}z`;
};
type BarsProps = Axis & {
  data: [string, ...number[]][];
  /** 赤くする棒の番号。名前と値が 1 つずつのグラフでは、負の値の棒も赤くなる */
  hi?: number | number[];
  /** data に値を 2 つずつ書いたときの、2 つの名前。並べるか、stack なら積む */
  names?: [string, string];
  stack?: boolean;
  untold?: boolean;
  h?: number;
};
/** 棒グラフ。min が負なら、棒は 0 の線から上と下へ伸びる */
export function Bars({ data, hi = [], names, stack, untold, h = 170, ...axis }: BarsProps) {
  const a = yAxis(axis, h);
  const reds = [hi].flat();
  const slot = (RIGHT - LEFT - 8) / data.length;
  const wide = names && !stack ? Math.min(slot * 0.36, 26) : Math.min(slot * 0.6, 34);
  /** k 番目の値の棒が、どこから始まるか。積むときは、下の棒の上から */
  const from = (vs: number[], k: number) => (stack ? tidy(vs.slice(0, k).reduce((s, v) => s + v, 0)) : Math.max(axis.min ?? 0, 0));
  const tell = (vs: number[], v: number, k: number) => (!stack ? num(v) : v ? `${num(from(vs, k))} から ${num(from(vs, k + 1))}` : 'なし');
  const keys = names?.map((name) => Math.max(62, 24 + name.length * 12.500));
  return (
    <Svg h={TOP + h + 26} label={`${stack ? '積み上げ棒グラフ' : '棒グラフ'}。${scale(axis, untold)}。${data.map(([name, ...vs]) => `${name} ${vs.map((v, k) => `${names ? `${names[k]} ` : ''}${tell(vs, v, k)}`).join('・')}`).join('、')}${reds.length ? `。赤い棒は ${reds.map((i) => data[i][0]).join('・')}` : ''}`}>
      {a.lines}
      {names?.map((name, k) => { const x = RIGHT - keys!.slice(k).reduce((s, v) => s + v, 0); return <g key={name}><rect x={x} y="2" width="12" height="12" rx="2" fill={C[TURNS[k]]} /><Tx x={x + 17} y={12.500} s={name} at="start" size={12.500} /></g>; })}
      {data.map(([name, ...vs], i) => {
        const x = LEFT + 6 + slot * (i + 0.5);
        return (
          <g key={name}>
            {vs.map((v, k) => {
              const base = from(vs, k);
              const [left, y0, y1] = [r1(x + (stack ? -0.5 : k - vs.length / 2) * wide), a.y(base), a.y(stack ? base + v : v)];
              // 積んだ棒のあいだは、少しあける。境目の高さは、下の棒の上の端で読む
              const gap = stack && k ? Math.min(2, (y0 - y1) / 2) : 0;
              return y1 !== y0 && (v < 0 || y1 < y0) && <path key={k} d={bar(left, wide, r1(y0 - gap), y1, !stack || !vs.slice(k + 1).some(Boolean))} fill={reds.includes(i) || (!names && v < 0) ? C.red : C[TURNS[k]]} />;
            })}
            <Tx x={r1(x)} y={TOP + h + 18} s={name} size={Math.min(13, (slot / Math.max(plain(name).length, 1)) * 1.050)} />
          </g>
        );
      })}
      {a.base}
    </Svg>
  );
}

/** パレート図。多い順に並べた棒と、左からの割合の合計の折れ線。左の目もり (数) と右の目もり (%) は、同じ線を使う */
export function Pareto({ rows, unit, h = 170 }: { rows: [string, number][]; unit: string; h?: number }) {
  const total = rows.reduce((s, [, v]) => s + v, 0);
  const end = RIGHT - 40;
  const slot = (end - LEFT) / rows.length;
  const x = (i: number) => r1(LEFT + slot * (i + 0.5));
  const y = (v: number) => r1(TOP + h - (v / total) * h);
  const sums = rows.map((_, i) => rows.slice(0, i + 1).reduce((s, [, v]) => s + v, 0));
  return (
    <Svg h={TOP + h + 26} label={`パレート図。棒は、多い順に${rows.map(([name, v]) => `${name} ${amount(v, unit)}`).join('、')}。割合の合計の折れ線は、左から ${sums.map((v) => `${num((v / total) * 100)}%`).join('、')}`}>
      {range(0, 5).map((k) => <g key={k}><path d={`M${LEFT} ${y((total * k) / 5)}H${end}`} stroke={C.line} stroke-width="1.500" /><Tx x={LEFT - 6} y={y((total * k) / 5) + 4.500} s={num((total * k) / 5)} at="end" size={13} c="soft" /><Tx x={end + 6} y={y((total * k) / 5) + 4.500} s={`${k * 20}%`} at="start" size={13} c="soft" /></g>)}
      <Tx x={LEFT - 6} y={12} s={`(${unit})`} at="end" size={12} c="soft" />
      {rows.map(([name, v], i) => (
        <g key={name}>
          <rect x={r1(x(i) - slot * 0.32)} y={y(v)} width={r1(slot * 0.64)} height={r1(TOP + h - y(v))} fill={C.blue} />
          <Tx x={x(i)} y={TOP + h + 18} s={name} size={Math.min(13, (slot / name.length) * 0.920)} />
        </g>
      ))}
      <path d={`M${LEFT} ${TOP - 6}V${TOP + h}H${end}V${TOP - 6}`} stroke={C.ink} stroke-width="1.500" fill="none" />
      <path d={`M${sums.map((v, i) => `${x(i)} ${y(v)}`).join('L')}`} fill="none" stroke={C.red} stroke-width="2.500" stroke-linejoin="round" />
      {sums.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="4.500" fill={C.red} stroke={C.face} stroke-width="1.500" />)}
    </Svg>
  );
}

/** 折れ線グラフ。線が 2 本からは、右の端に名前が付く */
export function Lines({ x, series, h = 170, ...axis }: Axis & { x: (string | number)[]; series: { name?: string; values: number[] }[]; h?: number }) {
  const a = yAxis(axis, h);
  const end = series.length > 1 ? RIGHT - 44 : RIGHT - 10;
  const px = (i: number) => r1(LEFT + 14 + ((end - LEFT - 14) * i) / (x.length - 1));
  return (
    <Svg h={TOP + h + 26} label={`折れ線グラフ。${scale(axis)}。${series.map((s) => `${s.name ? `${s.name}: ` : ''}${s.values.map((v, i) => `${x[i]} ${num(v)}`).join('、')}`).join('。')}`}>
      {a.lines}{a.base}
      {x.map((name, i) => <g key={i}><path d={`M${px(i)} ${TOP + h}v4`} stroke={C.ink} /><Tx x={px(i)} y={TOP + h + 18} s={name} size={12.500} /></g>)}
      {series.map((s, k) => (
        <g key={k}>
          <path d={`M${s.values.map((v, i) => `${px(i)} ${a.y(v)}`).join('L')}`} fill="none" stroke={C[TURNS[k]]} stroke-width="2.500" stroke-linejoin="round" />
          {s.values.map((v, i) => <circle key={i} cx={px(i)} cy={a.y(v)} r="4" fill={C[TURNS[k]]} stroke={C.face} stroke-width="1.500" />)}
          {series.length > 1 && <Tx x={px(x.length - 1) + 9} y={a.y(s.values.at(-1)!) + 5} s={s.name!} at="start" size={13} />}
        </g>
      ))}
    </Svg>
  );
}

/** 絵グラフ・○ のグラフ。下から 1 つずつ積む */
export function Pics({ data, max = Math.max(...data.map((d) => d[1])) }: { data: [string, number][]; max?: number }) {
  const slot = Math.min(320 / data.length, 70);
  const left = (340 - slot * data.length) / 2;
  return (
    <Svg h={max * 22 + 34} label={`丸を積んだグラフ。丸の数は、${data.map(([name, n]) => `${name} ${n}`).join('、')}`}>
      {range(0, max).map((i) => <path key={i} d={`M${left} ${4 + i * 22}h${slot * data.length}`} stroke={C.line} />)}
      {range(0, data.length).map((i) => <path key={i} d={`M${r1(left + slot * i)} 4v${max * 22}`} stroke={C.line} />)}
      {data.map(([name, n], i) => (
        <g key={name}>
          {range(1, n).map((k) => <circle key={k} cx={r1(left + slot * (i + 0.5))} cy={4 + (max - k + 0.5) * 22} r="8.500" fill={C.blue} />)}
          <Tx x={r1(left + slot * (i + 0.5))} y={max * 22 + 24} s={name} size={13} />
        </g>
      ))}
    </Svg>
  );
}

/** 割合の読み上げ。割合の字を出さない図では、どの目もりからどの目もりまでかを言う */
const shares = (parts: [string, number][], hide?: boolean) => {
  let from = 0;
  return parts.map(([name, p]) => (hide ? `${name}は ${num(from)} から ${num((from += p))} の目もりまで` : `${name} ${num(p)}%`)).join('、');
};
/** 円グラフ。外側に、1 周を 100 とした目もりが付く。hide は、割合の字を出さない */
export function Pie({ parts, hide }: { parts: [string, number][]; hide?: boolean }) {
  const [cx, cy, r] = [170, 116, 84];
  const at = (p: number, d: number) => [r1(cx + d * Math.sin((p / 50) * Math.PI)), r1(cy - d * Math.cos((p / 50) * Math.PI))];
  let from = 0;
  return (
    <Svg h={234} label={`円グラフ。${shares(parts, hide)}`}>
      {parts.map(([name, p], i) => {
        const [a, b] = [from, (from += p)];
        const mid = (a + b) / 2;
        const inside = p >= 9;
        // 細い扇形では、字が境目に掛からないように、幅の広い外側へ寄せる
        const [tx, ty] = at(mid, inside ? r * (p < 20 ? 0.74 : 0.62) : r + 30);
        const side = inside ? 'middle' : mid > 50 ? 'end' : 'start';
        return (
          <g key={name}>
            <path d={p >= 100 ? `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx - 0.1} ${cy - r}z` : `M${cx} ${cy}L${at(a, r)}A${r} ${r} 0 ${p > 50 ? 1 : 0} 1 ${at(b, r)}z`} fill={C[TURNS[i % 5]]} stroke={C.face} stroke-width="2" />
            <text class="tx" x={tx} y={ty} text-anchor={side} font-size="13" font-weight="700" fill={inside ? C.on : C.ink}><tspan x={tx} dy={hide ? 5 : -1}>{name}</tspan>{!hide && <tspan x={tx} dy="15">{num(p)}%</tspan>}</text>
          </g>
        );
      })}
      {range(0, 99).map((p) => <path key={p} d={`M${at(p, r + 3)}L${at(p, p % 10 ? (p % 5 ? r + 6 : r + 8) : r + 10)}`} stroke={C.soft} stroke-width={p % 10 ? 0.800 : 1.500} />)}
      {range(0, 90, 10).map((p) => { const [x, y] = at(p, r + 20); return <Tx key={p} x={x} y={y + 4} s={p} size={11} c="soft" />; })}
    </Svg>
  );
}

/** 帯グラフ。行ごとに 100% の帯を並べる */
export function Band({ rows, hide }: { rows: { name?: string; parts: [string, number][] }[]; hide?: boolean }) {
  const left = rows.some((r) => r.name) ? 54 : 12;
  const x = (p: number) => r1(left + ((330 - left) * p) / 100);
  return (
    <Svg h={30 + rows.length * 46} label={`帯グラフ。${rows.map((r) => `${r.name ? `${r.name}: ` : ''}${shares(r.parts, hide)}`).join('。')}`}>
      {range(0, 100, 5).map((p) => <path key={p} d={`M${x(p)} ${p % 10 ? 19 : 16}V24`} stroke={C.soft} stroke-width={p % 10 ? 0.800 : 1.500} />)}
      {range(0, 100, 20).map((p) => <Tx key={p} x={x(p)} y={12} s={p === 100 ? '100%' : p} at={p === 100 ? 'end' : 'middle'} size={11} c="soft" />)}
      {rows.map((row, k) => {
        let from = 0;
        const y = 26 + k * 46;
        return (
          <g key={k}>
            {row.name && <Tx x={left - 6} y={y + 22} s={row.name} at="end" size={12.500} />}
            {row.parts.map(([name, p], i) => {
              const a = from;
              from += p;
              const room = x(p) - x(0);
              return (
                <g key={name}>
                  <rect x={x(a) + 1} y={y} width={r1(room - 2)} height="34" fill={C[TURNS[i % 5]]} />
                  {room > 22 && <text class="tx" x={r1((x(a) + x(from)) / 2)} y={y + (hide ? 21 : 15)} text-anchor="middle" font-size={Math.min(12.500, (room - 4) / Math.max(name.length, 1))} font-weight="700" fill={C.on}>{name}{!hide && <tspan x={r1((x(a) + x(from)) / 2)} dy="13" font-size="11">{num(p)}%</tspan>}</text>}
                </g>
              );
            })}
          </g>
        );
      })}
    </Svg>
  );
}

/** ヒストグラム。counts は、from から width ごとの区切りに入る数。poly で度数分布多角形も引く */
export function Hist({ from, width, counts, xunit = '', hi, poly, h = 160, ...axis }: Axis & { from: number; width: number; counts: number[]; xunit?: string; hi?: number; poly?: boolean; h?: number }) {
  const a = yAxis(axis, h);
  const pad = poly ? 0.6 : 0.3;
  const x = (i: number) => r1(LEFT + (((xunit ? 316 : RIGHT) - LEFT) * (i + pad)) / (counts.length + pad * 2));
  return (
    <Svg h={TOP + h + 26} label={`ヒストグラム。${scale(axis)}。${counts.map((n, i) => `${num(from + i * width)} 以上 ${amount(from + (i + 1) * width, xunit)} 未満 ${num(n)}`).join('、')}`}>
      {a.lines}
      {counts.map((n, i) => n > 0 && <rect key={i} x={x(i) + 0.750} y={a.y(n)} width={r1(x(i + 1) - x(i) - 1.500)} height={r1(a.y(0) - a.y(n))} fill={i === hi ? C.red : C.blue} opacity={poly ? 0.45 : 1} />)}
      {a.base}
      {range(0, counts.length).map((i) => <Tx key={i} x={x(i)} y={TOP + h + 18} s={num(from + i * width)} size={12.500} />)}
      {xunit && <Tx x={340} y={TOP + h + 18} s={`(${xunit})`} at="end" size={11.500} c="soft" halo />}
      {poly && <path d={`M${[0, ...counts, 0].map((n, i) => `${r1((x(i - 1) + x(i)) / 2)} ${a.y(n)}`).join('L')}`} fill="none" stroke={C.red} stroke-width="2.500" stroke-linejoin="round" />}
    </Svg>
  );
}

/** 数直線の上に目もりを引く。num は字を付ける間隔 */
type Rule = { from: number; to: number; step: number; label?: number; unit?: string };
const xRule = ({ from, to, step, label = step, unit }: Rule, y: number, [l, r] = [18, unit ? 300 : 322]) => {
  const x = (v: number) => r1(l + ((v - from) / (to - from)) * (r - l));
  // −12 と −10 のように長い数が詰まって並ぶときは、字を小さくする
  const size = Math.max(...[from, to].map((v) => wide(num(v), 15))) + 4 > x(from + label) - l ? 11.5 : 13;
  return {
    x,
    svg: (
      <>
        <path d={`M${l - 10} ${y}H${r + 10}`} stroke={C.ink} stroke-width="1.500" />
        {range(from, to, step).map((v) => {
          const main = Math.abs((v - from) / label - Math.round((v - from) / label)) < 1e-6;
          return <g key={v}><path d={`M${x(v)} ${y - (main ? 6 : 4)}v${main ? 12 : 8}`} stroke={C.ink} stroke-width={main ? 1.500 : 0.900} />{main && <Tx x={x(v)} y={y + 21} s={num(v)} size={size} />}</g>;
        })}
        {unit && <Tx x={338} y={y + 21} s={`(${unit})`} at="end" size={11} c="soft" halo />}
      </>
    ),
  };
};

/** ドットプロット。同じ値は、上に積む */
export function DotPlot({ values, ...rule }: Rule & { values: number[] }) {
  const most = Math.max(...range(rule.from, rule.to, rule.step).map((v) => values.filter((w) => w === v).length));
  const y = 14 + most * 17;
  const a = xRule(rule, y);
  return (
    <Svg h={y + 32} label={`ドットプロット。${range(rule.from, rule.to, rule.step).map((v) => [v, values.filter((w) => w === v).length]).filter(([, n]) => n).map(([v, n]) => `${num(v)}${rule.unit ?? ''} が ${n} 個`).join('、')}`}>
      {a.svg}
      {[...values].sort((p, q) => p - q).map((v, i, all) => <circle key={i} cx={a.x(v)} cy={y - 13 - (i - all.indexOf(v)) * 17} r="7" fill={C.blue} />)}
    </Svg>
  );
}

/** 箱ひげ図。five は 最小値・第 1 四分位数・中央値・第 3 四分位数・最大値 */
export function Boxes({ rows, ...rule }: Rule & { rows: { name?: string; five: [number, number, number, number, number] }[] }) {
  const left = rows.some((r) => r.name) ? 52 : 18;
  const y = 12 + rows.length * 42;
  const a = xRule(rule, y, [left, rule.unit ? 300 : 322]);
  return (
    <Svg h={y + 32} label={`箱ひげ図。${rows.map((r) => `${r.name ? `${r.name}: ` : ''}左のひげの先 ${num(r.five[0])}、箱の左の端 ${num(r.five[1])}、箱の中の線 ${num(r.five[2])}、箱の右の端 ${num(r.five[3])}、右のひげの先 ${num(r.five[4])}`).join('。')}`}>
      {range(rule.from, rule.to, rule.step).map((v) => <path key={v} d={`M${a.x(v)} 6V${y}`} stroke={C.line} stroke-width="0.800" />)}
      {a.svg}
      {rows.map(({ name, five }, i) => {
        const mid = 24 + i * 42;
        const [p, q, m, r, s] = five.map(a.x);
        return (
          <g key={i} stroke={C[TURNS[i % 5]]} stroke-width="2.200" fill="none">
            <path d={`M${p} ${mid}H${q}M${r} ${mid}H${s}M${p} ${mid - 7}v14M${s} ${mid - 7}v14`} />
            <rect x={q} y={mid - 12} width={r1(r - q)} height="24" fill={C.face} />
            <path d={`M${m} ${mid - 12}v24`} stroke-width="3.500" />
            {name && <g stroke="none"><Tx x={left - 16} y={mid + 5} s={name} at="end" size={13} /></g>}
          </g>
        );
      })}
    </Svg>
  );
}

/** 数直線。points は [値, 名前, 空いた丸か]、spans は [左の端, 右の端, 左が空いた丸か, 右が空いた丸か]。端に null を書くと、先へ続く矢印。name は、「数直線」を習う前の学年で使う呼び方 */
export function NumLine({ points = [], spans = [], name: what = '数直線', fmt, ...rule }: Rule & { points?: [number, string?, boolean?][]; spans?: [number | null, number | null, boolean?, boolean?][]; name?: string; fmt?: (v: number) => string }) {
  const y = spans.length ? 52 : points.some((p) => p[1]) ? 38 : 20;
  const { from, to, step, label = step, unit = '' } = rule;
  const a = xRule({ ...rule, label }, y);
  const dot = (x: number, open?: boolean, c: Color = 'red') => <circle cx={x} cy={y} r="5.500" fill={open ? C.face : C[c]} stroke={C[c]} stroke-width="2.200" />;
  // 読み上げでは、目に見えることだけを言う。1 目もりの大きさや、字の無い目もりの数は、聞く人が考える
  const every = Math.round(label / step);
  const at = fmt ?? ((v: number) => {
    const left = from + Math.floor((v - from) / label + 1e-6) * label;
    const ticks = Math.round((v - left) / step);
    return every > 1 && ticks ? `${num(left)} から右へ ${ticks} 目もり` : num(v);
  });
  const end = (v: number, open?: boolean) => `${at(v)} の${open ? '空いた丸' : '塗った丸'}`;
  const say = [
    `${what}。${num(from)} から ${amount(to, unit)} まで`,
    every > 1 ? `${amount(label, unit)}ごとに数字があって、その間は ${every} 目もり` : `1 目もり ${amount(step, unit)}`,
    ...points.map(([v, name = '印']) => `${name} は ${at(v)}`),
    ...spans.map(([p, q, o, u]) => (p === null ? `${end(q!, u)}から左へ続く` : q === null ? `${end(p, o)}から右へ続く` : `${end(p, o)}から、${end(q, u)}まで`)),
  ];
  return (
    <Svg h={y + 32} label={say.join('。')}>
      {spans.map(([p, q, o, u], i) => {
        const [l, r] = [p === null ? 8 : a.x(p), q === null ? 332 : a.x(q)];
        return (
          <g key={i}>
            <rect x={l} y={y - 24} width={r1(r - l)} height="24" fill={C.blue} opacity="0.18" />
            <path d={`${p === null ? `M${l} ${y - 24}` : `M${l} ${y}V${y - 24}`}H${r}${q === null ? '' : `V${y}`}`} fill="none" stroke={C.blue} stroke-width="2.200" />
            {p !== null && dot(l, o, 'blue')}{q !== null && dot(r, u, 'blue')}
          </g>
        );
      })}
      {a.svg}
      {points.map(([v, name, open], i) => <g key={i}>{dot(a.x(v), open)}{name && <Tx x={a.x(v)} y={y - 13} s={name} size={15} bold halo />}</g>)}
    </Svg>
  );
}

/** 散布図 */
export function Scatter({ points, x, y, xname, yname, xstep, ystep, line }: { points: [number, number][]; x: [number, number]; y: [number, number]; xstep: number; ystep: number; xname: string; yname: string; line?: (x: number) => number }) {
  const h = 190;
  const px = (v: number) => r1(LEFT + ((v - x[0]) / (x[1] - x[0])) * (RIGHT - LEFT - 6));
  const py = (v: number) => r1(TOP + h - ((v - y[0]) / (y[1] - y[0])) * h);
  return (
    <Svg h={TOP + h + 40} label={`散布図。横は${xname}、縦は${yname}。点は ${points.length} 個で、(横, 縦) は、${[...points].sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(([a, b]) => `(${num(a)}, ${num(b)})`).join('、')}`}>
      {range(x[0], x[1], xstep).map((v) => <g key={v}><path d={`M${px(v)} ${TOP}v${h}`} stroke={C.line} /><Tx x={px(v)} y={TOP + h + 17} s={num(v)} size={12.500} c="soft" /></g>)}
      {range(y[0], y[1], ystep).map((v) => <g key={v}><path d={`M${LEFT} ${py(v)}H${RIGHT - 6}`} stroke={C.line} /><Tx x={LEFT - 6} y={py(v) + 4.500} s={num(v)} at="end" size={12.500} c="soft" /></g>)}
      <path d={`M${LEFT} ${TOP}v${h}H${RIGHT - 6}`} fill="none" stroke={C.ink} stroke-width="1.500" />
      <Tx x={4} y={12} s={yname} at="start" size={12.500} /><Tx x={RIGHT} y={TOP + h + 34} s={xname} at="end" size={12.500} />
      {line && <path d={`M${px(x[0])} ${py(line(x[0]))}L${px(x[1])} ${py(line(x[1]))}`} stroke={C.red} stroke-width="2" />}
      {points.map(([a, b], i) => <circle key={i} cx={px(a)} cy={py(b)} r="4.500" fill={C.blue} stroke={C.face} stroke-width="1.200" />)}
    </Svg>
  );
}

export type P2 = [number, number];
/** 曲線。f は y = f(x)、p は媒介変数の式 (t の範囲を付ける) */
export type Curve = { c?: Color; dash?: boolean; name?: string; at?: number; from?: number; to?: number } & ({ f: (x: number) => number } | { p: (t: number) => P2; t: [number, number] });
export type PlaneProps = {
  x: P2;
  y: P2;
  /** 図の高さ。書かなければ、たてと横を同じ縮尺にする */
  h?: number;
  /** 字を付ける間隔。0 なら付けない。xt・yt に書くと、そこだけに付く */
  num?: number;
  /** ます目の間隔。縦と横で変えるときは 2 つ */
  grid?: number | P2;
  xt?: [number, string][];
  yt?: [number, string][];
  names?: [string, string];
  /** 原点を O ではなく 0 と書く。小学校の単元で使う */
  zero?: boolean;
  curves?: Curve[];
  points?: { at: P2; name?: string; open?: boolean; c?: Color; d?: P2 }[];
  segs?: { a: P2; b: P2; c?: Color; dash?: boolean; name?: string; arrow?: boolean }[];
  /** f と g のあいだ (g が無ければ x 軸まで) を、from から to まで塗る */
  fill?: { f: (x: number) => number; g?: (x: number) => number; from: number; to: number; c?: Color }[];
  /** 条件に合う所を塗る */
  region?: (x: number, y: number) => boolean;
  polys?: { at: P2[]; c?: Color }[];
  /** 2 行 2 列の行列で動かしたます目 */
  warp?: [P2, P2];
  /** 等高線。f の値が、at のどれかになる所を線で結ぶ。name は、高さ z の字を置く所 */
  levels?: { f: (x: number, y: number) => number; at: number[]; name?: (z: number) => P2; c?: Color };
  /** 読み上げの説明。グラフの形を言葉で書く */
  label: string;
};

type Field = Pick<PlaneProps, 'x' | 'y' | 'h' | 'num' | 'xt' | 'yt'>;
/** 軸の目もりの字。[x 軸, y 軸] */
const ticksOf = ({ x, y, num: every = Math.max(x[1] - x[0], y[1] - y[0]) > 7 ? 5 : 1, xt, yt }: Field) =>
  ([[x, xt], [y, yt]] as const).map(([[a, b], own]): [number, string][] => own ?? (every ? range(Math.ceil(a / every) * every, b, every).filter((v) => v !== 0).map((v) => [v, num(v)]) : []));
/** 座標平面の置き方。軸が端にあるときは、目もりの字の分だけ余白を取る */
export function plane(g: Field, small?: boolean) {
  const { x, y, h } = g;
  const W = small ? 200 : 340;
  const size = small ? 15 : 13;
  const [xs, ys] = ticksOf(g);
  const part = ([a, b]: P2) => (Math.min(Math.max(0, a), b) - a) / (b - a); // 端から軸までの割合
  const letters = Math.max(0, ...ys.map(([, s]) => plain(s).length)) * size * 0.62;
  const l = Math.max(12, Math.min((letters || (x[0] === 0 ? size * 0.8 : 0)) + 10, 60) - part(x) * (W - 40));
  const [t, w] = [14, W - 14 - l];
  const tall = h ?? Math.min((w * (y[1] - y[0])) / (x[1] - x[0]), 340);
  const low = Math.max(14, (xs.length || y[0] === 0 ? size + 9 : 0) - part(y) * tall);
  const wide = h ? w : (tall * (x[1] - x[0])) / (y[1] - y[0]);
  const left = l + (w - wide) / 2;
  return { W, H: r1(t + tall + low), X: (v: number) => r1(left + ((v - x[0]) / (x[1] - x[0])) * wide), Y: (v: number) => r1(t + tall - ((v - y[0]) / (y[1] - y[0])) * tall) };
}
/** 範囲の外で切って、線にする */
function trace(pts: P2[], x: P2, y: P2, X: (v: number) => number, Y: (v: number) => number) {
  let d = '';
  let pen = false;
  const inside = ([a, b]: P2) => a >= x[0] - 1e-9 && a <= x[1] + 1e-9 && b >= y[0] - 1e-9 && b <= y[1] + 1e-9;
  const edge = (p: P2, q: P2): P2 => { // p が中、q が外。境目の点
    let [lo, hi] = [0, 1];
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; inside([p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m]) ? (lo = m) : (hi = m); }
    return [p[0] + (q[0] - p[0]) * lo, p[1] + (q[1] - p[1]) * lo];
  };
  pts.forEach((q, i) => {
    const p = pts[i - 1];
    const [pin, qin] = [!!p && p.every(Number.isFinite) && inside(p), q.every(Number.isFinite) && inside(q)];
    const jump = p && Math.abs(q[1] - p[1]) > (y[1] - y[0]) * 1.500;
    if (jump || !q.every(Number.isFinite)) pen = false;
    if (qin) {
      if (!pen) { const s = p && !jump && !pin && p.every(Number.isFinite) ? edge(q, p) : q; d += `M${X(s[0])} ${Y(s[1])}`; pen = true; }
      d += `L${X(q[0])} ${Y(q[1])}`;
    } else if (pen) { if (q.every(Number.isFinite)) { const s = edge(p, q); d += `L${X(s[0])} ${Y(s[1])}`; } pen = false; }
  });
  return d;
}

/** 行列を掛けた先 */
const moved = ([[a, b], [c, d]]: [P2, P2], [p, q]: P2): P2 => [a * p + b * q, c * p + d * q];
/** 動かしたあとで図の範囲を埋める、もとのます目の範囲。つぶれる手前では線が増えすぎるので、原点から 30 本ずつまでにする */
function source([[a, b], [c, d]]: [P2, P2], x: P2, y: P2): P2[] {
  const det = a * d - b * c;
  if (Math.abs(det) < 1e-9) return [[-30, 30], [-30, 30]]; // つぶれると、もとの範囲には戻せない
  const corners = x.flatMap((u) => y.map((v) => [(d * u - b * v) / det, (a * v - c * u) / det]));
  return [0, 1].map((i): P2 => { const all = corners.map((p) => p[i]); return [Math.max(Math.min(...all), -30), Math.min(Math.max(...all), 30)]; });
}
/** 線分のうち、範囲の中にある部分。通らないか、つぶれて 1 点になっていれば null */
function within([a, b]: [P2, P2], x: P2, y: P2): [P2, P2] | null {
  const d = [b[0] - a[0], b[1] - a[1]];
  const at = (t: number): P2 => [a[0] + d[0] * t, a[1] + d[1] * t];
  let [from, to] = [0, 1];
  for (const [step, room] of [[-d[0], a[0] - x[0]], [d[0], x[1] - a[0]], [-d[1], a[1] - y[0]], [d[1], y[1] - a[1]]]) {
    if (step < 0) from = Math.max(from, room / step);
    else if (step > 0) to = Math.min(to, room / step);
    else if (room < 0) return null;
  }
  return from < to && (d[0] || d[1]) ? [at(from), at(to)] : null;
}
/** f の値が z になる所を結んだ線。範囲を n × n のますに分け、ますの辺で z をまたぐ点をつなぐ */
export function contour(f: (x: number, y: number) => number, z: number, x: P2, y: P2, n: number): P2[][] {
  const [px, py] = [x, y].map(([a, b]) => range(0, n).map((k) => a + ((b - a) * k) / n));
  const v = px.map((a) => py.map((b) => f(a, b) - z));
  const next = new Map<string, string[]>();
  const spot = new Map<string, P2>();
  /** 辺の上で z をまたぐ点。またがなければ空 */
  const cross = (i: number, j: number, di: number, dj: number): string[] => {
    const [p, q] = [v[i][j], v[i + di][j + dj]];
    if (p >= 0 === q >= 0) return [];
    const key = `${i} ${j} ${di}`;
    const t = p / (p - q);
    spot.set(key, [px[i] + (px[i + di] - px[i]) * t, py[j] + (py[j + dj] - py[j]) * t]);
    return [key];
  };
  const link = (a: string, b: string) => { next.set(a, [...(next.get(a) ?? []), b]); next.set(b, [...(next.get(b) ?? []), a]); };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const [low, right, high, left] = [cross(i, j, 1, 0), cross(i + 1, j, 0, 1), cross(i, j + 1, 1, 0), cross(i, j, 0, 1)];
    const all = [...low, ...right, ...high, ...left];
    if (all.length === 2) link(all[0], all[1]);
    if (all.length < 4) continue;
    // 4 辺ともまたぐのは、峠の所。まん中の高さで、どちらにつなぐかを決める
    const same = f((px[i] + px[i + 1]) / 2, (py[j] + py[j + 1]) / 2) - z >= 0 === v[i][j] >= 0;
    link(all[0], all[same ? 1 : 3]);
    link(all[2], all[same ? 3 : 1]);
  }
  const walk = (at: string) => {
    const line = [spot.get(at)!];
    for (let to = next.get(at)!.pop(); to; to = next.get(at)!.pop()) {
      next.set(to, next.get(to)!.filter((k) => k !== at));
      line.push(spot.get(to)!);
      at = to;
    }
    return line;
  };
  // 端で切れる線を先に、輪になる線をあとに
  return [1, 2].flatMap((ends) => [...next.keys()].flatMap((k) => (next.get(k)!.length === ends ? [walk(k)] : [])));
}

export function Plane({ small, ...g }: PlaneProps & { small?: boolean }) {
  const { x, y, curves = [], points = [], segs = [], fill = [], polys = [], region, warp, levels, names = ['$x$', '$y$'] } = g;
  const { W, H, X, Y } = plane(g, small);
  const [gx, gy] = Array.isArray(g.grid) ? g.grid : [g.grid ?? 1, g.grid ?? 1];
  const [xs, ys] = ticksOf(g);
  const [ox, oy] = [Math.min(Math.max(0, x[0]), x[1]), Math.min(Math.max(0, y[0]), y[1])];
  const size = small ? 15 : 13;
  const cells = small ? 26 : 60;
  const drawn = curves.map((c) => (
    'f' in c ? range(0, 240).map((k): P2 => { const v = (c.from ?? x[0]) + (((c.to ?? x[1]) - (c.from ?? x[0])) * k) / 240; return [v, c.f(v)]; }) : range(0, 240).map((k) => c.p(c.t[0] + ((c.t[1] - c.t[0]) * k) / 240))
  ));
  // 原点の字は左下に置く。曲線や線がそこを通るときは、右下、左上の順に見て、あいている所に置く
  const lines = [...drawn, ...segs.map(({ a, b }) => range(0, 60).map((k): P2 => [a[0] + ((b[0] - a[0]) * k) / 60, a[1] + ((b[1] - a[1]) * k) / 60]))];
  const crossed = (side: 1 | -1, below: 1 | -1) => lines.some((pts) => pts.some(([a, b]) => { const [dx, dy] = [(X(a) - X(0)) * side, (Y(b) - Y(0)) * below]; return dx > 3 && dx < size + 5 && dy > 2 && dy < size + 4; }));
  const right = crossed(-1, 1) && !crossed(1, 1);
  const up = crossed(-1, 1) && crossed(1, 1) && !crossed(-1, -1) && ys.every(([v]) => v < 0 || Y(0) - Y(v) > size + 8);
  const tight = (v: number, s: string) => Math.abs(X(v) - X(0)) < (plain(s).length * size * 0.62) / 2 + size * 1.500;
  // x 軸の −1 が、左下の O とくっついて −10 に見えるときは、−1 の字を書かない
  const stuck = (v: number, s: string) => v < 0 && x[0] <= 0 && y[0] <= 0 && !right && !up && tight(v, s);
  // 右下の O が 1 とくっついて O1 に見えるときは、O を右上に置く
  const over = right && !crossed(1, -1) && xs.some(([v, s]) => v > 0 && tight(v, s));
  const sticks = segs.map((s) => {
    const [a, b] = [[X(s.a[0]), Y(s.a[1])], [X(s.b[0]), Y(s.b[1])]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [ux, uy] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const head = s.arrow ? `M${r1(b[0] - ux * 10 - uy * 5)} ${r1(b[1] - uy * 10 + ux * 5)}L${b}L${r1(b[0] - ux * 10 + uy * 5)} ${r1(b[1] - uy * 10 - ux * 5)}` : '';
    return { s, a, b, ux, uy, head };
  });
  return (
    <Svg w={W} h={H} label={g.label}>
      {gx > 0 && range(Math.ceil(x[0] / gx) * gx, x[1], gx).map((v) => <path key={v} d={`M${X(v)} ${Y(y[0])}V${Y(y[1])}`} stroke={C.line} stroke-width="0.900" />)}
      {gy > 0 && range(Math.ceil(y[0] / gy) * gy, y[1], gy).map((v) => <path key={v} d={`M${X(x[0])} ${Y(v)}H${X(x[1])}`} stroke={C.line} stroke-width="0.900" />)}
      {region && <g fill={C.blue} opacity="0.22">{range(0, cells - 1).flatMap((i) => {
        // ます目の列ごとに、条件に合う所をまとめて塗る
        const [a, b] = [x[0] + ((x[1] - x[0]) * i) / cells, x[0] + ((x[1] - x[0]) * (i + 1)) / cells];
        const n = 160;
        const ok = range(0, n - 1).map((k) => region((a + b) / 2, y[0] + ((y[1] - y[0]) * (k + 0.5)) / n));
        const runs: P2[] = [];
        ok.forEach((v, k) => { if (v) { if (k && ok[k - 1]) runs[runs.length - 1][1] = k + 1; else runs.push([k, k + 1]); } });
        return runs.map(([p, q]) => <rect key={`${i}-${p}`} x={X(a)} y={Y(y[0] + ((y[1] - y[0]) * q) / n)} width={r1(X(b) - X(a) + 0.300)} height={r1(((Y(y[0]) - Y(y[1])) * (q - p)) / n)} />);
      })}</g>}
      {warp && [1, 0].map((axis) => {
        // 1: もとの x 軸と y 軸が動いた線。0: ほかの線
        const [p, q] = source(warp, x, y);
        const across = range(Math.ceil(p[0]), p[1]).map((k): [P2, P2] => [[k, q[0]], [k, q[1]]]);
        const along = range(Math.ceil(q[0]), q[1]).map((k): [P2, P2] => [[p[0], k], [p[1], k]]);
        const kept = [...across.filter(([[k]]) => (k === 0) === !!axis), ...along.filter(([[, k]]) => (k === 0) === !!axis)].map(([a, b]) => within([moved(warp, a), moved(warp, b)], x, y));
        return <path key={axis} d={kept.map((s) => s && `M${s.map(([a, b]) => `${X(a)} ${Y(b)}`).join('L')}`).filter(Boolean).join('')} fill="none" stroke={C.blue} stroke-width={axis ? 2 : 1.200} opacity={axis ? 0.8 : 0.45} />;
      })}
      {levels?.at.map((z) => <path key={z} d={contour(levels.f, z, x, y, small ? 30 : 60).map((line) => `M${line.map(([a, b]) => `${X(a)} ${Y(b)}`).join('L')}`).join('')} fill="none" stroke={C[levels.c ?? 'blue']} stroke-width={small ? 2 : 1.500} stroke-linejoin="round" />)}
      {polys.map((p, i) => <path key={i} d={`M${p.at.map(([a, b]) => `${X(a)} ${Y(b)}`).join('L')}z`} fill={C[p.c ?? 'blue']} fill-opacity="0.2" stroke={C[p.c ?? 'blue']} stroke-width="2" stroke-linejoin="round" />)}
      {fill.map(({ f, g: low = () => 0, from, to, c = 'blue' }, i) => {
        const xs = range(0, 60).map((k) => from + ((to - from) * k) / 60);
        const clip = (v: number) => Math.min(Math.max(v, y[0]), y[1]);
        return <path key={i} d={`M${[...xs.map((v) => `${X(v)} ${Y(clip(f(v)))}`), ...xs.reverse().map((v) => `${X(v)} ${Y(clip(low(v)))}`)].join('L')}z`} fill={C[c]} opacity="0.25" />;
      })}
      <path d={`M${X(x[0]) - 4} ${Y(oy)}H${X(x[1]) + 8}l-6-3.500m6 3.500l-6 3.500M${X(ox)} ${Y(y[0]) + 4}V${Y(y[1]) - 8}l-3.500 6m3.500-6l3.500 6`} fill="none" stroke={C.ink} stroke-width="1.300" />
      {xs.length + ys.length > 0 && <path d={[...xs.map(([v]) => `M${X(v)} ${Y(oy) - 3}v6`), ...ys.map(([v]) => `M${X(ox) - 3} ${Y(v)}h6`)].join('')} stroke={C.ink} />}
      {curves.map((c, i) => {
        const pts = drawn[i];
        const color = c.c ?? TURNS[i % 5];
        // 名前は、図の中に入る点のうち、at にいちばん近い所に付ける
        const want = (c.at ?? 0.9) * 240;
        const mark = c.name && pts.map((p, k) => ({ p, k, far: Math.abs(k - want) })).filter(({ p }) => p[0] >= x[0] && p[0] <= x[1] && p[1] >= y[0] && p[1] <= y[1] - (y[1] - y[0]) * 0.08).sort((p, q) => p.far - q.far)[0];
        const near = mark && pts[mark.k + (mark.k < 240 ? 1 : -1)];
        const right = mark && X(mark.p[0]) < 120; // 字を点の右に置くか
        const rise = mark && near && (near[1] - mark.p[1]) * (near[0] - mark.p[0]) > 0; // 右上がりか
        // 右に置くとき、右上がりの線なら下に、右下がりなら上に置くと、線に重ならない
        const low = mark && right === rise && Y(mark.p[1]) + 18 < Y(y[0]);
        return (
          <g key={i}>
            <path d={trace(pts, x, y, X, Y)} fill="none" stroke={C[color]} stroke-width={small ? 3 : 2.500} stroke-linejoin="round" stroke-dasharray={c.dash ? '5 4' : undefined} />
            {mark && <Tx x={X(mark.p[0]) + (right ? 8 : -8)} y={Y(mark.p[1]) + (low ? 18 : -7)} s={c.name!} at={right ? 'start' : 'end'} size={14} halo />}
          </g>
        );
      })}
      {sticks.map(({ s, a, b, head }, i) => <path key={i} d={`M${a}L${b}${head}`} fill="none" stroke={C[s.c ?? 'ink']} stroke-width={s.arrow ? 2.600 : 1.800} stroke-dasharray={s.dash ? '4 4' : undefined} stroke-linejoin="round" />)}
      {/* 軸の字は、曲線や矢印が横切っても読めるように、線より上に描く */}
      {xs.map(([v, s]) => !stuck(v, s) && <Tx key={v} x={X(v)} y={Y(oy) + size + 3} s={s} size={size} halo />)}
      {ys.map(([v, s]) => <Tx key={v} x={X(ox) - 6} y={Y(v) + 4.500} s={s} at="end" size={size} halo />)}
      {x[0] <= 0 && y[0] <= 0 && <Tx x={X(0) + (right ? 5 : -5)} y={Y(0) + (up || over ? -5 : size + 1)} s={g.zero ? '0' : '$O$'} at={right ? 'start' : 'end'} size={size} halo />}
      <Tx x={X(x[1]) + 6} y={Y(oy) - 8} s={names[0]} at="end" size={size + 1} halo /><Tx x={X(ox) + 7} y={Y(y[1]) + 1} s={names[1]} at="start" size={size + 1} halo />
      {levels?.name && levels.at.map((z) => { const [a, b] = levels.name!(z); return <Tx key={z} x={X(a)} y={Y(b) + 4.500} s={num(z)} size={12.500} halo />; })}
      {sticks.map(({ s, a, b, ux, uy }, i) => s.name && <Tx key={i} x={r1((a[0] + b[0]) / 2 + uy * 13)} y={r1((a[1] + b[1]) / 2 - ux * 13 + 5)} s={s.name} size={14} halo />)}
      {points.map(({ at, name, open, c = 'red', d = [8, -8] }, i) => <g key={i}><circle cx={X(at[0])} cy={Y(at[1])} r={small ? 5 : 4.500} fill={open ? C.face : C[c]} stroke={C[c]} stroke-width="2" />{name && <Tx x={X(at[0]) + d[0]} y={Y(at[1]) + d[1] + (d[1] > 0 ? 9 : 0)} s={name} at={d[0] > 2 ? 'start' : d[0] < -2 ? 'end' : 'middle'} size={14} halo />}</g>)}
    </Svg>
  );
}
export { tidy };
