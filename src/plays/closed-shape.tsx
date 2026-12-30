import { play } from '../lib/play';
import { C, r1, Svg } from '../lib/svg';

// 時計回りの頂点。いちばん上の頂点で、線がはなれていく
const FORMS = [
  { name: '三角形', pts: [[170, 34], [262, 168], [70, 168]] },
  { name: '四角形', pts: [[108, 34], [250, 48], [270, 168], [66, 168]] },
];

export default play({
  switches: [{ key: 'form', name: '線の数', opts: ['3 本', '4 本'], start: 0 }],
  sliders: [{ key: 'gap', name: 'すき間', min: 0, max: 10, start: 0, fmt: (v) => (v ? `${v}` : 'なし') }],
  draw: ({ form, gap }) => {
    const { name, pts } = FORMS[form];
    const [a, z] = [pts[0], pts[pts.length - 1]];
    // 最後の線を、手前で止める
    const t = 1 - gap * 0.045;
    const end = [r1(z[0] + (a[0] - z[0]) * t), r1(z[1] + (a[1] - z[1]) * t)];
    const path = `M${pts.map((p) => p.join(' ')).join('L')}`;
    return (
      <Svg h={200} label={gap ? `${pts.length} 本の直線。左上に、すき間がある。中に塗った色が、紙いっぱいに広がっている` : `${pts.length} 本の直線で囲まれた${name}。中だけに色が付いている`}>
        <rect x="6" y="6" width="328" height="188" rx="8" fill={gap ? C.blue : 'none'} fill-opacity=".25" stroke={C.line} stroke-width="1.500" />
        {!gap && <path d={`${path}z`} fill={C.blue} fill-opacity=".25" />}
        <path d={`${path}L${end[0]} ${end[1]}`} fill="none" stroke={C.ink} stroke-width="4" stroke-linejoin="round" stroke-linecap="round" />
        {gap > 0 && <path d={`M${end[0]} ${end[1]}L${a[0]} ${a[1]}`} stroke={C.red} stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" />}
      </Svg>
    );
  },
  say: ({ form, gap }) => {
    const { name, pts } = FORMS[form];
    return gap ? `すき間から色がもれて、中と外の区別が無くなりました。直線が ${pts.length} 本あっても、${name}とは呼べません。` : `${pts.length} 本の直線が、すき間なくつながっています。塗った色は中に収まります。これが${name}です。`;
  },
});
