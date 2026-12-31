import { n, num, pick, type Drill } from '../lib/drill';
import { Cells, Clock } from '../lib/shapes';
import { range } from '../lib/svg';

const WEEK = ['日', '月', '火', '水', '木', '金', '土'];
/** 1 週間の 7 ます。今日に印を付ける */
const Week = ({ today }: { today: number }) => <Cells size={42} at={WEEK.map((_, i) => [i, 0])} hi={[today]} names={WEEK} label={`日曜日から土曜日までの 7 つのます。今日の${WEEK[today]}曜日に、印が付いている`} />;
/** 7 の倍数でない日数だけ */
const LATER = [30, 40, 50, 60, 80, 90, 100, 150, 200, 300, 365, 500, 1000];
/** 割る数 m と、a の組。m は素数なので、掛けて 1 になる相手が必ずいる。相手が自分自身になる 1 と m − 1 は除く */
const PAIRS = [5, 7, 11].flatMap((m) => range(2, m - 2).map((a): [number, number] => [m, a]));

export default [
  // 何日か後の曜日を、余りで決める
  (r) => {
    const [today, d] = [r.int(0, 6), r.pick(LATER)];
    const [weeks, rest] = [Math.floor(d / 7), d % 7];
    const day = (k: number) => `${WEEK[(today + k) % 7]}曜日`;
    const wrong = r.shuffle([1, 2, 3, 4, 5, 6].filter((k) => k !== rest)).slice(0, 3);
    return pick(`今日は${day(0)}です。${d} 日後は、何曜日？`, [day(rest), ...wrong.map(day)], `$${d} = 7 × ${weeks} + ${rest}$ です。7 日ごとに同じ曜日に戻るので、${d} 日後は ${rest} 日後と同じ曜日です。${day(0)}の ${rest} 日後は、${day(rest)}です。`, { fig: <Week today={today} /> });
  },
  // 余りが同じ数を選ぶ。正の数 2 つと、負の数 2 つ
  (r) => {
    const m = r.pick([5, 6, 7, 7, 8, 9]);
    const a = r.pick(range(40, 120).filter((v) => v % m));
    const [plus, minus] = [range(m, a - m), range(-2 * m, -1)];
    const hit = (v: number) => (a - v) % m === 0;
    const below = r.pick([true, false]);
    const right = r.pick((below ? minus : plus).filter(hit));
    const miss = (list: number[], k: number) => r.shuffle(list.filter((v) => !hit(v))).slice(0, k);
    const gap = `$${a} − ${right < 0 ? '(' : ''}${n(right)}${right < 0 ? ')' : ''} = ${a - right} = ${m} × ${(a - right) / m}$`;
    return pick(`${m} で割った余りが、${a} と同じ数は？ $${a} ≡ □ (mod ${m})$ の □ に入る数です。余りは、0 以上 ${m} 未満とします。`, [right, ...miss(plus, below ? 2 : 1), ...miss(minus, below ? 1 : 2)], `差が ${m} の倍数なら、余りは同じです。${gap} なので、${a} と ${n(right)} の余りは、どちらも ${a % m} です。`);
  },
  // かけ算とたし算の前に、余りに置きかえる
  (r) => {
    const m = r.pick([5, 7, 7, 9, 11]);
    const two = () => r.pick(range(20, 79).filter((v) => v % m > 1));
    const [a, b, c] = [two(), two(), two()];
    const [x, y, z] = [a % m, b % m, c % m];
    const sum = x * y + z;
    return num(`$${a} × ${b} + ${c}$ を ${m} で割った余りは？`, sum % m, `${a}、${b}、${c} を、${m} で割った余り ${x}、${y}、${z} に置きかえます。$${x} × ${y} + ${z} = ${sum}${sum < m ? `$ は ${m} より小さい` : ` ≡ ${sum % m} (mod ${m})$ な`}ので、余りは ${sum % m} です。`);
  },
  // 時計は、12 で割った余り
  (r) => {
    const hour = r.int(1, 11);
    // 12 時ちょうどになる組は、12 と 0 のどちらで答えるか迷うので出さない
    const later = r.pick(range(20, 100).filter((v) => v % 12 && (hour + v) % 12));
    const sum = hour + later;
    return num(`いま、時計は ${hour} 時ちょうどです。${later} 時間後に、短い針が指す数は？`, sum % 12, `短い針は、12 時間で 1 まわりして、同じ所に戻ります。$${hour} + ${later} = ${sum} = 12 × ${Math.floor(sum / 12)} + ${sum % 12}$ なので、短い針は ${sum % 12} を指します。`, { fig: <Clock h={hour} m={0} /> });
  },
  // わり算の代わりに掛ける数
  (r) => {
    const [m, a] = r.pick(PAIRS);
    const b = range(1, m - 1).find((v) => (a * v) % m === 1)!;
    return num(`$${a} × □ ≡ 1 (mod ${m})$ の □ に入る、1 から ${m - 1} までの整数は？`, b, `$${a} × ${b} = ${a * b} = ${m} × ${(a * b - 1) / m} + 1$ なので、□ は ${b} です。${m} で割った余りの計算では、${a} で割る代わりに、${b} を掛けられます。`);
  },
] satisfies Drill;
