import { play } from '../lib/play';
import { C, range, Svg, Tx } from '../lib/svg';

/** 今日は日曜日。左の列が 1 日後の月曜日で、右の列が 7 日後の日曜日 */
const DAYS = ['月', '火', '水', '木', '金', '土', '日'];
const [LEFT, TOP, W, H] = [76, 26, 36, 14];
const at = (i: number) => [LEFT + (i % 7) * W, TOP + Math.floor(i / 7) * H];
/** a 番目から b 番目までのます。0 番目が 1 日後 */
const boxes = (a: number, b: number) => range(a, b).map((i) => `M${at(i).join(' ')}h${W}v${H}h${-W}z`).join('');

export default play({
  sliders: [{ key: 'n', name: '進む日数', min: 1, max: 105, start: 100, unit: '日' }],
  draw: ({ n }) => {
    const [weeks, rest] = [Math.floor(n / 7), n % 7];
    const last = (n - 1) % 7;
    return (
      <Svg h={240} label={`今日は日曜日。次の日から、1 週間を 1 行にして ${n} 日ぶん並べたカレンダー。7 日そろった行が ${weeks} 行、残りが ${rest} 日で、${n} 日後は${DAYS[last]}曜日の列`}>
        <Tx x={34} y={18} s="今日は日曜" size={12} c="soft" />
        <rect x={LEFT + last * W} y="3" width={W} height="20" rx="4" fill={C.red} />
        {DAYS.map((d, i) => <Tx key={d} x={LEFT + (i + 0.5) * W} y={18} s={d} size={14} bold={i === last} c={i === last ? 'on' : 'ink'} />)}
        <path d={boxes(n, 104)} fill="none" stroke={C.line} />
        <path d={boxes(0, weeks * 7 - 1)} fill={C.blue} fill-opacity="0.14" stroke={C.blue} />
        {/* 7 日ごとに戻ってくる、今日と同じ曜日 */}
        <rect x={LEFT + 6 * W} y={TOP} width={W} height={weeks * H} fill={C.blue} fill-opacity="0.24" />
        <path d={boxes(weeks * 7, n - 1)} fill={C.red} stroke={C.face} />
        {range(1, weeks).map((w) => <Tx key={w} x={LEFT + 6.5 * W} y={TOP + w * H - 3} s={w * 7} size={11.500} />)}
        {range(weeks * 7, n - 1).map((i) => <Tx key={i} x={at(i)[0] + W / 2} y={at(i)[1] + 11} s={i + 1} size={11.500} c="on" />)}
        {weeks > 0 && <><path d={`M${LEFT - 5} ${TOP + 1}h-5v${weeks * H - 2}h5`} fill="none" stroke={C.blue} stroke-width="2" /><Tx x={36} y={TOP + (weeks * H) / 2 + 5} s={`${weeks} 週`} bold c="blue" /></>}
        {rest > 0 && <Tx x={36} y={TOP + (weeks + 0.5) * H + 5} s={`${rest} 日`} bold c="red" />}
      </Svg>
    );
  },
  say: ({ n }) => {
    const [weeks, rest] = [Math.floor(n / 7), n % 7];
    const day = `**${DAYS[(n - 1) % 7]}曜日**`;
    if (!weeks) return `まだ 1 週間たっていません。日曜日から ${rest} 日だけ進んで、${day}です。`;
    if (!rest) return `$${n} = 7 × ${weeks}$ で、ちょうど ${weeks} 週です。余りは 0 なので、今日と同じ${day}です。`;
    return `$${n} = 7 × ${weeks} + ${rest}$ です。${weeks} 週で日曜日に戻り、残りの ${rest} 日だけ進んで、${day}です。`;
  },
});
