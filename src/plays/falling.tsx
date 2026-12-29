import { play } from '../lib/play';
import { C, num, r1, range, Svg, tidy, Tx } from '../lib/svg';

const M = 28; // 1 m の長さ
const TILT = (10 * Math.PI) / 180;
const [DX, DY] = [Math.cos(TILT), Math.sin(TILT)];
const go = (t: number) => tidy(0.5 * t * t); // t 秒間に進む道のり (m)
/** 坂にそって m メートルの所から、坂に直角に up だけ離れた点 */
const at = (m: number, up = 0): [number, number] => [r1(34 + m * M * DX + up * DY), r1(52 + m * M * DY - up * DX)];
/** 球の真ん中から出る、速さの矢印。長さは速さに比例する */
const arrow = (t: number) => {
  const [x, y] = at(go(t), 7);
  const [p, q] = [x + (8 + 12 * t) * DX, y + (8 + 12 * t) * DY];
  return `M${x} ${y}L${r1(p)} ${r1(q)}M${r1(p - 8 * DX - 4.5 * DY)} ${r1(q - 8 * DY + 4.5 * DX)}L${r1(p)} ${r1(q)}L${r1(p - 8 * DX + 4.5 * DY)} ${r1(q - 8 * DY - 4.5 * DX)}`;
};

export default play({
  sliders: [{ key: 't', name: '手を放してからの時間', min: 0, max: 4, step: 0.5, start: 3, unit: '秒' }],
  draw: ({ t }) => {
    const [x, y] = at(go(t), 7);
    const past = range(0, Math.floor(t)); // もう過ぎた、1 秒ごとの時刻
    return (
      <Svg h={134} label={`坂を転がる球の、1 秒ごとの位置。${num(t)} 秒後は、始めの所から ${num(go(t))} m。1 秒ごとに進んだ道のりは ${past.slice(1).map((k) => `${num(go(k) - go(k - 1))} m`).join('、') || 'まだ無い'}`}>
        <path d={`M${at(-0.7)}L${at(10.4)}V126H${at(-0.7)[0]}z`} fill={C.gold} fill-opacity=".14" />
        <path d={`M${at(-0.7)}L${at(10.4)}`} stroke={C.ink} stroke-width="2" />
        {past.map((k) => <path key={k} d={`M${at(go(k))}L${at(go(k), -9)}`} stroke={C.ink} stroke-width="1.4" />)}
        {past.slice(1).map((k) => { const [a, b] = at((go(k) + go(k - 1)) / 2, -16); return <Tx key={k} x={a} y={b + 5} s={num(go(k) - go(k - 1))} size={13.5} bold halo />; })}
        {past.map((k) => { const [a, b] = at(go(k), 7); return <g key={k}>{k < t && <><circle cx={a} cy={b} r="7" fill={C.blue} fill-opacity=".28" />{k > 0 && <path d={arrow(k)} fill="none" stroke={C.red} stroke-opacity=".4" stroke-width="2" />}</>}<Tx x={k === 1 ? a - 1 : k ? a : a + 3} y={b - 17} s={`${k} 秒`} at={k === 1 ? 'start' : k ? 'middle' : 'end'} size={13} c="soft" /></g>; })}
        {t > 0 && <path d={arrow(t)} fill="none" stroke={C.red} stroke-width="2.6" stroke-linejoin="round" />}
        <circle cx={x} cy={y} r="7" fill={C.blue} stroke={C.face} stroke-width="1.2" />
        {t > 0 && <Tx x={x + 15} y={y - 4} s={`秒速 ${num(t)} m`} at="start" size={13} c="red" bold halo />}
        <Tx x={18} y={119} s="坂の下の数は、1 秒ごとに進んだ道のり (m)" at="start" size={12.5} />
      </Svg>
    );
  },
  say: ({ t }) => {
    if (!t) return '球を、静かに放したところです。速さは 0 で、まだ進んでいません。';
    const now = `${num(t)} 秒後の球は $0.5 × ${num(t)}^2 = ${num(go(t))}$ m の所で、速さは秒速 **${num(t)} m** です。`;
    return now + (t % 1 ? '矢印が長いほど、速く進んでいます。' : t === 1 ? '始めの 1 秒で進んだのは、0.5 m です。' : `この 1 秒で進んだのは ${num(t - 0.5)} m で、前の 1 秒より 1 m 長くなりました。`);
  },
});
