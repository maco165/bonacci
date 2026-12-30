import { look, num, pick, type Drill } from '../lib/drill';
import { Clock } from '../lib/shapes';

const after = (h: number) => (h % 12) + 1;
/** 5, 10, 15 … と、5 とびで数えた数を並べる */
const fives = (count: number) => Array.from({ length: count }, (_, i) => (i + 1) * 5).join('、');

export default [
  (r) => {
    const h = r.int(1, 12);
    return num('ちょうどの時刻です。何時？', h, `長い針が 12 を指すと、ちょうどの時刻です。短い針が ${h} を指しているので、${h} 時です。`, { unit: '時', fig: <Clock h={h} m={0} /> });
  },
  (r) => {
    const [h, to] = [r.int(1, 12), r.int(2, 11)];
    return num(`長い針が ${to} を指しています。何分？`, to * 5, `数字から次の数字までは、5 目もりで 5 分です。5 とびで数えると、${fives(to)}。だから ${to * 5} 分です。`, { unit: '分', fig: <Clock h={h} m={to * 5} /> });
  },
  // 2 つの針を取りちがえた時計と、短い針が 1 時間ずれた時計を混ぜる
  (r) => {
    const h = r.int(1, 12, [6]);
    return look(`${h} 時 30 分の時計は？`, [<Clock h={h} m={30} />, <Clock h={after(h)} m={30} />, <Clock h={6} m={(h % 12) * 5} />, <Clock h={h} m={0} />], `30 分なので、長い針は 6 を指します。短い針は、${h} と ${after(h)} の真ん中にあります。`);
  },
  (r) => {
    const [h, to, more] = [r.int(1, 12), r.int(1, 11), r.int(1, 4)];
    const m = to * 5 + more;
    return num('何時何分？', [h, m], `短い針は ${h} を過ぎた所なので、${h} 時台です。長い針は、${to} の ${to * 5} 分から ${more} 目もり進んで、${m} 分です。`, { parts: [['', '時'], ['', '分']], fig: <Clock h={h} m={m} /> });
  },
  // 短い針が、集まる時刻の手前か、過ぎた所かを見る。早い遅いと分は別々に選ぶ (分だけを見て答えられないように)
  (r) => {
    const [h, late] = [r.int(2, 12), r.int(0, 1) === 1];
    const m = r.pick([5, 10, 50, 55]);
    const [wait, over] = [`間に合う。まだ ${h - 1} 時 ${m} 分`, `遅れた。もう ${h} 時 ${m} 分`];
    return pick(`${h} 時に集まります。いまは、この時計の時刻です。間に合う？`, [...(late ? [over, wait] : [wait, over]), `ちょうど ${h} 時`], late ? `短い針は、${h} を過ぎています。だから ${h} 時 ${m} 分で、${m} 分の遅れです。` : `短い針は、まだ ${h} に届いていません。だから ${h - 1} 時 ${m} 分で、${h} 時まであと ${60 - m} 分あります。`, { fig: <Clock h={late ? h : h - 1} m={m} /> });
  },
] satisfies Drill;
