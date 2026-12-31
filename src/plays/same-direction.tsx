import { Plane, type P2 } from '../lib/charts';
import { n } from '../lib/drill';
import { play } from '../lib/play';

/** [2 1; 1 2] を掛ける。45° の向きは 3 倍、135° の向きは 1 倍になる */
const move = ([x, y]: P2): P2 => [2 * x + y, x + 2 * y];
const turn = (deg: number): P2 => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
/** 「は」のすぐ後ろに置く、四捨五入した数。ぴったりでなければ「約」を付ける */
const about = (v: number, places: number) => { const k = 10 ** places; const w = Math.round(v * k) / k; return `${Math.abs(v - w) < 1e-9 ? '' : '約'} ${n(w)}`; };
/** 右向きから左まわりに測った、矢印の向き */
const angle = ([x, y]: P2) => about(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360, 0);
/** 図の範囲。右と左へ、上と下へ */
const [WIDE, TALL] = [3.6, 2.25];

export default play({
  sliders: [{ key: 'deg', name: '青い矢印の向き', min: 0, max: 180, step: 15, start: 15, unit: '°' }],
  draw: ({ deg }) => {
    const [v, w] = [turn(deg), move(turn(deg))];
    const kept = deg === 45 || deg === 135;
    // 青い矢印を延ばした直線の、図の端
    const far = Math.min(WIDE / Math.abs(v[0]), TALL / Math.abs(v[1]));
    const end = (k: number): P2 => [v[0] * far * k, v[1] * far * k];
    // 135° では、2 本がぴったり重なって見えないので、左右に少しずらして並べる
    const gap = deg === 135 ? 0.06 : 0;
    const arrow = (to: P2, d: number, c: 'blue' | 'red') => ({ a: [d, d] as P2, b: [to[0] + d, to[1] + d] as P2, c, arrow: true });
    return (
      <Plane x={[-WIDE, WIDE]} y={[-TALL, TALL]} num={1} levels={{ f: (x, y) => x * x + y * y, at: [1], c: 'soft' }}
        curves={kept ? [{ p: (t) => end(t), t: [-1, 1], c: 'gold' }] : []}
        segs={[...(kept ? [] : [{ a: end(-1), b: end(1), c: 'soft' as const, dash: true }]), arrow(w, -gap, 'red'), arrow(v, gap, 'blue')]}
        label={`長さ 1 で、右向きから左まわりに ${deg}° の向きの青い矢印と、$[2 1; 1 2]$ を掛けたあとの赤い矢印。赤い矢印は${angle(w)}° の向きで、長さは${about(Math.hypot(...w), 2)}`} />
    );
  },
  say: ({ deg }) => (deg === 45 ? '$[2 1; 1 2]$ を掛けても、向きは 45° のままです。長さは、ちょうど **3 倍** になりました。何度掛けても、この直線の上に残ります。'
    : deg === 135 ? '$[2 1; 1 2]$ を掛けても、向きも長さも変わりません。**1 倍** です。見やすいように、2 本を少しずらして描いています。'
    : `$[2 1; 1 2]$ を掛けると、${deg}° の向きの矢印は${angle(move(turn(deg)))}° の向きに変わります。青い矢印を延ばした、点線の直線から外れました。`),
});
