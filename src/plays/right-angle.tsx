import { Plane, type P2 } from '../lib/charts';
import { n } from '../lib/drill';
import { play } from '../lib/play';

/** 点 P と、原点を通る向き (1, 1) の直線。いちばん近い点は (2, 2) */
const P: P2 = [3, 1];
const rad = Math.PI / 180;
/** 直線の上の点 Q(t, t) から P までの距離と、赤い線と直線のあいだの角 (小さいほう) */
const seen = (t: number) => ({ far: Math.hypot(P[0] - t, P[1] - t), deg: Math.atan2(1, Math.abs(t - 2)) / rad });
/** 四捨五入した数。ぴったりでなければ「約」を付ける */
const about = (v: number, places: number) => { const k = 10 ** places; const w = Math.round(v * k) / k; return `${Math.abs(v - w) < 1e-9 ? '' : '約 '}${n(w)}`; };

export default play({
  sliders: [{ key: 't', name: '点 Q の場所', min: 0, max: 3.5, step: 0.5, start: 0.5 }],
  draw: ({ t }) => {
    const { far, deg } = seen(t);
    const q: P2 = [t, t];
    // 角の印は、直線に沿って H のほうを向いた所から、P のほうへ回る
    const base = t > 2 ? 225 : 45;
    const turn = t > 2 ? 1 : -1;
    const near = (d: number, a: number): P2 => [t + d * Math.cos(a * rad), t + d * Math.sin(a * rad)];
    // 距離の字。角の印と赤い線に重ならないように、始めは線の上、1.5 では下、2 からは右に置く
    const name = about(far, 2);
    const [dx, dy] = t < 2 ? [-0.2, -0.4] : [0.65, 0.15];
    const side: P2 = [(t + P[0]) / 2 + dx, (t + P[1]) / 2 + dy];
    return (
      <Plane x={[-0.9, 5.9]} y={[-0.5, 3.7]} num={1}
        curves={[
          { f: (x) => x, c: 'blue' },
          deg > 89 ? { p: (s) => (s < 1 ? near(0.3 * Math.hypot(1, s), base - Math.atan(s) / rad) : near(0.3 * Math.hypot(1, 2 - s), base - 90 + Math.atan(2 - s) / rad)), t: [0, 2], c: 'ink' }
            : { p: (s) => near(0.5, base + turn * s), t: [0, deg], c: 'gold' },
        ]}
        segs={[{ a: q, b: P, c: 'red', name: t < 1.5 ? name : undefined }, { a: side, b: side, name: t < 1.5 ? undefined : name }]}
        points={[{ at: P, name: 'P', c: 'ink', d: [9, 3] }, { at: q, name: 'Q', c: 'red', d: [-7, -7] }]}
        label={`点 P$(3, 1)$ と、原点を通る向き $(1, 1)$ の直線。直線の上の点 Q$(${n(t)}, ${n(t)})$ から P へ、赤い線が引いてある。赤い線の長さは${about(far, 2)}、直線との角は${about(deg, 0)}°`.replace(/は(?=\d)/g, 'は ')} />
    );
  },
  say: ({ t }) => {
    const { far, deg } = seen(t);
    return t === 2 ? 'Q が $(2, 2)$ のとき、P までの距離は $√2 ≒ 1.41$ で、いちばん短くなりました。赤い線は、直線とちょうど **直角** です。'
      : `Q が $(${n(t)}, ${n(t)})$ のとき、P までの距離は${about(far, 2)}、直線との角は${about(deg, 0)}° です。${t < 2 ? '右上' : '左下'}へ動かすと、もっと近くなります。`.replace(/は(?=\d)/g, 'は ');
  },
});
