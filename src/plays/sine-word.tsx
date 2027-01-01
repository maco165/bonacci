import { n } from '../lib/drill';
import { play } from '../lib/play';
import { ang, Geo, polar, poly, right, seg } from '../lib/shapes';
import { tidy } from '../lib/svg';

const MAX = 10;
/** 決まった桁で切った値。切ったときは「約」を付ける */
const about = (v: number, places: number) => { const k = 10 ** places; const w = Math.round(v * k) / k; return `${Math.abs(w - v) > 1e-9 ? '約 ' : ''}${n(w)}`; };

export default play({
  sliders: [
    { key: 'c', name: '斜辺の長さ', min: 5, max: MAX, start: 5 },
    { key: 't', name: '角 $θ$', min: 20, max: 60, step: 5, start: 30, unit: '°' },
  ],
  draw: ({ c, t }) => {
    const [x, y] = polar([0, 0], c, t);
    const [X, Y] = polar([0, 0], MAX, t);
    return (
      <Geo box={[0, 0, MAX, MAX * 0.87]} max={240} label={`角 θ が ${t}° の直角三角形。斜辺は ${c}、高さは ${about(y, 2)}。後ろに、同じ角で斜辺が ${MAX} の三角形がある`} items={[
        poly([[0, 0], [X, 0], [X, Y]], { c: 'soft', dash: true, w: 1.5 }),
        poly([[0, 0], [x, 0], [x, y]], { c: 'blue', fill: 'blue' }),
        right([0, 0], [x, 0], [x, y]), ang([x, 0], [0, 0], [x, y], { name: '$θ$', r: t < 30 ? 34 : 20 }),
        seg([x, 0], [x, y], { c: 'red', w: 3, name: about(y, 2) }), seg([x, y], [0, 0], { c: 'blue', w: 3, name: n(c) }),
      ]} />
    );
  },
  say: ({ c, t }) => {
    const s = Math.sin((t * Math.PI) / 180);
    return `斜辺 ${c}、高さ ${about(tidy(c * s), 2)}。高さ ÷ 斜辺 は **${about(tidy(s), 3)}** です。斜辺を変えても、この数は変わりません。角 $θ$ を変えたときだけ変わります。`;
  },
});
