import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

/** 102400 までの素数。小さい順 */
export const PRIMES: number[] = [];
const LIMIT = 102400;
const struck = new Uint8Array(LIMIT + 1);
for (let p = 2; p <= LIMIT; p++) if (!struck[p]) { PRIMES.push(p); for (let m = p * p; m <= LIMIT; m += p) struck[m] = 1; }
/** x 以下の素数の個数 */
export const upTo = (x: number) => {
  let [a, b] = [0, PRIMES.length];
  while (a < b) { const m = (a + b) >> 1; if (PRIMES[m] <= x) a = m + 1; else b = m; }
  return a;
};

/** つまみで選ぶ範囲。to は x の右端、top は縦の上の端、xs と ys は字の付く目もり */
const VIEWS = [
  { to: 30, top: 12, xs: [10, 20, 30], ys: [5, 10] },
  { to: 100, top: 30, xs: [50, 100], ys: [10, 20] },
  { to: 300, top: 74, xs: [100, 200, 300], ys: [20, 40, 60] },
  { to: 1000, top: 200, xs: [500, 1000], ys: [50, 100, 150] },
  { to: 3000, top: 512, xs: [1000, 2000, 3000], ys: [200, 400] },
  { to: 10000, top: 1460, xs: [5000, 10000], ys: [500, 1000] },
  { to: 100000, top: 11400, xs: [50000, 100000], ys: [5000, 10000] },
].map((v) => {
  const seen = PRIMES.slice(0, upTo(v.to));
  // となり合う素数の、間がいちばん広い所。同じ広さなら、先に出るほう
  const k = seen.reduce((best, p, i) => (i && p - seen[i - 1] > seen[best] - seen[best - 1] ? i : best), 1);
  return { ...v, seen, guess: v.to / Math.log(v.to), gap: [seen[k - 1], seen[k]], step: k };
});
/** 1 万からは「万」で書く。後ろに「まで」などを続ける */
const said = (v: number) => (v >= 10000 ? `${v / 10000} 万` : `${v} `);
const RATE = '$x ÷ log_e x$';
/** 見積もりの書き方。100 より小さいときは 3 けたで書く。見えている数で割っても、一言の「約何倍」と合うように */
const rough = (v: number) => (v < 100 ? +v.toPrecision(3) : Math.round(v));

const [LEFT, TOP, W, H] = [46, 38, 284, 168];
const BASE = TOP + H;

export default play({
  switches: [{ key: 'mode', name: '見るもの', opts: ['個数と見積もり', 'いちばん長いすき間'] }],
  sliders: [{ key: 'i', name: 'どこまで見るか', min: 0, max: 6, start: 1, fmt: (v) => `${said(VIEWS[v].to)}まで` }],
  draw: ({ mode, i }) => {
    const { to, top, xs, ys, seen, guess, gap: [a, b], step } = VIEWS[i];
    const X = (x: number) => r1(LEFT + (x / to) * W);
    const Y = (y: number) => r1(BASE - (y / top) * H);
    // 1 段ずつ描くのは 3000 まで。その先は、300 か所の個数を結ぶ
    const stairs = to > 3000 ? `M${range(0, 300).map((k) => (to * k) / 300).map((x) => `${X(x)} ${Y(upTo(x))}`).join('L')}` : `M${X(0)} ${Y(0)}${seen.map((p, k) => `H${X(p)}V${Y(k + 1)}`).join('')}H${X(to)}`;
    // log_e x は x = 1 で 0 になるので、線は 2 から描く
    const line = range(0, 120).map((k) => 2 + ((to - 2) * k) / 120).map((x) => `${X(x)} ${Y(x / Math.log(x))}`).join('L');
    return (
      <Svg h={230} label={`x 以下の素数の個数を、x が ${to} の所まで描いた階段のグラフ。${to} までに ${seen.length} 個。${mode ? `いちばん長く平らなのは、${a} から ${b} まで` : `重ねた線は x ÷ log_e x で、${to} の所で約 ${rough(guess)}`}`}>
        {xs.map((v) => <path key={v} d={`M${X(v)} ${TOP}V${BASE}`} stroke={C.line} />)}
        {ys.map((v) => <path key={v} d={`M${LEFT} ${Y(v)}H${LEFT + W}`} stroke={C.line} />)}
        <path d={`M${LEFT} ${TOP}V${BASE}H${LEFT + W}`} fill="none" stroke={C.ink} stroke-width="1.300" />
        <path d={stairs} fill="none" stroke={C.blue} stroke-width="2.500" stroke-linejoin="round" />
        {mode ? (
          <>
            <path d={`M${X(a)} ${Y(step)}H${X(b)}`} stroke={C.red} stroke-width="5" />
            {X(b) - X(a) < 12 && <circle cx={(X(a) + X(b)) / 2} cy={Y(step)} r="8" fill="none" stroke={C.red} stroke-width="2.500" />}
          </>
        ) : <path d={`M${line}`} fill="none" stroke={C.green} stroke-width="3" />}
        <Tx x={10} y={22} s={`${said(to)}までに ${seen.length} 個`} at="start" size={18} bold c="blue" />
        <Tx x={330} y={22} s={mode ? `${a} から ${b} まで` : `見積もり 約 ${rough(guess)} 個`} at="end" size={14} bold c={mode ? 'red' : 'green'} />
        {xs.map((v) => <Tx key={v} x={v === to ? X(v) + 4 : X(v)} y={BASE + 16} s={said(v).trim()} at={v === to ? 'end' : 'middle'} size={13} />)}
        {ys.map((v) => <Tx key={v} x={LEFT - 6} y={Y(v) + 4.5} s={said(v).trim()} at="end" size={13} />)}
        <Tx x={LEFT} y={BASE + 16} s="0" size={13} />
        <Tx x={324} y={BASE - 26} s="青い階段 = $x$ までの素数の個数" at="end" size={12.500} c="blue" halo />
        <Tx x={324} y={BASE - 9} s={mode ? '赤 = いちばん長い、平らな所' : `緑の線 = ${RATE}`} at="end" size={12.500} c={mode ? 'red' : 'green'} halo />
      </Svg>
    );
  },
  say: ({ mode, i }) => {
    const { to, seen, guess, gap: [a, b] } = VIEWS[i];
    if (mode) return `${said(to)}までで、いちばん長く平らなのは、${a} から ${b} までです。${a} の次の素数は、${b - a} 先の ${b} です。`;
    const shape = i < 2 ? '階段の幅は、ばらばらです。' : i < 4 ? '階段が、細かくなってきました。' : '遠くから見ると、なめらかな線です。';
    return `${said(to)}までの素数は ${seen.length} 個で、見積もり ${RATE} の約 ${(seen.length / guess).toFixed(2)} 倍です。${shape}`;
  },
});
