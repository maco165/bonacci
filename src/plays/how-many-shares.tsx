import { play } from '../lib/play';
import { C, num, r1, range, Svg, Tx } from '../lib/svg';
import { call } from './bell-price';

/** はじめの株価と行使価格 (円)、1 年の揺れ、売った権利の数、値動きがほとんど消し合う株の数 */
const [NOW, SWING, SOLD, BEST] = [100, 0.2, 100, 54];
/** 株価ごとの、権利を売った側の損益 (円)。動いたすぐあとの額で、満期までの 1 年は減っていない。始めに 1 回だけ計算する */
const LOSS = range(80, 120, 0.5).map((s) => [s, SOLD * (call(NOW, NOW, SWING) - call(s, NOW, SWING))] as const);

const X = (s: number) => r1(46 + (s - 80) * 7);
const Y = (v: number) => r1(124 - v / 22);
const line = (f: (s: number, loss: number) => number) => LOSS.map(([s, loss]) => `${X(s)} ${Y(f(s, loss))}`).join('L');
const RED = line((_, loss) => loss);
const yen = (v: number) => `${v > 0 ? '+' : ''}${num(v)} 円`;
/** 権利の側、株の側、差し引きの損益 */
const sides = (s: number, h: number) => {
  const sold = Math.round(LOSS.find(([at]) => at === s)![1]) || 0;
  return [sold, h * (s - NOW), sold + h * (s - NOW)];
};

export default play({
  sliders: [
    { key: 'h', name: '持つ株の数', min: 0, max: 80, start: BEST, unit: '株' },
    { key: 's', name: '動いたあとの株価', min: 80, max: 120, start: 105, unit: '円' },
  ],
  draw: ({ h, s }) => {
    const [sold, stock, net] = sides(s, h);
    return (
      <Svg h={232} label={`横が株価 (円)、縦が損益 (円) のグラフ。はじめの株価 ${NOW} 円で、3 本の線が 0 円に集まる。赤い曲線は、買う権利を ${SOLD} 個売った側の損益で、右下がりに曲がる。緑の直線は、株 ${h} 株の損益。太い線は差し引き${h === BEST ? `で、${NOW} 円の近くではほとんど平らで、両側で下がる` : ''}。株価 ${s} 円では、権利が ${yen(sold)}、株が ${yen(stock)}、差し引きが ${yen(net)}`}>
        {([[8, 'start', 'red', `権利を ${SOLD} 個売る`, sold], [196, 'middle', 'green', `株を ${h} 株持つ`, stock], [332, 'end', 'ink', '差し引き', net]] as const).map(([x, at, c, name, v]) => <g key={name}><Tx x={x} y={14} s={name} at={at} size={13} c={c} /><Tx x={x} y={33} s={yen(v)} at={at} size={16} bold c={c} /></g>)}
        <path d={[1000, -1000].map((v) => `M46 ${Y(v)}H326`).join('')} stroke={C.line} />
        <path d={`M46 ${Y(1600)}V${Y(-1600)}`} stroke={C.ink} stroke-width="1.3" /><path d={`M46 ${Y(0)}H326`} stroke={C.ink} stroke-width="1.8" />
        {[1000, 0, -1000].map((v) => <Tx key={v} x={41} y={Y(v) + 4.5} s={num(v)} at="end" size={12.5} />)}
        <Tx x={52} y={59} s="損益 (円)" at="start" size={12.5} c="soft" />
        <path d={`M${X(s)} ${Y(1600)}V${Y(-1600)}`} stroke={C.soft} stroke-width="1.5" stroke-dasharray="4 4" />
        <path d={`M${line((v) => h * (v - NOW))}`} fill="none" stroke={C.green} stroke-width="2.2" />
        <path d={`M${RED}`} fill="none" stroke={C.red} stroke-width="2.2" />
        <path d={`M${line((v, loss) => loss + h * (v - NOW))}`} fill="none" stroke={C.ink} stroke-width="4" stroke-linecap="round" />
        {([[stock, 'green'], [sold, 'red'], [net, 'ink']] as const).map(([v, c]) => <circle key={c} cx={X(s)} cy={Y(v)} r="5" fill={C[c]} stroke={C.face} stroke-width="1.5" />)}
        {range(80, 120, 10).map((v) => <g key={v}><path d={`M${X(v)} ${Y(-1600)}v4`} stroke={C.ink} /><Tx x={X(v)} y={Y(-1600) + 17} s={v} size={13} /></g>)}
        <path d={`M46 ${Y(-1600)}H326`} stroke={C.ink} stroke-width="1.3" />
        <Tx x={332} y={229} s="株価 (円)" at="end" size={12.5} c="soft" />
      </Svg>
    );
  },
  say: ({ h, s }) => {
    if (s === NOW) return `株価が ${NOW} 円のままなら、どちらの損益も 0 円です。${h === BEST ? `${BEST} 株なら、太い線は、ここでほとんど平らです。` : `${BEST} 株より${h < BEST ? '少ない' : '多い'}ので、太い線は、ここで傾いています。`}`;
    const [sold, stock, net] = sides(s, h);
    const tail = h !== BEST ? `${BEST} 株より${h < BEST ? '少ない' : '多い'}ので、太い線は ${NOW} 円の所で傾きます。` : Math.abs(s - NOW) <= 5 ? '小さい動きなら、ほとんど消し合います。' : '大きく動くと、上がっても下がっても損が残ります。';
    return `株価が ${NOW} 円から ${s} 円に${s > NOW ? '上がった' : '下がった'}すぐあと、権利は ${yen(sold)}、株は ${yen(stock)}で、差し引きは **${yen(net)}** です。${tail}`;
  },
});
