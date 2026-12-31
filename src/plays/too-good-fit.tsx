import { rand } from '../lib/drill';
import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

type P = [number, number];
/** もとの形。点は、ここから偶然の分だけ上下にずれる */
export const truth = (x: number) => 6.6 - 0.32 * (x - 4.6) ** 2;
/** 見た 7 点と、新しい 6 点。種は、2 つのずれのちがいが見えやすいものを選んだ */
export const [SEEN, FRESH] = (() => {
  const r = rand(23841);
  const near = (x: number): P => [x, +(truth(x) + (r.int(-10, 10) + r.int(-10, 10) + r.int(-10, 10)) / 12).toFixed(1)];
  return [range(1, 7).map(near), range(1.5, 6.5).map(near)];
})();

/** 連立方程式を解く (消去法)。1 行は [係数…, 右の数] */
const solve = (rows: number[][]) => {
  const m = [...rows];
  m.forEach((_, i) => {
    const p = range(i, m.length - 1).reduce((a, b) => (Math.abs(m[b][i]) > Math.abs(m[a][i]) ? b : a));
    [m[i], m[p]] = [m[p], m[i]];
    const top = m[i];
    m.forEach((row, k) => { if (k !== i) m[k] = row.map((v, j) => v - (row[i] / top[i]) * top[j]); });
  });
  return m.map((row, i) => row[m.length] / row[i]);
};
/** たてのずれの 2 乗の和が、いちばん小さい式。横の数は、けたが大きくならないように、−1 から 1 に直して計算する */
const fit = (pts: P[], degree: number) => {
  const u = (x: number) => (x - 4) / 3;
  const sum = (f: (p: P) => number) => pts.reduce((s, p) => s + f(p), 0);
  const cs = solve(range(0, degree).map((i) => [...range(0, degree).map((j) => sum(([x]) => u(x) ** (i + j))), sum(([x, y]) => y * u(x) ** i)]));
  return (x: number) => cs.reduceRight((s, c) => s * u(x) + c, 0);
};
/** ずれの 2 乗の平均 */
const miss = (pts: P[], f: (x: number) => number) => Math.round((100 * pts.reduce((s, [x, y]) => s + (y - f(x)) ** 2, 0)) / pts.length) / 100;
/** 1 次式から 6 次式まで。計算は、始めの 1 回だけ */
export const FITS = range(1, 6).map((d) => { const f = fit(SEEN, d); return { f, seen: miss(SEEN, f), fresh: miss(FRESH, f) }; });

const [X, Y] = [(x: number) => r1(16 + (x - 0.6) * 45), (y: number) => r1(150 - y * 17)];
const WORDS = ['曲がりを表せず、どちらの点からも、2 次式より離れます。', '新しい点でのずれは、2 次式のときがいちばん小さくなります。', '', '', '', '見た点は全部通るのに、新しい点からは、いちばん離れます。'];

export default play({
  sliders: [{ key: 'd', name: '合わせる式', min: 1, max: 6, start: 6, unit: '次式' }],
  draw: ({ d }) => {
    const { f, seen, fresh } = FITS[d - 1];
    return (
      <Svg h={216} label={`見た 7 個の点 (青) と、それに合わせた ${d} 次式の線。新しい 6 個の点 (白い丸) から線までのたてのずれを、赤い線で示す。ずれの 2 乗の平均は、見た点で ${seen}、新しい点で ${fresh}`}>
        <path d={`M8 ${Y(0)}H332`} stroke={C.line} stroke-width="1.5" />
        {FRESH.map(([x, y]) => <path key={x} d={`M${X(x)} ${Y(y)}V${Y(f(x))}`} stroke={C.red} stroke-width="2.4" />)}
        <path d={`M${range(0, 122).map((k) => { const x = 0.95 + k * 0.05; return `${X(x)} ${Y(f(x))}`; }).join('L')}`} fill="none" stroke={C.blue} stroke-width="2.8" stroke-linejoin="round" />
        {SEEN.map(([x, y]) => <circle key={x} cx={X(x)} cy={Y(y)} r="5.6" fill={C.blue} />)}
        {FRESH.map(([x, y]) => <circle key={x} cx={X(x)} cy={Y(y)} r="5" fill={C.face} stroke={C.red} stroke-width="2.4" />)}
        {([['見た点のずれ', seen, 'blue'], ['新しい点のずれ', fresh, 'red']] as const).map(([name, v, c], i) => (
          <g key={name}>
            <Tx x={16} y={181 + i * 26} s={name} at="start" size={14} />
            <rect x={122} y={168 + i * 26} width={r1(v * 48)} height="17" fill={C[c]} />
            <Tx x={r1(128 + v * 48)} y={182 + i * 26} s={v} at="start" size={14} bold />
          </g>
        ))}
      </Svg>
    );
  },
  say: ({ d }) => `コンピューターで作った 1 つの例です。${d} 次式のずれの 2 乗の平均は、見た点で ${FITS[d - 1].seen}、新しい点で ${FITS[d - 1].fresh} です。${WORDS[d - 1] || '2 次式より、見た点には近づき、新しい点からは離れます。'}`,
});
