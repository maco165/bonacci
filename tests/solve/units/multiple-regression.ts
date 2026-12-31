import type { Solve } from '../check';
import { calc, must, near, only } from './lib/calc';
import { fit, loss } from './lib/spread';
import { weights } from './lib/trials';

const num = (s: string) => Number(s.replace('−', '-'));
const xs = (p: number[][]) => p.map((v) => v[0]);
const ys = (p: number[][]) => p.map((v) => v[1]);
/** 「y = 2x_1 + 20x_2 + 10」を、気温と休日 (1 か 0) を入れると値の出る式にする */
const rule2 = (eq: string) => {
  const right = /^y = (.+)$/.exec(eq)![1].replaceAll('x_1', 'p').replaceAll('x_2', 'q');
  must(/p/.test(right) && /q/.test(right), eq);
  return (p: number, q: number) => calc(right, { p, q });
};

export default [
  // 0 度の平日から始めて、1 度ずつ上げ、最後に平日を休日に変える。式に一度に入れた値とも比べる
  ({ raw }) => {
    const [, place, kind, eq, temp, day] = /^(駅|公園)の売店で 1 日に売れる、(温かい|冷たい)飲み物の数を、\$(y = [^$]+)\$ で見積もります。\$x_1\$ は気温 \(度\)、\$x_2\$ は休日なら 1、平日なら 0 です。(−?\d+) 度の(平日|休日)は、何個の見込み？$/.exec(raw)!;
    const y = rule2(eq);
    const [degree, rest] = [y(1, 0) - y(0, 0), y(0, 1) - y(0, 0)];
    // 冷たいものは暑いほど、公園では休日ほど売れる、という場面に合う符号か
    must(degree > 0 === (kind === '冷たい') && rest > 0 === (place === '公園') && num(temp) >= 0, raw);
    let at = y(0, 0);
    for (let t = 0; t < num(temp); t++) at += degree;
    if (day === '休日') at += rest;
    must(near(at, y(num(temp), day === '休日' ? 1 : 0)) && at > 0, raw);
    return at;
  },
  // 画面に出る表の字から数を取り、3 行をぴったり通る係数を、ずれの 2 乗の和から出す。ほかが同じ 2 行の差から出した係数とも比べる
  ({ ask, fig }) => {
    must(/^表は、y = ax₁ \+ bx₂ \+ c がぴったり成り立つように作った、(3 つの部屋の例です。x₁ は広さ \(m²\)、x₂ は駅まで歩く時間 \(分\)、y は家賃 \(千円\) |3 日分の例です。x₁ は気温、x₂ は休日なら 1、平日なら 0、y は売れた数)です。a と b は？$/.test(ask), ask);
    const shop = ask.includes('3 日分');
    must((fig.head as string[]).join() === (shop ? ',気温,曜日,売れた数' : ',広さ,駅まで,家賃'), `表の見出し ${fig.head}`);
    const rows = (fig.rows as string[][]).map((row, i) => {
      const cells = (shop ? /^(\d) 日目,(\d+) 度,(平日|休日),(\d+) 個$/ : /^部屋 (\d),(\d+) m²,(\d+) 分,(\d+) 千円$/).exec(row.join());
      must(!!cells && Number(cells[1]) === i + 1, `表の ${i + 1} 行目 ${row}`);
      return [Number(cells![2]), shop ? Number(cells![3] === '休日') : Number(cells![3]), Number(cells![4])];
    });
    const [c, a, b] = weights(rows.map((r) => r[2]), rows.map((r) => r[0]), rows.map((r) => r[1]));
    must(rows.length === 3 && rows.every(([p, q, v]) => near(a * p + b * q + c, v)), `${JSON.stringify(rows)} の 3 行を通らない`);
    const pair = (same: number, other: number) => {
      const all = rows.flatMap((r, i) => rows.slice(i + 1).filter((s) => s[same] === r[same]).map((s) => (s[2] - r[2]) / (s[other] - r[other])));
      must(all.length === 1, `${JSON.stringify(rows)} に、ほかが同じ 2 行が 1 組だけあるか`);
      return all[0];
    };
    must(near(pair(1, 0), a) && near(pair(0, 1), b), JSON.stringify(rows));
    return [a, b];
  },
  // 平日 (0) と休日 (1) を式に入れた高さと、読み上げの 2 点の高さを比べる
  ({ raw, figs }) => {
    const [, eq] = /^売れた数を、\$(y = [^$]+)\$ で見積もります。\$x_1\$ は気温、\$x_2\$ は休日なら 1、平日なら 0 です。横を気温、縦を \$y\$ にしたグラフは？ 青の点線が平日、赤い線が休日です。$/.exec(raw)!;
    const y = rule2(eq);
    return only(figs.map((f) => {
      const ends = /^平日の線は (\(\d+, \d+\) と \(\d+, \d+\))、休日の線は (\(\d+, \d+\) と \(\d+, \d+\)) を通る$/.exec(f.label)!.slice(1).map((s) => [...s.matchAll(/\((\d+), (\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]));
      must(f.curves.length === 2 && f.curves[0].c === 'blue' && f.curves[0].dash === true && f.curves[1].c === 'red' && !f.curves[1].dash, f.label);
      ends.forEach(([[x1, y1], [x2, y2]], q) => must([0, 7, 15, 30].every((x) => { const v = f.curves[q].f(x); return near(v, y1 + ((y2 - y1) * (x - x1)) / (x2 - x1)) && v >= f.y[0] && v <= f.y[1]; }), `${f.label} と、図の線`));
      return ends.every((two, q) => two.every(([x, v]) => near(v, y(x, q))));
    }));
  },
  // 6 点を 1 つにまとめて、ずれの 2 乗の和がいちばん小さい直線を探す
  ({ ask, fig }) => {
    const [, up, up2] = /^図は、平日 \(青\) と休日 \(赤\) の、気温と売れた数の例です。平日どうしも、休日どうしも、1 度で (\d+) 個ずつ増えています。平日と休日を分けずに、1 本の回帰直線を引くと、傾きは (\d+) と比べて？$/.exec(ask)!.map(Number);
    const days = /^平日の点は (.+)。休日の点は (.+)$/.exec(fig.label)!.slice(1).map((s) => [...s.matchAll(/\((\d+), (\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]));
    must(up === up2 && fig.points.length === 6 && fig.segs.length === 2, ask);
    days.forEach((group, i) => {
      const color = ['blue', 'red'][i];
      const drawn = fig.points.filter((p: { c: string }) => p.c === color) as { at: number[]; name?: string }[];
      const [line] = fig.segs.filter((s: { c: string }) => s.c === color) as { a: number[]; b: number[] }[];
      const [slope, start] = fit(xs(group), ys(group));
      must(group.length === 3 && near(slope, up) && group.every(([x, y]) => near(slope * x + start, y)), `${fig.label} の ${i + 1} つ目の組は、1 度で ${up} 個ずつか`);
      must(JSON.stringify(drawn.map((p) => p.at)) === JSON.stringify(group) && drawn.filter((p) => p.name).map((p) => p.name).join() === ['平日', '休日'][i] && [line.a, line.b].every(([x, y]) => near(slope * x + start, y)), `${fig.label} と、図の点と線`);
    });
    const all = days.flat();
    const [whole] = fit(xs(all), ys(all));
    return near(whole, up) ? '同じになる' : whole > up ? '大きくなる' : '小さくなる';
  },
  // 問いのとおりの 4 日分を作り、気温の分を引いてから、平日と休日の差を出す。どちらの答えでもずれが同じで、データからは 1 つに決まらないことも見る
  ({ ask }) => {
    const [, cool, hot, more, one, two] = /^平日は (\d+) 度の日だけ、休日は (\d+) 度の日だけのデータです。売れた数の平均は、休日のほうが (\d+) 個多くなりました。気温 1 度の分が (\d+) 個だとすると、休日の分は何個？ (\d+) 個だとすると、何個？$/.exec(ask)!.map(Number);
    const [temp, rest, sold] = [[cool, cool, hot, hot], [0, 0, 1, 1], [96, 104, 97 + more, 103 + more]];
    const parts = [one, two].map((up) => { const left = sold.map((v, i) => v - up * temp[i]); const [h, c] = fit(rest, left); return { h, miss: loss(rest, left, h, c) }; });
    must(one !== two && near(parts[0].miss, parts[1].miss), ask);
    let settled = true;
    try { weights(sold, temp, rest); } catch { settled = false; }
    must(!settled, `${ask} 係数が 1 つに決まってしまう`);
    return parts.map((p) => p.h);
  },
] satisfies Solve[];
