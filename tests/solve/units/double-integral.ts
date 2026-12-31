// 体積は、輪に分けずに出す。正方形のますの上の細い柱を足すか、水平に切った円板を積む。積分の公式と「2πr × 幅」は使わない
import type { Solve } from '../check';
import { area, fnOf, must, near, only, read, real } from './lib/m3c';

type Height = (r: number) => number;
const kept = new Map<string, number>();
/** 同じ山は、1 回だけ計算する */
const once = (key: string, make: () => number) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key)!; };

/** 高さが中心からの距離で決まる山の、1 辺 2a の正方形の上の体積。ますごとに「真ん中の高さ × 底面の面積」を足す */
const cells = (f: Height, a: number, n = 160) => {
  const s = (2 * a) / n;
  let sum = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) sum += f(Math.hypot((i + 0.5) * s - a, (j + 0.5) * s - a));
  return sum * s * s;
};
/** 高さが z になる所の、中心からの距離。外へ行くほど低い山で使う */
const reach = (f: Height, z: number, far: number) => {
  let [p, q] = [0, far];
  for (let k = 0; k < 60; k++) { const m = (p + q) / 2; if (f(m) > z) p = m; else q = m; }
  return (p + q) / 2;
};
/** 山がほとんど平らになる所 */
const flat = (f: Height) => { let far = 1; while (f(far) > 1e-30) far *= 1.1; return far; };

export default [
  // 1 辺 1/10 と 1/20 のますに分けて、柱を足す。細かくしたときの変わり方から、残りのずれを消す
  ({ raw }) => {
    const [, a, b, height, inside] = /^\$x\$ が 0 から (\d+) まで、\$y\$ が 0 から (\d+) までの長方形の上に、高さが \$([^$]+)\$ の立体があります。体積 \$∬ ([^$]+) dx dy\$ は？$/.exec(raw)!;
    must(inside === (height.includes(' + ') ? `(${height})` : height), raw);
    const f = read(height);
    const [rough, fine] = [10, 20].map((n) => {
      let sum = 0;
      for (let i = 0; i < n * Number(a); i++) for (let j = 0; j < n * Number(b); j++) sum += f({ x: (i + 0.5) / n, y: (j + 0.5) / n })[0] / n ** 2;
      return sum;
    });
    return fine + (fine - rough) / 3;
  },
  // 円のまわりは、短い線をつないで測る。本当の輪の面積 (大きい円 − 小さい円) に近いことも見る
  ({ ask }) => {
    const [, r, w] = /^半径 ([\d.]+) cm の円のすぐ外側に、幅 ([\d.]+) cm の細い輪があります。輪を切って広げ、長さが円のまわりと同じ長方形とみなすと、面積は約何 cm²？$/.exec(ask)!.map(Number);
    const n = 20000;
    let round = 0;
    for (let k = 0; k < n; k++) { const [s, t] = [k, k + 1].map((v) => (v * 2 * Math.PI) / n); round += r * Math.hypot(Math.cos(t) - Math.cos(s), Math.sin(t) - Math.sin(s)); }
    must(near(round * w, Math.PI * ((r + w) ** 2 - r ** 2), 0.05), `長方形とみなすには、輪が太い: ${ask}`);
    return (round * w) / Math.PI;
  },
  // 水平に切った円板を、下から積む。正方形のますの和とも照らす
  ({ ask, raw, fig }) => {
    const [, src, end] = /^真上から見ると丸い山があります。中心からの距離が \$r\$ の所の高さは、\$([^$]+)\$ です \(\$0 ≤ r ≤ (\d+)\$\)。図は、中心から外側への断面です。山の体積は？$/.exec(raw)!;
    const f = fnOf(src, 'r');
    const a = Number(end);
    const [, said, top, foot] = /^横が中心からの距離 r、縦が高さの図。高さ (.+) の線が、r = 0 の (\d+) から下がり、r = (\d+) で 0 になる。線の下に色が付き、途中に赤い細い帯がある$/.exec(fig.label)!;
    must(ask.includes(`高さは、${said} です`) && near(f(0), Number(top)) && Number(foot) === a && near(f(a), 0), fig.label);
    const [whole, ...bands] = fig.fill as { f: Height; from: number; to: number; c?: string }[];
    must([fig.curves[0], ...fig.fill].every((c: { f: Height }) => [0, 0.3, 0.7, 1].every((k) => near(c.f(k * a), f(k * a)))) && fig.curves[0].to === a && whole.from === 0 && whole.to === a, `図の線: ${raw}`);
    must(bands.every((b) => b.c === 'red' && b.from > 0 && b.to < a && b.to - b.from < a / 10) && fig.xt.join() === `${a},${a}` && fig.yt.join() === `${top},${top}`, `図の帯と目もり: ${raw}`);
    return once(`${src} ${a}`, () => {
      const discs = area((z) => reach(f, z, a) ** 2, 0, f(0));
      must(near(cells((r) => (r < a ? f(r) : 0), a) / Math.PI, discs, 1e-3), `ますの和と合わない: ${raw}`);
      return discs;
    });
  },
  // p は山全体の体積 (ますの和)、q は半径 R の外に残る体積 (水平に切る) から出す。問いの積分の値になるかも見る
  ({ raw }) => {
    const [, src, r1, r2, inside] = /^高さが \$([^$]+)\$ の山があります。\$r\$ は中心からの距離です。半径 (\d+) までの体積 \$∫_0\^\{?(\d+)\}? ([^$]+) dr\$ を、\$pπ\(1 − e\^\{−q\}\)\$ と書くとき、整数 \$p\$ と \$q\$ は？$/.exec(raw)!;
    const [f, ring] = [src, inside].map((s) => fnOf(s, 'r'));
    const R = Number(r1);
    must(r1 === r2 && [0.2, 0.9, 1.7].every((r) => near(ring(r), 2 * Math.PI * r * f(r))), raw);
    const p = once(src, () => cells(f, flat(f)) / Math.PI);
    const rest = once(`${src} ${R}`, () => area((z) => reach(f, z, flat(f)) ** 2 - R ** 2, 0, f(R)));
    const q = Math.log(p / rest);
    must(near(area(ring, 0, R), p * Math.PI * (1 - Math.exp(-q)), 1e-9), `問いの積分と合わない: ${raw}`);
    return [p, q];
  },
  // 曲線の下を細い長方形で足す。2 乗が山の体積 (ますの和) になることも見る
  ({ raw, rawOpts }) => {
    const [, hill, volume, curve] = /^\$r\$ を中心からの距離として、高さが \$([^$]+)\$ の山の体積は \$([^$]+)\$ です。曲線 \$y = ([^$]+)\$ と \$x\$ 軸の間の、左右にどこまでも続く面積は？$/.exec(raw)!;
    const [f, y] = [fnOf(hill, 'r'), fnOf(curve)];
    const far = flat(f);
    const strips = once(curve, () => { let sum = 0; for (let k = -1000; k < 1000; k++) sum += (y(((k + 0.5) * far) / 1000) * far) / 1000; return sum; });
    const whole = once(hill, () => cells(f, far) / Math.PI) * Math.PI;
    must(near(whole, real(volume), 1e-9) && near(strips ** 2, whole, 1e-9), `山の体積と合わない: ${raw}`);
    return only(rawOpts.map((o) => near(real(o.replaceAll('$', '')), strips, 1e-9)));
  },
] satisfies Solve[];
