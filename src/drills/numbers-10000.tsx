import { NumLine } from '../lib/charts';
import { num, type Drill } from '../lib/drill';
import { Blocks } from '../lib/shapes';

const PLACES = [[1000, '千'], [100, '百'], [10, '十'], [1, '一']] as const;

export default [
  // 4 回に 3 回は、十の位か一の位が 0
  (r) => {
    const h = r.int(1, 4);
    const [t, o] = r.pick([[0, r.int(1, 9)], [0, r.int(1, 9)], [r.int(1, 9), 0], [r.int(1, 9), r.int(1, 9)]]);
    const n = h * 100 + t * 10 + o;
    const none = t === 0 ? '10 の棒が無いので、十の位に 0 を書きます。' : o === 0 ? '1 の粒が無いので、一の位に 0 を書きます。' : '';
    return num('赤い板は 100 個、青い棒は 10 個のまとまりです。全部で何個？', n, `100 が ${h} つ${t ? `、10 が ${t} つ` : ''}${o ? `、1 が ${o} つ` : ''}です。${none}全部で ${n} 個です。`, { unit: '個', fig: <Blocks n={n} /> });
  },
  (r) => {
    const two = r.some(2, 0, 3).sort((a, b) => a - b);
    const [a, b] = [r.int(2, 9), r.int(2, 9)];
    const [p, q] = [PLACES[two[0]], PLACES[two[1]]];
    const n = a * p[0] + b * q[0];
    const empty = PLACES.filter(([size], i) => !two.includes(i) && size < p[0]).map(([, name]) => `${name}の位`);
    return num(`${p[0]} を ${a} 個と、${q[0]} を ${b} 個合わせた数は？`, n, `$${a * p[0]} + ${b * q[0]} = ${n}$ です。${empty.length ? `1 つも無い${empty.join('と')}には、0 を書きます。` : 'それぞれの位に、数字を書きます。'}`);
  },
  (r) => {
    const [size, from] = r.pick([[10, r.int(2, 8) * 1000 + r.int(1, 8) * 100], [100, r.int(1, 8) * 1000], [100, 9000]]);
    const k = r.int(1, 9, [5]);
    const v = from + size * k;
    return num('ア の目もりが表す数は？', v, `${size * 10} を 10 に分けているので、1 目もりは ${size} です。${from} から ${k} 目もり進んで、${v} です。`, { fig: <NumLine name="数の線" from={from} to={from + size * 10} step={size} label={size * 5} points={[[v, 'ア']]} /> });
  },
  (r) => {
    const k = r.int(12, 98, [20, 30, 40, 50, 60, 70, 80, 90]);
    const [ten, one] = [Math.floor(k / 10), k % 10];
    return r.int(0, 1)
      ? num(`100 を ${k} 個集めた数は？`, k * 100, `100 が 10 個で 1000 です。${ten * 10} 個で ${ten * 1000}、あと ${one} 個で ${one * 100}。合わせて ${k * 100} です。`)
      : num(`${k * 100} は、100 を何個集めた数？`, k, `1000 は、100 が 10 個です。${ten * 1000} は ${ten * 10} 個、${one * 100} は ${one} 個。合わせて ${k} 個です。`, { unit: '個' });
  },
  // 上の位から比べる
  (r) => {
    const [top, d] = [r.int(1, 8), r.int(2, 8)];
    const [low, high] = r.some(2, 11, 98).sort((a, b) => a - b);
    const same = r.int(0, 1) === 1; // 百の位が同じとき、左のほうが大きいか
    const [mine, other] = same ? [high, low] : [low, high];
    const ans = same ? d : d + 1;
    return num(`$${top}□${mine} > ${top}${d}${other}$ です。□ に入る数字のうち、いちばん小さいのは？`, ans, same ? `□ が ${d} なら、${top}${d}${mine} は ${top}${d}${other} より大きくなります。${d - 1} では小さくなるので、答えは ${ans} です。` : `□ が ${d} だと、${top}${d}${mine} は ${top}${d}${other} より小さくなります。1 つ大きくして、答えは ${ans} です。`);
  },
] satisfies Drill;
