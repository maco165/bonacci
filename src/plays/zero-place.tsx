import { play } from '../lib/play';
import { C, r1, range, Svg, Tx } from '../lib/svg';

const H = 3;
const COLS = [{ name: '100 の板', x: 72 }, { name: '10 の棒', x: 184 }, { name: '1 の粒', x: 284 }];

/** 100 の板・10 の棒・1 の粒を、位ごとの場所に置く */
const Things = ({ t, o }: { t: number; o: number }) => (
  <>
    {range(0, H - 1).map((i) => <rect key={i} x={24 + i * 34} y="46" width="28" height="28" fill={C.red} fill-opacity=".25" stroke={C.red} stroke-width="1.500" />)}
    {range(0, t - 1).map((i) => <rect key={i} x={r1(184 - t * 4.500 + i * 9)} y="32" width="6" height="56" fill={C.blue} fill-opacity=".25" stroke={C.blue} stroke-width="1.200" />)}
    {range(0, o - 1).map((i) => <rect key={i} x={264 + (i % 3) * 16} y={36 + Math.floor(i / 3) * 18} width="9" height="9" fill={C.gold} />)}
  </>
);

export default play({
  switches: [{ key: 'way', name: '空いた位に', opts: ['0 を書く', '何も書かない'], start: 0 }],
  sliders: [{ key: 't', name: '10 の棒', min: 0, max: 9, start: 0, unit: '本' }, { key: 'o', name: '1 の粒', min: 0, max: 9, start: 5, unit: '個' }],
  draw: ({ way, t, o }) => {
    const digits = [H, t, o];
    const short = digits.filter((d) => d > 0);
    return (
      <Svg h={186} label={`100 の板 ${H} 枚、10 の棒 ${t} 本、1 の粒 ${o} 個。その下に書いた数字は ${way ? short.join('') : digits.join('')}`}>
        {COLS.map(({ name, x }, i) => <g key={name}><Tx x={x} y={18} s={name} size={13} c="soft" /><rect x={i ? x - 48 : 10} y="24" width={i ? 96 : 118} height="72" rx="8" fill="none" stroke={C.line} stroke-width="1.500" /></g>)}
        <Things t={t} o={o} />
        {way
          ? short.map((d, i) => <Tx key={i} x={r1(170 + (i - (short.length - 1) / 2) * 26)} y={156} s={d} size={44} bold />)
          : digits.map((d, i) => <Tx key={i} x={COLS[i].x} y={156} s={d} size={44} bold c={d ? 'ink' : 'green'} />)}
      </Svg>
    );
  },
  say: ({ way, t, o }) => {
    const [n, short] = [H * 100 + t * 10 + o, [H, t, o].filter((d) => d > 0).join('')];
    if (t && o) return `空いた位が無いので、どちらの書き方でも **${n}** です。`;
    if (way) return `空いた位に何も書かないと「${short}」になります。${n} のことだとは、分かりません。`;
    return `${t ? '' : '10 の棒は 1 本もありません。'}${o ? '' : '1 の粒は 1 つもありません。'}そこに 0 を書くと、3 が百の位だと分かり、**${n}** と読めます。`;
  },
});
