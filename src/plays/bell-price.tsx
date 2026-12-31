import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';

/** 釣り鐘の曲線 (標準正規分布) の高さと、d より左の面積 (d が −5 から 5 のとき) */
export const bell = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
export const N = (d: number) => {
  let [sum, term] = [d, d];
  for (let k = 3; k < 99; k += 2) sum += term *= (d * d) / k;
  return 0.5 + sum * bell(d);
};
/** 株価 s 円のときの、k 円で買う権利の値段。利息も配当も無い。wide は、1 年の揺れ × √年数 */
export const call = (s: number, k: number, wide: number) => {
  const d = Math.log(s / k) / wide + wide / 2;
  return s * N(d) - k * N(d - wide);
};

/** いまの株価と行使価格 (円)、1 年の揺れ */
const [NOW, K, SWING] = [100, 100, 0.2];
const BELL = call(NOW, K, SWING);
/** 1 年を n 回に分け、1 回ごとに u 倍か 1/u 倍になるとき。上がった回数ごとの、満期の株価の対数 (揺れの何倍か) と重み。始めに 1 回だけ計算する */
const CASES = [1, 2, 5, 10, 20, 50].map((n) => {
  const up = 1 / (1 + Math.exp(SWING / Math.sqrt(n))); // 重みを付けた平均が、いまの株価になる、上がる側の重み
  let w = (1 - up) ** n;
  const bars = range(0, n).map((k) => {
    const bar = { z: (2 * k - n) / Math.sqrt(n), w, used: 2 * k > n };
    w *= ((n - k) / (k + 1)) * (up / (1 - up));
    return bar;
  });
  return { n, wide: 2 / Math.sqrt(n), bars, price: bars.reduce((sum, b) => sum + (b.used ? b.w * (NOW * Math.exp(SWING * b.z) - K) : 0), 0) };
});

const FLOOR = 150;
const X = (z: number) => r1(170 + z * 44);
const Y = (v: number) => r1(FLOOR - v * 300);
/** 値段の目もり (円) */
const V = (v: number) => r1(130 + (v - 7) * 62);
/** 回数を増やした先の釣り鐘。真ん中は、揺れの半分だけ左にある */
const CURVE = range(-3.6, 3.6, 0.05).map((z) => `${X(z)} ${Y(bell(z + SWING / 2))}`).join('L');

export default play({
  sliders: [{ key: 'i', name: '1 年を分ける回数', min: 0, max: CASES.length - 1, start: 3, unit: '回', fmt: (i) => num(CASES[i].n) }],
  draw: ({ i }) => {
    const { n, wide, bars, price } = CASES[i];
    return (
      <Svg h={238} label={`1 年を ${n} 回に分けて、上がるか下がるかをくり返したときの、1 年後の株価ごとの重み。棒は ${n + 1} 本で、面積が重み。行使価格 ${K} 円より右の、買う権利を使う棒が青い。赤い曲線は、回数を増やした先の釣り鐘の形。下の目もりで、権利の値段は ${price.toFixed(2)} 円。釣り鐘の面積で出した値段は ${BELL.toFixed(2)} 円`}>
        {bars.filter(({ z }) => Math.abs(z) < 3.5).map(({ z, w, used }) => <rect key={z} x={X(z - wide / 2)} y={Y(w / wide)} width={r1(X(z + wide / 2) - X(z - wide / 2))} height={r1(FLOOR - Y(w / wide))} fill={used ? C.blue : C.soft} fill-opacity={used ? 1 : 0.45} stroke={C.face} stroke-width="1" />)}
        <path d={`M${CURVE}`} fill="none" stroke={C.red} stroke-width="2.2" />
        <path d={`M8 ${FLOOR}H332`} stroke={C.ink} stroke-width="1.5" />
        <path d={`M${X(0)} 18V${FLOOR}`} stroke={C.ink} stroke-width="1.5" stroke-dasharray="4 4" />
        {[60, 80, 100, 120, 150, 180].map((s) => { const x = X(Math.log(s / NOW) / SWING); return <g key={s}><path d={`M${x} ${FLOOR}v4`} stroke={C.ink} /><Tx x={x} y={FLOOR + 17} s={s} size={13} /></g>; })}
        <Tx x={X(0) + 6} y={18} s={`行使価格 ${K} 円`} at="start" size={13} bold />
        <Tx x={8} y={18} s="棒の面積が、重み" at="start" size={12.5} c="soft" />
        {([[8, 'start', 'soft', '使わない', '0 円'], [332, 'end', 'blue', '使う', `株価 − ${K} 円`]] as const).map(([x, at, c, name, worth]) => <g key={name}><Tx x={x} y={41} s={name} at={at} size={14} bold c={c} /><Tx x={x} y={57} s="値打ちは" at={at} size={12.5} c={c} /><Tx x={x} y={73} s={worth} at={at} size={12.5} c={c} /></g>)}
        <Tx x={332} y={FLOOR + 33} s="1 年後の株価 (円)" at="end" size={12.5} c="soft" />
        <Tx x={8} y={FLOOR + 33} s="目もりは、倍率で等間隔" at="start" size={12.5} c="soft" />
        <Tx x={8} y={205} s="買う権利の値段" at="start" size={13} bold /><Tx x={8} y={226} s={`${price.toFixed(2)} 円`} at="start" size={18} bold c="blue" />
        <path d={`M${V(6.9)} 215H${V(10.1)}${range(7, 10).map((v) => `M${V(v)} 215v5`).join('')}`} stroke={C.ink} stroke-width="1.5" />
        {range(7, 10).map((v) => <Tx key={v} x={V(v)} y={234} s={v} size={13} />)}
        <path d={`M${V(BELL)} 200V222`} stroke={C.red} stroke-width="2.2" />
        <Tx x={V(BELL) + 6} y={204} s={`釣り鐘なら ${BELL.toFixed(2)} 円`} at="start" size={12.5} c="red" />
        <circle cx={V(price)} cy="215" r="5.5" fill={C.blue} stroke={C.face} stroke-width="1.5" />
      </Svg>
    );
  },
  say: ({ i }) => {
    const { n, price } = CASES[i];
    const cost = `**${price.toFixed(2)} 円**`;
    if (n === 1) return `1 回だけ動くなら、行き先は 2 つです。青い棒の値打ちに重みを掛けると、権利の値段は ${cost} です。釣り鐘の形とは、まだ合いません。`;
    if (n < 10) return `${n} 回に分けると、棒は ${n + 1} 本です。青い棒の値打ちに重みを掛けて足すと、権利の値段は ${cost} です。`;
    return `${n} 回に分けると、棒の形が赤い釣り鐘に${n < 20 ? '近づきます' : 'ほとんど重なります'}。権利の値段は ${cost} です。${n === 50 ? `釣り鐘の面積で出した値段との差は、${num(Number((BELL - price).toFixed(2)))} 円です。` : `使うのは、行使価格より右の青い棒だけです。`}`;
  },
});
