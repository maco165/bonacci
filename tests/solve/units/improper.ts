// 広義積分。積分の公式は使わず、細い長方形を足して面積を出す。
// どこまでも続く図形は、端を少しずつ動かして、増えた分が消えていくか、増え続けるかを見る
import type { Shown } from '../asked';
import type { Solve } from '../check';
import { fnOf, maths, must, near, only } from './lib/m3c';

type F = (x: number) => number;
/** a から b までの面積。細い長方形 (高さは真ん中で測る) を足す。幅を半分にするとずれは 4 分の 1 になるので、2 回の差から、細くしていった先の値を出す */
const strips = (f: F, a: number, b: number, n = 200) => {
  const sum = (parts: number) => { const w = (b - a) / parts; let s = 0; for (let k = 0; k < parts; k++) s += f(a + (k + 0.5) * w); return s * w; };
  const [wide, thin] = [sum(n), sum(2 * n)];
  return thin + (thin - wide) / 3;
};
const total = (parts: number[]) => parts.reduce((s, v) => s + v, 0);
/** 端を次々に動かして、増えた面積を並べる。増えた分が消えたら止める */
const stretch = (part: (k: number) => number, most = 200) => { const out: number[] = []; while (out.length < most && (out.at(-1) ?? 1) > 1e-10) out.push(part(out.length)); return out; };
/** a から右へ、右の端を 2 倍ずつ伸ばしたときの面積。1 回ごとに増える分が、いつも減っていけば、合計は 1 つの数に近づく。減らなければ、限りなく増える */
const endless = (f: F, a: number) => {
  const parts = stretch((k) => strips(f, a * 2 ** k, a * 2 ** (k + 1)));
  const ratios = parts.slice(1).map((v, k) => v / parts[k]);
  if (ratios.every((r) => r < 0.9)) { must(parts.at(-1)! <= 1e-10, `伸ばしても、まだ増えている: ${parts.at(-1)}`); return total(parts); }
  must(ratios.every((r) => r > 1 - 1e-9) && total(parts) > 100, '増える分が、減るとも減らないとも言えない');
  return Infinity;
};
const kept = new Map<string, number>();
/** 同じ式は 1 回だけ計算する */
const once = (key: string, make: () => number) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key)!; };
const whole = (v: number) => Math.abs(v - Math.round(v)) < 1e-6;
/** 図の曲線と塗った所が、問いの式と範囲のとおりか。a から b までを塗り、右の端 (と left があれば左の端) に縦の線がある */
const drawn = (fig: Shown, f: F, a: number, b: number, walls: number[]) => {
  const at = [0.07, 0.3, 0.55, 0.8, 1].map((t) => a + (b - a) * t);
  must(fig.curves.length === 1 && fig.fill.length === 1 && fig.fill[0].from === a && fig.fill[0].to === b && !fig.fill[0].g && at.every((x) => near(fig.curves[0].f(x), f(x)) && near(fig.fill[0].f(x), f(x))), `図の曲線か、塗った所がちがう: ${fig.label}`);
  const upright = fig.segs.filter((s: { a: number[]; b: number[]; dash?: boolean }) => !s.dash);
  must(upright.length === walls.length && walls.every((x, i) => { const { a: p, b: q } = upright[i]; return p[0] === x && p[1] === 0 && q[0] === x && near(q[1], f(x)); }), `縦の線がちがう: ${fig.label}`);
  must(fig.xt.map(([x]: [number]) => x).join() === walls.join() && [...fig.xt, ...fig.yt].every(([v, s]) => Number(s) === v), `目もりの字がちがう: ${fig.label}`);
};

export default [
  ({ ask, raw, fig }) => {
    const [, curve, end] = /^図の、曲線 \$(y = .+?)\$ と \$x\$ 軸の間の、\$x = 1\$ から \$x = (\d+)\$ までの面積は？(?: 小数で答えます。)?$/.exec(raw)!;
    const [f, b] = [fnOf(curve), Number(end)];
    const [, said, high, right] = /^曲線 (y = .+?) のグラフ。x = 1 で高さ (\d+)、右へ行くほど 0 に近づく。x が 1 から (\d+) まで、x 軸との間に色が付いている$/.exec(fig.label)!;
    must(ask.includes(`曲線 ${said} と x 軸`) && near(f(1), Number(high)) && right === end && f(1e9) < 1e-6, fig.label);
    drawn(fig, f, 1, b, [1, b]);
    const [line] = fig.segs.filter((s: { dash?: boolean }) => s.dash);
    must(near(line.a[1], f(1)) && near(line.b[1], f(1)) && fig.yt.length === 1 && near(fig.yt[0][0], f(1)), `高さの点線がちがう: ${fig.label}`);
    const v = once(raw, () => strips(f, 1, b, 2000));
    must(/ 小数で答えます。$/.test(ask) === !whole(v), `小数で答えるかどうかの断りがちがう: ${ask} ${v}`);
    return v;
  },
  ({ raw }) => {
    const [, a, f, again] = /^\$∫_(\d)\^∞ (.+) dx\$ の値は？ (\d) から \$b\$ まで積分した値が、\$b\$ を限りなく大きくしたときに近づく数です。$/.exec(raw)!;
    must(a === again, raw);
    const v = once(raw, () => endless(fnOf(f), Number(a)));
    must(v < Infinity && !whole(v), `分数で答えられない: ${raw} ${v}`);
    return v;
  },
  ({ raw, rawOpts, figs }) => {
    // 右の端を伸ばして、増える分が消えていくものを選ぶ
    if (!figs.length) {
      must(raw === 'どの曲線も、右へ行くほど 0 に近づきます。$x = 1$ から右の、どこまでも続く部分の面積が、有限になるのは？', raw);
      return only(rawOpts.map((o) => { const f = fnOf(maths(o)[0]); must([1, 2, 5, 100, 1e6].every((x) => f(2 * x) < f(x)) && f(1e14) < 1e-6, `0 に近づかない: ${o}`); return once(o, () => endless(f, 1)) < Infinity; }));
    }
    // 1 から b までの面積を b ごとに足して、同じ高さを通るグラフを選ぶ
    const [, curve] = /^曲線 \$(y = .+?)\$ と \$x\$ 軸の間の、\$x = 1\$ から \$x = b\$ までの面積を \$S\$ とします。\$b\$ と \$S\$ の関係を表すグラフは？$/.exec(raw)!;
    const f = fnOf(curve);
    const bs = [1, 1.5, 2, 3, 5, 7.5, 10];
    const mine = bs.map((b) => once(`${curve} ${b}`, () => strips(f, 1, b, 2000)));
    must(new Set(figs.map((g) => g.label)).size === figs.length, '同じ図が 2 つある');
    return only(figs.map((g) => {
      const [, line, ones, shape] = /^高さ (\d) の所に点線。b が 1、2、10 のとき、S は (.+?)。(.+)$/.exec(g.label)!;
      const [dash, solid, ...more] = g.curves as { f: F; from?: number; to?: number; dash?: boolean }[];
      const h = Number(line);
      const s = bs.map((b) => solid.f(b));
      const steps = s.slice(1).map((v, i) => (v - s[i]) / (bs[i + 1] - bs[i]));
      must(!more.length && !!dash.dash && !solid.dash && solid.from === 1 && solid.to === 10 && [0, 3, 10].every((b) => dash.f(b) === h) && near(f(1), h) && g.names.join() === '$b$,$S$' && Math.max(...s) < g.y[1], `図がちがう: ${g.label}`);
      must(ones.split('、').map(Number).every((v, i) => Math.abs(v - solid.f([1, 2, 10][i])) <= 0.005 + 1e-9), `読み上げの高さが、曲線とちがう: ${g.label}`);
      const up = steps.every((v) => v > 0);
      const kind = {
        '点線を超えて、増え続ける曲線': up && s.at(-1)! > h && steps.every((v, i) => !i || v < steps[i - 1]),
        '点線に近づくが、超えない曲線': up && s.every((v) => v < h) && h - s.at(-1)! < 0.11 * h,
        '点線の高さから、0 へ近づく曲線': near(s[0], h) && steps.every((v) => v < 0) && s.at(-1)! > 0 && s.at(-1)! < 0.11 * h,
        '同じ速さで増え続ける直線': up && steps.every((v) => near(v, steps[0])),
      }[shape];
      must(kind === true, `読み上げの形が、曲線とちがう: ${g.label}`);
      return s.every((v, i) => near(v, mine[i], 1e-6));
    }));
  },
  // 0 から足し始めて、右の端を伸ばす。始めのうちは増える分も大きくなるので、消えるまで足しきる
  ({ raw }) => {
    const water = /^水そうの細い管から、\$t\$ 分後には毎分 \$(.+?)\$ L の速さで水が出ます。限りなく待つと、出る水は全部で何 L に近づく？$/.exec(raw);
    const src = water?.[1] ?? /^\$∫_0\^∞ (.+) dx\$ の値は？$/.exec(raw)![1];
    const v = once(raw, () => {
      const f = fnOf(src, water ? 't' : 'x');
      const parts = stretch((k) => (k ? strips(f, 2 ** (k - 7), 2 ** (k - 6)) : strips(f, 0, 2 ** -6)));
      must(parts.at(-1)! <= 1e-10 && parts.at(-1)! < 1e-3 * parts.at(-2)!, `まだ消えていない: ${raw}`);
      return total(parts);
    });
    must(whole(v) === !!water, `答え方と合わない: ${raw} ${v}`);
    return v;
  },
  // 左の端を半分ずつ 0 に近づける
  ({ ask, raw, fig }) => {
    const [, curve, end, ...again] = /^曲線 \$(y = .+?)\$ は、\$x\$ が 0 に近づくと、限りなく高くなります。図の、\$x = 0\$ から \$x = (\d)\$ までの面積は？ \$a\$ から (\d) まで積分して、\$a\$ を 0 に近づけます。$/.exec(raw)!;
    const [f, b] = [fnOf(curve), Number(end)];
    const [, said, right] = /^曲線 (y = .+?) のグラフ。x が 0 に近づくと、限りなく高くなる。x が 0 から (\d) まで、x 軸との間に色が付いている$/.exec(fig.label)!;
    must(again[0] === end && right === end && ask.startsWith(`曲線 ${said} は、`) && f(1e-12) > 1e5, fig.label);
    drawn(fig, f, 0, b, [b]);
    return once(raw, () => { const parts = stretch((k) => strips(f, b / 2 ** (k + 1), b / 2 ** k)); must(parts.at(-1)! <= 1e-10 && parts.slice(1).every((v, k) => v < 0.9 * parts[k]), raw); return total(parts); });
  },
] satisfies Solve[];
