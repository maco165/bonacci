import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const x = (mm: number) => r1(20 + mm * 3);

export default play({
  switches: [{ key: 'fine', name: '目もり', opts: ['cm だけ', 'mm まで'], start: 1 }],
  sliders: [{ key: 'mm', name: 'テープの長さ', min: 10, max: 95, start: 58, fmt: () => '' }],
  draw: ({ fine, mm }) => {
    const [cm, rest] = [Math.floor(mm / 10), mm % 10];
    return (
      <Svg h={134} label={fine ? `mm の目もりまであるものさし。テープの右の端は、${cm} cm と、小さい目もり ${rest} つ分` : `cm の目もりだけのものさし。テープの右の端は、${rest ? `${cm} cm と ${cm + 1} cm の間` : `ちょうど ${cm} cm`}`}>
        <rect x={x(0)} y="14" width={r1(mm * 3)} height="24" fill={C.red} />
        <path d={`M${x(mm)} 38V60`} stroke={C.red} stroke-width="1.500" stroke-dasharray="4 3" />
        {rest > 0 && <rect x={x(cm * 10)} y="60" width={r1((fine ? rest : 10) * 3)} height="26" fill={C.red} fill-opacity=".22" />}
        <rect x="6" y="60" width="328" height="60" rx="4" fill="none" stroke={C.ink} stroke-width="1.800" />
        {range(0, 100).map((v) => (fine || v % 10 === 0) && <path key={v} d={`M${x(v)} 60v${v % 10 ? (v % 5 ? 11 : 17) : 26}`} stroke={C.ink} stroke-width={v % 10 ? 0.900 : 2} />)}
        {range(0, 10).map((v) => <Tx key={v} x={x(v * 10)} y={107} s={v} size={16} />)}
      </Svg>
    );
  },
  say: ({ fine, mm }) => {
    const [cm, rest] = [Math.floor(mm / 10), mm % 10];
    if (!rest) return `右の端が、ちょうど ${cm} cm の目もりに合いました。cm だけで、長さを言えます。`;
    if (!fine) return `${cm} cm より長く、${cm + 1} cm より短いテープです。cm の目もりだけでは、これ以上くわしく言えません。`;
    return `${cm} cm と、小さい目もり ${rest} つ分です。小さい 1 目もりが 1 mm なので、**${cm} cm ${rest} mm** です。`;
  },
});
