import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { binomial, moments } from './lib/chance';
import { mean } from './lib/spread';
import { choose, redraws } from './lib/trials';

/** 棒グラフの読み上げ「11 mm 2、14 mm 2」「92 1、93 2」から、[棒の値, 単位, 高さ]。図に渡した値とも照らす */
const bars = (label: string, data: [string, number][]) => {
  const rows = label.split('。').at(-1)!.split('、').map((s) => { const [, v, unit = '', n] = /^(\d+)(?: (\S+))? (\d+)$/.exec(s)!; return { v: Number(v), unit, n: Number(n) }; });
  must(rows.length === data.length && rows.every(({ v, unit, n }, i) => data[i][0] === `${v}${unit && ` ${unit}`}` && data[i][1] === n), label);
  return rows;
};
const kept = new Map<string, number[][]>();
/** 戻しながら、同じ個数を引く引き方を全部。同じ組は 1 度だけ数え上げる */
const draws = (xs: number[]) => { const key = xs.join(); if (!kept.has(key)) kept.set(key, redraws(xs)); return kept.get(key)!; };

type P2 = [number, number];
/** 点が多角形の中にあるか。点から右へのばした線が、辺を何回横切るかで決める */
const inside = ([x, y]: P2, shape: P2[]) => shape.reduce((hit, [x1, y1], i) => { const [x2, y2] = shape[(i + 1) % shape.length]; return y1 > y !== y2 > y && x < x1 + ((x2 - x1) * (y - y1)) / (y2 - y1) ? !hit : hit; }, false);
/** 点から、多角形のふちまでの距離 */
const edge = ([x, y]: P2, shape: P2[]) => Math.min(...shape.map(([x1, y1], i) => {
  const [dx, dy] = [shape[(i + 1) % shape.length][0] - x1, shape[(i + 1) % shape.length][1] - y1];
  const t = dx || dy ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy))) : 0;
  return Math.hypot(x - x1 - t * dx, y - y1 - t * dy);
}));
/** 割合 p の面積に点を n 個打つとき、中に入る割合の標準偏差。0 個から n 個までの確率を全部使う */
const blur = (n: number, p: number) => { const chance = binomial(n, p); return Math.sqrt(moments(chance.map((_, k) => k / n), chance)[1]); };

export default [
  // 引かれた回数の分だけ値を並べ、5 個の平均を出す
  ({ ask, fig: { label, data, max } }) => {
    const [, have, draw, again, unit] = /^(\d+) \S+の.+のデータから、戻しながら (\d+) 個を引き直しました。図は、それぞれの値が引かれた回数です。引き直した (\d+) 個の平均は何 ?(\S+)？$/.exec(ask)!;
    const rows = bars(label, data);
    const drawn = rows.flatMap(({ v, n }) => Array<number>(n).fill(v));
    must(rows.length === Number(have) && new Set(rows.map((r) => r.v)).size === rows.length && drawn.length === Number(draw) && draw === again, ask);
    must(rows.every((r) => r.unit === unit && r.n <= max), label);
    return mean(drawn);
  },
  // 引き方を全部並べ、その値の無いものを数える
  ({ ask }) => {
    const [, n, list, draw, x] = /^(\d+) 個のデータ ([\d, ]+) から、戻しながら (\d+) 個を引きます。引いた順番も区別すると、引き方は全部で何通り？ そのうち、(\d+) が 1 回も入らないのは何通り？$/.exec(ask)!;
    const xs = list.split(', ').map(Number);
    must(xs.length === Number(n) && n === draw && new Set(xs).size === xs.length && xs.includes(Number(x)), ask);
    return [draws(xs).length, draws(xs).filter((got) => !got.includes(Number(x))).length];
  },
  // 割合を 100 個の値に広げ、小さい順に並べて、両端から切る
  ({ ask, fig: { label, data } }) => {
    const [cut, middle] = /。両端の (\d+)% ずつを除いた、真ん中の (\d+)% の範囲は？/.exec(ask)!.slice(1).map(Number);
    const rows = bars(label, data);
    const all = rows.flatMap(({ v, n }) => Array<number>(n).fill(v));
    must(all.length === 100 && 2 * cut + middle === 100 && rows.every(({ v }, i) => v === rows[0].v + i), label);
    const left = all.slice(cut, 100 - cut);
    // 切れ目が棒の途中にあると、範囲が 1 つに決まらない
    must(all[cut - 1] < left[0] && left.at(-1)! < all[100 - cut], `棒の途中で切れる: ${label}`);
    return [left[0], left.at(-1)!];
  },
  // 図の点が形の中にあるかを 1 つずつ調べて数える。打つ数は、中に入る割合の標準偏差が目標まで縮むまで増やす
  ({ ask, fig: { label, dots, at: shape } }) => {
    const [, side, n, goal] = /^1 辺 (\d+) cm の正方形の中に、無作為に (\d+) 個の点を打ちました。青い図形の面積は、およそ何 cm²？ また、見積もりの誤差を約(半分| 3 分の 1 )にするには、点を全部で何個打つ？$/.exec(ask)!;
    const hit = dots.filter((p: P2) => inside(p, shape)).length;
    must(new RegExp(`^1 辺 ${side} cm の正方形の中に、(青い\\S+)がある。点は全部で ${n} 個で、そのうち ${hit} 個が、\\1の中にある$`).test(label) && dots.length === Number(n), label);
    // ふちに触れた点と、重なった点は、目で数えられない
    must(dots.every((p: P2, i: number) => edge(p, shape) > 0.2 && p.every((v) => v > 0 && v < Number(side)) && dots.every((q: P2, j: number) => i === j || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.4)), label);
    const want = blur(Number(n), hit / Number(n)) * (goal === '半分' ? 1 / 2 : 1 / 3);
    let times = 1;
    while (blur(Number(n) * times, hit / Number(n)) > want * (1 + 1e-9)) times++;
    must(near(blur(Number(n) * times, hit / Number(n)), want), ask);
    return [Number(side) ** 2 * (hit / Number(n)), Number(n) * times];
  },
  ({ ask, opts }) => {
    /** 知っている選択肢だけで、合うものがちょうど 1 つか */
    const right = (yes: string, no: string[]) => only(opts.map((o) => { must(o === yes || no.includes(o), `まだ考えていない選択肢: ${o}`); return o === yes; }));
    // データを、もとの集まりの代わりにした。だから、引き直しの平均の散らばりは、取り直したときの平均の散らばりの代わり
    const what = /^(\d+) 個のデータから (\d+) 個を引き直して平均を出すのを、何度もくり返しました。平均の標準偏差は [\d.]+ です。これは、何の見積もり？$/.exec(ask);
    if (what) { must(what[1] === what[2], ask); return right(`もとの集まりから ${what[1]} 個を取り直したときの、平均の散らばり`, ['もとの集まりの、値 1 つ 1 つの散らばり', 'もとの集まりの、本当の平均', 'データをはかりまちがえた割合']); }
    // 戻さずに全部を引く選び方は 1 通り。だから平均も 1 通り
    const whole = /^平均が (\d+) の、(\d+) 個のデータがあります。戻さずに (\d+) 個を引いて平均を出すのを、くり返します。平均は？$/.exec(ask);
    if (whole) { const [m, n, k] = whole.slice(1).map(Number); must(choose(n, k).length === 1, ask); return right(`毎回、ちょうど ${m} になる`, ['引くたびに、小さくなっていく', '毎回ちがい、どんな値にもなる', `${m} のまわりに散らばる`]); }
    // 引き直しで出るのは、手もとの人の中でのちがいだけ。聞いた場所によるかたよりは、手もとのデータからは分からない
    const asked = /^(図書室|運動場|駅の前)(?:にいた|で) (\d+) 人に、.+を聞きました。町の全員の平均を知りたいので、引き直して誤差を見積もります。見積もりに入らないずれは？$/.exec(ask);
    if (asked) {
      const [who, thing] = { 図書室: ['本をよく読む人', '読書時間'], 運動場: ['よく運動する人', '運動時間'], 駅の前: ['電車によく乗る人', '乗る回数'] }[asked[1]]!;
      return right(`${who}に、かたよっていることによるずれ`, [`${asked[2]} 人だけに聞いたことによるずれ`, `人によって、${thing}がちがうことによるずれ`]);
    }
    // となりの日とつながっているデータは、1 個ずつ引くと、つながりが壊れる。無作為に選んだものと、さいころは、1 つ 1 つに関係が無い
    if (ask === 'データを 1 個ずつ、戻しながら引き直します。この方法が、そのままでは合わないのは、どのデータ？') return only(opts.map((o) => {
      const linked = /^\d+ 日続けてはかった、(毎日の湿度|毎日の気温|川の水位)$/.test(o);
      must(linked !== /^(無作為に選んだ \d+ (人の身長|軒の家の、部屋の数)|さいころを \d+ 回投げて出た目)$/.test(o), `まだ考えていない選択肢: ${o}`);
      return linked;
    }));
    // 引き方を全部並べても、平均の散らばりは、データだけで決まる 1 つの数。引き直す回数では変わらない
    const more = /^(\d+) 個のデータで、引き直す回数を (\d+) 回から (\d+) 回に増やしました。もとの集まりの平均を見積もる誤差は？$/.exec(ask);
    if (more) { must(Number(more[3]) > Number(more[2]), ask); return right(`小さくならない。データは ${more[1]} 個のままだから`, ['回数に反比例して、小さくなる', '引き直すたびに、大きくなっていく', '回数の平方根に反比例して、小さくなる']); }
    // 平均を全部出して、いちばん大きいものを見る
    const [, list, n, k, line] = /^([\d, ]+) の (\d+) 個から、戻しながら (\d+) 個を引き直します。平均が (\d+) より大きくなることは？$/.exec(ask)!;
    const xs = list.split(', ').map(Number);
    must(xs.length === Number(n) && n === k, ask);
    const top = Math.max(...draws(xs).map(mean));
    must(top <= Number(line), `${ask} いちばん大きい平均は ${top}`);
    return right(`無い。いちばん大きくても ${top} だから`, ['ある。何回も引けば、いつかは出るから', 'ある。もとの集まりには、もっと大きい値もあるから']);
  },
] satisfies Solve[];
