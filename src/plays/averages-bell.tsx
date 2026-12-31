import { play } from '../lib/play';
import { C, r1, range, Svg, tidy, Tx } from '../lib/svg';

/** 目 1〜6 の確率 */
const BASES = [[1, 1, 1, 1, 1, 1].map((v) => v / 6), [10, 4, 2, 2, 1, 1].map((v) => v / 20)];
const [FLOOR, TALL, LEFT, WIDE] = [186, 186, 22, 49.5];
const X = (v: number) => r1(LEFT + (v - 0.5) * WIDE);
/** 縦は、平均の幅 1 あたりの確率。個数がちがっても、棒の面積の合計は同じ */
const Y = (v: number) => r1(FLOOR - v * TALL);
const stats = (p: number[]) => {
  const m = tidy(p.reduce((s, v, i) => s + v * (i + 1), 0));
  return { m, sd: Math.sqrt(p.reduce((s, v, i) => s + v * (i + 1 - m) ** 2, 0)) };
};
/** n 個の和ごとの確率。和は n から始まる */
const sums = (p: number[], n: number) => {
  let out = [1];
  for (let k = 0; k < n; k++) {
    const next = Array<number>(out.length + 5).fill(0);
    out.forEach((a, i) => p.forEach((b, j) => { next[i + j] += a * b; }));
    out = next;
  }
  return out;
};

export default play({
  sliders: [{ key: 'n', name: '平均する個数', min: 1, max: 10, start: 2, unit: '個' }],
  switches: [{ key: 'kind', name: 'さいころ', opts: ['ゆがみなし', '1 が出やすい'] }],
  draw: ({ n, kind }) => {
    const p = BASES[kind];
    const { m, sd } = stats(p);
    const s = sd / Math.sqrt(n);
    const bell = (v: number) => Math.exp(-(((v - m) / s) ** 2) / 2) / (s * Math.sqrt(2 * Math.PI));
    const gap = n < 4 ? 1.6 : 0.8;
    const all = sums(p, n);
    const top = kind ? r1((n + all.indexOf(Math.max(...all))) / n) : m; // かたよった分布では、いちばん高い棒は平均より左にある
    return (
      <Svg h={222} label={`${kind ? '1 が出やすいさいころ' : 'ゆがみの無いさいころ'} ${n} 個の平均の分布。平均は ${m}、標準偏差は約 ${s.toFixed(2)}。赤い線は、同じ平均と標準偏差の正規分布の曲線${n === 1 ? '' : `。棒の並びは、${top} の近くがいちばん高い`}`}>
        {all.map((v, i) => v * n > 0.002 && <rect key={i} x={r1(X((n + i - 0.5) / n) + gap / 2)} y={Y(v * n)} width={r1(WIDE / n - gap)} height={r1(FLOOR - Y(v * n))} fill={C.blue} />)}
        <path d={`M${range(0.5, 6.5, 0.04).map((v) => `${X(v)} ${Y(bell(v))}`).join('L')}`} fill="none" stroke={C.red} stroke-width="2.2" />
        <path d={`M4 ${FLOOR}H336`} stroke={C.ink} stroke-width="1.5" />
        {range(1, 6).map((v) => <Tx key={v} x={X(v)} y={FLOOR + 17} s={v} size={13} />)}
        <Tx x={336} y={FLOOR + 33} s={n === 1 ? '目' : `${n} 個の平均`} at="end" size={12.5} c="soft" />
        <Tx x={336} y={18} s={`標準偏差 ${s.toFixed(2)}`} at="end" size={14} bold />
      </Svg>
    );
  },
  say: ({ n, kind }) => {
    if (n === 1) return kind ? '1 個だけなら、1 が半分を占める、かたよった分布です。赤い正規分布の曲線とは、まったく合いません。' : '1 個だけなら、どの目も同じ確率で、平らな分布です。赤い正規分布の曲線とは、合いません。';
    const width = `幅 (標準偏差) は、1 個のときの $1 ÷ √{${n}}$ 倍です。`;
    if (kind) return `${width}${n < 5 ? 'まだ左に寄った形です。' : '左への寄りが少し残りますが、釣り鐘の形に近づいています。'}`;
    if (n === 2) return `${width}真ん中の 3.5 になる組がいちばん多く、三角の形です。`;
    return `${width}${n < 5 ? '角が取れて、赤い曲線に近づいてきました。' : '赤い正規分布の曲線と、ほとんど重なります。'}`;
  },
});
