import { gcd } from '../lib/drill';
import { fr } from '../lib/math';
import { play } from '../lib/play';
import { arc, circ, Geo, polar, pt, seg, txt } from '../lib/shapes';
import { num, range, tidy } from '../lib/svg';

const O: [number, number] = [2.3, 3.8];
/** 度を、π の付いた形にする */
const pi = (deg: number) => { const g = gcd(deg, 180); const [p, q] = [deg / g, 180 / g]; const top = `${p === 1 ? '' : p}π`; return q === 1 ? top : fr(top, q); };
const two = (v: number) => num(tidy(Math.round(v * 100) / 100));

export default play({
  sliders: [
    { key: 'd', name: '角', min: 30, max: 360, step: 30, start: 60, unit: '°' },
    { key: 'r', name: '半径', min: 1, max: 2, step: 0.5, start: 2 },
  ],
  draw: ({ d, r }) => {
    const long = (r * d * Math.PI) / 180;
    return (
      <Geo box={[0, 0, 13, 6]} max={240} label={`半径 ${num(r)}、中心角 ${d}° のおうぎ形。赤い弧をまっすぐにのばすと、長さは約 ${two(long)} で、半径の約 ${two(long / r)} 倍`} items={[
        circ(O, r, { c: 'line' }),
        d < 360 ? arc(O, r, 0, d, { c: 'red', w: 4 }) : circ(O, r, { c: 'red', w: 4 }),
        seg(O, [O[0] + r, O[1]], { c: 'blue', w: 3 }), seg(O, polar(O, r, d), { c: 'blue', w: 3 }), pt(O),
        txt([8.9, 4.9], `弧 ${two(long)} ÷ 半径 ${num(r)}`, { size: 15 }), txt([8.9, 3.6], `≒ ${two(long / r)}`, { size: 20, bold: true, c: 'red' }),
        seg([0.1, 0.9], [0.1 + long, 0.9], { c: 'red', w: 4 }),
        ...range(0, Math.floor(long / r + 1e-9)).flatMap((k) => [seg([0.1 + k * r, 0.65], [0.1 + k * r, 1.15], { c: 'blue', w: 2.500 }), txt([0.1 + k * r, 0.15], String(k), { size: 13 })]),
      ]} />
    );
  },
  say: ({ d, r }) => `下の赤い線は、弧をまっすぐにのばしたものです。半径 ${num(r)} ごとに青い目もりを付けると、約 ${two((d * Math.PI) / 180)} 個分。半径を変えても同じです。この値 $${pi(d)}$ で、$${d}°$ の角を表します。`,
});
