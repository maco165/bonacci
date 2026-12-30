import type { Asked, Solve } from '../check';
import { must, near, only } from './lib/calc';
import { cov, made, mean, spread } from './lib/spread';

const num = (s: string) => Number(s.replace('−', '-'));
/** 読み上げの説明にある「(1, 3)、(2, 4)」から、x の列と y の列。部品に渡した点と同じかも見る */
const columns = (fig: Asked['fig']) => {
  const points = [...fig.label.matchAll(/\((\d+(?:\.\d+)?), (\d+(?:\.\d+)?)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  must(JSON.stringify(points) === JSON.stringify(fig.points) && fig.label.includes(`点は ${points.length} 個`), fig.label);
  return [points.map((p) => p[0]), points.map((p) => p[1])];
};
const plus = (x: number[], y: number[]) => x.map((v, i) => v + y[i]);

export default [
  // 平均を使わず、2 点ずつの組から出す
  ({ ask, fig }) => {
    const [x, y] = columns(fig);
    const [, n, mx, my] = /^散布図の (\d+) 点で、x の平均は (\d+)、y の平均は (\d+) です。x と y の共分散は？$/.exec(ask)!.map(Number);
    must(x.length === n && near(mean(x), mx) && near(mean(y), my), `${ask} 平均は ${mean(x)} と ${mean(y)}`);
    return cov(x, y);
  },
  // 問いのとおりのデータを作り、1 つずつ足してから散らばりを測る
  ({ ask }) => {
    const [, sx, sy, r] = /^x の標準偏差は (\d+)、y の標準偏差は (\d+)、相関係数は (−?[\d.]+) です。共分散と、x \+ y の分散は？$/.exec(ask)!.map(num);
    const [x, y] = made(sx, sy, r);
    must(near(spread(x), sx) && near(spread(y), sy), ask);
    return [cov(x, y), cov(plus(x, y), plus(x, y))];
  },
  ({ ask }) => {
    const [, sx, sy] = /^標準偏差が ([\d.]+) の x と、([\d.]+) の y を足します。相関係数が 1, 0, −1 のとき、x \+ y の標準偏差は、それぞれいくつ？$/.exec(ask)!.map(num);
    return [1, 0, -1].map((r) => { const [x, y] = made(sx, sy, r); return spread(plus(x, y)); });
  },
  ({ ask, fig, opts, figs }) => {
    // 5 つの高さを 1 つずつ足して、和の散らばりが 1 つだけいちばん小さい組
    if (figs.length) {
      must(ask === '2 つの値の動きを、青と赤の折れ線にしました。2 つを足したときの揺れが、いちばん小さい組は？', ask);
      const wide = figs.map((f) => {
        const [blue, red] = /^青の折れ線の高さは (.+)、赤の折れ線の高さは (.+)$/.exec(f.label)!.slice(1).map((s) => s.split(', ').map(Number));
        [blue, red].forEach((line, c) => { must(line.length === 5 && f.curves[c].c === ['blue', 'red'][c], f.label); line.forEach((v, t) => { const [x, y] = f.curves[c].p(t); must(near(x, t + 1) && near(y, v), `${f.label} の ${t + 1} 番目は (${x}, ${y})`); }); });
        return spread(plus(blue, red));
      });
      return only(wide.map((v) => near(v, Math.min(...wide))));
    }
    // x が決まれば y が決まるのに、右上がりでも右下がりでもない並び
    must(ask === '散布図の x と y の相関係数は、0 です。この図から言えることは？', ask);
    const [x, y] = columns(fig);
    const r = cov(x, y) / (spread(x) * spread(y));
    must(Math.abs(r) < 1e-9 && new Set(x).size === x.length, `${fig.label} 相関係数は ${r}`);
    const tied = new Set(y).size > 1;
    return only(opts.map((o) => (/増える傾向/.test(o) ? r > 1e-9 : /減る傾向/.test(o) ? r < -1e-9 : /関係が無い$/.test(o) ? !tied : /関係がある$/.test(o) && tied)));
  },
  ({ ask }) => {
    const minus = /^x の分散は (\d+)、y の分散は (\d+)、共分散は (−?\d+) です。x − y の分散は？$/.exec(ask);
    if (minus) { const [vx, vy, c] = minus.slice(1).map(num); const [x, y] = made(Math.sqrt(vx), Math.sqrt(vy), c / Math.sqrt(vx * vy)); const d = plus(x, y.map((v) => -v)); must(near(cov(x, y), c), ask); return cov(d, d); }
    // 和の分散が問いの値になる相関係数を、はさんでさがす
    const back = /^x の分散は (\d+)、y の分散は (\d+) で、x \+ y の分散は (\d+) でした。x と y の共分散は？$/.exec(ask);
    if (back) {
      const [vx, vy, both] = back.slice(1).map(num);
      const of = (r: number) => { const [x, y] = made(Math.sqrt(vx), Math.sqrt(vy), r); return [cov(plus(x, y), plus(x, y)), cov(x, y)]; };
      let [low, high] = [-1, 1];
      must(of(low)[0] <= both && both <= of(high)[0], `${ask} こうなるデータは無い`);
      for (let i = 0; i < 60; i++) { const m = (low + high) / 2; if (of(m)[0] < both) low = m; else high = m; }
      return of((low + high) / 2)[1];
    }
    // y の散らばりは書いていないので、2 通り置いて、どちらでも同じになることを見る
    const [, vx, c, k, ...same] = /^x の分散は (\d+)、x と y の共分散は (−?\d+) です。(\d)x の分散と、(\d)x と y の共分散は？$/.exec(ask)!.map(num);
    must(same[0] === k, ask);
    const [one, two] = [1.5, 4].map((far) => { const sx = Math.sqrt(vx); const sy = (Math.abs(c) / sx) * far; const [x, y] = made(sx, sy, c / (sx * sy)); const big = x.map((v) => k * v); return [cov(big, big), cov(big, y)]; });
    must(one.every((v, i) => near(v, two[i])), ask);
    return one;
  },
] satisfies Solve[];
