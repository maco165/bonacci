import type { Solve } from '../check';
import { must, near, only } from './lib/calc';
import { exact, exp, ln, num, round, told } from './lib/moves';

/** 読み上げの表「0.5 の対数は −0.693」「x が −0.2 のとき 0.82」を、[x, 値] の並びにする */
const rows = (label: string, head: string, row: RegExp) => {
  must(label.startsWith(head), label);
  return label.slice(head.length).split('、').map((s) => { const m = row.exec(s); must(!!m, s); return m!.slice(1).map(num) as [number, number]; });
};
/** 表から、x の行の値を引く。ちょうど 1 行だけあるはず */
const pull = (table: [number, number][], x: number) => table[only(table.map(([v]) => Math.abs(v - x) < 1e-6))][1];

export default [
  // 倍率を出して、表を引く。表の値は、1/t の面積から出した対数と、小数第 3 位まで同じはず
  ({ ask, fig }) => {
    const [, from, to] = /^例として、資産が (\d+) 万円から (\d+) 万円になりました。対数収益率は？ 表を使ってください。対数収益率は、倍率の自然対数 logₑ x \(ln とも書く\) です。$/.exec(ask)!.map(Number);
    const table = rows(fig.label, '倍率と自然対数の表。', /^([\d.]+) の対数は (−?[\d.]+)$/);
    table.forEach(([x, v]) => must(round(ln(x), 3) === v, `log ${x} は ${v} ではなく ${ln(x)}`));
    return pull(table, to / from);
  },
  // 1 か月ずつ、額を e^r 倍にしていき、終わりの額の対数をとる。足し算でも同じになるはず
  ({ ask, fig }) => {
    must(ask === '図は、ある資産の月ごとの対数収益率の例です。4 か月を通した対数収益率は？ 負のときは、− を付けて答えてください。', ask);
    const list = told(fig).map(([, v]) => v);
    must(list.length === 4, fig.label);
    const whole = ln(list.reduce((v, r) => v * exp(r), 1));
    must(near(whole, list.reduce((a, b) => a + b, 0)), `${fig.label} ${whole}`);
    return exact(whole, 2, fig.label);
  },
  // 足してから表を引く。2 つの倍率を掛けても同じはず。表の値どうしを掛けた人にも、表でいちばん近い値がその答えになるはず
  ({ ask, fig }) => {
    const [a, b] = /^例として、対数収益率が 1 年目は (−?[\d.]+)、2 年目は (−?[\d.]+) でした。2 年で、額は何倍になった？ 表の値で答えてください。$/.exec(ask)!.slice(1).map(num);
    const table = rows(fig.label, 'e の x 乗の表。', /^x が (−?[\d.]+) のとき ([\d.]+)$/);
    table.forEach(([x, v]) => must(round(exp(x), 2) === v, `e の ${x} 乗は ${v} ではなく ${exp(x)}`));
    const times = pull(table, a + b);
    const gaps = table.map(([, v]) => Math.abs(v - pull(table, a) * pull(table, b)));
    must(round(exp(a) * exp(b), 2) === times && table[only(gaps.map((g) => near(g, Math.min(...gaps))))][1] === times, `${ask} ${fig.label}`);
    return times;
  },
  // 点線と曲線の、たての差を 3 つともくらべる。読み上げの高さで計算しても、くわしい値でも、同じ点になるはず
  ({ ask, fig, opts }) => {
    const [, which] = /^図の横は収益率 x、縦は対数収益率です。曲線は y = logₑ \(1 \+ x\)、点線は y = x です。2 つの差がいちばん(小さい|大きい)点は、収益率が何 % の点？$/.exec(ask)!;
    const points = [...fig.label.matchAll(/収益率 (−?\d+%) \((−?[\d.]+)\) で高さ約 (−?[\d.]+)/g)].map((m) => ({ name: m[1], x: num(m[2]), y: num(m[3]) }));
    const [line, curve] = fig.curves.map((c: { f: (x: number) => number }) => c.f);
    must(points.length === 3 && points.every(({ name, x, y }, i) => {
      const { at, name: shown } = fig.points[i];
      return shown === name && near(num(name.replace('%', '')) / 100, x) && near(at[0], x) && Math.abs(at[1] - ln(1 + x)) < 1e-9 && round(ln(1 + x), 3) === y && near(line(x), x) && Math.abs(curve(x) - ln(1 + x)) < 1e-9;
    }), fig.label);
    const best = (gaps: number[]) => { const edge = which === '小さい' ? Math.min(...gaps) : Math.max(...gaps); return points[only(gaps.map((g) => near(g, edge)))].name; };
    const answer = best(points.map(({ x }) => Math.abs(x - ln(1 + x))));
    must(best(points.map(({ x, y }) => Math.abs(x - y))) === answer && opts.length === 3 && points.every(({ name }) => opts.includes(name)), `${ask} ${fig.label}`);
    return answer;
  },
  // 帰りは、行きの終わりの額から始まる。対数は、行きの値の符号を逆にしても、帰りの倍率から計算しても同じはず
  ({ ask }) => {
    const [, from, to, back, rate, log] = /^例として、(\d+) 万円が (\d+) 万円になり、また (\d+) 万円に戻りました。行きの収益率は ([+−][\d.]+)%、対数収益率は (−?[\d.]+) です。帰りの収益率と、対数収益率は？$/.exec(ask)!;
    const [a, b] = [Number(from), Number(to)];
    must(back === from && near(((b - a) / a) * 100, num(rate)) && round(ln(b / a), 3) === num(log), ask);
    must(round(ln(a / b), 3) === -num(log), ask);
    return [exact(((a - b) / b) * 100, 1, ask), -num(log)];
  },
] satisfies Solve[];
