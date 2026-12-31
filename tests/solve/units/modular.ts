import { numbers, type Solve } from '../check';
import { must, only } from './lib/calc';

/** n で割った余り。わり算の記号は使わず、n を引き続ける。負の数なら足し続ける */
const rest = (v: number, n: number) => { let r = v; while (r >= n) r -= n; while (r < 0) r += n; return r; };
const DAYS = [...'日月火水木金土'].map((d) => `${d}曜日`);

export default [
  // カレンダーを 1 日ずつめくる。図の印が、問いの「今日」と同じ所にあるかも見る
  ({ ask, opts, fig }) => {
    const [, today, later] = /^今日は(.曜日)です。(\d+) 日後は、何曜日？$/.exec(ask)!;
    const { label } = fig; // 読むたびに図を描くので、1 度だけ読む
    must(fig.name === 'Week' && DAYS[fig.today] === today && label === `日曜日から土曜日までの 7 つのます。今日の${today}に、印が付いている`, `${ask} ${label} ${fig.today}`);
    let at = DAYS.indexOf(today);
    for (let k = 0; k < Number(later); k++) at = at === 6 ? 0 : at + 1;
    must(new Set(opts).size === 4 && opts.every((o) => DAYS.includes(o)), opts.join(' / '));
    return DAYS[at];
  },
  // 選択肢を 1 つずつ余りに直して、もとの数の余りとくらべる
  ({ ask, opts }) => {
    const [n, v, again, by, low, high] = /^(\d+) で割った余りが、(\d+) と同じ数は？ (\d+) ≡ □ \(mod (\d+)\) の □ に入る数です。余りは、(\d+) 以上 (\d+) 未満とします。$/.exec(ask)!.slice(1).map(Number);
    must(v === again && n === by && low === 0 && high === n, ask);
    const list = opts.map((o) => { const all = numbers(o); must(all.length === 1, o); return all[0]; });
    must(new Set(list).size === 4 && !list.includes(v), `${ask} ${opts.join(' / ')}`);
    return only(list.map((o) => rest(o, n) === rest(v, n)));
  },
  // 本当の数を全部計算してから、引き続ける
  ({ ask }) => {
    const [a, b, c, n] = /^(\d+) × (\d+) \+ (\d+) を (\d+) で割った余りは？$/.exec(ask)!.slice(1).map(Number);
    return rest(a * b + c, n);
  },
  // 短い針を 1 時間ずつ進める。12 の次は 1
  ({ ask, fig }) => {
    const [h, later] = /^いま、時計は (\d+) 時ちょうどです。(\d+) 時間後に、短い針が指す数は？$/.exec(ask)!.slice(1).map(Number);
    const { label } = fig;
    must(fig.name === 'Clock' && fig.h === h && fig.m === 0 && !fig.s && label === `時計。短い針は ${h}、長い針は 12`, `${ask} ${label}`);
    let at = h;
    for (let k = 0; k < later; k++) at = at === 12 ? 1 : at + 1;
    must(at !== 12, `12 か 0 かで迷う: ${ask}`);
    return at;
  },
  // 1 から順に掛けて試す。合う数が 1 つだけかも見る
  ({ ask }) => {
    const [a, n, from, to] = /^(\d+) × □ ≡ 1 \(mod (\d+)\) の □ に入る、(\d+) から (\d+) までの整数は？$/.exec(ask)!.slice(1).map(Number);
    must(from === 1 && to === n - 1, ask);
    const fits: number[] = [];
    for (let k = from; k <= to; k++) if (rest(a * k, n) === 1) fits.push(k);
    must(fits.length === 1, `入る数が ${fits.length} つ: ${ask}`);
    return fits[0];
  },
] satisfies Solve[];
