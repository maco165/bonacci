import type { Asked, Solve } from '../check';
import { calc, maths, must, near, only } from './lib/calc';
import { along, form, shown } from './lib/money';
import { worth, yieldOf } from './lib/prices';

/** 1 年ごとに each 万円を years 回、いちばん後の回には 100 万円も受け取る約束の、年ごとの額 */
const bond = (each: number, years: number) => Array.from({ length: years }, (_, i) => each + (i === years - 1 ? 100 : 0));
/** 「1 年ごとに 3 万円を 5 回、5 年後に 100 万円も受け取る」の年ごとの額。回数と満期の年は同じ */
const PROMISE = String.raw`1 年ごとに ([\d.]+) 万円を (\d+) 回、(\d+) 年後に 100 万円も受け取る債券`;
const promised = (ask: string) => {
  const [, each, times, years] = new RegExp(PROMISE).exec(ask)!.map(Number);
  must(times === years, `受け取る回数と、満期の年がちがう: ${ask}`);
  return bond(each, years);
};
/** ちょうど whole か。図や近い値から読むので、少しのずれは許す */
const whole = (v: number, gap: number, what: string) => { must(Math.abs(v - Math.round(v)) < gap, `${v} は、整数からずれている: ${what}`); return Math.round(v); };
/** 図の曲線の高さを、左の端から右の端まで並べる */
const heights = (f: Asked['fig']) => along(f.curves[0].f, f.curves[0].from ?? f.x[0], f.curves[0].to ?? f.x[1]);
const known = new Map<string, unknown>();
const once = <T>(key: string, make: () => T) => { if (!known.has(key)) known.set(key, make()); return known.get(key) as T; };
/** 図の曲線の高さと、その動きを言葉にしたもの。同じ問いの、同じ曲線なら、1 度だけ計算する */
const read = (ask: string, f: Asked['fig']) => once(`${ask} ${f.label} ${f.curves[0].f(2.3)} ${f.curves[0].f(7.1)}`, () => { const drawn = heights(f); return { drawn, shape: form(drawn) }; });

export default [
  // 2 年後の額を 1 年戻し、1 年後の額と合わせて、もう 1 年戻す
  ({ ask, raw }) => {
    const [, one, two, rate] = /^債券は、決まった日に決まった額を受け取る約束です。1 年後に ([\d.]+) 万円、2 年後に ([\d.]+) 万円を受け取る債券を、年 (\d+)% で割り引くと、いまの値段は何万円？ \S+ = [\d.]+ です。$/.exec(ask)!.map(Number);
    const [power, value] = maths(raw)[0].split(' = ').map((s) => calc(s));
    must(near(power, value) && near(power, (1 + rate / 100) * (1 + rate / 100)), `問いに書いた値がちがう: ${ask}`);
    return worth([one, two], rate);
  },
  // 値段から率をはさむ。図の曲線も、1 年ずつ戻した値段と合っているか見る
  ({ ask, fig }) => {
    const price = Number(/^図は、.+の、割り引く率と値段のグラフです。([\d.]+) 万円で買うときの利回り \(値段から逆に求めた率\) は、年約何 %？整数で答えます。$/.exec(ask)![1]);
    const flows = promised(ask);
    const { label } = fig;
    const [, list, line] = /^横が割り引く率、縦が値段のグラフ。右下がりの曲線で、(.+)。([\d.]+) の高さに、横の点線$/.exec(label)!;
    const told = list.split('、').map((s) => /^(\d+)% で約 ([\d.]+)$/.exec(s)!.slice(1).map(Number));
    must(told.length === 11 && told.every(([r, v], i) => r === i && shown(v, worth(flows, r)) && near(fig.curves[0].f(r), worth(flows, r))), `説明か曲線の値段がちがう: ${label}`);
    must(form(heights(fig)).startsWith('右下がりの曲線。はじめに速く減り'), `曲線の形がちがう: ${label}`);
    // 点線と、点線に付けた字
    const [dash, word] = fig.segs;
    must(Number(line) === price && dash.a[1] === price && dash.b[1] === price && dash.a[0] === fig.x[0] && dash.b[0] === fig.x[1] && word.name === `${price} 万円` && price > fig.y[0] && price < fig.y[1], `点線の高さがちがう: ${ask}`);
    const rate = whole(yieldOf(flows, price), 0.02, ask);
    // 説明を聞いて選んでも、同じ率になる
    must(told.filter(([, v]) => v === price).length === 1 && told.find(([, v]) => v === price)![0] === rate, `説明から決まらない: ${label}`);
    // 横に 2 目もりおきの字しか無くても、となりの率の高さとは、図の高さの 1.5% より大きくはなれている
    must([rate - 1, rate + 1].every((r) => Math.abs(worth(flows, r) - price) > 0.015 * (fig.y[1] - fig.y[0])), `となりの率と、高さで見分けにくい: ${ask}`);
    return rate;
  },
  // 率を少しずつ上げて、縦の数を並べ、その動きを言葉にする
  ({ ask, figs }) => {
    const flows = promised(ask);
    const [years, what] = new RegExp(`^${PROMISE}があります。約束は守られるとします。横を割り引く率、縦を「(いまの値段|\\d+ 年間に受け取る額の合計)」にしたグラフは？$`).exec(ask)!.slice(3);
    must(what === 'いまの値段' || what.startsWith(`${years} 年間`), `足し合わせる年数が、満期とちがう: ${ask}`);
    const rates = along((r) => r, 0, 10);
    const real = rates.map((r) => (what === 'いまの値段' ? worth(flows, r) : flows.reduce((s, v) => s + v, 0)));
    figs.forEach((f) => must(read(ask, f).shape === f.label, `図と説明がちがう: ${f.label}`));
    const shape = form(real);
    const at = only(figs.map((f) => f.label === shape));
    // 選んだ図の曲線は、本当の値を、同じ割合で縮めたもの
    const { drawn } = read(ask, figs[at]);
    must(drawn.every((v, i) => near(v / drawn[0], real[i] / real[0])), `図の曲線が、本当の値の形とちがう: ${ask} ${drawn.map((v) => v.toFixed(2))} / ${real.map((v) => v.toFixed(2))}`);
    return at;
  },
  // 値段から率をはさむ
  ({ ask }) => {
    const two = /^2 年後に ([\d.]+) 万円だけを受け取る約束を、いま (\d+) 万円で買います。途中の受け取りはありません。毎年同じ率で増えると考えると、利回りは年何 %？$/.exec(ask)?.slice(1).map(Number);
    if (two) return yieldOf([0, two[0]], two[1]);
    const [, extra, price] = /^満期まで、あと 1 年の債券があります。1 年後に、利息の ([\d.]+) 万円と、元の 100 万円を受け取ります。いま ([\d.]+) 万円で買うと、利回りは年何 %？$/.exec(ask)!.map(Number);
    return yieldOf([extra + 100], price);
  },
  // 問いの値段を計算し直し、選択肢の 1 つずつが本当かを、受け取る額・年数・割る数から決める
  ({ ask, opts }) => {
    const flows = promised(ask);
    const total = flows.reduce((s, v) => s + v, 0);
    const kept = /債券を、100 万円で買いました。すぐあとに率が変わり、値段は約 ([\d.]+) 万円になりました。売らずに (\d+) 年後の満期まで持ち、約束が守られるとき、受け取る額は？$/.exec(ask);
    if (kept) {
      must(Number(kept[2]) === flows.length, `満期の年がちがう: ${ask}`);
      // 書いてある値段は、もとの率から 1 ポイントか 2 ポイント動いた率の値段
      const price = Number(kept[1]);
      const [before, after] = [whole(yieldOf(flows, 100), 1e-6, ask), whole(yieldOf(flows, price), 0.03, ask)];
      must(before !== after && Math.abs(after - before) <= 2 && shown(price, worth(flows, after)), `値段がちがう: ${ask}`);
      // 約束が守られれば、受け取るのは flows のとおり
      const TRUE: Record<string, boolean> = { 'はじめに約束した額と同じ': true, 'はじめに約束した額より少ない': false, 'はじめに約束した額より多い': false, [`値段と同じ、約 ${price} 万円だけ`]: near(total, price) };
      return only(opts.map((o) => { must(o in TRUE, `まだ考えていない選択肢: ${o}`); return TRUE[o]; }));
    }
    const m = new RegExp(`^${PROMISE}があります。割り引く率が年 (\\d+)% から (\\d+)% に(上がる|下がる)と、いまの値段は、([\\d.]+) 万円から約 ([\\d.]+) 万円に(上がり|下がり)ます。なぜ？$`).exec(ask)!;
    const [each, years, from, to, was, now] = [1, 3, 4, 5, 7, 8].map((k) => Number(m[k]));
    must(near(worth(flows, from), was) && shown(now, worth(flows, to)) && (m[6] === '上がる') === to > from && (m[9] === '上がり') === now > was && to > from !== now > was, `率か値段がちがう: ${ask}`);
    // 率が変わっても、はじめの約束 (額と年数) は動かない。動くのは、割る数だけ
    const TRUE: Record<string, boolean> = {
      '受け取る額は同じで、割る数が大きくなるから': (1 + to / 100) ** years > (1 + from / 100) ** years,
      '受け取る額は同じで、割る数が小さくなるから': (1 + to / 100) ** years < (1 + from / 100) ** years,
    };
    for (const v of ['増える', '減る']) TRUE[`${years} 年後に受け取る 100 万円が、${v}から`] = false;
    for (const v of ['多く', '少なく']) TRUE[`毎年受け取る ${each} 万円が、${v}なるから`] = false;
    for (const v of ['長く', '短く']) TRUE[`満期までの年数が、前より${v}なるから`] = false;
    return only(opts.map((o) => { must(o in TRUE, `まだ考えていない選択肢: ${o}`); return TRUE[o]; }));
  },
] satisfies Solve[];
