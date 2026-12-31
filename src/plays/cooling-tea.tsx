import { Plane, type P2 } from '../lib/charts';
import { n } from '../lib/drill';
import { play } from '../lib/play';
import { range } from '../lib/svg';

/** 温度の変わる速さは、部屋との差の K 倍。室温は ROOM 度 */
const [K, ROOM] = [0.1, 20];
const [LONG, TALL, H] = [40, 90, 220];
/** 図の上での、1 分の長さと 1 度の長さ。短い線の長さをそろえるのに使う */
const [WIDE, HIGH] = [276 / LONG, H / TALL];
/** お茶が b 度のとき、1 分に何度変わるか */
const speed = (b: number) => -K * (b - ROOM);
/** 短い線を置く所。室温の所には、横の点線がある */
const SPOTS = range(0, 9).flatMap((i) => [10, 30, 40, 50, 60, 70, 80].map((b): P2 => [2.5 + i * 3.9, b]));
/** 小数第 k 位までの数。「お茶は」などのすぐあとに続ける。ちょうどの値でなければ「約」を付ける */
const about = (v: number, k = 1) => `${Math.abs(v - +v.toFixed(k)) > 1e-9 ? '約' : ''} ${n(+v.toFixed(k))}`;

export default play({
  sliders: [{ key: 's', name: 'お茶の始めの温度', min: 10, max: 90, step: 10, start: 80, unit: '度' }, { key: 't', name: '時間', min: 0, max: 30, start: 10, unit: '分後' }],
  draw: ({ s, t }) => {
    const f = (x: number) => ROOM + (s - ROOM) * Math.exp(-K * x);
    const [now, end] = [f(t), t + 1 / K]; // いまの速さのまま進むと、end 分後に室温に着く
    const marks = SPOTS.flatMap(([a, b]) => {
      const lean = (v: number) => Math.hypot(1, (speed(v) * HIGH) / WIDE);
      // 曲線や三角形に重なる線は、かかない
      const inside = a > t - 1.5 && a < end && (b - ROOM) * (now - ROOM) > 0 && Math.abs(b - ROOM) < Math.abs(now - ROOM) * K * (end - a) + 6;
      if (inside || Math.abs(b - f(a)) * HIGH < 9 * lean(f(a))) return [];
      const half = 6.5 / WIDE / lean(b);
      return [{ a: [a - half, b - speed(b) * half] as P2, b: [a + half, b + speed(b) * half] as P2, c: 'soft' as const }];
    });
    return (
      <Plane x={[0, LONG]} y={[0, TALL]} h={H} grid={0} names={['', 'お茶 (度)']} xt={[10, 20, 30, 40].map((v) => [v, `${v} 分`])} yt={[[ROOM, `室温 ${ROOM}`], [40, '40'], [60, '60'], [80, '80']]}
        curves={[{ f, c: 'blue' }]} segs={[...marks, { a: [0, ROOM], b: [LONG, ROOM], dash: true, c: 'soft' }]} polys={s === ROOM ? [] : [{ at: [[t, ROOM], [t, now], [end, ROOM]], c: 'red' }]} points={[{ at: [t, now] }]}
        label={`横は時間、たてはお茶の温度。室温 ${ROOM} 度の所に、横の点線。短い線は、お茶がその温度のときの変わり方で、室温から離れるほど急な傾き。曲線は、始めの ${s} 度から${s === ROOM ? '変わらない' : `${s > ROOM ? '下がり' : '上がり'}、傾きがゆるくなりながら室温に近づく`}。${t} 分後の点は${about(now)} 度${s === ROOM ? '' : `で、そこから同じ速さのまま進む斜めの線は、${end} 分後に室温に着く`}`} />
    );
  },
  say: ({ s, t }) => {
    const gap = (s - ROOM) * Math.exp(-K * t);
    if (!gap) return `お茶は、室温と同じ **${ROOM} 度** です。部屋との差が 0 なので、変わる速さも 0 で、いつまでも変わりません。`;
    return `${t ? `${t} 分後` : '始め'}のお茶は **${about(ROOM + gap).trim()} 度** です。部屋との差は${about(Math.abs(gap))} 度なので、1 分に${about(Math.abs(K * gap), 2)} 度の速さで${gap > 0 ? '冷め' : '温まり'}ます。この速さが続けば、三角形のように 10 分で室温に着きますが、差が減ると遅くなります。`;
  },
});
