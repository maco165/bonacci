import type { Solve } from '../check';
import { walk } from './lib/arrows';
import { crossings, fnOf, maths, must, near, only, read, real, slope } from './lib/m3c';

type F = (x: number) => number;
const num = (s: string) => Number(s.replace('−', '-'));
/** 「y′ = −0.1(y − 40)」のとおりに、始めの値から短い時間ずつ進めた、t の時刻の値 */
const along = (eq: string, start: number): F => { const speed = fnOf(eq, 'y'); return (t) => walk((_, y) => speed(y), start, t, 80); };
/** 答えが 1 つだけある所 */
const one = (all: number[], what: string) => { must(all.length === 1, `${what} 合う所が ${all.length} つある`); return all[0]; };

/** グラフの説明を読んで、描いた線が、そのとおりの形と高さかを確かめる */
const told = ({ label, ...g }: { label: string; x: number[]; y: number[]; curves: { f: F; from?: number; to?: number }[] }) => {
  const [, way, goal, steeper, start, t, about, high] = /^右(上|下)がりの(?:直線|曲線で、傾きが(?:ゆるくなり、(\d+) に近づく|(急になっていく)))。高さは、t = 0 で (\d+)、t = (\d+) で ?(約 )?(\d+)$/.exec(label)!;
  const [{ f, from, to }, ...more] = g.curves;
  const ts = Array.from({ length: 13 }, (_, i) => (g.x[1] * i) / 12);
  const steps = ts.slice(1).map((v, i) => (f(v) - f(ts[i])) * (way === '上' ? 1 : -1));
  const grow = steps.slice(1).map((v, i) => v - steps[i]);
  must(!more.length && from === undefined && to === undefined && steps.every((v) => v > 0), `向きがちがう線: ${label}`);
  must(goal ? grow.every((v) => v < -1e-9) && near(f(60 * Number(t)), Number(goal)) : steeper ? grow.every((v) => v > 1e-9) : grow.every((v) => Math.abs(v) < 1e-9), `曲がり方がちがう線: ${label}`);
  must(near(f(0), Number(start)) && Math.abs(f(Number(t)) - Number(high)) < (about ? 0.5 : 1e-9) && ts.every((v) => f(v) >= g.y[0] && f(v) <= g.y[1]), `高さがちがう線: ${label}`);
  return { label, f, ts, start: Number(start), t: Number(t), high: Number(high) };
};

export default [
  ({ raw }) => {
    // 問いのとおりに、1 分ごとに、いまの速さの分だけ減らす
    const steps = /^お茶と部屋の温度差 \$y\$ 度は、\$(y′ = [^$]+)\$ に従います \(\$t\$ の単位は分\)。いまの差は (\d+) 度です。1 分間は速さが変わらないとして、1 分ずつ計算すると、(\d) 分後の差は何度？$/.exec(raw);
    if (steps) { const speed = fnOf(steps[1], 'y'); let y = num(steps[2]); for (let k = 0; k < num(steps[3]); k++) y += speed(y) * 1; return y; }
    // 温度計で測るように、お茶の温度の、いまの前後のごく短い時間での変わり方を見る
    const [, room, tea, eq] = /^室温 (\d+) 度の部屋に、(\d+) 度のお茶があります。\$t\$ 分後の部屋との差 \$y\$ 度は、\$(y′ = [^$]+)\$ に従います。いま、1 分に何度の速さで冷めている？$/.exec(raw)!;
    const gap = along(eq, num(tea) - num(room));
    return -slope((t) => num(room) + gap(t), 0);
  },
  // 問いに書いた近い値と、くわしい値の両方で求めて、同じ答えになるかを見る
  ({ raw }) => {
    const y = fnOf(maths(raw).find((s) => s.startsWith('y = '))!, 't');
    const power = fnOf(/e\^\{(−[\d.]+t)\}/.exec(raw)![1], 't');
    const half = /^お茶と部屋の温度差は、\$t\$ 分後に \$y = [^$]+\$ 度です。差が始めの半分になるのは、約何分後？ \$log_e 2 ≒ ([\d.]+)\$ として、小数第 1 位まで答えます。$/.exec(raw);
    if (half) {
      must(Math.abs(Math.E ** num(half[1]) - 2) < 1e-3, `${raw} e の ${half[1]} 乗は ${Math.E ** num(half[1])}`);
      const [exact, rough] = [crossings((t) => y(t) - y(0) / 2, 0, 100), crossings((t) => power(t) + num(half[1]), 0, 100)].map((all) => Math.round(one(all, raw) * 10) / 10);
      must(exact === rough, `${raw} くわしい値なら ${exact}、近い値なら ${rough}`);
      return exact;
    }
    const [, room, to, given, value] = /^室温 (\d+) 度の部屋で、お茶と部屋の温度差は、\$t\$ 分後に \$y = [^$]+\$ 度です。(\d+) 分後のお茶は約何度？ \$e\^\{(−[\d.]+)\} ≒ ([\d.]+)\$ として、四捨五入した整数で答えます。$/.exec(raw)!;
    must(near(power(num(to)), num(given)) && Math.abs(Math.E ** num(given) - num(value)) < 5.01e-4, `${raw} ${to} 分後の指数は ${power(num(to))}`);
    const [exact, rough] = [y(num(to)), y(0) * num(value)].map((gap) => Math.round(num(room) + gap));
    must(exact === rough, `${raw} くわしい値なら ${exact}、近い値なら ${rough}`);
    return exact;
  },
  // 図の 2 点を通るように k を探してから、描かれていない先まで進める
  ({ raw, fig }) => {
    const [, start, t1, y1] = /^右下がりの曲線。差 y は、t = 0 で (\d+)、t = (\d+) で (\d+)。その先は、かかれていない$/.exec(fig.label)!.map(Number);
    const k = one(crossings((v) => walk((_, y) => -v * y, start, t1, 60) - y1, 0, 1, 40), fig.label);
    const on = (y: number, t: number) => walk((_, v) => -k * v, y, t, 60);
    const [{ f, to }, ...more] = fig.curves as { f: F; to: number }[];
    must(!more.length && to > t1 && [0, 0.3, 0.7, 1].every((p) => near(f(p * to), on(start, p * to), 1e-6)) && fig.points.length === 1 && fig.points[0].at.join() === [t1, y1].join(), `図の線が、説明とちがう: ${fig.label}`);
    const [, later, down] = /^図は、お茶と部屋の温度差 \$y\$ 度のグラフの、始めの部分です。\$y′ = −ky\$ \(\$k\$ は正の数\) に従うとき、(?:(\d+) 分後の差は何度？|差が (\d+) 度になるのは何分後？)$/.exec(raw)!.map(Number);
    if (later) { must(later > to, `${raw} 図の線を読めば、答えになる`); return on(start, later); }
    // 半分ずつの時間で進めて、またいだ所の中をさがす
    let [t, y] = [0, start];
    for (let next = on(y, 0.5); next > down; next = on(y, 0.5)) [t, y] = [t + 0.5, next];
    const at = t + one(crossings((s) => on(y, s) - down, 0, 0.5, 4), raw);
    must(at > to, `${raw} 図の線を読めば、答えになる`);
    return at;
  },
  // 線のどこを見ても、傾きが、方程式の言う速さになっている図
  ({ raw, figs }) => {
    const [, eq, y0] = /^\$(y′ = [^$]+)\$ で、\$t = 0\$ のとき \$y = (\d+)\$ です。合うグラフは？$/.exec(raw)!;
    const speed = fnOf(eq, 'y');
    const seen = figs.map((g) => told(g as unknown as Parameters<typeof told>[0]));
    const [{ ts, t }] = seen;
    must(new Set(seen.map((g) => g.label)).size === 4 && new Set(figs.map((g) => JSON.stringify([g.x, g.y, g.xt, g.yt]))).size === 1 && seen.every((g) => g.t === t), `目もりのちがう図がある: ${raw}`);
    // 図の左の端から右の端まで、方程式のとおりに進める
    const path = [num(y0)];
    for (let i = 1; i < ts.length; i++) path.push(walk((_, y) => speed(y), path[i - 1], ts[i] - ts[i - 1], 12));
    const fits = seen.map(({ f }) => ts.every((v, i) => near(f(v), path[i], 1e-6) && near(slope(f, v), speed(f(v)), 1e-6)));
    // 図を見ずに、説明の高さだけを聞いても、同じ図に決まるか
    const now = along(eq, num(y0))(t);
    const heard = seen.map(({ start, high }) => start === num(y0) && Math.abs(now - high) <= 0.5);
    must(only(fits) === only(heard), `説明だけでは決まらない: ${raw}`);
    return only(fits);
  },
  ({ raw }) => {
    // Ce^{at} は、同じ時間がたつごとに同じ倍になる。1 分と 4 分での倍率から a を出す
    const form = /^\$(y′ = [^$]+)\$ で、\$t = 0\$ のとき \$y = (\d+)\$ です。解を \$y = Ce\^\{at\}\$ と書くと、\$C\$ と \$a\$ は？$/.exec(raw);
    if (form) {
      const y = along(form[1], num(form[2]));
      const [a, b] = [1, 4].map((t) => Math.log(y(t) / y(0)) / t);
      must(near(a, b) && [0.5, 3].every((t) => near(y(t), real('Ce^{at}', { C: y(0), a, t }))), raw);
      return [y(0), a];
    }
    const [, eq, from, y0, to] = /^\$(\{dy\|dx\} = [^$]+)\$ \(\$y > 0\$\) で、\$x = (\d+)\$ のとき \$y = (\d+)\$ です。\$x = (\d+)\$ のときの \$y\$ は？$/.exec(raw)!;
    must(num(from) === 0, raw);
    const right = read(eq.split(' = ')[1]);
    const y = walk((x, v) => right({ x, y: v })[0], num(y0), num(to), 300);
    must(y > 0, `${raw} 途中で y が 0 になる`);
    return y;
  },
] satisfies Solve[];
