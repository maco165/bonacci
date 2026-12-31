import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { choose } from './lib/trials';

const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
/** 人数と割合 (%) を、1 人ずつの 1 (できた) と 0 (できなかった) の列にする。1 人の端数が出る表になっていないかも見る */
const people = (size: number, rate: number): number[] => {
  const yes = (size * rate) / 100;
  must(size > 0 && near(yes, Math.round(yes)), `${size} の ${rate}% が、端数になる`);
  return Array.from({ length: size }, (_, i) => (i < Math.round(yes) ? 1 : 0));
};
const percent = (list: number[]) => Math.round(mean(list) * 100 * 1e6) / 1e6;
/** やさしいほうと難しいほうの呼び名、数えるもの、率の呼び名 */
const SCENES = [
  { easy: 'やさしい問題', hard: '難しい問題', short: ['やさしい', '難しい'], count: '解いた数', unit: '問', rate: '正答率', who: ['A さん', 'B さん'] },
  { easy: '近くからのシュート', hard: '遠くからのシュート', short: ['近く', '遠く'], count: '打った数', unit: '本', rate: '成功率', who: ['A さん', 'B さん'] },
  { easy: '軽い患者', hard: '重い患者', short: ['軽い患者', '重い患者'], count: '受け入れた数', unit: '人', rate: '治った割合', who: ['A 病院', 'B 病院'] },
];
const sceneOf = (ask: string) => SCENES[only(SCENES.map((s) => ask.includes(s.hard)))];

/** 選択肢のことがらが、何を動かすか */
const MOVES: Record<string, string[]> = {
  雨: ['かさを持つ人', '電車が遅れる'], かさの値段: ['かさを持つ人'], 線路の長さ: ['電車が遅れる'], 駅の名前: [],
  たばこを吸う習慣: ['コーヒーをよく飲む人', '肺の病気'], カップの大きさ: ['コーヒーをよく飲む人'], 豆の産地: ['コーヒーをよく飲む人'], 病院の広さ: [],
  国の豊かさ: ['テレビの多い国', '寿命'], 番組の長さ: ['テレビの多い国'], 国の名前の長さ: [], 時差: [],
  人口: ['図書館が多い市', '交通事故の件数'], 図書館が開く時間: ['図書館が多い市'], 信号の色: ['交通事故の件数'], 本の厚さ: [],
  患者の病気の重さ: ['大きな病院', '亡くなる患者の割合'], 待合室の広さ: ['大きな病院'], 受付の時間: [], 建物の色: [],
  年れい: ['孫がいる人', '血圧', '足が大きい小学生', '漢字'], 血圧計の大きさ: ['血圧'], 孫の名前: [], 家の階数: [],
  くつの値段: ['足が大きい小学生'], 漢字の画数: ['漢字'], 好きな給食: [],
  もともとの苦手さ: ['家庭教師が付いた子', 'テストの点'], テストの曜日: ['テストの点'], 教科書の厚さ: [], 机の広さ: [],
  寒さ: ['手ぶくろをする人', 'かぜの人'], 手ぶくろの色: ['手ぶくろをする人'], かぜ薬の値段: [], 月の日数: [],
  火事の大きさ: ['消防車が多く来た火事', '被害'], 家具の値段: ['被害'], 消防車の色: [], サイレンの音: [],
};

/** 6 人のうち 3 人は、もともと結果が 1 だけよい。3 人ずつに分ける 20 通りの、2 つの組の結果の差。effect は、本当の効き目 */
const SIX = [1, 1, 1, 0, 0, 0];
const SPLITS = choose(6, 3);
const gap = (mine: number[], effect: number) => mean(mine.map((i) => SIX[i] + effect)) - mean(SIX.filter((_, i) => !mine.includes(i)));
/** 選びかたで、もともとよい人が、ほかの人の何倍選ばれやすいか。くじだけが、だれでも同じ */
const PULL = (way: string) => (way === 'くじで決める' ? 1 : /手を挙げてもらう$|^早く来た人から選ぶ$/.test(way) ? 3 : 1000);
/** その選びかたでの、効き目が無いときの差の平均。0 なら、もともとのちがいが、どちらの組にもかたよらない */
const lean = (pull: number) => { const w = SPLITS.map((mine) => pull ** mine.filter((i) => SIX[i]).length); return SPLITS.reduce((s, mine, k) => s + w[k] * gap(mine, 0), 0) / w.reduce((s, v) => s + v, 0); };

export default [
  // 1 人ずつの 0 と 1 の列をつないで、平均を取る
  ({ ask, fig }) => {
    const s = sceneOf(ask);
    const { label } = fig;
    must(ask === `${s.easy}と${s.hard}の表です。2 つを合わせた${s.rate}は何 %？`, ask);
    const [, a, p, b, q] = new RegExp(`^${s.count}と${s.rate}の表。${s.short[0]}は (\\d+) ${s.unit}で (\\d+)%、${s.short[1]}は (\\d+) ${s.unit}で (\\d+)%$`).exec(label)!.map(Number);
    must(fig.sizes.join() === [a, b].join() && fig.rates.join() === [p, q].join() && a !== b, `${label} ${fig.sizes} ${fig.rates}`);
    const all = percent([...people(a, p), ...people(b, q)]);
    // 率をそのまま平均した数や、片方の率と同じになると、まちがえたやり方でも当たってしまう
    must(![(p + q) / 2, p, q].includes(all), `${label} の答えが、率の平均と同じ`);
    return all;
  },
  // 100 人を、図の読み上げの両端 (全部がやさしい・全部が難しい) の率で並べる。線の上の点とも同じか見る
  ({ ask, fig }) => {
    const s = sceneOf(ask);
    const { label } = fig;
    const [, ...shares] = new RegExp(`^図は、${s.hard}の割合を変えたときの、合わせた${s.rate}です。${s.hard}の割合は、${s.who[0]}が (\\d+)%、${s.who[1]}が (\\d+)% でした。合わせた${s.rate}は？$`).exec(ask)!.map(Number);
    const ends = s.who.map((who) => new RegExp(`${who}の線は、0% で (\\d+)%、100% で (\\d+)%。`).exec(label)!.slice(1).map(Number));
    must(label.startsWith(`${s.hard}の割合と、合わせた${s.rate}のグラフ。`) && label.endsWith('どちらもまっすぐ下がる') && fig.names.join() === `${s.hard}の割合 (%),${s.rate} (%)`, label);
    return shares.map((hard, k) => {
      const all = percent([...people(100 - hard, ends[k][0]), ...people(hard, ends[k][1])]);
      const line = fig.curves[k];
      must(line.name === s.who[k] && [0, 100].every((x, i) => near(line.f(x), ends[k][i])) && near(line.f(hard), all), `${label} の ${s.who[k]} の線は、${hard}% で ${line.f(hard)}`);
      // 読み取る点は、図のます目の線の上にある
      must(all % fig.grid[1] === 0 && hard % fig.grid[0] === 0, `${s.who[k]} の ${hard}% の点が、ます目の線の上に無い`);
      return all;
    });
  },
  // 表を 1 人ずつの列に戻し、選択肢の文が、表で本当かを 1 つずつ見る
  ({ ask, opts, fig }) => {
    const s = sceneOf(ask);
    const { label } = fig;
    const rows = s.who.map((who) => {
      const [, a, x, b, y, n, z] = new RegExp(`${who}は、${s.short[0]} (\\d+) ${s.unit}中 (\\d+)、${s.short[1]} (\\d+) ${s.unit}中 (\\d+)、合計 (\\d+) ${s.unit}中 (\\d+)`).exec(label)!.map(Number);
      must(a + b === n && x + y === z, label);
      return { easy: percent(people(a, (x / a) * 100)), hard: percent(people(b, (y / b) * 100)), share: b / n, all: percent(people(n, (z / n) * 100)), n };
    });
    // 図に渡した値は、強いほう (どちらの率も高いほう) から順
    must([fig.strong, 1 - fig.strong].every((who, i) => rows[who].easy === fig.rates[i][0] && rows[who].hard === fig.rates[i][1] && near((1 - rows[who].share) * rows[who].n, fig.easy[i])), `${label} ${fig.easy}`);
    const [, up, down] = new RegExp(`^${s.easy}でも${s.hard}でも、${s.rate}は (.+)が上です。合わせると (.+)が上になるのは、なぜ？$`).exec(ask)!;
    const [win, lose] = [up, down].map((who) => rows[s.who.indexOf(who)]);
    must(win.easy > lose.easy && win.hard > lose.hard && win.all < lose.all, `${ask} ${label}`);
    // 難しいほうの割合を同じにすると、逆転は消える
    const same = (r: typeof win, hard: number) => percent([...people(100 - hard, r.easy), ...people(hard, r.hard)]);
    const flips = [10, 20, 30, 40, 50, 60, 70, 80, 90].some((hard) => same(win, hard) <= same(lose, hard));
    must(!flips, `${label} は、割合をそろえても逆転が残る`);
    const of = (who: string) => { const k = s.who.indexOf(who); must(k >= 0, who); return [rows[k], rows[1 - k]]; };
    return only(opts.map((o) => {
      if (o === '合わせた率は、いつも逆の順番になるから') return flips;
      const [, who, what] = /^(.+?)は、(.+)から$/.exec(o)!;
      const [me, other] = of(who);
      if (what === `${s.hard}の割合が大きい`) return me === win && me.share > other.share;
      if (what === `${s.hard}の${s.rate}が高い`) return me.hard > other.hard;
      must(what === `${s.count}の合計が少ない`, o);
      return me.n < other.n;
    }));
  },
  // 1 つ目と 2 つ目の、両方を動かすものを選ぶ
  ({ ask, opts }) => {
    const [, first, second] = /^「(.+)ほど、(.+)」という関係がありました。両方に関わる、別の原因として考えられるのは？$/.exec(ask)!;
    return only(opts.map((o) => { must(o in MOVES, `${o} が、何を動かすかの表に無い`); return [first, second].every((side) => MOVES[o].some((thing) => side.includes(thing))); }));
  },
  // 6 人を 3 人ずつに分ける 20 通りを全部並べて、選択肢の文が本当かを見る
  ({ ask, opts }) => {
    const none = SPLITS.map((mine) => gap(mine, 0));
    const real = mean(SPLITS.map((mine) => gap(mine, 2)));
    const TRUE: [RegExp, boolean][] = [
      [/^気づいていないちがいも、両方の組に散らばるから$/, near(mean(none), 0)],
      [/^2 つの組の結果が、同じになるから$/, none.every((d) => near(d, 0))],
      [/^効き目が、大きくなるから$/, real > 2 + 1e-9],
      [/^人数が少なくても、必ず正しい答えが出るから$/, none.every((d) => near(d, 0))],
      [/^くじで分けたので、必ず効き目がある$/, none.every((d) => near(d, 0))],
      [/^くじで分けたので、原因は調べられない$/, !near(real, 2)],
      [/人が、偶然、片方に集まったかもしれない$/, none.some((d) => Math.abs(d) >= 1)],
    ];
    if (/分けて比べます。.+の決め方で、いちばんよいのは？$/.test(ask)) return only(opts.map((o) => near(lean(PULL(o)), 0)));
    must(/をくじで決めます。くじにする、いちばんの理由は？$|^.+ 6 人をくじで 3 人ずつに分けて、.+を比べると、差が出ました。まず考えることは？$/.test(ask), ask);
    return only(opts.map((o) => TRUE[only(TRUE.map(([like]) => like.test(o)))][1]));
  },
] satisfies Solve[];
