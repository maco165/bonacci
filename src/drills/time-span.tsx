import { num, pick, type Drill } from '../lib/drill';
import { Clock, Pair } from '../lib/shapes';

/** 時刻は、時計の針が指す 1 つの時。時間は、時刻と時刻の間の長さ */
const TIMES = ['電車は 9 時 15 分に出る', '朝、7 時に起きた', '授業は 8 時 45 分に始まる', '3 時におやつを食べた', '店は 10 時 30 分に開く'];
const SPANS = ['電車に 15 分間乗った', '本を 1 時間読んだ', '夜、9 時間ねむった', '駅まで 20 分間歩いた', 'おふろに 30 分間入った', 'ご飯が 40 分間でたけた'];
/** 始まりと終わりの時計 */
const Two = ({ h, from, to }: { h: number; from: number; to: number }) => <Pair figs={[<Clock h={h} m={from} />, <Clock h={h} m={to} />]} names={['始まり', '終わり']} />;

export default [
  (r) => {
    const h = r.int(1, 11);
    const from = r.int(0, 7) * 5;
    const d = r.int(2, 11 - from / 5) * 5;
    return num('左の時刻から右の時刻まで、何分間？', d, from ? `長い針が、${from} 分の所から ${from + d} 分の所まで進みました。$${from + d} − ${from} = ${d}$ で、${d} 分間です。` : `長い針が、12 の所から ${d} 分の所まで進みました。だから、${d} 分間です。`, { unit: '分間', fig: <Two h={h} from={from} to={from + d} /> });
  },
  // 日・時間・分の関係
  (r) => {
    if (r.int(0, 2) === 0) {
      const k = r.int(2, 12);
      return num(`1 日と ${k} 時間は、合わせて何時間？`, 24 + k, `1 日は 24 時間です。午前が 12 時間、午後が 12 時間あります。$24 + ${k} = ${24 + k}$`, { unit: '時間' });
    }
    const h = r.int(1, 3);
    const m = r.int(1, 11) * 5;
    return num(`${h} 時間 ${m} 分は、何分？`, h * 60 + m, `1 時間は 60 分なので、${h} 時間は ${h * 60} 分です。$${h * 60} + ${m} = ${h * 60 + m}$`, { unit: '分' });
  },
  (r) => (r.int(0, 1)
    ? pick('「時刻」を言っているのは、どれ？', [r.pick(TIMES), ...r.shuffle(SPANS).slice(0, 2)], '時刻は、時計が指す 1 つの時です。ほかの 2 つは、時刻から時刻までの長さなので「時間」です。')
    : pick('「時間」を言っているのは、どれ？', [r.pick(SPANS), ...r.shuffle(TIMES).slice(0, 2)], '時間は、時刻から時刻までの長さです。ほかの 2 つは、時計が指す 1 つの時なので「時刻」です。')),
  // ちょうどの時をまたぐ
  (r) => {
    const h = r.int(7, 10);
    const part = r.pick(['午前', '午後']);
    const now = part === '午前' ? h : h - 6;
    const from = r.int(6, 10) * 5;
    const left = 60 - from;
    const over = r.int(1, 7) * 5;
    return num(`いまは${part} ${now} 時 ${from} 分です。${left + over} 分後の時刻は？`, [now + 1, over], `${now + 1} 時まで、あと ${left} 分です。$${left + over} − ${left} = ${over}$ なので、${part} ${now + 1} 時から ${over} 分進んで、${part} ${now + 1} 時 ${over} 分です。`, { parts: [[part, '時'], ['', '分']], fig: <Clock h={now} m={from} /> });
  },
  // 正午か、夜中の 12 時をまたぐ
  (r) => {
    if (r.int(0, 1)) {
      const [a, b] = [r.int(7, 11), r.int(1, 5)];
      return num(`午前 ${a} 時に出かけて、午後 ${b} 時に帰りました。出かけていたのは何時間？`, 12 - a + b, `正午で分けて考えます。正午まで ${12 - a} 時間、正午から ${b} 時間です。$${12 - a} + ${b} = ${12 - a + b}$`, { unit: '時間' });
    }
    const [a, b] = [r.int(8, 10), r.int(5, 7)];
    return num(`午後 ${a} 時にねて、次の日の午前 ${b} 時に起きました。ねていたのは何時間？`, 12 - a + b, `夜中の 12 時で分けて考えます。12 時まで ${12 - a} 時間、そこから ${b} 時間です。$${12 - a} + ${b} = ${12 - a + b}$`, { unit: '時間' });
  },
] satisfies Drill;
