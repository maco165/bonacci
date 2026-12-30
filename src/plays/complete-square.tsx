import type { P2 } from '../lib/charts';
import { co } from '../lib/drill';
import { play } from '../lib/play';
import { Geo, poly, seg, txt } from '../lib/shapes';

/** 図の中での x の長さと、図の高さ */
const [X, TOP] = [5, 9];
/** 左上が [left, 上から top] の、たて h・横 w の長方形 */
const box = (left: number, top: number, w: number, h: number): P2[] => [[left, TOP - top], [left + w, TOP - top], [left + w, TOP - top - h], [left, TOP - top - h]];

export default play({
  switches: [{ key: 's', name: '手順', opts: ['もとの形', '半分に切る', '角をうめる'] }],
  sliders: [{ key: 'b', name: '$x$ の係数', min: 2, max: 8, step: 2, start: 6 }],
  draw: ({ s, b }) => {
    const h = b / 2;
    const strip = `$${co(h)}x$`;
    return (
      <Geo box={[-0.6, 0, 13, TOP]} max={236} label={[`1 辺 x の正方形の右に、横 ${b}、たて x の長方形が付いた図`, `横 ${b} の長方形を幅 ${h} の 2 本に切り、正方形の右と下に付けた図。右下の角が、1 辺 ${h} の正方形の形に空いている`, `右下の角を面積 ${h * h} の正方形でうめて、1 辺 x + ${h} の大きな正方形にした図`][s]} items={[
        poly(box(0, 0, X, X), { c: 'blue', fill: 'blue' }), txt([X / 2, TOP - X / 2], '$x^2$', { bold: true, size: 16 }),
        seg([X, TOP], [0, TOP], { c: 'blue', name: '$x$', gap: 11 }), seg([0, TOP], [0, TOP - X], { c: 'blue', name: '$x$', gap: 11 }),
        ...(s === 0 ? [poly(box(X, 0, b, X), { c: 'red', fill: 'red' }), txt([X + h, TOP - X / 2], `$${b}x$`, { bold: true, size: 16 }), seg([X + b, TOP], [X, TOP], { c: 'red', name: `${b}`, gap: 11 })] : [
          poly(box(X, 0, h, X), { c: 'red', fill: 'red' }), poly(box(0, X, X, h), { c: 'red', fill: 'red' }), txt([X + h / 2, TOP - X / 2], strip, { bold: true }), txt([X / 2, TOP - X - h / 2], strip, { bold: true }),
          seg([X + h, TOP], [X, TOP], { c: 'red', name: `${h}`, gap: 11 }), seg([0, TOP - X], [0, TOP - X - h], { c: 'red', name: `${h}`, gap: 11 }),
          s === 1 ? poly(box(X, X, h, h), { c: 'soft', dash: true }) : poly(box(X, X, h, h), { c: 'gold', fill: 'gold' }), txt([X + h / 2, TOP - X - h / 2], s === 1 ? '？' : `${h * h}`, { bold: true }),
        ]),
      ]} />
    );
  },
  say: ({ s, b }) => {
    const h = b / 2;
    return [
      `$x^2 + ${b}x$ の図です。1 辺 $x$ の正方形に、横が ${b} の長方形が付いています。`,
      `長方形を、幅 ${h} の 2 本に切って付けました。面積は $x^2 + ${b}x$ のままで、右下の角が空いています。`,
      `角は $${h} × ${h} = ${h * h}$。これを足すと正方形になり、**$x^2 + ${b}x + ${h * h} = (x + ${h})^2$** です。`,
    ][s];
  },
});
