import { Plane } from '../lib/charts';
import { play } from '../lib/play';
import { num } from '../lib/svg';

export default play({
  switches: [{ key: 'down', name: '式', opts: ['$y = (x − 2)^2 + 3$', '$y = −(x − 2)^2 + 3$'], start: 0 }],
  sliders: [{ key: 'x', name: '点の場所 $x$', min: 0, max: 4, step: 0.5, start: 3.5 }],
  draw: ({ down, x }) => {
    const f = (v: number) => 3 + (down ? -1 : 1) * (v - 2) ** 2;
    return <Plane x={[-1, 5]} y={[-2, 8]} h={225} num={1} yt={[[3, '3']]} label={`頂点が点 (2, 3) で、${down ? '下' : '上'}に開いた放物線。x が ${num(x)} の点の高さは、3 ${down ? 'より' : 'と、あと'} ${num((x - 2) ** 2)}${down ? ' 低い' : ''}`} curves={[{ f: () => 3, from: 0, c: 'soft', dash: true }, { f, c: 'blue' }]} segs={[{ a: [x, 0], b: [x, 3], c: 'gold' }, { a: [x, 3], b: [x, f(x)], c: 'red', arrow: true }]} points={[{ at: [x, f(x)] }]} />;
  },
  say: ({ down, x }) => {
    const d = Math.abs(x - 2);
    if (!d) return `$x = 2$ のときだけ、2 乗の部分が 0 です。高さはちょうど 3 で、ここがいちばん${down ? '高い' : '低い'}点、**頂点** です。`;
    return `$x = ${num(x)}$ は、2 から ${num(d)} 離れています。高さは $3 ${down ? '−' : '+'} ${num(d)}^2 = ${num(3 + (down ? -1 : 1) * d * d)}$。赤い矢印が、2 乗の部分です。`;
  },
});
