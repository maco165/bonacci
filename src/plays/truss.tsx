import type { P2 } from '../lib/charts';
import { play } from '../lib/play';
import { arc, Geo, polar, pt, seg } from '../lib/shapes';

const [A, B]: P2[] = [[0, 0], [8, 0]];
/** 左の棒 (5 cm) の先と、その先から右の端までの長さ */
const tip = (deg: number) => { const p = polar(A, 5, deg); return { p, far: Math.hypot(p[0] - B[0], p[1] - B[1]) }; };

export default play({
  sliders: [{ key: 'a', name: '左の棒の角', min: 20, max: 140, step: 10, start: 40, unit: '度' }],
  draw: ({ a }) => {
    const { p, far } = tip(a);
    const fits = a === 60;
    const end: P2 = [B[0] + ((p[0] - B[0]) * 7) / far, B[1] + ((p[1] - B[1]) * 7) / far];
    return (
      <Geo box={[-4.4, -1, 11.6, 6.6]} max={230} label={`底辺は 8 cm。左の端から 5 cm の棒が ${a} 度の向きに立ち、右の端から 7 cm の棒が、その先へ向かう。${fits ? '2 本の先がぴったり出会う' : far < 7 ? '右の棒は、はみ出す' : '右の棒は、届かない'}`} items={[
        arc(A, 5, 0, 150, { c: 'red', dash: true, w: 1.2 }),
        arc(B, 7, 112, 180, { c: 'green', dash: true, w: 1.2 }),
        seg(A, B, { name: '8 cm', w: 4 }),
        seg(B, end, { c: 'green', w: 4, name: '7 cm', side: a < 60 ? -1 : 1 }),
        seg(A, p, { c: 'red', w: 4, name: '5 cm', side: -1 }),
        pt(p, undefined, { c: 'red' }), pt(end, undefined, { c: 'green' }), pt(A), pt(B),
      ]} />
    );
  },
  say: ({ a }) => {
    const { far } = tip(a);
    return a === 60 ? '2 本の先が、ぴったり出会いました。向きをどちらへ変えても離れるので、底辺の上側で三角形ができるのは、ここだけです。' : `赤い棒の先から右の端までは、約 ${far.toFixed(1)} cm です。7 cm の棒では、${far < 7 ? 'はみ出します' : '届きません'}。`;
  },
});
